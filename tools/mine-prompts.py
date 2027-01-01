#!/usr/bin/env python3
"""Extract user prompts from transcripts, de-identified and deduplicated.

Reads the files given as arguments (.jsonl transcripts, anything else as
blank-line separated text) and prints one JSON object per unique prompt.
Names of people, organizations, and projects cannot be detected reliably:
list them in --deny-file and review the output before sharing it.
"""

from __future__ import annotations

import argparse
import json
import re
import sys
from collections import Counter
from collections.abc import Collection, Iterable, Iterator, Sequence
from pathlib import Path
from typing import Any

SCREENS = (
    Path(__file__).resolve().parent.parent / "scripts" / "lib" / "check-isolation.sh"
)

PATTERNS = (
    (
        r"-----BEGIN [A-Z ]*PRIVATE KEY-----.*?(?:-----END [A-Z ]*PRIVATE KEY-----|\Z)",
        "<secret>",
    ),
    (r"\b(?:sk-|gh[pousr]_|github_pat_|xox[baprs]-|AKIA)[A-Za-z0-9_-]{8,}", "<secret>"),
    (
        r'(?i)(?P<kq>["\']?)\b(?:password|passwd|secret|token|api[_-]?key)\b(?P=kq)\s*[:=]\s*(?:"(?:[^"\\]|\\.)*"|\'(?:[^\'\\]|\\.)*\'|\S+)',
        "<secret>",
    ),
    (r"(?i)\bbearer\s+[A-Za-z0-9._~+/=-]{8,}", "<secret>"),
    (r"(?i)\b(?:https?|ssh|git)://\S+", "<url>"),
    (r"\b[\w.+-]+@[\w-]+(?:\.[\w-]+)+(?::\S+)?", "<email>"),
    (r"(?:[A-Za-z]:\\|\\\\)[^\s\"'`]+", "<path>"),
    (
        r"(?<![\w.<])(?:~|/(?:home|Users|root|mnt|var|tmp|opt|srv|etc))/[^\s\"'`)]*",
        "<path>",
    ),
    (r"\b(?:\d{1,3}\.){3}\d{1,3}\b", "<ip>"),
)


def screen_patterns(screens: Path = SCREENS) -> tuple[tuple[str, str], ...]:
    source = screens.read_text(encoding="utf-8")
    model = re.search(r"^readonly MODEL_TOKENS_RE='(.+)'$", source, re.MULTILINE)
    block = re.search(
        r"^declare -rA VENDOR_GROUPS=\((.*?)^\)", source, re.MULTILINE | re.DOTALL
    )
    if not model or not block:
        raise ValueError(f"cannot read model and vendor screens from {screens}")
    vendors = re.findall(r"=\s*'([^']+)'", block.group(1))
    return (
        (model.group(1), "<model>"),
        (rf"\b(?:{'|'.join(vendors)}|google)\b", "<vendor>"),
    )


def deidentify(
    text: str,
    deny_terms: Iterable[str] = (),
    screens: Iterable[tuple[str, str]] | None = None,
) -> str:
    for term in sorted(deny_terms, key=len, reverse=True):
        text = re.sub(re.escape(term), "<private>", text, flags=re.IGNORECASE)
    for pattern, placeholder in PATTERNS:
        text = re.sub(pattern, placeholder, text, flags=re.DOTALL)
    for pattern, placeholder in screens or screen_patterns():
        text = re.sub(pattern, placeholder, text, flags=re.IGNORECASE)
    return text.strip()


def content_text(content: Any) -> str:
    if isinstance(content, str):
        return content
    if isinstance(content, list):
        return "\n".join(
            part["text"]
            for part in content
            if isinstance(part, dict)
            and part.get("type") == "text"
            and isinstance(part.get("text"), str)
        )
    return ""


def message_text(message: dict[str, Any]) -> str:
    return content_text(message.get("content")) or content_text(message.get("text"))


def user_text(record: Any) -> str:
    if not isinstance(record, dict) or record.get("isMeta") or record.get("synthetic"):
        return ""
    attachment = record.get("attachment")
    if isinstance(attachment, dict) and attachment.get("type") == "queued_command":
        if attachment.get("isMeta"):
            return ""
        return (
            content_text(attachment.get("prompt"))
            or message_text(attachment)
            or message_text(record)
        )
    if record.get("type") == "USER_INPUT":
        return message_text(record)
    message = record.get("message")
    body = message if isinstance(message, dict) else record
    if "user" in (body.get("role"), record.get("type")):
        return content_text(body.get("content"))
    return ""


def prompts_in(path: Path) -> Iterator[str]:
    raw = path.read_text(encoding="utf-8", errors="replace")
    if path.suffix != ".jsonl":
        yield from re.split(r"\n\s*\n", raw)
        return
    for line in raw.splitlines():
        try:
            yield user_text(json.loads(line))
        except json.JSONDecodeError:
            print("skipped an unparsable transcript line", file=sys.stderr)


def mine(
    paths: Iterable[Path], deny_terms: Collection[str] = ()
) -> list[dict[str, str | int]]:
    screens = screen_patterns()
    counts = Counter()
    for path in paths:
        for prompt in prompts_in(path):
            clean = deidentify(prompt, deny_terms, screens)
            if clean:
                counts[clean] += 1
    return [{"text": text, "count": count} for text, count in counts.most_common()]


def main(argv: Sequence[str] | None = None) -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("transcripts", nargs="+", type=Path)
    parser.add_argument("--deny-file", type=Path, help="one private term per line")
    args = parser.parse_args(argv)
    deny = []
    if args.deny_file:
        lines = args.deny_file.read_text(encoding="utf-8").splitlines()
        deny = [
            line.strip() for line in lines if line.strip() and not line.startswith("#")
        ]
    for row in mine(args.transcripts, deny):
        print(json.dumps(row))


if __name__ == "__main__":
    main()
