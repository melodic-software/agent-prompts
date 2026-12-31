import { type BacklogMode, type LearningService, PURPOSES, type Purpose } from "../config.ts";

export function findPurpose(id: string = PURPOSES.default): Purpose {
  const found =
    PURPOSES.purposes.find((purpose) => purpose.id === id) ??
    PURPOSES.purposes.find((purpose) => purpose.id === PURPOSES.default);
  if (!found) throw new Error("config/purposes.json has no default purpose");
  return found;
}

interface AssignmentPurpose extends Purpose {
  readonly backlog: BacklogMode;
}

export const ASSIGNMENT_PURPOSES: readonly AssignmentPurpose[] = PURPOSES.purposes.filter(
  (purpose): purpose is AssignmentPurpose => purpose.backlog !== undefined,
);

export function findAssignmentPurpose(id: string | undefined): AssignmentPurpose {
  const found = ASSIGNMENT_PURPOSES.find((purpose) => purpose.id === id) ?? ASSIGNMENT_PURPOSES[0];
  if (!found) throw new Error("config/purposes.json has no purpose for an assignment");
  return found;
}

const asPattern = (address: string): string => address.replace("{question}", "QUESTION");

function askForLinks({ ask, pictures }: LearningService): string {
  const request = PURPOSES.links.replace("{ask}", () => asPattern(ask));
  if (!pictures) return request;
  return `${request} (${PURPOSES.pictures.replace("{pictures}", () => asPattern(pictures))})`;
}

export const writeRequest = (task: string, learning: LearningService | null = null): string =>
  [task, PURPOSES.sense, ...(learning ? [askForLinks(learning)] : [])].filter(Boolean).join(" ");
