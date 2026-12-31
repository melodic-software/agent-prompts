import {
  useCallback,
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

import { href, TAB_STARTS, type Tab, tabOf, withoutView } from "../domain/addresses.ts";
import { choosePlace, nameOfPage } from "../domain/nearestThing.ts";
import { type ParsedAddress, parseAddress, type Shelf } from "../domain/routing.ts";
import type { Manifest, Work } from "../domain/types.ts";
import { showPlace } from "./arrival.ts";
import { createNavigation } from "./navigation.ts";

const NOTHING_ASKED: ParsedAddress = {
  route: TAB_STARTS.prompts,
  missing: null,
  switchesOn: null,
  unknown: [],
  query: null,
};

/** The open page, its window and the ways to another one. */
export function useNavigation(manifest: Manifest, work: Work) {
  const [navigation] = useState(createNavigation);
  useEffect(() => navigation.connect(), [navigation]);
  const place = useSyncExternalStore(
    navigation.subscribe,
    navigation.getSnapshot,
    navigation.getSnapshot,
  );
  const { localPrompts, localVocabs, customVocabPresets } = work;
  const shelf = useMemo<Shelf>(
    () => ({ manifest, localPrompts, localVocabs, customVocabPresets }),
    [manifest, localPrompts, localVocabs, customVocabPresets],
  );
  const asked = useMemo(
    () => parseAddress(place.hash, shelf) ?? NOTHING_ASKED,
    [place.hash, shelf],
  );
  const found = useMemo(() => choosePlace(asked, shelf), [asked, shelf]);
  // Why: the same page keeps its route while only the things around it change.
  const [kept, setKept] = useState(found.route);
  const route = href(kept) === href(found.route) ? kept : found.route;
  if (route !== kept) setKept(route);

  const title = nameOfPage(route, shelf);
  useEffect(() => {
    document.title = `${title}, Agent prompts`;
  }, [title]);

  const tabHref = useCallback(
    (tab: Tab): string => {
      const start = href(TAB_STARTS[tab]);
      const last = tab === tabOf(route) ? null : navigation.lastPlaceIn(tab);
      return last && parseAddress(last, shelf)?.missing === null ? last : start;
    },
    [navigation, route, shelf],
  );

  return {
    navigation,
    place,
    asked,
    found,
    route,
    tab: tabOf(route),
    placeNotice: place.notice ?? found.notice,
    tabHref,
  };
}

interface ArrivalOptions
  extends Pick<
    ReturnType<typeof useNavigation>,
    "navigation" | "place" | "asked" | "found" | "route"
  > {
  readonly onSwitch: (switches: NonNullable<ParsedAddress["switchesOn"]>) => void;
  readonly valuesToFill: readonly string[];
  readonly onArrive: () => void;
}

/** What an address does once, when its page is there: its switches, its window, the scroll position and the focus. */
export function useArrival(options: ArrivalOptions): void {
  const { place, route } = options;
  const arrive = useEffectEvent(() => {
    const { navigation, asked, found, onSwitch, onArrive, valuesToFill } = options;
    const { maySwitch } = place;
    navigation.arrive(route, found.notice);
    onArrive();
    if (maySwitch && asked.switchesOn) onSwitch(asked.switchesOn);
    showPlace(route, place, valuesToFill);
    if (maySwitch && asked.query) navigation.openWindow({ kind: "search", query: asked.query });
  });
  const arrival = `${place.visit} ${href(withoutView(route))}`;
  const arrivedRef = useRef("");
  useLayoutEffect(() => {
    if (arrivedRef.current === arrival) return;
    arrivedRef.current = arrival;
    arrive();
  }, [arrival]);
}
