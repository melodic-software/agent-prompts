import type { ReactNode } from "react";

interface PageHeadProps {
  readonly title: string;
  readonly lead?: ReactNode;
  readonly actions?: ReactNode;
}

/** The title takes the focus after each change of the page. */
export function PageHead({ title, lead, actions }: PageHeadProps) {
  return (
    <header className="page-head">
      <h1 tabIndex={-1}>{title}</h1>
      {actions ? <div className="page-actions">{actions}</div> : null}
      {lead ? <p className="page-lead">{lead}</p> : null}
    </header>
  );
}
