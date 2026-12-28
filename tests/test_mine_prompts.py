import importlib.util
import io
import json
import tempfile
import unittest
from contextlib import redirect_stderr
from pathlib import Path

SCRIPT = Path(__file__).resolve().parent.parent / "tools" / "mine-prompts.py"
SPEC = importlib.util.spec_from_file_location("mine_prompts", SCRIPT)
if SPEC is None or SPEC.loader is None:
    raise RuntimeError(f"cannot load {SCRIPT}")
miner = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(miner)


class MinePromptsTest(unittest.TestCase):
    def test_user_input_formats(self):
        blocks = [
            {"type": "text", "text": "one"},
            {"type": "tool_result", "text": "ignore"},
            {"type": "text", "text": "two"},
        ]
        for record, expected in [
            ({"role": "user", "content": "direct"}, "direct"),
            ({"type": "user", "message": {"content": blocks}}, "one\ntwo"),
            ({"type": "USER_INPUT", "content": "direct", "text": "fallback"}, "direct"),
            ({"type": "USER_INPUT", "content": blocks}, "one\ntwo"),
            ({"type": "USER_INPUT", "text": "fallback"}, "fallback"),
        ]:
            with self.subTest(record=record):
                self.assertEqual(miner.user_text(record), expected)

    def test_queued_command_formats(self):
        for fields in [
            {"prompt": "run", "content": "ignored"},
            {"prompt": [{"type": "text", "text": "run"}]},
            {"content": "run"},
            {"text": "run"},
        ]:
            with self.subTest(fields=fields):
                attachment = {"type": "queued_command", **fields}
                self.assertEqual(miner.user_text({"attachment": attachment}), "run")

    def test_skips_meta_and_synthetic_commands(self):
        command = {"type": "queued_command", "prompt": "ignore"}
        for record in [
            {"attachment": command, "isMeta": True},
            {"attachment": {**command, "isMeta": True}},
            {"attachment": command, "synthetic": True},
            {"attachment": {"type": "other", "prompt": "ignore"}},
        ]:
            with self.subTest(record=record):
                self.assertEqual(miner.user_text(record), "")

    def test_queued_command_falls_back_to_envelope(self):
        for field in ("content", "text"):
            record = {"attachment": {"type": "queued_command"}, field: "run"}
            with self.subTest(field=field):
                self.assertEqual(miner.user_text(record), "run")

    def test_skips_unparsable_line_and_counts_across_formats(self):
        lines = [
            json.dumps({"role": "user", "content": "run"}),
            "broken {",
            json.dumps({"type": "USER_INPUT", "text": "run"}),
            json.dumps({"attachment": {"type": "queued_command", "prompt": "run"}}),
        ]
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "session.jsonl"
            path.write_text("\n".join(lines), encoding="utf-8")
            with redirect_stderr(io.StringIO()) as stderr:
                rows = miner.mine([path])
            self.assertEqual(
                stderr.getvalue(), "skipped an unparsable transcript line\n"
            )
            self.assertEqual(rows, [{"text": "run", "count": 3}])

    def test_removes_identifying_literals(self):
        # Why: assembled at run time so this file holds no literal host path or address.
        private = [
            "/home/" + "someone/repo",
            "someone" + "@" + "example.test",
            "https://" + "example.test/x",
            "10." + "0.0.1",
            "token=" + "abc123",
            "Acme",
        ]
        cleaned = miner.deidentify(" and ".join(private), deny_terms=["acme"])
        for literal in private:
            self.assertNotIn(literal, cleaned)

    def test_redacts_quoted_credential_keys_and_values(self):
        cases = [
            ('{"password": "example-secret-value"}', "example-secret-value"),
            ('password="example secret value"', "secret value"),
            ("api_key='multi word key'", "multi word key"),
        ]
        for raw, leaked in cases:
            with self.subTest(raw=raw):
                cleaned = miner.deidentify(raw)
                self.assertIn("<secret>", cleaned)
                self.assertNotIn(leaked, cleaned)

    def test_keeps_ordinary_text(self):
        self.assertEqual(miner.deidentify("run the tests first"), "run the tests first")

    def test_counts_exact_duplicates_and_skips_non_user_records(self):
        records = [
            {"role": "user", "content": "verify first"},
            {
                "type": "user",
                "message": {"content": [{"type": "text", "text": "verify first"}]},
            },
            {"role": "user", "content": "probe", "synthetic": True},
            {"role": "assistant", "content": "ok"},
        ]
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "session.jsonl"
            path.write_text("\n".join(map(json.dumps, records)), encoding="utf-8")
            self.assertEqual(miner.mine([path]), [{"text": "verify first", "count": 2}])


if __name__ == "__main__":
    unittest.main()
