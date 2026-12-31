import type { ReactNode } from "react";

import { Tile } from "../controls/Tile.tsx";
import type { Look } from "../look/look.ts";

interface PartHeadProps {
  readonly look: Look;
  readonly title: string;
  readonly count: number;
  readonly children?: ReactNode;
}

/** The name of a part of the page: its sign, and how many things in it are on. */
export function PartHead({ look, title, count, children }: PartHeadProps) {
  return (
    <div className="prompt-part-head">
      <Tile look={look} />
      <h2>{title}</h2>
      <span>{count > 0 ? `${count} on` : "none on"}</span>
      {children}
    </div>
  );
}
