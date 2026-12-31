import { useState } from "react";

import { createNewProfile } from "../domain/sources.ts";
import type { ThemeMode } from "../domain/types.ts";
import { useApp } from "../frame/AppContext.tsx";
import { Dialog } from "../frame/Dialog.tsx";
import { BackupSection } from "./BackupSection.tsx";
import { NEW_PROFILE } from "./newProfile.ts";
import { ProfileForm } from "./ProfileForm.tsx";
import { Setting } from "./SettingsForm.tsx";

const THEMES: readonly (readonly [ThemeMode, string])[] = [
  ["system", "Like the system"],
  ["light", "Light"],
  ["dark", "Dark"],
];

const KEYS = [
  ["Ctrl+K, /", "Search"],
  ["Ctrl+Shift+C", "Copy what the main button takes"],
  ["Ctrl+Z", "Undo, outside of fields"],
  ["Esc", "Close what is in front"],
] as const;

function OrganizationRow() {
  const app = useApp();
  const { optInOrgProfile, orgOptInEnabled, remoteOverridesStatus, remoteOverridesError } = app;
  if (!optInOrgProfile || orgOptInEnabled) {
    return orgOptInEnabled && remoteOverridesStatus === "error" ? (
      <p className="danger">
        {remoteOverridesError}{" "}
        <button type="button" className="text-button" onClick={app.retryRemoteOverrides}>
          Try again
        </button>
      </p>
    ) : null;
  }
  return (
    <div className="profile-row">
      <span>{optInOrgProfile.name}</span>
      <button type="button" className="text-button" onClick={app.toggleOrgOptIn}>
        Use
      </button>
    </div>
  );
}

function Profiles({ onEdit }: { readonly onEdit: (id: string) => void }) {
  const { allProfiles, activeProfile, selectProfile, remoteOverridesStatus } = useApp();
  return (
    <section>
      <h3>Profiles</h3>
      {allProfiles.map(({ id, name, optInDeploy }) => (
        <div key={id} className="profile-row">
          <span>{name}</span>
          {optInDeploy && remoteOverridesStatus === "loading" ? (
            <span className="muted">Loading…</span>
          ) : null}
          {id === activeProfile.id ? (
            <span className="muted">in use</span>
          ) : (
            <button
              type="button"
              className="text-button"
              aria-label={`Use ${name}`}
              onClick={() => selectProfile(id)}
            >
              Use
            </button>
          )}
          {optInDeploy ? null : (
            <button
              type="button"
              className="text-button"
              aria-label={`Edit ${name}`}
              onClick={() => onEdit(id)}
            >
              Edit
            </button>
          )}
        </div>
      ))}
      <OrganizationRow />
      <button type="button" className="text-button" onClick={() => onEdit(NEW_PROFILE)}>
        New profile
      </button>
    </section>
  );
}

function ThisBrowser() {
  const { themeMode, setThemeMode, slashOpensSearch, setSlashOpensSearch } = useApp();
  return (
    <section>
      <h3>This browser</h3>
      <Setting label="Theme">
        {(id) => (
          <select
            id={id}
            value={themeMode}
            onChange={(event) => setThemeMode(event.target.value as ThemeMode)}
          >
            {THEMES.map(([mode, words]) => (
              <option key={mode} value={mode}>
                {words}
              </option>
            ))}
          </select>
        )}
      </Setting>
      <BackupSection />
      <div className="setting">
        <span>Keys</span>
        <div>
          <dl className="keys">
            {KEYS.map(([key, effect]) => (
              <div key={key}>
                <dt>{key}</dt>
                <dd>{effect}</dd>
              </div>
            ))}
          </dl>
          <label className="choice">
            <input
              type="checkbox"
              checked={slashOpensSearch}
              onChange={(event) => setSlashOpensSearch(event.target.checked)}
            />
            / opens Search
          </label>
        </div>
      </div>
    </section>
  );
}

export function SettingsWindow({ profileId }: { readonly profileId?: string | undefined }) {
  const { allProfiles, closeWindow } = useApp();
  const [editing, setEditing] = useState<string | null>(profileId ?? null);
  const [blank] = useState(createNewProfile);
  const isNew = editing === NEW_PROFILE;
  const profile = isNew ? blank : allProfiles.find(({ id }) => id === editing);
  if (profile) {
    return (
      <ProfileForm
        key={profile.id}
        profile={profile}
        isNew={isNew}
        onBack={() => setEditing(null)}
      />
    );
  }
  return (
    <Dialog title="Settings" onClose={closeWindow}>
      <div className="window-body settings">
        <Profiles onEdit={setEditing} />
        <ThisBrowser />
      </div>
    </Dialog>
  );
}
