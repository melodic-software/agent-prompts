import type { ReactNode, Ref } from "react";

interface ScrollAreaProps {
  readonly className?: string;
  readonly ref?: Ref<HTMLDivElement>;
  readonly children: ReactNode;
}

export function ScrollArea({ className = "", ref, children }: ScrollAreaProps) {
  return (
    // biome-ignore lint/a11y/noNoninteractiveTabindex: outside-limit: https://www.w3.org/TR/WCAG22/#keyboard needs the area in reach of the keyboard
    <div ref={ref} className={`scroll-area ${className}`} tabIndex={0}>
      {children}
    </div>
  );
}
