import { sameValue } from "../domain/changes.ts";
import type { CopyRequest } from "../domain/copyChoice.ts";
import { describeParts, findMissing } from "../domain/copyParts.ts";
import { clockTime, describeMoment } from "./clock.ts";
import type { CopyStatus, useCopies } from "./useCopies.ts";
import type { Message } from "./useMessages.ts";

export interface Status {
  readonly text: string;
  readonly tone: "plain" | "ok" | "warn" | "danger";
  readonly isTaken: boolean;
  readonly isEarlier: boolean;
  readonly canCopyAgain: boolean;
}

const REFUSED = "Not copied: the browser refused. Press Ctrl+C (Cmd+C on a Mac) now.";

const withTimes = (when: string, times: number): string =>
  times > 1 ? `Copied ${when}, ${times} times` : `Copied ${when}`;

function sayCopy(
  status: CopyStatus,
  request: CopyRequest | null,
  isTaken: boolean,
): Pick<Status, "text" | "tone"> {
  if (status.state === "failed") return { text: REFUSED, tone: "danger" };
  if (status.message !== null) return { text: status.message, tone: "ok" };
  const missing = findMissing(status.parts);
  const when = describeMoment(status.at);
  const isOfPage = sameValue(status.request, request);
  if (isOfPage && !isTaken) {
    return { text: `Changed since the copy at ${when}`, tone: "plain" };
  }
  const what = isTaken ? "" : `: ${describeParts(status.parts, true)}`;
  const copied = `${withTimes(when, status.times)}${what}`;
  return missing ? { text: `${copied}. ${missing}`, tone: "warn" } : { text: copied, tone: "ok" };
}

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
    text: `Last copy ${describeMoment(newest.at)}: ${newest.short}`,
    tone: "plain",
  };
}

export interface Announcement {
  readonly id: string;
  readonly text: string;
  readonly isAlert: boolean;
}

export function announce(message: Message | null, status: CopyStatus | null): Announcement {
  if (message) {
    const { id, text, tone, isQuiet } = message;
    return { id: `message-${id}`, text: isQuiet ? "" : text, isAlert: tone === "danger" };
  }
  if (!status) return { id: "", text: "", isAlert: false };
  const id = `copy-${status.at}`;
  if (status.state === "failed") return { id, text: REFUSED, isAlert: true };
  const text =
    status.message ??
    `${withTimes(clockTime(status.at), status.times)}: ${describeParts(status.parts)}`;
  return { id, text, isAlert: false };
}
