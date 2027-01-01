import type { ParamSpec } from "./types.ts";

type Written = Pick<ParamSpec, "name" | "default" | "allowed">;
type Kind = Pick<ParamSpec, "kind" | "options" | "presets">;

const VIEWPORT_PRESETS = ["mobile,desktop", "375,1440", "375,768,1440"];
const LONG_DEFAULT = 40;

function classifyChoices(options: readonly string[]): Kind {
  if (options.some((option) => option.includes("<") || option === "custom")) {
    const presets = options.filter((option) => option !== "custom" && !/<[^>]+>/.test(option));
    return { kind: "hybrid", options: [], presets };
  }
  return { kind: options.length <= 3 ? "segmented" : "select", options, presets: [] };
}

function classifyParam({ name, default: preset, allowed }: Written): Kind {
  const free = { options: [], presets: [] };
  if (name === "HARNESS_OVERLAY") return { ...free, kind: "harness" };
  const choices = allowed.split("|").map((choice) => choice.trim());
  if (choices.every((choice) => /^`[^`]+`$/.test(choice))) {
    return classifyChoices(choices.map((choice) => choice.slice(1, -1)));
  }
  if (name === "VIEWPORTS") return { kind: "hybrid", options: [], presets: VIEWPORT_PRESETS };
  if (/^\d+$/.test(preset)) return { ...free, kind: "number" };
  const isLong = preset.length > LONG_DEFAULT || preset.includes("|");
  return { ...free, kind: isLong ? "textarea" : "text" };
}

export function toParamSpec({ name, default: preset, allowed }: Written): ParamSpec {
  const written = { name, default: preset, allowed };
  return { ...written, ...classifyParam(written) };
}
