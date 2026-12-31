import { useState } from "react";

import type { AssignmentChoice } from "../domain/copyChoice.ts";
import type { TickedTerms } from "../domain/types.ts";
import { resolveVocabDocs } from "../domain/vocabulary.ts";
import { useApp } from "../frame/AppContext.tsx";
import { Dialog } from "../frame/Dialog.tsx";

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

const FIRST: Pick<AssignmentChoice, "work" | "tracker" | "design"> = {
  work: "audit-and-plan",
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
    void copies.copy({
      kind: "assignment",
      slugs,
      ...(terms ? { terms } : {}),
      ...answers,
    });
  };
  return (
    <Dialog
      title="Assignment"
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
          value={answers.work}
          answers={[
            ["audit-and-plan", "Check the project and make a plan"],
            ["end-to-end-waves", "Check, plan and do the work"],
          ]}
          onChange={(work) => patch({ work })}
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
