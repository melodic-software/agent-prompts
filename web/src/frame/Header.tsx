import { href, TAB_STARTS, type Tab, tabOf } from "../domain/addresses.ts";
import { Icon } from "../look/Icon.tsx";
import { useApp } from "./AppContext.tsx";
import { TAB_LOOKS } from "./places.ts";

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
    <header className="header" data-hue={TAB_LOOKS[openTab].hue}>
      <a className="site-name" href={href(TAB_STARTS.prompts)}>
        <span className="site-mark" aria-hidden="true">
          {TABS.map(([tab]) => (
            <span key={tab} data-hue={TAB_LOOKS[tab].hue} />
          ))}
        </span>
        Agent prompts
      </a>
      <nav className="tabs" aria-label="Main">
        {TABS.map(([tab, word]) => (
          <a
            key={tab}
            href={tabHref(tab)}
            data-hue={TAB_LOOKS[tab].hue}
            aria-current={tab === openTab ? "page" : undefined}
          >
            <Icon name={TAB_LOOKS[tab].icon} />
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
          <span className="search-word">Search</span>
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
          <Icon name="gear" />
          <span className="settings-word">Settings</span>
        </button>
      </div>
    </header>
  );
}
