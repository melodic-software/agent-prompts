import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";

import type { LearningService } from "../config.ts";
import {
  type BuiltPromptCopy,
  buildCopy,
  buildPromptCopy,
  type CopyLibrary,
} from "../domain/buildCopy.ts";
import { type CopyRequest, type CopySettings, withoutTaskWords } from "../domain/copyChoice.ts";
import { type CopyPart, describeParts } from "../domain/copyParts.ts";
import { choosePromptPage, type ResolvedCopy, resolveCopy } from "../domain/resolveCopy.ts";
import type { Manifest, Profile, PromptItem, VocabDoc } from "../domain/types.ts";
import { describeMoment } from "./clock.ts";
import { createCopyStore } from "./copyStore.ts";
import { copyToClipboard } from "./storage.ts";
import type { SayFn } from "./useMessages.ts";
import type { Session } from "./useWork.ts";

interface Options {
  readonly manifest: Manifest;
  readonly session: Session;
  readonly prompts: readonly PromptItem[];
  readonly profiles: readonly Profile[];
  readonly vocabs: readonly VocabDoc[];
  readonly item: PromptItem;
  readonly profile: Profile;
  readonly page: number;
  readonly learning: LearningService | null;
  readonly say: SayFn;
  readonly onCopied: () => void;
}

/** What the page says about the last copy of this tab for as long as it stands. */
export interface CopyStatus {
  readonly state: "copied" | "failed";
  readonly at: number;
  /** How often the same text was taken in a row. */
  readonly times: number;
  /** What a link or another plain text is; null when `request` and `parts` say it. */
  readonly message: string | null;
  readonly request: CopyRequest | null;
  readonly parts: readonly CopyPart[];
  readonly text: string;
}

/** One of the last copies, ready to be taken again. */
export interface RecentCopy {
  readonly id: string;
  readonly at: number;
  /** "14:32", or with its day when that was not today. */
  readonly when: string;
  readonly parts: readonly CopyPart[];
  readonly sentence: string;
  readonly short: string;
  readonly text: string;
}

interface LastCopy extends CopyStatus {
  readonly work: unknown;
  readonly page: number;
}

/** The one way into the clipboard: it builds the text, copies it, says what was taken and remembers it. */
export function useCopies(options: Options) {
  const { manifest, session, prompts, profiles, vocabs, item, profile, page, say } = options;
  const { onCopied, learning } = options;
  const { store, work } = session;
  const [copyStore] = useState(createCopyStore);
  useEffect(() => copyStore.connect(), [copyStore]);
  const entries = useSyncExternalStore(
    copyStore.subscribe,
    copyStore.getSnapshot,
    copyStore.getSnapshot,
  );
  const [last, setLast] = useState<LastCopy | null>(null);

  const library = useMemo<CopyLibrary>(
    () => ({
      manifest,
      prompts,
      profiles,
      vocabs,
      ownRules: work.temporaryRules,
      learning,
    }),
    [manifest, prompts, profiles, vocabs, work.temporaryRules, learning],
  );
  const { activeProfileId, overridesOn, promptSettings, attachedVocabs, tickedTerms } = work;
  const { paramValues, cardSlugs, ownRulesOn } = work;
  const { slug } = item;
  const settings = useMemo<CopySettings>(
    () => ({
      selectedSlug: slug,
      activeProfileId,
      overridesOn,
      promptSettings,
      attachedVocabs,
      tickedTerms,
      paramValues,
      cardSlugs,
      ownRulesOn,
    }),
    [
      slug,
      activeProfileId,
      overridesOn,
      promptSettings,
      attachedVocabs,
      tickedTerms,
      paramValues,
      cardSlugs,
      ownRulesOn,
    ],
  );

  const preview = useMemo(() => {
    const known = new Map<string, ResolvedCopy | null>();
    return (request: CopyRequest): ResolvedCopy | null => {
      const key = JSON.stringify(request);
      const built = known.get(key);
      if (built !== undefined) return built;
      const resolved = resolveCopy(library, settings, request);
      known.set(key, resolved);
      return resolved;
    };
  }, [library, settings]);

  const promptPage = useMemo<BuiltPromptCopy>(
    () => buildPromptCopy({ library, item, profile }, choosePromptPage(library, settings, slug)),
    [library, settings, slug, item, profile],
  );

  const send = useCallback(
    async (next: Pick<LastCopy, "text" | "parts" | "request" | "message">) => {
      const isCopied = await copyToClipboard(next.text);
      const at = Date.now();
      const { work: workNow } = store.getSnapshot();
      setLast((before) => ({
        ...next,
        state: isCopied ? "copied" : "failed",
        at,
        times:
          isCopied && before?.state === "copied" && before.text === next.text
            ? before.times + 1
            : 1,
        work: workNow,
        page,
      }));
      onCopied();
      return isCopied ? at : null;
    },
    [store, page, onCopied],
  );

  const copy = useCallback(
    async (request: CopyRequest) => {
      const resolved = resolveCopy(library, settings, request);
      if (!resolved) {
        say("There is nothing to copy here");
        return;
      }
      const { text, parts, choice } = resolved;
      const at = await send({ text, parts, request, message: null });
      if (at === null) return;
      copyStore.add(choice, withoutTaskWords(choice, prompts), at);
      if ("from" in request && request.from === "prompt-page") {
        const { [request.slug]: values = {} } = settings.paramValues;
        store.set("copiedValues", (prev) => ({
          ...prev,
          [request.slug]: values,
        }));
      }
    },
    [library, settings, prompts, send, say, copyStore, store],
  );

  const copyText = useCallback(
    async (text: string, message: string) => {
      await send({ text, message, parts: [], request: null });
    },
    [send],
  );

  const recent = useMemo(() => {
    const texts = new Set<string>();
    return entries.flatMap(({ id, at, choice }): RecentCopy[] => {
      const built = buildCopy(library, choice);
      if (!built || texts.has(built.text)) return [];
      texts.add(built.text);
      const { parts, text } = built;
      const sentence = describeParts(parts);
      return [
        {
          id,
          at,
          when: describeMoment(at),
          parts,
          sentence,
          short: describeParts(parts, true),
          text,
        },
      ];
    });
  }, [entries, library]);

  const takeAgain = (id: string | undefined = recent[0]?.id): boolean => {
    const entry = entries.find((candidate) => candidate.id === id);
    if (entry) void copy(entry.choice);
    return entry !== undefined;
  };

  const isOver = last?.state === "failed" && (last.work !== work || last.page !== page);
  const status: CopyStatus | null = isOver ? null : last;

  return {
    copy,
    copyText,
    preview,
    page: promptPage,
    status,
    failedText: status?.state === "failed" ? status.text : null,
    dismissFailure: () => setLast((now) => (now?.state === "failed" ? null : now)),
    recent,
    takeAgain,
    removeRecent: copyStore.clear,
    restoreRecent: copyStore.restore,
  };
}
