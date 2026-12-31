import { pluralizeCards } from "./cards.ts";

interface LinkOmissions {
  readonly cards?: number;
  readonly ownRules?: boolean;
  readonly values?: boolean;
  readonly settings?: boolean;
  readonly localLists?: number;
}

/** The message after a link was copied, with everything on the page that the link does not carry. */
export function describeLinkCopy(message: string, omissions: LinkOmissions): string {
  const { cards = 0, ownRules, values, settings, localLists = 0 } = omissions;
  const missing = [
    cards > 0 && pluralizeCards(cards),
    localLists > 0 && `${localLists} own list${localLists === 1 ? "" : "s"}`,
    values && "values",
    settings && "settings",
    ownRules && "your rules",
  ].filter(Boolean);
  return missing.length > 0 ? `${message}, without: ${missing.join(", ")}` : message;
}
