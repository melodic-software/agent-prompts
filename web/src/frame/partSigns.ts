import type { BarPart } from "../domain/barParts.ts";
import { KIND, type Look } from "../look/look.ts";

const LOOKS: Readonly<Record<string, Look>> = {
  card: KIND.cards,
  cards: KIND.cards,
  list: KIND.vocabulary,
  lists: KIND.vocabulary,
  "own-rules": KIND.own,
};

export function signOf(id: string, tone: BarPart["tone"]): Partial<Look> {
  if (tone === "warn") return { icon: "warn" };
  const [kind = ""] = id.split(":");
  return tone === "muted" ? {} : (LOOKS[kind] ?? {});
}
