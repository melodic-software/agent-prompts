import type { LearningQuestion } from "../config.ts";
import { SwitchLine } from "../controls/Switch.tsx";
import { type LearningOffer, type LearningSubject, writeQuestion } from "../domain/learning.ts";
import { useApp } from "../frame/AppContext.tsx";
import { changeAndFocus, PAGE_TITLE } from "../frame/focus.ts";
import { Icon } from "../look/Icon.tsx";
import type { Learner } from "./useLearner.ts";

const LEARN_SWITCH = ".learn-switch input";
const FIRST_LINK = ".learn-menu:popover-open :is(a, summary)";

function LongQuestion({
  question,
  offer,
}: {
  readonly question: LearningQuestion;
  readonly offer: Extract<LearningOffer, { readonly kind: "too-long" }>;
}) {
  const { service } = useApp().learning;
  const steps = new Map(offer.steps.map(({ href, title }) => [href, title]));
  return (
    <details name="learn-question">
      <summary className="menu-item">
        {question.label} <Icon name="down" />
        <small>{question.about}</small>
      </summary>
      <p>
        {offer.notice} {steps.size > 0 ? "Open one part after the other, or copy" : "Copy"} the
        question and paste it into{" "}
        <a href={offer.start} target="_blank" rel="noopener noreferrer">
          {service.name}
        </a>
        .
      </p>
      <ol>
        {Array.from(steps, ([href, title]) => (
          <li key={href}>
            <a className="menu-item" href={href} target="_blank" rel="noopener noreferrer">
              {title}
            </a>
          </li>
        ))}
      </ol>
    </details>
  );
}

interface QuestionProps {
  readonly question: LearningQuestion;
  readonly offer: LearningOffer;
}

function Question({ question, offer }: QuestionProps) {
  if (offer.kind === "too-long") return <LongQuestion question={question} offer={offer} />;
  const words = (
    <>
      {question.label}
      <small>{question.about}</small>
    </>
  );
  return offer.kind === "link" ? (
    <a className="menu-item" href={offer.href} target="_blank" rel="noopener noreferrer">
      {words}
    </a>
  ) : (
    <span className="menu-item">{words}</span>
  );
}

interface LearnMenuProps {
  readonly menuId: string;
  readonly name: string;
  readonly learner: Learner;
  readonly subject: LearningSubject;
  readonly questions: readonly LearningQuestion[];
}

export function LearnMenu({ menuId, name, learner, subject, questions }: LearnMenuProps) {
  const { learning, copies, say } = useApp();
  const { service, setOn } = learning;
  const offers = questions.map((question) => ({
    question,
    offer: learning.offer(question, subject, learner.mayShareOwn),
  }));
  const asked = offers.find(({ offer }) => offer.kind === "ask-first")?.offer;
  function hide() {
    changeAndFocus(() => setOn(false), LEARN_SWITCH, PAGE_TITLE);
    say("Learning links are off. The switch at the top of a list brings them back");
  }
  return (
    <>
      <p className="learn-name">
        <Icon name="learn" />
        <strong>{name}</strong>
      </p>
      {asked?.kind === "ask-first" ? (
        <div className="learn-ask">
          <p>{asked.notice}</p>
          <button
            type="button"
            className="button"
            onClick={() => changeAndFocus(learner.agree, FIRST_LINK)}
          >
            Show the links
          </button>
        </div>
      ) : null}
      <ul>
        {offers.map(({ question, offer }) => (
          <li key={question.id}>
            <Question question={question} offer={offer} />
            <button
              type="button"
              className="icon-button"
              aria-label={`Copy the question “${question.label}”`}
              title="Copy the question"
              popoverTarget={menuId}
              popoverTargetAction="hide"
              onClick={() =>
                void copies.copyText(
                  writeQuestion(question, subject),
                  `Copied the question “${question.label}” about “${name}”`,
                )
              }
            >
              <Icon name="copy" />
            </button>
          </li>
        ))}
      </ul>
      <div className="learn-foot">
        <p>Links open {service.name} in a new tab.</p>
        <SwitchLine words="Learning links" on onSwitch={hide} />
        <p>Off also takes them out of what you copy for an agent.</p>
      </div>
    </>
  );
}
