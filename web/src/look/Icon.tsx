import { type IconName, PATHS } from "./iconPaths.ts";

export function Icon({ name }: { readonly name: IconName }) {
  const [fill, line] = PATHS[name];
  return (
    <svg className={`icon icon-${name}`} viewBox="0 0 24 24" aria-hidden="true">
      {fill ? <path className="tone" d={fill} /> : null}
      {line ? <path d={line} /> : null}
    </svg>
  );
}
