import { useCallback, useEffect, useState } from "react";

import { LEARNING, type LearningQuestion } from "../config.ts";
import {
  findService,
  type LearningOffer,
  type LearningSubject,
  offerLearning,
  questionsFor,
} from "../domain/learning.ts";
import { applyDocumentTheme, loadPrefs, type Prefs, savePrefs } from "./storage.ts";
import type { SayFn } from "./useMessages.ts";

/** How the page looks and answers. A choice is applied and saved at once. */
export function usePrefs(say: SayFn) {
  const [prefs, setPrefs] = useState(loadPrefs);
  const { themeMode } = prefs;

  useEffect(() => {
    applyDocumentTheme(themeMode);
    if (themeMode !== "system" || !window.matchMedia) return;
    const mql = window.matchMedia("(prefers-color-scheme: dark)");
    const listener = () => applyDocumentTheme("system");
    mql.addEventListener("change", listener);
    return () => mql.removeEventListener("change", listener);
  }, [themeMode]);

  const change = useCallback(
    (patch: Partial<Prefs>) => {
      const next = { ...prefs, ...patch };
      setPrefs(next);
      const result = savePrefs(next);
      if (!result.ok) say(result.error, "danger");
    },
    [prefs, say],
  );

  const service = findService(LEARNING, prefs.learningService);
  const learning = {
    isOn: prefs.learningOn,
    setOn: (on: boolean) => change({ learningOn: on }),
    service,
    services: LEARNING.services,
    setService: (id: string) => change({ learningService: id }),
    questionsFor: (subject: LearningSubject): readonly LearningQuestion[] =>
      prefs.learningOn ? questionsFor(LEARNING, service, subject) : [],
    offer: (
      question: LearningQuestion,
      subject: LearningSubject,
      mayShareOwn = false,
    ): LearningOffer => offerLearning({ service, question, subject, mayShareOwn }),
  };

  return {
    learning,
    themeMode,
    setThemeMode: (mode: Prefs["themeMode"]) => change({ themeMode: mode }),
    slashOpensSearch: prefs.slashOpensSearch,
    setSlashOpensSearch: (on: boolean) => change({ slashOpensSearch: on }),
  };
}
