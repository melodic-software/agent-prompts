import { useEffect, useEffectEvent, useRef, useState } from "react";

export function usePopover(onEscape?: (event: KeyboardEvent) => void) {
  const [open, setOpen] = useState(false);
  const anchorRef = useRef<HTMLDivElement>(null);
  const handleEscape = useEffectEvent((event: KeyboardEvent) => {
    setOpen(false);
    onEscape?.(event);
  });

  useEffect(() => {
    if (!open) return;
    function onDocClick(event: MouseEvent) {
      if (anchorRef.current && !anchorRef.current.contains(event.target as Node)) setOpen(false);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") handleEscape(event);
    }
    document.addEventListener("click", onDocClick);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("click", onDocClick);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return { open, setOpen, anchorRef };
}

export function useCopiedKey() {
  const [copied, setCopied] = useState<{ readonly key: string } | null>(null);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(null), 1500);
    return () => window.clearTimeout(timer);
  }, [copied]);

  function trackCopy(copying: Promise<boolean>, key = "copied") {
    void copying.then((succeeded) => {
      if (succeeded) setCopied({ key });
    });
  }

  return { copiedKey: copied?.key ?? null, trackCopy };
}
