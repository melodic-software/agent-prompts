import type { RefObject } from "react";

import { FORMAT_LABELS } from "../domain/copyFormats.ts";
import { describeProfileDelivery } from "../domain/permission.ts";
import type { ActiveTab, Profile, ThemeMode, VocabDoc } from "../domain/types.ts";
import { resolveVocabDocs } from "../domain/vocabulary.ts";
import { usePopover } from "../state/uiHooks.ts";
import type { RemoteOverridesStatus } from "../state/useProfilesState.ts";
import { Icon } from "./Icons.tsx";
import { SwitchRow } from "./Switch.tsx";

interface HeaderProps {
  readonly nav: ActiveTab;
  readonly hasCards?: boolean;
  readonly hasGuides: boolean;
  readonly modKey: string;
  readonly themeMode: ThemeMode;
  readonly profiles: readonly Profile[];
  readonly activeProfile: Profile;
  readonly allVocabs: readonly VocabDoc[];
  readonly overridesOn: boolean;
  readonly optInOrgAvailable: boolean;
  readonly optInOrgLabel: string;
  readonly orgOptInEnabled: boolean;
  readonly remoteOverridesStatus?: RemoteOverridesStatus;
  readonly remoteOverridesError?: string | null;
  readonly storageWarning?: string | null;
  readonly profileTriggerRef?: RefObject<HTMLButtonElement | null>;
  readonly onGoHome: () => void;
  readonly onSelectNav: (nav: ActiveTab) => void;
  readonly onOpenPicker: () => void;
  readonly onSelectProfile: (profileId: string) => void;
  readonly onToggleOverrides: () => void;
  readonly onToggleOrgOptIn: () => void;
  readonly onRetryRemoteOverrides?: () => void;
  readonly onOpenProfileDialog: () => void;
  readonly onSelectTheme: (mode: ThemeMode) => void;
  readonly onOpenShortcuts: () => void;
}

const NAV_TABS: readonly (readonly [ActiveTab, string])[] = [
  ["prompts", "Prompts"],
  ["cards", "Cards"],
  ["rules", "Rules"],
  ["vocabulary", "Vocabulary"],
  ["guides", "Guides"],
];

function ProfileStatusNotices(props: {
  readonly orgOptInEnabled: boolean;
  readonly remoteOverridesStatus: RemoteOverridesStatus;
  readonly remoteOverridesError: string | null;
  readonly storageWarning: string | null;
  readonly onRetryRemoteOverrides?: (() => void) | undefined;
}) {
  const {
    orgOptInEnabled,
    remoteOverridesStatus,
    remoteOverridesError,
    storageWarning,
    onRetryRemoteOverrides,
  } = props;

  return (
    <>
      {orgOptInEnabled && remoteOverridesStatus === "loading" ? (
        <div className="inline-status-row" role="status" aria-live="polite">
          <span>Loading organization overrides…</span>
        </div>
      ) : null}

      {orgOptInEnabled && remoteOverridesStatus === "error" ? (
        <div className="retry-banner" role="alert">
          <span>{remoteOverridesError ?? "Could not load organization overrides."}</span>
          {onRetryRemoteOverrides ? (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={onRetryRemoteOverrides}
            >
              Retry
            </button>
          ) : null}
        </div>
      ) : null}

      {storageWarning ? (
        <div className="retry-banner" role="status">
          <span>{storageWarning}</span>
        </div>
      ) : null}
    </>
  );
}

export function Header(props: HeaderProps) {
  const {
    nav,
    hasCards = true,
    hasGuides,
    modKey,
    themeMode,
    profiles,
    activeProfile,
    allVocabs,
    overridesOn,
    optInOrgAvailable,
    optInOrgLabel,
    orgOptInEnabled,
    remoteOverridesStatus = "idle",
    remoteOverridesError = null,
    storageWarning = null,
    profileTriggerRef,
    onGoHome,
    onSelectNav,
    onOpenPicker,
    onSelectProfile,
    onToggleOverrides,
    onToggleOrgOptIn,
    onRetryRemoteOverrides,
    onOpenProfileDialog,
    onSelectTheme,
    onOpenShortcuts,
  } = props;

  const {
    open: popoverOpen,
    setOpen: setPopoverOpen,
    anchorRef,
    triggerRef,
  } = usePopover(profileTriggerRef ? { triggerRef: profileTriggerRef } : undefined);
  const activeTriggerRef = profileTriggerRef ?? triggerRef;

  const overridesEffective =
    overridesOn && Boolean(activeProfile.body.trim() || activeProfile.url.trim());
  const triggerLabel =
    activeProfile.id === "universal"
      ? "Universal"
      : overridesOn
        ? activeProfile.name
        : `${activeProfile.name} (off)`;
  const visibleTabs = NAV_TABS.filter(
    ([tab]) => (tab !== "guides" || hasGuides) && (tab !== "cards" || hasCards),
  );
  const defaultVocabCount = resolveVocabDocs(allVocabs, activeProfile.defaultVocabs ?? []).length;

  return (
    <header className="app-header">
      <div className="app-header-inner">
        <div className="header-left">
          <button
            type="button"
            className="brand-btn"
            title="Back to prompt catalog"
            onClick={onGoHome}
          >
            <span className="brand-dot" aria-hidden="true" />
            <span>Agent prompts</span>
          </button>

          <nav className="top-nav" aria-label="Primary navigation">
            {visibleTabs.map(([tabId, label]) => (
              <button
                key={tabId}
                type="button"
                className="nav-tab"
                data-testid={`nav-tab-${tabId}`}
                aria-current={nav === tabId ? "page" : undefined}
                onClick={() => onSelectNav(tabId)}
              >
                {label}
              </button>
            ))}
          </nav>
        </div>

        <div className="header-right">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            aria-label="Quick switch prompt"
            title="Quick switch prompt"
            data-testid="quick-picker-btn"
            onClick={onOpenPicker}
          >
            <Icon name="search" small />
            <span className="tabular hide-mobile" aria-hidden="true">
              {modKey}+K
            </span>
          </button>

          <div className="popover-anchor" ref={anchorRef}>
            <button
              ref={activeTriggerRef}
              type="button"
              className="profile-trigger"
              aria-expanded={popoverOpen}
              aria-controls="profilePopover"
              title={triggerLabel}
              data-testid="profile-trigger"
              onClick={() => setPopoverOpen((v) => !v)}
            >
              <span className={`status-dot ${overridesEffective ? "on" : ""}`} aria-hidden="true" />
              <span className="truncate">{triggerLabel}</span>
              <Icon name="chevronDown" small />
            </button>

            <div id="profilePopover" className="popover-panel" hidden={!popoverOpen}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 8,
                }}
              >
                <span
                  style={{
                    fontSize: "0.75rem",
                    fontWeight: 600,
                    textTransform: "uppercase",
                    letterSpacing: "0.04em",
                    color: "var(--ink-muted)",
                  }}
                >
                  Active profile &amp; defaults
                </span>
                <button
                  type="button"
                  className="btn btn-quiet btn-sm"
                  onClick={() => {
                    activeTriggerRef.current?.focus();
                    setPopoverOpen(false);
                    onOpenProfileDialog();
                  }}
                >
                  Edit defaults…
                </button>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                {profiles.map((p) => {
                  const selected = p.id === activeProfile.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      className="btn btn-quiet btn-sm"
                      aria-current={selected ? "true" : undefined}
                      style={{
                        justifyContent: "space-between",
                        width: "100%",
                        background: selected ? "var(--accent-soft)" : undefined,
                        color: selected ? "var(--accent)" : "var(--ink)",
                        fontWeight: selected ? 600 : undefined,
                      }}
                      onClick={() => {
                        activeTriggerRef.current?.focus();
                        onSelectProfile(p.id);
                        setPopoverOpen(false);
                      }}
                    >
                      <span title={p.name} style={{ overflow: "hidden", textOverflow: "ellipsis" }}>
                        {p.name}
                      </span>
                      {selected ? <Icon name="check" small /> : null}
                    </button>
                  );
                })}
              </div>

              <div
                style={{
                  borderTop: "var(--hairline) solid var(--border)",
                  paddingTop: 10,
                  display: "flex",
                  flexDirection: "column",
                  gap: 10,
                }}
              >
                <SwitchRow
                  title="Include overrides"
                  hint="Apply profile header & rules"
                  checked={overridesOn}
                  onToggle={onToggleOverrides}
                />

                {optInOrgAvailable ? (
                  <SwitchRow
                    title={optInOrgLabel || "Opt-in org profile"}
                    hint="Deploy-time URL (OFF by default)"
                    checked={orgOptInEnabled}
                    onToggle={onToggleOrgOptIn}
                  />
                ) : null}

                <ProfileStatusNotices
                  orgOptInEnabled={orgOptInEnabled}
                  remoteOverridesStatus={remoteOverridesStatus}
                  remoteOverridesError={remoteOverridesError}
                  storageWarning={storageWarning}
                  onRetryRemoteOverrides={onRetryRemoteOverrides}
                />

                <div
                  className="field-hint"
                  style={{ borderTop: "var(--hairline) solid var(--border)", paddingTop: 8 }}
                >
                  Defaults: {describeProfileDelivery(activeProfile.deliveryMode)} ·{" "}
                  {activeProfile.contextLoading} · {activeProfile.harness} ·{" "}
                  {FORMAT_LABELS[activeProfile.outputMode]}
                  {defaultVocabCount > 0 ? ` · ${defaultVocabCount} vocab` : ""}
                </div>
              </div>
            </div>
          </div>

          <fieldset className="segmented" aria-label="Color theme" data-testid="theme-switcher">
            {(["system", "light", "dark"] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                aria-pressed={themeMode === mode}
                onClick={() => onSelectTheme(mode)}
              >
                {mode.charAt(0).toUpperCase() + mode.slice(1)}
              </button>
            ))}
          </fieldset>

          <button
            type="button"
            className="btn-icon hide-mobile"
            aria-label="Keyboard shortcuts"
            title="Keyboard shortcuts"
            onClick={onOpenShortcuts}
          >
            <Icon name="help" />
          </button>
        </div>
      </div>
    </header>
  );
}
