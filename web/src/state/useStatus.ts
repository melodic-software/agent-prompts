import type { CopyRequest } from "../domain/copyChoice.ts";
import { describeParts, findMissing } from "../domain/copyParts.ts";
import { clockTime } from "./clock.ts";
import type { CopyStatus, useCopies } from "./useCopies.ts";
import type { Message } from "./useMessages.ts";

export interface Status {
  readonly text: string;
  readonly tone: "plain" | "ok" | "warn" | "danger";
  /** The main Copy would take the text of the last copy again. */
  readonly isTaken: boolean;
  /** The message is about a copy from before this visit. */
  readonly isEarlier: boolean;
  /** The last copy is not what the main Copy takes now. */
  readonly canCopyAgain: boolean;
}

const REFUSED = "Not copied: the browser refused. Press Ctrl+C now.";

const withTimes = ({ at, times }: CopyStatus): string =>
  times > 1 ? `Copied ${clockTime(at)}, ${times} times` : `Copied ${clockTime(at)}`;

function sayCopy(
  status: CopyStatus,
  request: CopyRequest | null,
  isTaken: boolean,
): Pick<Status, "text" | "tone"> {
  if (status.state === "failed") return { text: REFUSED, tone: "danger" };
  if (status.message !== null) return { text: status.message, tone: "ok" };
  const missing = findMissing(status.parts);
  const isOfPage = JSON.stringify(status.request) === JSON.stringify(request);
  if (isOfPage && !isTaken) {
    return {
      text: `Changed since the copy at ${clockTime(status.at)}`,
      tone: "plain",
    };
  }
  const what = isTaken ? "" : `: ${describeParts(status.parts, true)}`;
  const copied = `${withTimes(status)}${what}`;
  return missing ? { text: `${copied}. ${missing}`, tone: "warn" } : { text: copied, tone: "ok" };
}

/** The one line under the bar: what it says about the main Copy of a page, which takes `request`. */
export function describeStatus(
  message: Message | null,
  { status, recent, preview }: Pick<ReturnType<typeof useCopies>, "status" | "recent" | "preview">,
  request: CopyRequest | null,
): Status {
  const now = request && preview(request)?.text;
  const isTaken = status?.state === "copied" && status.text === now;
  const [newest] = recent;
  const shared = {
    isTaken,
    isEarlier: false,
    canCopyAgain: newest !== undefined && newest.text !== now,
  };
  if (message) return { ...shared, text: message.text, tone: message.tone };
  if (status) return { ...shared, ...sayCopy(status, request, isTaken) };
  if (!newest) return { ...shared, text: "", tone: "plain" };
  return {
    ...shared,
    isEarlier: true,
    text: `Last copy ${newest.when}: ${newest.short}`,
    tone: "plain",
  };
}

export interface Announcement {
  /** Another one for each event. */
  readonly id: string;
  readonly text: string;
  /** Read out at once, before anything else. */
  readonly isAlert: boolean;
}

/** What a screen reader hears. It changes with an event only, and a switch that says itself stays silent. */
export function announce(message: Message | null, status: CopyStatus | null): Announcement {
  if (message) {
    const { id, text, tone, isQuiet } = message;
    return {
      id: `message-${id}`,
      text: isQuiet ? "" : text,
      isAlert: tone === "danger",
    };
  }
  if (!status) return { id: "", text: "", isAlert: false };
  const id = `copy-${status.at}`;
  if (status.state === "failed") return { id, text: REFUSED, isAlert: true };
  const text = status.message ?? `${withTimes(status)}: ${describeParts(status.parts)}`;
  return { id, text, isAlert: false };
}
