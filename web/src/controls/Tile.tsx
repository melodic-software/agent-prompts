import { Icon } from "../look/Icon.tsx";
import type { Look } from "../look/look.ts";

/** The sign of a kind of thing: always a solid fill. */
export function Tile({ look }: { readonly look: Look }) {
  return (
    <span className="tile" data-hue={look.hue}>
      <Icon name={look.icon} />
    </span>
  );
}
