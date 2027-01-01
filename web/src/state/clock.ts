const isSameDay = (one: Date, other: Date): boolean => one.toDateString() === other.toDateString();

export const clockTime = (at: number): string =>
  new Date(at).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });

export const dayOf = (at: number): string =>
  new Date(at).toLocaleDateString("en-GB", { day: "numeric", month: "short" });

export const describeMoment = (at: number, now = Date.now()): string =>
  isSameDay(new Date(at), new Date(now)) ? clockTime(at) : `${dayOf(at)} ${clockTime(at)}`;
