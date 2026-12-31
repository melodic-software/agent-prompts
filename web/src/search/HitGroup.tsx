import type { ReactNode } from "react";

import { Icon } from "../look/Icon.tsx";
import type { Look } from "../look/look.ts";

interface HitGroupProps {
  readonly look: Look;
  readonly title: string;
  readonly count?: number;
  readonly tools?: ReactNode;
  readonly children: ReactNode;
}

/** Results of one kind under the pale head of that kind. */
export function HitGroup({ look, title, count, tools, children }: HitGroupProps) {
  return (
    <section className="hit-group" data-hue={look.hue}>
      <header>
        <Icon name={look.icon} />
        <h3>{title}</h3>
        {count === undefined ? null : <small>{count}</small>}
        {tools}
      </header>
      <ul>{children}</ul>
    </section>
  );
}
