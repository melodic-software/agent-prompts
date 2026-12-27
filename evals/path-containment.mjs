import { isAbsolute, relative, sep } from "node:path";

/** True when `path` is `root` itself or lies anywhere below it. */
export function isInside(root, path) {
  const fromRoot = relative(root, path);
  return fromRoot !== ".." && !fromRoot.startsWith(`..${sep}`) && !isAbsolute(fromRoot);
}
