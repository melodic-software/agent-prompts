import { useState } from "react";

import type { AssignmentChoice } from "../domain/copyChoice.ts";
import { ASSIGNMENT_PURPOSES, findAssignmentPurpose } from "../domain/purposes.ts";
import type { TickedTerms } from "../domain/types.ts";
import { resolveVocabDocs } from "../domain/vocabulary.ts";
import { useApp } from "../frame/AppContext.tsx";
import { Dialog } from "../frame/Dialog.tsx";
import { KIND } from "../look/look.ts";

interface QuestionProps<T extends string> {
  readonly question: string;
  readonly value: T;
  readonly answers: readonly (readonly [value: T, words: string])[];
  readonly onChange: (value: T) => void;
}

function Question<T extends string>({ question, value, answers, onChange }: QuestionProps<T>) {
  return (
    <fieldset className="question">
      <legend>{question}</legend>
      {answers.map(([answer, words]) => (
        <label key={answer} className="choice">
          <input
            type="radio"
            name={question}
            checked={answer === value}
            onChange={() => onChange(answer)}
          />
          {words}
        </label>
      ))}
    </fieldset>
  );
}

const FIRST: Pick<AssignmentChoice, "purpose" | "tracker" | "design"> = {
  purpose: findAssignmentPurpose(undefined).id,
  tracker: "issue-tracker",
  design: "align-brownfield",
};

interface AssignmentWindowProps {
  readonly slugs: readonly string[];
  readonly terms?: TickedTerms | undefined;
}

/** The order to check a project against the terms of some lists. */
export function AssignmentWindow({ slugs, terms }: AssignmentWindowProps) {
  const { copies, vocab, closeWindow } = useApp();
  const [answers, setAnswers] = useState(FIRST);
  const patch = (change: Partial<typeof FIRST>) => setAnswers({ ...answers, ...change });
  const take = () => {
    closeWindow();
    void copies.copy({ kind: "assignment", slugs, ...(terms ? { terms } : {}), ...answers });
  };
  return (
    <Dialog
      title="Assignment"
      sign={KIND.vocabulary}
      main={{ label: "Copy assignment", run: take, isCopy: true }}
      onClose={closeWindow}
    >
      <div className="window-body">
        <p className="muted">
          {resolveVocabDocs(vocab.allVocabs, slugs)
            .map(({ title }) => title)
            .join(", ")}
        </p>
        <Question
          question="What should the agent do?"
          value={answers.purpose}
          answers={ASSIGNMENT_PURPOSES.map(({ id, label, about }) => [id, `${label}: ${about}`])}
          onChange={(purpose) => patch({ purpose })}
        />
        <Question
          question="Where does it keep the list of work?"
          value={answers.tracker}
          answers={[
            ["issue-tracker", "As issues in the repository"],
            ["local-json", "In a file"],
            ["chat-checklist", "In the chat"],
          ]}
          onChange={(tracker) => patch({ tracker })}
        />
        <Question
          question="What about the present design?"
          value={answers.design}
          answers={[
            ["align-brownfield", "Keep it and fit in"],
            ["challenge-greenfield", "Question it"],
          ]}
          onChange={(design) => patch({ design })}
        />
      </div>
    </Dialog>
  );
}
