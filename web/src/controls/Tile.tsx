import { Icon } from "../look/Icon.tsx";
import type { Look } from "../look/look.ts";

export function Tile({ look }: { readonly look: Look }) {
  return (
    <span className="tile" data-hue={look.hue}>
      <Icon name={look.icon} />
    </span>
  );
}
