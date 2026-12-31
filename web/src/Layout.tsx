import { useLayoutEffect } from "react";

import { CardsPage } from "./cards/CardsPage.tsx";
import type { AppRoute } from "./domain/addresses.ts";
import { type App, useApp } from "./frame/AppContext.tsx";
import { focusFirst, MAIN_COPY, PAGE_TITLE } from "./frame/focus.ts";
import { Header } from "./frame/Header.tsx";
import { placeOf, TAB_LOOKS } from "./frame/places.ts";
import { Icon } from "./look/Icon.tsx";
import { PromptList } from "./prompts/PromptList.tsx";
import { PromptPage } from "./prompts/PromptPage.tsx";
import { ReadingList } from "./reading/ReadingList.tsx";
import { ReadingPage } from "./reading/ReadingPage.tsx";
import { YourRulesPage } from "./reading/YourRulesPage.tsx";
import { SearchWindow } from "./search/SearchWindow.tsx";
import { AssignmentWindow } from "./vocabulary/AssignmentWindow.tsx";
import { PresetWindow } from "./vocabulary/PresetWindow.tsx";
import { VocabularyList } from "./vocabulary/VocabularyList.tsx";
import { VocabularyPage } from "./vocabulary/VocabularyPage.tsx";
import { ListWindow } from "./windows/ListWindow.tsx";
import { PromptWindow } from "./windows/PromptWindow.tsx";
import { SettingsWindow } from "./windows/SettingsWindow.tsx";

function Page({ route }: { readonly route: AppRoute }) {
  switch (route.kind) {
    case "prompt":
      return <PromptPage />;
    case "cards":
      return <CardsPage route={route} />;
    case "own-rules":
      return <YourRulesPage />;
    case "rule":
    case "guide":
      return <ReadingPage route={route} />;
    default:
      return <VocabularyPage route={route} />;
  }
}

const LISTS = {
  prompts: PromptList,
  cards: null,
  vocabulary: VocabularyList,
  reading: ReadingList,
} as const;

function FrontWindow({ window: open }: { readonly window: NonNullable<App["window"]> }) {
  switch (open.kind) {
    case "search":
      return <SearchWindow query={open.query} />;
    case "settings":
      return <SettingsWindow key={open.profileId} profileId={open.profileId} />;
    case "edit-prompt":
      return <PromptWindow slug={open.slug} from={open.from} />;
    case "edit-list":
      return <ListWindow slug={open.slug} from={open.from} />;
    case "save-preset":
      return <PresetWindow />;
    case "assignment":
      return <AssignmentWindow slugs={open.slugs} terms={open.terms} />;
  }
}

function PlaceNote() {
  const { placeNotice, openWindow } = useApp();
  if (!placeNotice) return null;
  const { text, search } = placeNotice;
  return (
    <p className="page-note">
      <Icon name="warn" />
      {text}{" "}
      {search === null ? null : (
        <button
          type="button"
          className="text-button"
          onClick={() => openWindow({ kind: "search", query: search })}
        >
          Search for it
        </button>
      )}
    </p>
  );
}

function Spoken() {
  const { text, isAlert } = useApp().announcement;
  return (
    <p className="unseen" role={isAlert ? "alert" : "status"}>
      {text}
    </p>
  );
}

/** The page of the address between the header and the bar, and the window over it. */
export function Layout() {
  const { route, tab, window: open } = useApp();
  const List = LISTS[tab];
  const { hue } = route.kind === "own-rules" ? placeOf(route).look : TAB_LOOKS[tab];
  useLayoutEffect(() => {
    document.documentElement.dataset.hue = hue;
  }, [hue]);
  return (
    <>
      <button type="button" className="skip" onClick={() => focusFirst(PAGE_TITLE)}>
        Skip to content
      </button>
      <button type="button" className="skip" onClick={() => focusFirst(MAIN_COPY, PAGE_TITLE)}>
        Skip to Copy
      </button>
      <Header />
      <div className="page" data-tab={tab}>
        {List ? <List /> : null}
        <main>
          <PlaceNote />
          <Page key={route.kind === "prompt" ? route.slug : route.kind} route={route} />
        </main>
      </div>
      {open ? <FrontWindow window={open} /> : null}
      <Spoken />
    </>
  );
}
