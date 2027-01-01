import { type KeyboardEvent, type ReactNode, useId, useMemo, useState } from "react";

import { SwitchLine } from "../controls/Switch.tsx";
import { chooseSubject } from "../domain/learning.ts";
import { useApp } from "../frame/AppContext.tsx";
import { changeAndFocus, PAGE_TITLE } from "../frame/focus.ts";
import { Icon } from "../look/Icon.tsx";
import { LearnMenu } from "./LearnMenu.tsx";
import type { Learner } from "./useLearner.ts";

const HEAD_LINK = ".learn[data-words] > :is(a, button)";

function openQuestions(event: KeyboardEvent<HTMLElement>): void {
  const button = event.currentTarget.nextElementSibling;
  if (event.key !== "ArrowDown" || !(button instanceof HTMLButtonElement)) return;
  event.preventDefault();
  button.focus();
  button.click();
}

interface LearnProps {
  readonly learner: Learner;
  readonly name: string;
  readonly ids?: readonly string[];
  readonly hasWords?: boolean;
}

interface MenuButtonProps {
  readonly menuId: string;
  readonly name: string;
  readonly besideLink: boolean;
  readonly hasWords: boolean;
  readonly children: ReactNode;
}

function MenuButton({ menuId, name, besideLink, hasWords, children }: MenuButtonProps) {
  return (
    <button
      type="button"
      tabIndex={besideLink && !hasWords ? -1 : undefined}
      popoverTarget={menuId}
      aria-label={besideLink ? `More questions: ${name}` : `Learn: ${name}`}
      title={besideLink ? "More questions" : "Questions to learn from"}
    >
      {children}
      <Icon name="down" />
    </button>
  );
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
          aria-keyshortcuts={hasWords ? undefined : "ArrowDown"}
          onKeyDown={hasWords ? undefined : openQuestions}
        >
          {cap}
        </a>
      ) : null}
      <MenuButton menuId={menuId} name={name} besideLink={isLink} hasWords={hasWords}>
        {isLink ? null : cap}
      </MenuButton>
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
