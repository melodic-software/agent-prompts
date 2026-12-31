const SOLID_LIGHTNESS = 0.52;
const TINT_LIGHTNESS = 0.868;
const TINT_FACTOR = 1.55;

/** OKLCH to linear sRGB (Ottosson 2020). A value outside 0 to 1 cannot be shown. */
export function toLinear(lightness: number, chroma: number, hue: number): readonly number[] {
  const angle = (hue * Math.PI) / 180;
  const a = chroma * Math.cos(angle);
  const b = chroma * Math.sin(angle);
  const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}

function mostChroma(lightness: number, hue: number): number {
  let low = 0;
  let high = 0.4;
  for (let i = 0; i < 20; i++) {
    const middle = (low + high) / 2;
    if (toLinear(lightness, middle, hue).every((v) => v >= 0 && v <= 1)) low = middle;
    else high = middle;
  }
  return low;
}

export interface Tone {
  readonly hue: number;
  /** Chroma of tints. */
  readonly tint: number;
  /** Chroma of strong color. */
  readonly strong: number;
}

export function toneOf(hue: number): Tone {
  const limit = 0.05 + 0.018 * Math.exp(-(((hue - 112) / 45) ** 2));
  return {
    hue,
    tint: Math.min(limit, mostChroma(TINT_LIGHTNESS, hue) / TINT_FACTOR),
    strong: Math.min(0.19, mostChroma(SOLID_LIGHTNESS, hue) * 0.985),
  };
}

const turn = (degrees: number) => ((degrees % 360) + 360) % 360;

/** The hue in the middle of the shorter way between two others. */
export function between(a: number, b: number): number {
  const way = turn(b - a);
  return turn(a + (way > 180 ? way - 360 : way) / 2);
}

/** The middle of the widest free space inside the stretch that these hues cover; what they have stays as it is. */
export function freeHue(taken: readonly number[]): number | undefined {
  const round = [...new Set(taken.map(turn))].sort((a, b) => a - b);
  const gaps = round.map((from, i) => {
    const to = round[(i + 1) % round.length] ?? from;
    return { from, width: turn(to - from) };
  });
  const [, inside] = gaps.sort((a, b) => b.width - a.width);
  return inside ? turn(inside.from + inside.width / 2) : undefined;
}
