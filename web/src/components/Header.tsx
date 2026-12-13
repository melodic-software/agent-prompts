import { useEffect, useRef, useState } from "react";

import type { Profile, ThemeMode } from "../domain/types.ts";

import { Icon } from "./Icons.tsx";

interface HeaderProps {
  readonly nav: "prompts" | "rules";
  readonly modKey: string;
  readonly themeMode: ThemeMode;
  readonly profiles: readonly Profile[];
  readonly activeProfile: Profile;
  readonly overridesOn: boolean;
  readonly optInOrgAvailable: boolean;
  readonly orgOptInEnabled: boolean;
  readonly onGoHome: () => void;
  readonly onSelectNav: (nav: "prompts" | "rules") => void;
  readonly onOpenPicker: () => void;
  readonly onSelectProfile: (profileId: string) => void;
  readonly onToggleOverrides: () => void;
  readonly onToggleOrgOptIn: () => void;
  readonly onOpenProfileDialog: () => void;
  readonly onSelectTheme: (mode: ThemeMode) => void;
  readonly onOpenShortcuts: () => void;
}

export function Header(props: HeaderProps) {
  const {
    nav,
    modKey,
    themeMode,
    profiles,
    activeProfile,
    overridesOn,
    optInOrgAvailable,
    orgOptInEnabled,
    onGoHome,
    onSelectNav,
    onOpenPicker,
    onSelectProfile,
    onToggleOverrides,
    onToggleOrgOptIn,
    onOpenProfileDialog,
    onSelectTheme,
    onOpenShortcuts,
  } = props;

  const [popoverOpen, setPopoverOpen] = useState(false);
  const anchorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!popoverOpen) return;
    function onDocClick(event: MouseEvent) {
      if (anchorRef.current && !anchorRef.current.contains(event.target as Node)) {
        setPopoverOpen(false);
      }
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setPopoverOpen(false);
    }
    document.addEventListener("click", onDocClick);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("click", onDocClick);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [popoverOpen]);

  const overridesEffective =
    overridesOn && Boolean(activeProfile.body.trim() || activeProfile.url.trim());
  const triggerLabel =
    activeProfile.id === "universal"
      ? "Universal"
      : overridesOn
        ? activeProfile.name
        : `${activeProfile.name} (off)`;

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
            <button
              type="button"
              className="nav-tab"
              aria-current={nav === "prompts" ? "page" : undefined}
              onClick={() => onSelectNav("prompts")}
            >
              Prompts
            </button>
            <button
              type="button"
              className="nav-tab"
              aria-current={nav === "rules" ? "page" : undefined}
              onClick={() => onSelectNav("rules")}
            >
              Rules
            </button>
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
            <span className="tabular hide-mobile">{modKey}+K</span>
          </button>

          <div className="popover-anchor" ref={anchorRef}>
            <button
              type="button"
              className="profile-trigger"
              aria-expanded={popoverOpen}
              aria-controls="profilePopover"
              data-testid="profile-trigger"
              onClick={() => setPopoverOpen((v) => !v)}
            >
              <span
                className={`status-dot ${overridesEffective ? "on" : ""}`}
                aria-hidden="true"
              />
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
                      style={{
                        justifyContent: "space-between",
                        width: "100%",
                        background: selected ? "var(--accent-soft)" : undefined,
                        color: selected ? "var(--accent)" : "var(--ink)",
                        fontWeight: selected ? 600 : undefined,
                      }}
                      onClick={() => {
                        onSelectProfile(p.id);
                        setPopoverOpen(false);
                      }}
                    >
                      <span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>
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
                <div className="switch-row">
                  <div>
                    <div style={{ fontWeight: 500 }}>Include overrides</div>
                    <div className="field-hint">Apply profile header &amp; rules</div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={overridesOn}
                    className="switch-btn"
                    aria-label="Include profile overrides"
                    onClick={onToggleOverrides}
                  />
                </div>

                {optInOrgAvailable ? (
                  <div className="switch-row">
                    <div>
                      <div style={{ fontWeight: 500 }}>Opt-in org profile</div>
                      <div className="field-hint">Deploy-time URL (OFF by default)</div>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={orgOptInEnabled}
                      className="switch-btn"
                      aria-label="Enable opt-in organization profile"
                      onClick={onToggleOrgOptIn}
                    />
                  </div>
                ) : null}

                <div
                  className="field-hint"
                  style={{
                    borderTop: "var(--hairline) solid var(--border)",
                    paddingTop: 8,
                  }}
                >
                  Defaults: {activeProfile.deliveryMode} · {activeProfile.contextLoading} ·{" "}
                  {activeProfile.harness} · {activeProfile.outputMode}
                </div>
              </div>
            </div>
          </div>

          <div className="segmented" role="group" aria-label="Color theme" data-testid="theme-switcher">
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
          </div>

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
