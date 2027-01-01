import { type ReactNode, useEffect, useId, useState } from "react";

import type { CopyRequest } from "../domain/copyChoice.ts";
import { Icon } from "../look/Icon.tsx";
import { CopyButton } from "./CopyButton.tsx";
import { Markdown } from "./Markdown.tsx";
import { Switch } from "./Switch.tsx";

const CARDS_PATH = "prompts/cards/README.md";

interface RowProps {
  readonly name: string;
  readonly purpose: string;
  readonly on: boolean;
  readonly onSwitch?: () => void;
  readonly href?: string;
  readonly text?: string;
  readonly background?: string;
  readonly copy?: CopyRequest;
  readonly isOpen?: boolean;
  readonly card?: string;
  readonly children?: ReactNode;
}

export function Row(props: RowProps) {
  const { name, purpose, on, onSwitch, href, text, background } = props;
  const { copy, isOpen = false, card, children } = props;
  const switchId = useId();
  const [open, setOpen] = useState(isOpen);
  useEffect(() => {
    if (isOpen) setOpen(true);
  }, [isOpen]);
  const why = (
    <span className="row-purpose" id={`${switchId}-purpose`}>
      {purpose}
    </span>
  );
  return (
    <div className="row" data-on={on || undefined} data-card={card}>
      {onSwitch ? (
        <Switch
          id={switchId}
          on={on}
          name={name}
          describedBy={`${switchId}-purpose`}
          onSwitch={onSwitch}
        />
      ) : null}
      {href ? (
        <span className="row-words">
          <a className="row-name" href={href}>
            {name}
          </a>
          {why}
        </span>
      ) : (
        <label className="row-words" htmlFor={switchId}>
          <span className="row-name">{name}</span>
          {why}
        </label>
      )}
      <span className="row-controls">
        {children}
        {copy ? <CopyButton name={name} request={copy} /> : null}
        {text ? (
          <button
            type="button"
            className="icon-button"
            aria-expanded={open}
            aria-label={`Read ${name}`}
            title={`Read ${name}`}
            onClick={() => setOpen(!open)}
          >
            <Icon name="down" />
          </button>
        ) : null}
      </span>
      {text && open ? <Markdown content={text} headingOffset={2} /> : null}
      {background && open ? (
        <Markdown content={`Background: ${background}`} path={CARDS_PATH} />
      ) : null}
    </div>
  );
}
