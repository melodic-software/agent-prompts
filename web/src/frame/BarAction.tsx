import type { ComponentProps } from "react";

import { Icon } from "../look/Icon.tsx";
import type { IconName } from "../look/iconPaths.ts";

type ButtonProps = Omit<ComponentProps<"button">, "popoverTarget" | "popoverTargetAction">;

interface BarActionProps extends ButtonProps {
  readonly icon: IconName;
  readonly label: string;
  readonly className: "menu-item menu-entry" | "quiet-button";
  readonly opens?: string | undefined;
  readonly closes?: string | undefined;
}

export function BarAction(props: BarActionProps) {
  const { icon, label, className, opens, closes, ...button } = props;
  return (
    <button
      type="button"
      className={className}
      title={className === "quiet-button" ? label : undefined}
      {...button}
      popoverTarget={closes ?? opens}
      popoverTargetAction={closes ? "hide" : undefined}
    >
      <Icon name={icon} />
      <span>{label}</span>
    </button>
  );
}
