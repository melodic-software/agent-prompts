import learning from "../config/learning.json" with { type: "json" };
import purposes from "../config/purposes.json" with { type: "json" };

/** How much of a list a person wants to learn about: one term, one section, some terms, all of it. */
export type LearningScope = "term" | "section" | "choice" | "list";

/** A website that answers a question which its address carries. */
export interface LearningService {
  readonly id: string;
  readonly name: string;
  readonly ask: string;
  /** Its search for pictures, if it has one. */
  readonly pictures?: string;
  /** The service without a question. */
  readonly start: string;
  readonly maxAddressLength: number;
}

export interface LearningQuestion {
  readonly id: string;
  readonly label: string;
  readonly about: string;
  readonly text: string;
  readonly for: readonly LearningScope[];
  /** The name of a group of lists; without it, the question fits every list. */
  readonly lists?: string;
  readonly search?: "pictures";
}

interface ListGroup {
  readonly domains: readonly string[];
  readonly lists: readonly string[];
  readonly except: readonly string[];
}

export interface LearningConfig {
  readonly defaultService: string;
  readonly services: readonly LearningService[];
  readonly listGroups: Readonly<Record<string, ListGroup>>;
  readonly questions: readonly LearningQuestion[];
}

export type BacklogMode = "audit-and-plan" | "end-to-end-waves";

/** What an agent should do with vocabulary that it gets. */
export interface Purpose {
  readonly id: string;
  readonly label: string;
  readonly about: string;
  /** What a copy says about itself: "to discuss". */
  readonly words: string;
  readonly text: string;
  /** How the task with a list of work runs for this purpose; without it, there is none. */
  readonly backlog?: BacklogMode;
}

interface PurposeConfig {
  readonly default: string;
  readonly purposes: readonly Purpose[];
  readonly withTask: string;
  readonly sense: string;
  readonly links: string;
  readonly pictures: string;
}

export const LEARNING = learning as LearningConfig;

export const PURPOSES = purposes as PurposeConfig;
