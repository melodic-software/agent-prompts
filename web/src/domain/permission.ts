import { TASK_OUTPUT_MODES } from "../taxonomy.ts";
import { savedParamValue } from "./promptAssemblyRendering.ts";
import type {
  DeliveryMode,
  DeliverySource,
  ParamValuesMap,
  Permission,
  Profile,
  ProfileDelivery,
  PromptItem,
} from "./types.ts";

export const DELIVERY_MODES: readonly DeliveryMode[] = [
  "ask-before-merge",
  "end-to-end",
  "ask-before-commit",
  "read-only",
];

export function isDeliveryMode(value: unknown): value is DeliveryMode {
  return DELIVERY_MODES.some((mode) => mode === value);
}

export const isProfileDelivery = (value: unknown): value is ProfileDelivery =>
  value === "prompt-default" || isDeliveryMode(value);

export const describeProfileDelivery = (mode: ProfileDelivery): string =>
  mode === "prompt-default" ? "As the prompt says" : mode;

interface Choice {
  readonly deliveryMode: DeliveryMode;
  readonly deliverySource: DeliverySource;
}

function chooseByProfile(item: PromptItem, { deliveryMode }: Profile): Choice {
  if (deliveryMode !== "prompt-default") return { deliveryMode, deliverySource: "profile default" };
  const own = item.params.find((param) => param.name === "DELIVERY_MODE")?.default;
  return isDeliveryMode(own)
    ? { deliveryMode: own, deliverySource: "task default" }
    : { deliveryMode: "ask-before-merge", deliverySource: "profile default" };
}

function chooseOnPage(
  item: PromptItem,
  session: DeliveryMode | null,
  paramValues: ParamValuesMap,
): Choice | null {
  if (session) return { deliveryMode: session, deliverySource: "session override" };
  const saved = item.params.some((param) => param.name === "DELIVERY_MODE")
    ? paramValues[item.slug]?.DELIVERY_MODE
    : undefined;
  return isDeliveryMode(saved) ? { deliveryMode: saved, deliverySource: "task parameter" } : null;
}

/** Joins the delivery mode and the prompt's own OUTPUT_MODE into one decision: the stricter one holds for both. */
export function resolvePermission(
  item: PromptItem,
  profile: Profile,
  session: DeliveryMode | null,
  paramValues: ParamValuesMap,
): Permission {
  const choice = chooseOnPage(item, session, paramValues) ?? chooseByProfile(item, profile);
  const { reading, changing } = TASK_OUTPUT_MODES;
  const spec = item.params.find((param) => param.name === "OUTPUT_MODE");
  if (!spec) return { ...choice, taskOutputMode: null, heldBackBy: null };

  const asked = savedParamValue(item, "OUTPUT_MODE", paramValues) ?? spec.default;
  if (reading.includes(asked)) {
    return {
      deliveryMode: "read-only",
      deliverySource: "task output mode",
      taskOutputMode: asked,
      heldBackBy: choice.deliveryMode === "read-only" ? null : "OUTPUT_MODE",
    };
  }
  if (choice.deliveryMode === "read-only" && changing.includes(asked)) {
    const [only = "read-only"] = [spec.default, ...spec.options].filter((value) =>
      reading.includes(value),
    );
    return { ...choice, taskOutputMode: only, heldBackBy: "DELIVERY_MODE" };
  }
  return { ...choice, taskOutputMode: asked, heldBackBy: null };
}

const FREEDOM: Readonly<Record<DeliveryMode, number>> = {
  "read-only": 0,
  "ask-before-commit": 1,
  "ask-before-merge": 2,
  "end-to-end": 3,
};

/**
 * The permission of a prompt's own page, if it is stricter than what the profile gives: a copy from the list of prompts
 * keeps it and leaves everything else of the page behind.
 */
export function stricterOnPage(
  item: PromptItem,
  profile: Profile,
  session: DeliveryMode | null,
  paramValues: ParamValuesMap,
): DeliveryMode | null {
  const onPage = resolvePermission(item, profile, session, paramValues).deliveryMode;
  const byProfile = resolvePermission(item, profile, null, {}).deliveryMode;
  return FREEDOM[onPage] < FREEDOM[byProfile] ? onPage : null;
}
