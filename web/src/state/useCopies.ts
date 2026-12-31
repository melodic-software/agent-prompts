import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";

import { buildCopy, buildPromptCopy, type CopyLibrary } from "../domain/buildCopy.ts";
import { type CopyRequest, type CopySettings, withoutTaskWords } from "../domain/copyChoice.ts";
import { offerFormats } from "../domain/copyFormats.ts";
import { type CopyPart, describeParts, selectAdditions } from "../domain/copyParts.ts";
import { countLines } from "../domain/ownRules.ts";
import { choosePromptPage, resolveCopy } from "../domain/resolveCopy.ts";
import { GENERAL_SLUG } from "../domain/sources.ts";
import type { Manifest, OutputMode, Profile, PromptItem, VocabDoc } from "../domain/types.ts";
import { createCopyStore } from "./copyStore.ts";
import { copyToClipboard } from "./storage.ts";
import type { CopyTextFn } from "./uiHooks.ts";
import type { ShowToastFn } from "./useToast.ts";
import { lastUndoAction, type useWork } from "./useWork.ts";

interface Options {
  readonly manifest: Manifest;
  readonly session: ReturnType<typeof useWork>;
  readonly prompts: readonly PromptItem[];
  readonly profiles: readonly Profile[];
  readonly vocabs: readonly VocabDoc[];
  readonly item: PromptItem;
  readonly profile: Profile;
  readonly showToast: ShowToastFn;
}

/** What the page says about the last copy of this tab for as long as it stands. */
export interface CopyStatus {
  readonly state: "copied" | "failed";
  readonly sentence: string;
  readonly at: number;
  /** null: a link or another plain text. */
  readonly request: CopyRequest | null;
  readonly parts: readonly CopyPart[];
  /** False when the same button would copy another text now. */
  readonly matches: boolean;
  /** The copy held own rules, and there are none now. */
  readonly ownRulesGone: boolean;
}

/** One of the last copies, ready to be taken again. */
export interface RecentCopy {
  readonly id: string;
  readonly at: number;
  readonly parts: readonly CopyPart[];
  readonly sentence: string;
}

interface LastCopy extends Pick<CopyStatus, "state" | "sentence" | "at" | "request" | "parts"> {
  readonly text: string;
  readonly work: unknown;
}

const REFUSED = "Could not copy to the clipboard";

const clockTime = (at: number): string =>
  new Date(at).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });

/** The one way into the clipboard: it builds the text, copies it, says what was taken and remembers it. */
export function useCopies(options: Options) {
  const { manifest, session, prompts, profiles, vocabs, item, profile, showToast } = options;
  const { store, work } = session;
  const { slug } = item;
  const [copyStore] = useState(createCopyStore);
  useEffect(() => copyStore.connect(), [copyStore]);
  const entries = useSyncExternalStore(
    copyStore.subscribe,
    copyStore.getSnapshot,
    copyStore.getSnapshot,
  );
  const [last, setLast] = useState<LastCopy | null>(null);

  const library = useMemo<CopyLibrary>(
    () => ({ manifest, prompts, profiles, vocabs, ownRules: work.temporaryRules }),
    [manifest, prompts, profiles, vocabs, work.temporaryRules],
  );
  const settings = useMemo<CopySettings>(() => ({ ...work, selectedSlug: slug }), [work, slug]);

  const page = useMemo(() => {
    const choice = choosePromptPage(library, settings, slug);
    const build = (outputMode?: OutputMode) =>
      buildPromptCopy(
        { library, item, profile },
        outputMode ? { ...choice, settings: { ...choice.settings, outputMode } } : choice,
      );
    const copy = build();
    return {
      ...copy,
      formats: offerFormats(copy.effective.outputMode, (mode) => build(mode).text),
    };
  }, [library, settings, slug, item, profile]);

  const preview = useCallback(
    (request: CopyRequest) => resolveCopy(library, settings, request),
    [library, settings],
  );
  const additions = useMemo(
    () => selectAdditions(preview({ from: "prompt-list", slug: GENERAL_SLUG })?.parts ?? []),
    [preview],
  );

  const send = useCallback(
    async (next: Omit<LastCopy, "state" | "at" | "work">, onCopied?: () => void) => {
      const copied = await copyToClipboard(next.text);
      const at = Date.now();
      const { work: workNow } = store.getSnapshot();
      if (!copied) {
        setLast({ ...next, state: "failed", sentence: REFUSED, at, work: workNow });
        showToast(REFUSED, { tone: "error" });
        return null;
      }
      const sentence = next.request
        ? `Copied ${clockTime(at)}: ${describeParts(next.parts)}`
        : next.sentence;
      setLast({ ...next, state: "copied", sentence, at, work: workNow });
      showToast(sentence, lastUndoAction(store));
      onCopied?.();
      return at;
    },
    [showToast, store],
  );

  const copy = useCallback(
    async (request: CopyRequest, onCopied?: () => void) => {
      const resolved = resolveCopy(library, settings, request);
      if (!resolved) {
        showToast("There is nothing to copy");
        return;
      }
      const { text, parts, choice } = resolved;
      const at = await send({ text, parts, request, sentence: "" }, onCopied);
      if (at === null) return;
      copyStore.add(choice, withoutTaskWords(choice, prompts), at);
      if ("from" in request && request.from === "prompt-page") {
        const { [request.slug]: values = {} } = settings.paramValues;
        store.set("copiedValues", (prev) => ({ ...prev, [request.slug]: values }));
      }
    },
    [library, settings, prompts, send, showToast, copyStore, store],
  );

  const copyText = useCallback<CopyTextFn>(
    async (text, message, onCopied) => {
      await send({ text, parts: [], request: null, sentence: message }, onCopied);
    },
    [send],
  );

  const recent = useMemo(() => {
    const texts = new Set<string>();
    return entries.flatMap(({ id, at, choice }): RecentCopy[] => {
      const built = buildCopy(library, choice);
      if (!built || texts.has(built.text)) return [];
      texts.add(built.text);
      return [{ id, at, parts: built.parts, sentence: describeParts(built.parts) }];
    });
  }, [entries, library]);

  const takeAgain = (id: string | undefined = recent[0]?.id, onCopied?: () => void) => {
    const entry = entries.find((candidate) => candidate.id === id);
    if (entry) void copy(entry.choice, onCopied);
    return entry !== undefined;
  };

  const status = useMemo<CopyStatus | null>(() => {
    if (!last || (last.state === "failed" && last.work !== work)) return null;
    const { text, work: _then, ...rest } = last;
    const ownRules = last.parts.find((part) => part.kind === "own-rules");
    return {
      ...rest,
      matches: last.request === null || preview(last.request)?.text === text,
      ownRulesGone: ownRules?.included === true && countLines(library.ownRules) === 0,
    };
  }, [last, work, preview, library]);

  return {
    copy,
    copyText,
    preview,
    page,
    additions,
    status,
    recent,
    takeAgain,
    removeRecent: copyStore.clear,
  };
}
