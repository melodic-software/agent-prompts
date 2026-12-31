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

interface PermissionWords {
  readonly mode: DeliveryMode;
  readonly label: string;
  readonly meaning: string;
}

/** What the agent may do, from the least freedom to the most, in the words of the page. */
export const PERMISSIONS: readonly PermissionWords[] = [
  {
    mode: "read-only",
    label: "Read only",
    meaning: "Looks and reports. Changes nothing.",
  },
  {
    mode: "ask-before-commit",
    label: "Ask before commit",
    meaning: "Changes files and checks them, then asks you.",
  },
  {
    mode: "ask-before-merge",
    label: "Ask before merge",
    meaning: "Opens a pull request with green checks, then asks you.",
  },
  {
    mode: "end-to-end",
    label: "Merge without asking",
    meaning: "Merges low-risk work and checks it live. Asks first when the risk is high.",
  },
];

export const describePermission = (mode: ProfileDelivery): string =>
  PERMISSIONS.find((permission) => permission.mode === mode)?.label ?? "As the prompt says";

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

const freedomOf = (mode: DeliveryMode): number =>
  PERMISSIONS.findIndex((permission) => permission.mode === mode);

export const isReadingMode = (value: string): boolean => TASK_OUTPUT_MODES.reading.includes(value);

const outputModesOf = (item: PromptItem) => {
  const spec = item.params.find(({ name }) => name === "OUTPUT_MODE");
  return spec ? [spec.default, ...spec.options] : [];
};

/** The permissions that the text of a prompt can carry: a prompt that offers only reading values only reads. */
export function allowedPermissions(item: PromptItem): readonly DeliveryMode[] {
  const outputModes = outputModesOf(item);
  const onlyReads = outputModes.length > 0 && outputModes.every(isReadingMode);
  return onlyReads ? ["read-only"] : PERMISSIONS.map(({ mode }) => mode);
}

export interface PermissionChange {
  /** null: what the profile and the prompt say. */
  readonly deliveryMode: DeliveryMode | null;
  /** The OUTPUT_MODE to set; null: its default; undefined: the prompt has none. */
  readonly outputMode: string | null | undefined;
}

/** What to set for a prompt so that its text carries `mode` in both of its fields. */
export function choosePermission(
  item: PromptItem,
  profile: Profile,
  mode: DeliveryMode,
  paramValues: ParamValuesMap,
): PermissionChange {
  const [standard, ...others] = outputModesOf(item);
  const byProfile = chooseByProfile(item, profile).deliveryMode;
  const deliveryMode = byProfile === mode ? null : mode;
  if (standard === undefined) return { deliveryMode, outputMode: undefined };
  const fits = (value: string) => isReadingMode(value) === (mode === "read-only");
  const now = savedParamValue(item, "OUTPUT_MODE", paramValues) ?? standard;
  const next = [now, standard, ...others].find(fits) ?? now;
  return { deliveryMode, outputMode: next === standard ? null : next };
}

/** The permission to set for a prompt when its OUTPUT_MODE changes to `value`, so that both fields agree. */
export function permissionForOutputMode(
  item: PromptItem,
  profile: Profile,
  value: string,
  session: DeliveryMode | null,
): DeliveryMode | null {
  const byProfile = chooseByProfile(item, profile).deliveryMode;
  if (isReadingMode(value) || (session ?? byProfile) !== "read-only") return session;
  return byProfile === "read-only" ? "ask-before-commit" : null;
}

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
  return freedomOf(onPage) < freedomOf(byProfile) ? onPage : null;
}
