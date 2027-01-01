import type { CSSProperties, ReactNode } from "react";

import { InlineCode } from "../controls/InlineCode.tsx";
import { href } from "../domain/addresses.ts";
import { Cluster } from "../look/Cluster.tsx";
import { Icon } from "../look/Icon.tsx";
import { useApp } from "./AppContext.tsx";
import { placeOf } from "./places.ts";

interface PageHeadProps {
  readonly title: string;
  readonly lead?: ReactNode;
  readonly actions?: ReactNode;
}

const at = (name: "--i" | "--n", value: number) => ({ [name]: value }) as CSSProperties;

export function PageHead({ title, lead, actions }: PageHeadProps) {
  const { look, path } = placeOf(useApp().route);
  return (
    <div className="nest" style={at("--n", path.length)} data-hue={look.hue}>
      {path.length > 0 ? (
        <nav className="layers" aria-label="Where you are">
          <ol>
            {path.map(({ label, route, look: outer, hues }, index) => (
              <li key={label} style={at("--i", index)} data-hue={outer.hue} data-level={index}>
                <a href={href(route)}>
                  {hues ? <Cluster hues={hues} /> : <Icon name={outer.icon} />}
                  <span>{label}</span>
                </a>
              </li>
            ))}
          </ol>
        </nav>
      ) : null}
      <header className="head" data-top={path.length === 0 || undefined}>
        {path.at(-1)?.look.icon === look.icon ? null : (
          <span className="head-icon">
            <Icon name={look.icon} />
          </span>
        )}
        <div className="head-words">
          <h1 tabIndex={-1}>{title}</h1>
          {lead ? (
            <p className="lead">{typeof lead === "string" ? <InlineCode text={lead} /> : lead}</p>
          ) : null}
        </div>
        {actions ? <div className="head-actions">{actions}</div> : null}
      </header>
    </div>
  );
}
