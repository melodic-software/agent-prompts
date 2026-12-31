import type { ReactNode } from "react";

import { Icon } from "../look/Icon.tsx";
import type { Look } from "../look/look.ts";

interface PanelProps {
  readonly icon: Look["icon"];
  readonly title: string;
  readonly note?: string;
  readonly isFolded?: boolean;
  readonly children: ReactNode;
}

/** One group of settings under a pale head. A folded one opens with a press on its head. */
export function Panel({ icon, title, note, isFolded = false, children }: PanelProps) {
  const Box = isFolded ? "details" : "section";
  const Head = isFolded ? "summary" : "header";
  return (
    <Box className="panel">
      <Head>
        <Icon name={icon} />
        <h3>{title}</h3>
        {note ? <small>{note}</small> : null}
        {isFolded ? <Icon name="down" /> : null}
      </Head>
      <div>{children}</div>
    </Box>
  );
}
