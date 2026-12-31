import type { ReactNode } from "react";

import { Cluster } from "../look/Cluster.tsx";
import { Icon } from "../look/Icon.tsx";
import type { Look } from "../look/look.ts";

interface GroupLook {
  readonly name: string;
  readonly look: Look;
  readonly hues?: readonly string[];
  readonly href?: string | undefined;
}

interface GroupNameProps {
  readonly group: GroupLook;
  readonly count: number;
  readonly level: 2 | 3;
}

function GroupName({ group, count, level }: GroupNameProps) {
  const { name, look, hues, href } = group;
  const Heading = level === 2 ? "h2" : "h3";
  return (
    <header>
      {hues ? <Cluster hues={hues} /> : <Icon name={look.icon} />}
      <Heading>{href ? <a href={href}>{name}</a> : name}</Heading>
      <small>{count}</small>
    </header>
  );
}

interface CollectionBandProps {
  readonly group?: GroupLook | undefined;
  readonly count: number;
  readonly children: ReactNode;
}

/** A group of a collection: its name on the color of its place, and what is in it on white beside it. */
export function CollectionBand({ group, count, children }: CollectionBandProps) {
  return (
    <section className="collection-band" data-hue={group?.look.hue} aria-label={group?.name}>
      {group ? <GroupName group={group} count={count} level={2} /> : null}
      <div className="collection-things">{children}</div>
    </section>
  );
}

/** A smaller group in the box of a wider one. */
export function CollectionBox({
  group,
  count,
  children,
}: CollectionBandProps & { readonly group: GroupLook }) {
  return (
    <section className="collection-box" data-hue={group.look.hue} aria-label={group.name}>
      <GroupName group={group} count={count} level={3} />
      {children}
    </section>
  );
}
