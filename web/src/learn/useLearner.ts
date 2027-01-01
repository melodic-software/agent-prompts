import { useState } from "react";

import type { VocabDoc } from "../domain/types.ts";
import { useApp } from "../frame/AppContext.tsx";

export interface Learner {
  readonly doc: VocabDoc;
  readonly mayShareOwn: boolean;
  readonly agree: () => void;
}

export function useLearner(doc: VocabDoc): Learner {
  const { service } = useApp().learning;
  const [agreedFor, setAgreedFor] = useState("");
  return {
    doc,
    mayShareOwn: agreedFor === `${service.id} ${doc.slug}`,
    agree: () => setAgreedFor(`${service.id} ${doc.slug}`),
  };
}
