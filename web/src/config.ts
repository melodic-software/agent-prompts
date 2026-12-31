import learning from "../config/learning.json" with { type: "json" };
import purposes from "../config/purposes.json" with { type: "json" };

export type LearningScope = "term" | "section" | "choice" | "list";

export interface LearningService {
  readonly id: string;
  readonly name: string;
  readonly ask: string;
  readonly pictures?: string;
  readonly start: string;
  readonly maxAddressLength: number;
}

export interface LearningQuestion {
  readonly id: string;
  readonly label: string;
  readonly about: string;
  readonly text: string;
  readonly for: readonly LearningScope[];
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

export interface Purpose {
  readonly id: string;
  readonly label: string;
  readonly about: string;
  readonly words: string;
  readonly text: string;
  readonly backlog?: BacklogMode;
  readonly libraryOnly?: boolean;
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
