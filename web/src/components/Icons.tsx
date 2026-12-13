export type IconName =
  | "search"
  | "pin"
  | "copy"
  | "check"
  | "link"
  | "chevronDown"
  | "chevronUp"
  | "arrowLeft"
  | "external"
  | "more"
  | "plus"
  | "panelLeft"
  | "close"
  | "help";

export function Icon({
  name,
  small = false,
}: {
  readonly name: IconName;
  readonly small?: boolean;
}) {
  const cls = small ? "icon icon-sm" : "icon";
  switch (name) {
    case "search":
      return (
        <svg className={cls} aria-hidden="true" viewBox="0 0 24 24">
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
      );
    case "pin":
      return (
        <svg className={cls} aria-hidden="true" viewBox="0 0 24 24">
          <path d="M12 17v5" />
          <path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16h14v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V6h1V4H8v2h1z" />
        </svg>
      );
    case "copy":
      return (
        <svg className={cls} aria-hidden="true" viewBox="0 0 24 24">
          <rect x="9" y="9" width="11" height="11" rx="2" />
          <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
        </svg>
      );
    case "check":
      return (
        <svg className={cls} aria-hidden="true" viewBox="0 0 24 24">
          <path d="M20 6 9 17l-5-5" />
        </svg>
      );
    case "link":
      return (
        <svg className={cls} aria-hidden="true" viewBox="0 0 24 24">
          <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
          <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
        </svg>
      );
    case "chevronDown":
      return (
        <svg className={cls} aria-hidden="true" viewBox="0 0 24 24">
          <path d="m6 9 6 6 6-6" />
        </svg>
      );
    case "chevronUp":
      return (
        <svg className={cls} aria-hidden="true" viewBox="0 0 24 24">
          <path d="m18 15-6-6-6 6" />
        </svg>
      );
    case "arrowLeft":
      return (
        <svg className={cls} aria-hidden="true" viewBox="0 0 24 24">
          <path d="m15 18-6-6 6-6" />
        </svg>
      );
    case "external":
      return (
        <svg className={cls} aria-hidden="true" viewBox="0 0 24 24">
          <path d="M14 4h6v6" />
          <path d="M10 14 20 4" />
          <path d="M18 13v6a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h6" />
        </svg>
      );
    case "more":
      return (
        <svg className={cls} aria-hidden="true" viewBox="0 0 24 24">
          <circle cx="5" cy="12" r="1.3" />
          <circle cx="12" cy="12" r="1.3" />
          <circle cx="19" cy="12" r="1.3" />
        </svg>
      );
    case "plus":
      return (
        <svg className={cls} aria-hidden="true" viewBox="0 0 24 24">
          <path d="M12 5v14M5 12h14" />
        </svg>
      );
    case "panelLeft":
      return (
        <svg className={cls} aria-hidden="true" viewBox="0 0 24 24">
          <rect x="3" y="3" width="18" height="18" rx="2" />
          <path d="M9 3v18" />
        </svg>
      );
    case "close":
      return (
        <svg className={cls} aria-hidden="true" viewBox="0 0 24 24">
          <path d="M18 6 6 18M6 6l12 12" />
        </svg>
      );
    case "help":
      return (
        <svg className={cls} aria-hidden="true" viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="9" />
          <path d="M9.5 9.5a2.5 2.5 0 1 1 3.9 2.1c-.8.5-1.4 1.1-1.4 2.1" />
          <path d="M12 17h.01" />
        </svg>
      );
  }
}
