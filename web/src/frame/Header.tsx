import { Icon } from "../controls/Icons.tsx";
import { href, TAB_STARTS, type Tab, tabOf } from "../domain/addresses.ts";
import { useApp } from "./AppContext.tsx";

const TABS: readonly (readonly [tab: Tab, word: string])[] = [
  ["prompts", "Prompts"],
  ["cards", "Cards"],
  ["vocabulary", "Vocabulary"],
  ["reading", "Rules and guides"],
];

export function Header() {
  const { route, tabHref, openWindow, allProfiles, activeProfile } = useApp();
  const openTab = tabOf(route);
  return (
    <header className="header">
      <a className="site-name" href={href(TAB_STARTS.prompts)}>
        Agent prompts
      </a>
      <nav className="tabs" aria-label="Main">
        {TABS.map(([tab, word]) => (
          <a
            key={tab}
            href={tabHref(tab)}
            data-word={word}
            aria-current={tab === openTab ? "page" : undefined}
          >
            {word}
          </a>
        ))}
      </nav>
      <div className="header-tools">
        <button
          type="button"
          className="search-button"
          aria-keyshortcuts="Control+K Meta+K"
          onClick={() => openWindow({ kind: "search" })}
        >
          <Icon name="search" />
          Search
          <span className="keys" aria-hidden="true">
            Ctrl K
          </span>
        </button>
        {allProfiles.length > 1 ? (
          <button
            type="button"
            className="text-button profile-button"
            title="Profile in use"
            onClick={() => openWindow({ kind: "settings" })}
          >
            <span className="unseen">Profile </span>
            {activeProfile.name}
          </button>
        ) : null}
        <button
          type="button"
          className="text-button"
          onClick={() => openWindow({ kind: "settings" })}
        >
          Settings
        </button>
      </div>
    </header>
  );
}
