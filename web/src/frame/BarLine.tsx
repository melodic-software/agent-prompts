import { type ReactNode, type RefObject, useLayoutEffect, useRef, useState } from "react";

import { Icon } from "../controls/Icons.tsx";
import { listBarParts, shortenForPhone, shortenParts } from "../domain/barParts.ts";
import type { CopyPart } from "../domain/copyParts.ts";

export const PARTS_SHEET = "all-parts";

const SEPARATOR = " · ";
const CHEVRON = 24;

function useWidth(ref: RefObject<HTMLElement | null>): number {
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;
    const measure = () => setWidth(element.clientWidth);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref]);
  return width;
}

function ShortWords({
  words,
  parts,
}: {
  readonly words: string;
  readonly parts: readonly CopyPart[];
}) {
  const warnings = parts
    .filter((part) => listBarParts([part]).some(({ tone }) => tone === "warn"))
    .map((part) => shortenParts([part]));
  return words.split(SEPARATOR).map((word, place) => (
    <span key={word}>
      {place > 0 ? SEPARATOR : null}
      <span className={warnings.includes(word) ? "warn" : undefined}>{word}</span>
    </span>
  ));
}

interface BarLineProps {
  readonly name: string;
  readonly hint?: string | undefined;
  readonly parts: readonly CopyPart[] | null;
  readonly measureKey: string;
  readonly longForm: ReactNode;
  readonly children: ReactNode;
}

/** The first line on a wide window: all parts by name while they fit, else one button that opens the list of them. */
export function BarLine(props: BarLineProps) {
  const { name, hint, parts, measureKey, longForm, children } = props;
  const ref = useRef<HTMLDivElement>(null);
  const width = useWidth(ref);
  const [needed, setNeeded] = useState({ key: "", width: 0 });
  const isLong = needed.key !== measureKey || needed.width <= width;
  useLayoutEffect(() => {
    const line = ref.current;
    const [first, last] = [line?.firstElementChild, line?.lastElementChild];
    if (!isLong || !first || !last) return;
    const space = Math.ceil(
      last.getBoundingClientRect().right - first.getBoundingClientRect().left,
    );
    if (needed.key !== measureKey || needed.width !== space) {
      setNeeded({ key: measureKey, width: space });
    }
  });
  return (
    <div ref={ref} className="bar-now" data-long={isLong || undefined}>
      <strong className="bar-name" title={name}>
        {name}
      </strong>
      {hint ? <span>{hint}</span> : null}
      {isLong ? longForm : null}
      {parts && !isLong ? (
        <button type="button" className="parts-short" popoverTarget={PARTS_SHEET}>
          <ShortWords words={shortenParts(parts)} parts={parts} />
          <Icon name="up" />
        </button>
      ) : null}
      {children}
    </div>
  );
}

function measureWith(element: HTMLElement | null): (words: string) => number {
  const context = document.createElement("canvas").getContext("2d");
  if (!context || !element) return () => 0;
  context.font = getComputedStyle(element).font;
  return (words) => context.measureText(words).width;
}

interface PhoneLineProps {
  readonly parts: readonly CopyPart[] | null;
  readonly words: string;
}

/** The first line on a phone: what matters most first, and the sheet with everything else behind it. */
export function PhoneLine({ parts, words }: PhoneLineProps) {
  const ref = useRef<HTMLButtonElement>(null);
  const width = useWidth(ref);
  const [measure, setMeasure] = useState<(words: string) => number>(() => () => 0);
  useLayoutEffect(() => setMeasure(() => measureWith(ref.current)), []);
  const shown =
    parts && parts.length > 0
      ? shortenForPhone(parts, (text) => measure(text) <= width - CHEVRON)
      : words;
  return (
    <button ref={ref} type="button" className="parts-short" popoverTarget={PARTS_SHEET}>
      <span className="parts-words">
        <ShortWords words={shown} parts={parts ?? []} />
      </span>
      <Icon name="up" />
    </button>
  );
}
