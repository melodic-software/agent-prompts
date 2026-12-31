import { Fragment, type ReactNode, type RefObject, useLayoutEffect, useRef, useState } from "react";

import { type BarPart, listBarParts, shortenForPhone, shortenParts } from "../domain/barParts.ts";
import type { CopyPart } from "../domain/copyParts.ts";
import { Icon } from "../look/Icon.tsx";
import { PartIcon } from "./PartsList.tsx";
import { signOf } from "./partSigns.ts";

export const PARTS_SHEET = "all-parts";

const SEPARATOR = " · ";
const CHEVRON = 20;
const CHIP = 18;
const CHIP_ICON = 18;

function useWidth(ref: RefObject<HTMLElement | null>): number {
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;
    const measure = () => {
      const { paddingLeft, paddingRight } = getComputedStyle(element);
      setWidth(
        element.clientWidth - Number.parseFloat(paddingLeft) - Number.parseFloat(paddingRight),
      );
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref]);
  return width;
}

interface ShortWord extends Pick<BarPart, "id" | "tone"> {
  readonly word: string;
}

function toneOf(part: CopyPart): BarPart["tone"] {
  const tones = listBarParts([part]).map(({ tone }) => tone);
  if (tones.includes("warn")) return "warn";
  return tones.length > 0 && tones.every((tone) => tone === "muted") ? "muted" : "normal";
}

function toShortWords(words: string, parts: readonly CopyPart[]): readonly ShortWord[] {
  const known = new Map(parts.map((part) => [shortenParts([part]), part]));
  return words.split(SEPARATOR).map((word) => {
    const part = known.get(word);
    return { word, id: part?.kind ?? word, tone: part ? toneOf(part) : "normal" };
  });
}

function ShortWords({ words }: { readonly words: readonly ShortWord[] }) {
  return words.map(({ word, id, tone }, place) => (
    <Fragment key={word}>
      {place > 0 ? " " : null}
      <span className="part" data-tone={tone} data-hue={signOf(id, tone).hue}>
        <PartIcon id={id} tone={tone} />
        <span className="part-word">{word}</span>
      </span>
    </Fragment>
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
      {hint ? <span className="muted">{hint}</span> : null}
      {isLong ? longForm : null}
      {parts && !isLong ? (
        <button type="button" className="parts-short" popoverTarget={PARTS_SHEET}>
          <ShortWords words={toShortWords(shortenParts(parts), parts)} />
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
  const measureChips = (text: string, all: readonly CopyPart[]) =>
    toShortWords(text, all).reduce(
      (sum, { word, id, tone }) =>
        sum + measure(word) + CHIP + (signOf(id, tone).icon ? CHIP_ICON : 0),
      0,
    );
  const shown =
    parts && parts.length > 0
      ? toShortWords(
          shortenForPhone(parts, (text) => measureChips(text, parts) <= width - CHEVRON),
          parts,
        )
      : null;
  return (
    <button ref={ref} type="button" className="parts-short" popoverTarget={PARTS_SHEET}>
      <span className="parts-words">{shown ? <ShortWords words={shown} /> : words}</span>
      <Icon name="up" />
    </button>
  );
}
