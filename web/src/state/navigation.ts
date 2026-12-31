import {
  type AppRoute,
  href,
  TAB_STARTS,
  type Tab,
  tabOf,
  withoutSection,
} from "../domain/addresses.ts";
import type { PlaceNotice } from "../domain/nearestThing.ts";
import type { TickedTerms } from "../domain/types.ts";
import { isRecord } from "./storage.ts";
import { mapRecord, readSessionJson, writeSessionJson } from "./tabState.ts";

/** A window over the page. It is state of the page: Back closes it, and a reload opens the page without it. */
export type AppWindow =
  | { readonly kind: "search"; readonly query?: string }
  | { readonly kind: "settings"; readonly profileId?: string }
  | {
      readonly kind: "edit-prompt";
      readonly slug?: string;
      readonly from?: string;
    }
  | {
      readonly kind: "edit-list";
      readonly slug?: string;
      readonly from?: string;
    }
  | { readonly kind: "save-preset" }
  | {
      readonly kind: "assignment";
      readonly slugs: readonly string[];
      readonly terms?: TickedTerms;
    };

export interface Place {
  readonly hash: string;
  /** Counts the changes of the page, also when the same address is opened again. */
  readonly visit: number;
  readonly cause: "load" | "link" | "press" | "back";
  /** The address came from outside of the page, so that it may set switches. */
  readonly isForeign: boolean;
  readonly isSearchHit: boolean;
  /** Where the page was left; null: at its start or at the place that the address names. */
  readonly scroll: number | null;
  readonly notice: PlaceNotice | null;
  readonly window: AppWindow | null;
}

export interface GoOptions {
  /** Back does not lead to the present page any more. */
  readonly replace?: boolean;
  /** The focus goes to the first value to fill in, and the page opens at its start. */
  readonly isSearchHit?: boolean;
}

interface Entry {
  readonly ownEntry: true;
  readonly window?: AppWindow;
}

const PLACES_KEY = "agent_prompts_places_v1";
const OWN_ENTRY: Entry = { ownEntry: true };
const START_ADDRESSES = new Map(
  Object.entries(TAB_STARTS).map(([tab, route]) => [href(route), tab as Tab]),
);
const NAMES_A_PLACE = /[?&](section|stage)=|^#\/cards\/./;

const readEntry = (state: unknown): Partial<Entry> => (isRecord(state) ? state : {});

const isAddress = (hash: string): boolean => /^#?$|^#\//.test(hash);

function readPlaces() {
  const raw = readSessionJson(PLACES_KEY);
  const { scroll, last } = isRecord(raw) ? raw : {};
  return {
    scroll: mapRecord(scroll, (top) => (typeof top === "number" ? top : 0)),
    last: mapRecord(last, (address) => (typeof address === "string" ? address : "")),
  };
}

/**
 * Which page is open. The address is the only thing that says it; the history of the browser keeps the windows, and
 * this tab keeps how far each page was scrolled.
 */
export function createNavigation() {
  const { scroll, last } = readPlaces();
  const listeners = new Set<() => void>();
  let openTab: Tab | null = null;
  let isClosing = false;
  let waiting: (() => void)[] = [];
  let place = readFirstPlace();

  function readFirstPlace(): Place {
    const { hash = "" } = window.location;
    const { ownEntry = false, window: left } = readEntry(window.history.state);
    if (left) window.history.replaceState(OWN_ENTRY, "", hash);
    return {
      hash: isAddress(hash) ? hash : "",
      visit: 1,
      cause: "load",
      isForeign: !ownEntry,
      isSearchHit: false,
      scroll: ownEntry ? (scroll[withoutSection(hash)] ?? null) : null,
      notice: null,
      window: null,
    };
  }

  function show(next: Partial<Place>): void {
    place = { ...place, ...next };
    for (const listener of listeners) listener();
  }

  function visit(hash: string, next: Pick<Place, "cause"> & Partial<Place>): void {
    show({
      isForeign: false,
      isSearchHit: false,
      scroll: null,
      notice: null,
      window: null,
      ...next,
      hash,
      visit: place.visit + 1,
    });
  }

  function savePlaces(): void {
    scroll[withoutSection(place.hash)] = Math.round(window.scrollY ?? 0);
    writeSessionJson(PLACES_KEY, { scroll, last });
  }

  function findScroll(target: string): number | null {
    const tab = START_ADDRESSES.get(target);
    const isReturn =
      openTab !== null &&
      Object.entries(last).some(([name, address]) => name !== openTab && address === target);
    if (target === "#/" || (tab !== undefined && tab === openTab)) return 0;
    return NAMES_A_PLACE.test(target) && !isReturn
      ? null
      : (scroll[withoutSection(target)] ?? null);
  }

  function go(target: string, options: GoOptions = {}): void {
    const { replace = false, isSearchHit = false } = options;
    if (place.window && target === place.hash) closeWindow();
    if (isClosing) {
      waiting.push(() => go(target, options));
      return;
    }
    savePlaces();
    if (replace || place.window || target === place.hash) {
      window.history.replaceState(OWN_ENTRY, "", target);
    } else window.history.pushState(OWN_ENTRY, "", target);
    visit(target, {
      cause: "press",
      isSearchHit,
      scroll: isSearchHit ? null : findScroll(target),
    });
  }

  function openWindow(next: AppWindow): void {
    if (isClosing) {
      waiting.push(() => openWindow(next));
      return;
    }
    const entry: Entry = { ...OWN_ENTRY, window: next };
    if (place.window) window.history.replaceState(entry, "", place.hash);
    else window.history.pushState(entry, "", place.hash);
    show({ window: next });
  }

  function closeWindow(): void {
    if (!place.window || isClosing) return;
    isClosing = true;
    show({ window: null });
    window.history.back();
  }

  function onPopState(): void {
    const { hash } = window.location;
    const { ownEntry = false, window: opened = null } = readEntry(window.history.state);
    isClosing = false;
    if (!isAddress(hash)) {
      window.history.replaceState(OWN_ENTRY, "", place.hash);
      focusFragment(hash);
    } else if (hash === place.hash) show({ window: opened });
    else {
      savePlaces();
      visit(hash, {
        cause: ownEntry ? "back" : "link",
        isForeign: !ownEntry,
        scroll: ownEntry ? (scroll[withoutSection(hash)] ?? null) : null,
        window: opened,
      });
    }
    const next = waiting;
    waiting = [];
    for (const run of next) run();
  }

  function focusFragment(hash: string): void {
    const target = document.getElementById(hash.slice(1));
    target?.focus();
    target?.scrollIntoView({ block: "start" });
  }

  function onClick(event: MouseEvent): void {
    if (event.defaultPrevented || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target instanceof Element ? event.target.closest("a[href^='#']") : null;
    const address = link?.getAttribute("href") ?? "";
    if (!address || link?.hasAttribute("target")) return;
    event.preventDefault();
    if (isAddress(address)) go(address);
    else focusFragment(address);
  }

  return {
    getSnapshot: () => place,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    connect() {
      // Why: the browser would scroll before the page of the address is there.
      window.history.scrollRestoration = "manual";
      window.addEventListener("popstate", onPopState);
      window.addEventListener("pagehide", savePlaces);
      document.addEventListener("click", onClick);
      return () => {
        window.removeEventListener("popstate", onPopState);
        window.removeEventListener("pagehide", savePlaces);
        document.removeEventListener("click", onClick);
      };
    },
    arrive(route: AppRoute, notice: PlaceNotice | null) {
      const hash = href(route);
      openTab = tabOf(route);
      last[openTab] = withoutSection(hash);
      const { state } = window.history;
      window.history.replaceState({ ...readEntry(state), ...OWN_ENTRY }, "", hash);
      show({ hash, notice, isForeign: false });
    },
    lastPlaceIn: (tab: Tab): string | null => last[tab] || null,
    go,
    openWindow,
    closeWindow,
  };
}
