import { isAbsolute, relative, sep } from "node:path";

export function isInside(root, path) {
  const fromRoot = relative(root, path);
  return fromRoot !== ".." && !fromRoot.startsWith(`..${sep}`) && !isAbsolute(fromRoot);
}
