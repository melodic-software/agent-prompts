import type { RenderView, VocabDensity } from "../domain/types.ts";

interface SegmentedControlProps<T extends string> {
  readonly ariaLabel: string;
  readonly options: readonly (readonly [T, string])[];
  readonly value: T;
  readonly testId?: string;
  readonly onChange: (value: T) => void;
}

export function SegmentedControl<T extends string>(props: SegmentedControlProps<T>) {
  const { ariaLabel, options, value, testId, onChange } = props;
  return (
    <fieldset className="segmented" aria-label={ariaLabel} data-testid={testId}>
      {options.map(([option, label]) => (
        <button
          key={option}
          type="button"
          aria-pressed={value === option}
          onClick={() => onChange(option)}
        >
          {label}
        </button>
      ))}
    </fieldset>
  );
}

const RENDER_VIEWS: readonly (readonly [RenderView, string])[] = [
  ["rendered", "Rendered"],
  ["raw", "Raw"],
];

export function RenderViewToggle(props: {
  readonly value: RenderView;
  readonly testId?: string;
  readonly onChange: (mode: RenderView) => void;
}) {
  return <SegmentedControl ariaLabel="Markdown display mode" options={RENDER_VIEWS} {...props} />;
}

const DENSITIES: readonly (readonly [VocabDensity, string])[] = [
  ["cards", "Cards"],
  ["compact", "Compact"],
];

export function VocabDensityToggle(props: {
  readonly value: VocabDensity;
  readonly onChange: (density: VocabDensity) => void;
}) {
  return <SegmentedControl ariaLabel="List density" options={DENSITIES} {...props} />;
}
