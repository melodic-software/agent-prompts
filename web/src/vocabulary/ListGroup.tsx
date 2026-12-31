import type { ReactNode } from "react";

import { Icon } from "../look/Icon.tsx";
import type { Look } from "../look/look.ts";

interface ListGroupProps {
  readonly hue: Look["hue"];
  readonly icon?: Look["icon"];
  readonly name?: string | undefined;
  readonly tools?: ReactNode;
  readonly children: ReactNode;
}

export function ListGroup({ hue, icon, name, tools, children }: ListGroupProps) {
  return (
    <section className="list-group" data-hue={hue}>
      {name ? (
        <header>
          {icon ? <Icon name={icon} /> : null}
          <h2>{name}</h2>
          {tools}
        </header>
      ) : null}
      <div>{children}</div>
    </section>
  );
}
