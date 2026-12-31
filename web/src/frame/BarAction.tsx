import type { ComponentProps } from "react";

import { Icon } from "../look/Icon.tsx";
import type { IconName } from "../look/iconPaths.ts";

interface BarActionProps extends ComponentProps<"button"> {
  readonly icon: IconName;
  readonly label: string;
  readonly className: "menu-item menu-entry" | "quiet-button";
}

export function BarAction({ icon, label, className, ...button }: BarActionProps) {
  return (
    <button
      type="button"
      className={className}
      title={className === "quiet-button" ? label : undefined}
      {...button}
    >
      <Icon name={icon} />
      <span>{label}</span>
    </button>
  );
}
