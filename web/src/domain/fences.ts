const FENCE = /^\s*(`{3,}|~{3,})(.*)$/;

export function followFence(open: string | null, line: string): string | null {
  const [, mark = "", rest = ""] = FENCE.exec(line) ?? [];
  if (open !== null) return mark.startsWith(open) && rest.trim() === "" ? null : open;
  return mark === "" || (mark.startsWith("`") && rest.includes("`")) ? null : mark;
}
