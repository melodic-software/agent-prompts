import { useId } from "react";

interface SwitchProps {
  readonly on: boolean;
  readonly onSwitch: () => void;
  readonly name?: string;
  readonly id?: string;
  readonly describedBy?: string;
  readonly isMixed?: boolean;
}

export function Switch({ on, onSwitch, name, id, describedBy, isMixed = false }: SwitchProps) {
  return (
    <input
      type="checkbox"
      role="switch"
      className="switch"
      id={id}
      checked={on}
      aria-checked={on}
      aria-label={name}
      aria-describedby={describedBy}
      ref={(element) => {
        if (element) element.indeterminate = isMixed && !on;
      }}
      onChange={onSwitch}
    />
  );
}

/** A switch with visible words, as in the bar of a list and of the rules. */
export function SwitchLine({ words, ...how }: { readonly words: string } & SwitchProps) {
  const id = useId();
  return (
    <label className="switch-line" htmlFor={id}>
      <Switch {...how} id={id} />
      {words}
    </label>
  );
}
