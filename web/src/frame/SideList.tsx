import { useLayoutEffect, useRef } from "react";

import { Icon } from "../look/Icon.tsx";
import type { Look } from "../look/look.ts";

export interface Entry {
  readonly label: string;
  readonly href: string;
  readonly look?: Look;
  /** At the right: a number. */
  readonly note?: string;
  readonly current?: boolean;
  readonly on?: boolean;
  readonly inside?: readonly Entry[];
  /** A place inside the open text. Narrow windows list these apart, under "Jump to section". */
  readonly isSection?: boolean;
}

export interface EntryGroup {
  readonly title: string;
  readonly look?: Look;
  readonly items: readonly Entry[];
}

interface SideListProps {
  readonly label: string;
  readonly groups: readonly EntryGroup[];
  readonly action?: { readonly label: string; readonly run: () => void };
}

const scrolledTo = new Map<string, number>();

const EDGE = 24;
const STEP = "\xa0\xa0\xa0";

function Entries({ items }: { readonly items: readonly Entry[] }) {
  return (
    <ul>
      {items.map(({ label, href, look, note, current, on, inside = [], isSection }) => (
        <li key={href} data-hue={look?.hue}>
          <a href={href} aria-current={current ? (isSection ? "location" : "page") : undefined}>
            {look ? <Icon name={look.icon} /> : null}
            <span>{label}</span>
            {on ? <small className="is-on">on</small> : null}
            {note ? <small>{note}</small> : null}
          </a>
          {inside.length > 0 ? <Entries items={inside} /> : null}
        </li>
      ))}
    </ul>
  );
}

interface FlatEntry extends Entry {
  readonly depth: number;
}

const flatten = (items: readonly Entry[], depth = 0): readonly FlatEntry[] =>
  items.flatMap((item) => [{ ...item, depth }, ...flatten(item.inside ?? [], depth + 1)]);

const indent = ({ label, depth }: FlatEntry, base = 0) =>
  `${STEP.repeat(Math.max(0, depth - base))}${label}`;

/** Scrolls a list of its own so far that its current entry can be seen. */
export function showCurrent(list: HTMLElement | null): void {
  const entry = Array.from(list?.querySelectorAll<HTMLElement>("[aria-current]") ?? []).at(-1);
  if (!list || !entry) return;
  const box = list.getBoundingClientRect();
  const { top, bottom } = entry.getBoundingClientRect();
  const hiddenBelow = Number.parseFloat(getComputedStyle(list).paddingBottom);
  if (top < box.top + EDGE || bottom > box.bottom - hiddenBelow) {
    list.scrollTop += top - box.top - box.height / 3;
  }
}

function open(href: string): void {
  window.location.hash = href;
}

function SideSelect({ label, groups, action }: SideListProps) {
  const flat = groups.map(({ title, items }) => ({ title, items: flatten(items) }));
  const all = flat.flatMap(({ items }) => items);
  const current = all.findLast((item) => item.current && !item.isSection)?.href ?? "";
  const sections = all.filter(({ isSection }) => isSection);
  const base = Math.min(...sections.map(({ depth }) => depth));
  return (
    <nav className="side-select" aria-label={`${label}, choice`}>
      <select aria-label={label} value={current} onChange={(event) => open(event.target.value)}>
        {current ? null : <option value="">{label}</option>}
        {flat.map(({ title, items }) => (
          <optgroup key={title} label={title || label}>
            {items
              .filter(({ isSection }) => !isSection)
              .map((item) => (
                <option key={item.href} value={item.href}>
                  {indent(item)}
                </option>
              ))}
          </optgroup>
        ))}
      </select>
      {action ? (
        <button type="button" className="text-button" onClick={action.run}>
          <Icon name="plus" />
          {action.label}
        </button>
      ) : null}
      {sections.length > 0 ? (
        <select
          className="jump"
          aria-label="Jump to section"
          value=""
          onChange={(event) => open(event.target.value)}
        >
          <option value="">Jump to section</option>
          {sections.map((item) => (
            <option key={item.href} value={item.href}>
              {indent(item, base)}
            </option>
          ))}
        </select>
      ) : null}
    </nav>
  );
}

/** The list of a tab: beside the page on a wide window, native choices above it on a narrow one. */
export function SideList(props: SideListProps) {
  const { label, groups, action } = props;
  const ref = useRef<HTMLElement>(null);
  const current = groups
    .flatMap(({ items }) => flatten(items))
    .findLast((item) => item.current)?.href;

  useLayoutEffect(() => {
    if (ref.current) ref.current.scrollTop = scrolledTo.get(label) ?? 0;
  }, [label]);

  useLayoutEffect(() => {
    if (current) showCurrent(ref.current);
  }, [current]);

  return (
    <>
      <nav
        ref={ref}
        className="side-list"
        aria-label={label}
        onScroll={(event) => scrolledTo.set(label, event.currentTarget.scrollTop)}
      >
        {groups.map(({ title, look, items }) => (
          <section key={title} data-hue={look?.hue} data-group={title ? "" : undefined}>
            {title ? (
              <h2>
                {look ? <Icon name={look.icon} /> : null}
                {title}
              </h2>
            ) : null}
            <Entries items={items} />
          </section>
        ))}
        {action ? (
          <button type="button" className="text-button" onClick={action.run}>
            <Icon name="plus" />
            {action.label}
          </button>
        ) : null}
      </nav>
      <SideSelect {...props} />
    </>
  );
}
