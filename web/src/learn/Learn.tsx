import { useId, useMemo, useState } from "react";

import { SwitchLine } from "../controls/Switch.tsx";
import { chooseSubject } from "../domain/learning.ts";
import { useApp } from "../frame/AppContext.tsx";
import { changeAndFocus, PAGE_TITLE } from "../frame/focus.ts";
import { Icon } from "../look/Icon.tsx";
import { LearnMenu } from "./LearnMenu.tsx";
import type { Learner } from "./useLearner.ts";

const HEAD_LINK = ".learn[data-words] > :is(a, button)";

interface LearnProps {
  readonly learner: Learner;
  readonly name: string;
  readonly ids?: readonly string[];
  readonly hasWords?: boolean;
}

export function Learn({ learner, name, ids, hasWords = false }: LearnProps) {
  const { learning } = useApp();
  const { doc, mayShareOwn } = learner;
  const menuId = useId();
  const [isOpen, setOpen] = useState(false);
  const key = ids ? JSON.stringify(ids) : "";
  const subject = useMemo(
    () => chooseSubject(doc, key ? (JSON.parse(key) as readonly string[]) : undefined),
    [doc, key],
  );
  const questions = subject ? learning.questionsFor(subject) : [];
  const [main] = questions;
  if (!subject || !main) return null;
  const offer = learning.offer(main, subject, mayShareOwn);
  const cap = (
    <>
      <Icon name="learn" />
      {hasWords ? "Learn" : null}
    </>
  );
  const isLink = offer.kind === "link";
  return (
    <span className="learn" data-words={hasWords || undefined}>
      {isLink ? (
        <a
          href={offer.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Learn: ${name}`}
          title={`${main.label}: opens ${learning.service.name} in a new tab`}
        >
          {cap}
        </a>
      ) : null}
      <button
        type="button"
        popoverTarget={menuId}
        aria-label={isLink ? `More questions: ${name}` : `Learn: ${name}`}
        title={isLink ? "More questions" : "Questions to learn from"}
      >
        {isLink ? null : cap}
        <Icon name="down" />
      </button>
      <section
        id={menuId}
        className="menu learn-menu"
        popover="auto"
        aria-label={`Learn: ${name}`}
        onToggle={(event) => {
          if (event.target === event.currentTarget) setOpen(event.newState === "open");
        }}
      >
        {isOpen ? (
          <LearnMenu
            menuId={menuId}
            name={name}
            learner={learner}
            subject={subject}
            questions={questions}
          />
        ) : null}
      </section>
    </span>
  );
}

export function LearnHead(props: Pick<LearnProps, "learner" | "name">) {
  const { isOn, setOn } = useApp().learning;
  if (isOn) return <Learn {...props} hasWords />;
  return (
    <span className="learn-switch">
      <SwitchLine
        words="Learning links"
        on={false}
        onSwitch={() => changeAndFocus(() => setOn(true), HEAD_LINK, PAGE_TITLE)}
      />
    </span>
  );
}
