import { useEffect } from "react";

import { LEARNING, type LearningQuestion } from "../config.ts";
import {
  findService,
  type LearningOffer,
  type LearningSubject,
  offerLearning,
  questionsFor,
} from "../domain/learning.ts";
import { applyDocumentTheme, PREFS_KEY, type Prefs, readPrefs } from "./storage.ts";
import type { SayFn } from "./useMessages.ts";
import { useStoredValue } from "./useStoredValue.ts";

export function usePrefs(say: SayFn) {
  const [prefs, changePrefs] = useStoredValue(PREFS_KEY, readPrefs);
  const { themeMode } = prefs;

  useEffect(() => {
    applyDocumentTheme(themeMode);
    if (themeMode !== "system" || !window.matchMedia) return;
    const mql = window.matchMedia("(prefers-color-scheme: dark)");
    const listener = () => applyDocumentTheme("system");
    mql.addEventListener("change", listener);
    return () => mql.removeEventListener("change", listener);
  }, [themeMode]);

  function change(patch: Partial<Prefs>) {
    const result = changePrefs((saved) => ({ ...saved, ...patch }));
    if (!result.ok) say(result.error, "danger");
  }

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
