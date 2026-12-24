import { Fragment, type RefObject, useEffect, useMemo } from "react";

import { renderMarkdownHtml } from "../domain/markdown.ts";
import type { ActiveTab, DocLinkTarget } from "../domain/types.ts";
import { prefersReducedMotion, scrollElementIntoView } from "../state/uiHooks.ts";
import type { PendingDocHash } from "../state/useAppState.ts";

export function InlineCodeText({ text }: { readonly text: string }) {
  const parts = text.split(/(`[^`]+`)/g);
  let offset = 0;
  return (
    <>
      {parts.map((part) => {
        const key = `${offset}:${part}`;
        offset += part.length;
        if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
          return (
            <code key={key} className="inline-code">
              {part.slice(1, -1)}
            </code>
          );
        }
        return <Fragment key={key}>{part}</Fragment>;
      })}
    </>
  );
}

function scrollToAnchorInContainer(container: HTMLElement, rawHash: string): string | null {
  const stripped = rawHash.replace(/^#/, "");
  let id = stripped;
  try {
    id = decodeURIComponent(stripped);
  } catch {
    id = stripped;
  }
  if (!id) return null;
  const escaped = typeof CSS !== "undefined" && CSS.escape ? CSS.escape(id) : id;
  const target =
    container.querySelector<HTMLElement>(`#${escaped}`) ??
    Array.from(container.querySelectorAll<HTMLElement>("[id]")).find((el) => el.id === id) ??
    null;
  if (!target) return null;
  const viewport = target.closest<HTMLElement>(".doc-viewport");
  if (viewport) {
    const vpRect = viewport.getBoundingClientRect();
    const targetRect = target.getBoundingClientRect();
    const nextTop = viewport.scrollTop + (targetRect.top - vpRect.top) - 12;
    viewport.scrollTo({
      top: Math.max(0, nextTop),
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    });
  } else {
    scrollElementIntoView(target, "start");
  }
  return id;
}

function isActiveTab(value: string): value is ActiveTab {
  return (
    value === "prompts" ||
    value === "cards" ||
    value === "rules" ||
    value === "vocabulary" ||
    value === "guides"
  );
}

interface MarkdownNavigationOptions {
  readonly containerRef: RefObject<HTMLElement | null>;
  readonly onOpenDoc: (tab: ActiveTab, id: string, hash?: string) => void;
  readonly pendingHash?: PendingDocHash | null;
  readonly currentTab?: ActiveTab;
  readonly currentDocId?: string | undefined;
  readonly onConsumeHash?: () => void;
  readonly onAnchorSelect?: ((id: string) => void) | undefined;
}

function handleAnchorClick(
  event: MouseEvent,
  origin: HTMLElement,
  container: HTMLElement,
  onAnchorSelect?: (id: string) => void,
): boolean {
  const anchor = origin.closest<HTMLAnchorElement>("a.md-anchor-link");
  if (!anchor) return false;
  const href = anchor.getAttribute("href") ?? "";
  if (href.startsWith("#")) {
    event.preventDefault();
    const id = scrollToAnchorInContainer(container, href);
    if (id) onAnchorSelect?.(id);
  }
  return true;
}

function handleDocOpenClick(
  origin: HTMLElement,
  onOpenDoc: (tab: ActiveTab, id: string, hash?: string) => void,
): void {
  const btn = origin.closest<HTMLElement>("[data-open-doc]");
  if (!btn) return;
  const { openDoc: spec, openHash } = btn.dataset;
  if (!spec) return;
  const sep = spec.indexOf(":");
  if (sep <= 0) return;
  const tab = spec.slice(0, sep);
  const id = spec.slice(sep + 1);
  if (isActiveTab(tab) && id) {
    onOpenDoc(tab, id, openHash || undefined);
  }
}

export function useMarkdownNavigation(options: MarkdownNavigationOptions): void {
  const {
    containerRef,
    onOpenDoc,
    pendingHash,
    currentTab,
    currentDocId,
    onConsumeHash,
    onAnchorSelect,
  } = options;

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const onClick = (event: MouseEvent) => {
      const origin = event.target as HTMLElement | null;
      if (!origin || handleAnchorClick(event, origin, el, onAnchorSelect)) return;
      handleDocOpenClick(origin, onOpenDoc);
    };
    el.addEventListener("click", onClick);
    return () => el.removeEventListener("click", onClick);
  }, [containerRef, onOpenDoc, onAnchorSelect]);

  useEffect(() => {
    if (!pendingHash || !currentTab || !currentDocId) return;
    if (pendingHash.tab !== currentTab || pendingHash.id !== currentDocId) return;
    const el = containerRef.current;
    if (!el) return;
    const frame = requestAnimationFrame(() => {
      scrollToAnchorInContainer(el, pendingHash.hash);
      onConsumeHash?.();
    });
    return () => cancelAnimationFrame(frame);
  }, [containerRef, pendingHash, currentTab, currentDocId, onConsumeHash]);
}

export function MarkdownView(props: {
  readonly content: string;
  readonly docsByPath: ReadonlyMap<string, DocLinkTarget>;
  readonly currentDocPath?: string | undefined;
  readonly blobBase: string;
  readonly headingOffset?: number | undefined;
}) {
  const { content, docsByPath, currentDocPath, blobBase, headingOffset } = props;
  const html = useMemo(
    () =>
      renderMarkdownHtml(content, {
        docsByPath,
        currentDocPath,
        githubBaseBlobUrl: blobBase,
        headingOffset,
      }),
    [content, docsByPath, currentDocPath, blobBase, headingOffset],
  );
  return <div className="md-view" dangerouslySetInnerHTML={{ __html: html }} />;
}
