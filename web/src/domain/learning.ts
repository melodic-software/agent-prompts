import type {
  LearningConfig,
  LearningQuestion,
  LearningScope,
  LearningService,
} from "../config.ts";
import type { VocabDoc } from "./types.ts";
import { parseVocabSections, type VocabSection } from "./vocabSections.ts";

export interface LearningSubject {
  readonly scope: LearningScope;
  readonly list: Pick<VocabDoc, "slug" | "title" | "domain" | "domainSlug">;
  readonly sections: readonly VocabSection[];
  readonly isOwn: boolean;
}

interface LearningStep {
  readonly title: string;
  readonly href: string;
}

export type LearningOffer =
  | { readonly kind: "ask-first"; readonly notice: string }
  | { readonly kind: "link"; readonly question: string; readonly href: string }
  | {
      readonly kind: "too-long";
      readonly notice: string;
      readonly question: string;
      readonly steps: readonly LearningStep[];
      readonly start: string;
    };

const countTerms = (sections: readonly VocabSection[]): number =>
  sections.reduce((sum, { items }) => sum + items.length, 0);

function findScope(all: readonly VocabSection[], chosen: readonly VocabSection[]): LearningScope {
  const count = countTerms(chosen);
  if (count === 1) return "term";
  if (count === countTerms(all)) return "list";
  const [first, ...others] = chosen;
  const whole = all.find(({ id }) => id === first?.id);
  return others.length === 0 && count === whole?.items.length ? "section" : "choice";
}

export function chooseSubject(doc: VocabDoc, ids?: readonly string[]): LearningSubject | null {
  const all = parseVocabSections(doc.content);
  const wanted = ids && new Set(ids);
  const sections = all
    .map((section) => ({
      ...section,
      items: section.items.filter(({ id }) => !wanted || wanted.has(id)),
    }))
    .filter(({ items }) => items.length > 0);
  if (sections.length === 0) return null;
  const { slug, title, domain, domainSlug } = doc;
  return {
    scope: findScope(all, sections),
    list: { slug, title, domain, domainSlug },
    sections,
    isOwn: doc.isLocal === true,
  };
}

function fitsList(
  { listGroups }: LearningConfig,
  { lists }: LearningQuestion,
  { list, isOwn }: LearningSubject,
): boolean {
  if (lists === undefined || isOwn) return true;
  const group = listGroups[lists];
  if (!group || group.except.includes(list.slug)) return false;
  return group.domains.includes(list.domainSlug) || group.lists.includes(list.slug);
}

export function questionsFor(
  config: LearningConfig,
  service: LearningService,
  subject: LearningSubject,
): readonly LearningQuestion[] {
  const fitting = config.questions.filter(
    (question) =>
      question.for.includes(subject.scope) &&
      (question.search !== "pictures" || service.pictures !== undefined) &&
      fitsList(config, question, subject),
  );
  return fitting.filter(
    ({ label }, at) => fitting.findIndex((question) => question.label === label) === at,
  );
}

const nameTerms = ({ items }: VocabSection): string =>
  items.map(({ lead }) => lead.replaceAll("`", "")).join("; ");

export function writeQuestion({ text }: LearningQuestion, subject: LearningSubject): string {
  const { list, sections, isOwn } = subject;
  const [first, ...others] = sections;
  const place = [
    ...(isOwn || list.domain === list.title ? [] : [list.domain]),
    list.title,
    ...(first && others.length === 0 ? [first.title] : []),
  ];
  const terms = sections.map((section) =>
    others.length > 0 ? `${section.title}: ${nameTerms(section)}` : nameTerms(section),
  );
  const values: Readonly<Record<string, string>> = {
    field: place.join(", "),
    list: list.title,
    terms: terms.join(". "),
  };
  return text.replaceAll(/\{(field|list|terms)\}/g, (gap, name: string) => values[name] ?? gap);
}

const encode = (question: string): string =>
  encodeURIComponent(question.replaceAll(/\p{Surrogate}/gu, "?")).replaceAll("%20", "+");

function writeAddress(
  service: LearningService,
  question: LearningQuestion,
  subject: LearningSubject,
): string | null {
  const pattern = (question.search === "pictures" && service.pictures) || service.ask;
  const address = pattern.replace("{question}", () => encode(writeQuestion(question, subject)));
  return address.length <= service.maxAddressLength ? address : null;
}

function halve(subject: LearningSubject): readonly LearningSubject[] {
  const [section] = subject.sections;
  if (!section || section.items.length < 2) return [];
  const middle = Math.ceil(section.items.length / 2);
  return [section.items.slice(0, middle), section.items.slice(middle)].map((items) => ({
    ...subject,
    sections: [{ ...section, items }],
  }));
}

function splitUntilItFits(
  service: LearningService,
  question: LearningQuestion,
  subject: LearningSubject,
): readonly string[] {
  const address = writeAddress(service, question, subject);
  if (address) return [address];
  const halves = halve(subject).map((half) => splitUntilItFits(service, question, half));
  return halves.some(({ length }) => length === 0) ? [] : halves.flat();
}

function listSteps(
  service: LearningService,
  question: LearningQuestion,
  subject: LearningSubject,
): readonly LearningStep[] {
  const parts = subject.sections.map((section) => ({
    title: section.title,
    addresses: splitUntilItFits(service, question, { ...subject, sections: [section] }),
  }));
  if (parts.some(({ addresses }) => addresses.length === 0)) return [];
  return parts.flatMap(({ title, addresses }) =>
    addresses.map((href, at) => ({
      title: addresses.length > 1 ? `${title}, part ${at + 1} of ${addresses.length}` : title,
      href,
    })),
  );
}

interface OfferOptions {
  readonly service: LearningService;
  readonly question: LearningQuestion;
  readonly subject: LearningSubject;
  readonly mayShareOwn?: boolean;
}

export function offerLearning(options: OfferOptions): LearningOffer {
  const { service, question, subject, mayShareOwn = false } = options;
  if (subject.isOwn && !mayShareOwn) {
    return {
      kind: "ask-first",
      notice: `“${subject.list.title}” is your own list. Its name and terms go to ${service.name} and can stay in the history there.`,
    };
  }
  const text = writeQuestion(question, subject);
  const href = writeAddress(service, question, subject);
  if (href) return { kind: "link", question: text, href };
  return {
    kind: "too-long",
    notice: `${countTerms(subject.sections)} terms are too long for one link to ${service.name}.`,
    question: text,
    steps: listSteps(service, question, subject),
    start: service.start,
  };
}

export function findService(
  { services, defaultService }: LearningConfig,
  id: string,
): LearningService {
  const found =
    services.find((service) => service.id === id) ??
    services.find((service) => service.id === defaultService) ??
    services[0];
  if (!found) throw new Error("config/learning.json has no service");
  return found;
}
