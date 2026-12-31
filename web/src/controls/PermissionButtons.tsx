import type { ReactNode } from "react";

import { describePermission, PERMISSIONS } from "../domain/permission.ts";
import type { DeliveryMode, ProfileDelivery } from "../domain/types.ts";
import { Icon } from "../look/Icon.tsx";
import type { IconName } from "../look/iconPaths.ts";

const SIGNS: Readonly<Record<DeliveryMode, IconName>> = {
  "read-only": "eye",
  "ask-before-commit": "commit",
  "ask-before-merge": "merge",
  "end-to-end": "warn",
};

type PermissionButtonsProps = {
  readonly allowed?: readonly DeliveryMode[];
  readonly note?: ReactNode;
} & (
  | {
      readonly withPromptDefault?: false;
      readonly value: DeliveryMode;
      readonly onChange: (mode: DeliveryMode) => void;
    }
  | {
      readonly withPromptDefault: true;
      readonly value: ProfileDelivery;
      readonly onChange: (mode: ProfileDelivery) => void;
    }
);

/** What the agent may do, as one row of segments in the order of freedom. No arrow key and no letter changes it. */
export function PermissionButtons(props: PermissionButtonsProps) {
  const { value, allowed, note } = props;
  const isAllowed = (mode: DeliveryMode) => !allowed || allowed.includes(mode);
  const meaning = PERMISSIONS.find(({ mode }) => mode === value)?.meaning;
  const onlyReads = allowed?.length === 1 && allowed[0] === "read-only";
  return (
    <fieldset className="permission" aria-label="The agent may">
      <span className="permission-name" aria-hidden="true">
        The agent may
      </span>
      <span className="segments">
        {props.withPromptDefault ? (
          <button
            type="button"
            aria-pressed={value === "prompt-default"}
            onClick={() => props.onChange("prompt-default")}
          >
            <Icon name="prompt" />
            {describePermission("prompt-default")}
          </button>
        ) : null}
        {PERMISSIONS.map(({ mode, label }) => (
          <button
            key={mode}
            type="button"
            data-value={mode}
            aria-pressed={value === mode}
            disabled={!isAllowed(mode)}
            onClick={() => props.onChange(mode)}
          >
            <Icon name={SIGNS[mode]} />
            {label}
          </button>
        ))}
      </span>
      <span className="permission-meaning">
        {onlyReads ? "This prompt only reads." : meaning} {note}
      </span>
    </fieldset>
  );
}
