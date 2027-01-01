import { OUTPUT_MODE_RANGES } from "../taxonomy.ts";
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

export const PERMISSIONS: readonly PermissionWords[] = [
  { mode: "read-only", label: "Read only", meaning: "Looks and reports. Changes nothing." },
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

const freedomOf = (mode: string): number =>
  PERMISSIONS.findIndex((permission) => permission.mode === mode);

const isMarked = (outputMode: string): boolean => OUTPUT_MODE_RANGES.has(outputMode);

const mostOf = (outputMode: string): DeliveryMode | undefined =>
  PERMISSIONS.find(({ mode }) => mode === OUTPUT_MODE_RANGES.get(outputMode)?.atMost)?.mode;

export const isReadingMode = (outputMode: string): boolean => mostOf(outputMode) === "read-only";

export function exceedsPermission(outputMode: string, mode: DeliveryMode): boolean {
  const range = OUTPUT_MODE_RANGES.get(outputMode);
  return range !== undefined && freedomOf(range.atLeast) > freedomOf(mode);
}

function staysBelow(outputMode: string, mode: DeliveryMode): boolean {
  const most = mostOf(outputMode);
  return most !== undefined && freedomOf(most) < freedomOf(mode);
}

const fitsPermission = (outputMode: string, mode: DeliveryMode): boolean =>
  !exceedsPermission(outputMode, mode) && !staysBelow(outputMode, mode);

export const isDecidedByPermission = (outputModes: readonly string[]): boolean =>
  outputModes.length > 0 &&
  outputModes.every(isMarked) &&
  PERMISSIONS.every(
    ({ mode }) => outputModes.filter((value) => fitsPermission(value, mode)).length <= 1,
  );

const outputModesOf = (item: PromptItem): readonly string[] => {
  const spec = item.params.find(({ name }) => name === "OUTPUT_MODE");
  return spec ? [spec.default, ...spec.options] : [];
};

function findStandIn(item: PromptItem, mode: DeliveryMode): string {
  const within = outputModesOf(item).filter(
    (value) => isMarked(value) && !exceedsPermission(value, mode),
  );
  return within.find((value) => fitsPermission(value, mode)) ?? within[0] ?? "read-only";
}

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

function choose(
  item: PromptItem,
  profile: Profile,
  session: DeliveryMode | null,
  paramValues: ParamValuesMap,
): Choice {
  return chooseOnPage(item, session, paramValues) ?? chooseByProfile(item, profile);
}

export const findChosenMode = (...asked: Parameters<typeof choose>): DeliveryMode =>
  choose(...asked).deliveryMode;

export function resolvePermission(
  item: PromptItem,
  profile: Profile,
  session: DeliveryMode | null,
  paramValues: ParamValuesMap,
): Permission {
  const choice = choose(item, profile, session, paramValues);
  const [standard] = outputModesOf(item);
  if (standard === undefined) return { ...choice, taskOutputMode: null, heldBackBy: null };

  const asked = savedParamValue(item, "OUTPUT_MODE", paramValues) ?? standard;
  const isTooFree = exceedsPermission(asked, choice.deliveryMode);
  const taskOutputMode = isTooFree ? findStandIn(item, choice.deliveryMode) : asked;
  const most = mostOf(taskOutputMode);
  if (most && staysBelow(taskOutputMode, choice.deliveryMode)) {
    return {
      deliveryMode: most,
      deliverySource: "task output mode",
      taskOutputMode,
      heldBackBy: "OUTPUT_MODE",
    };
  }
  return { ...choice, taskOutputMode, heldBackBy: isTooFree ? "DELIVERY_MODE" : null };
}

export function allowedPermissions(item: PromptItem): readonly DeliveryMode[] {
  const outputModes = outputModesOf(item);
  const all = PERMISSIONS.map(({ mode }) => mode);
  return outputModes.length === 0
    ? all
    : all.filter((mode) => outputModes.some((value) => fitsPermission(value, mode)));
}

export interface PermissionChange {
  readonly deliveryMode: DeliveryMode | null;
  readonly outputMode: string | null | undefined;
}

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
  const fits = (value: string) =>
    isMarked(value) ? fitsPermission(value, mode) : mode !== "read-only";
  const now = savedParamValue(item, "OUTPUT_MODE", paramValues) ?? standard;
  const next = [now, standard, ...others].find(fits) ?? now;
  return { deliveryMode, outputMode: next === standard ? null : next };
}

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
