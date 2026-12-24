import type { ComponentProps, ReactNode, RefObject } from "react";

import { Icon } from "./Icons.tsx";

interface SearchFieldProps {
  readonly id: string;
  readonly label: string;
  readonly placeholder: string;
  readonly value: string;
  readonly className?: string;
  readonly testId?: string;
  readonly inputRef?: RefObject<HTMLInputElement | null>;
  readonly inputProps?: Pick<
    ComponentProps<"input">,
    | "role"
    | "aria-expanded"
    | "aria-controls"
    | "aria-autocomplete"
    | "aria-activedescendant"
    | "onKeyDown"
  >;
  readonly children?: ReactNode;
  readonly onChange: (value: string) => void;
}

export function SearchField(props: SearchFieldProps) {
  const {
    id,
    label,
    placeholder,
    value,
    className,
    testId,
    inputRef,
    inputProps,
    children,
    onChange,
  } = props;
  return (
    <div className={className ? `search-wrap ${className}` : "search-wrap"}>
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <span className="search-icon">
        <Icon name="search" small />
      </span>
      <input
        {...inputProps}
        ref={inputRef}
        id={id}
        type="search"
        autoComplete="off"
        spellCheck={false}
        className="input"
        placeholder={placeholder}
        value={value}
        data-testid={testId}
        onChange={(e) => onChange(e.target.value)}
      />
      {children}
    </div>
  );
}
