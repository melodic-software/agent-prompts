import { useState } from "react";

import { createNewProfile } from "../domain/sources.ts";
import type { Profile, ThemeMode } from "../domain/types.ts";
import { useApp } from "../frame/AppContext.tsx";
import { Dialog } from "../frame/Dialog.tsx";
import { Icon } from "../look/Icon.tsx";
import { KIND } from "../look/look.ts";
import { BackupSection } from "./BackupSection.tsx";
import { NEW_PROFILE } from "./newProfile.ts";
import { Panel } from "./Panel.tsx";
import { ProfileForm } from "./ProfileForm.tsx";
import { Setting } from "./SettingsForm.tsx";

const THEMES: readonly (readonly [ThemeMode, string])[] = [
  ["system", "Like the system"],
  ["light", "Light"],
  ["dark", "Dark"],
];

const KEYS = [
  [["Ctrl+K", "/"], "Search"],
  [["Ctrl+Shift+C"], "Copy what the main button takes"],
  [["Ctrl+Z"], "Undo, outside of fields"],
  [["Esc"], "Close what is in front"],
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
      <button type="button" className="quiet-button" onClick={app.toggleOrgOptIn}>
        Use
      </button>
    </div>
  );
}

function ProfileRow({
  profile,
  onEdit,
}: {
  readonly profile: Profile;
  readonly onEdit: () => void;
}) {
  const { activeProfile, selectProfile, toggleOrgOptIn, remoteOverridesStatus } = useApp();
  const { id, name, optInDeploy } = profile;
  const inUse = id === activeProfile.id;
  return (
    <div className="profile-row" aria-current={inUse || undefined}>
      {inUse ? <Icon name="check" /> : null}
      <span>{name}</span>
      {optInDeploy && remoteOverridesStatus === "loading" ? <small>Loading…</small> : null}
      {inUse ? (
        <small>in use</small>
      ) : (
        <button
          type="button"
          className="quiet-button"
          aria-label={`Use ${name}`}
          onClick={() => selectProfile(id)}
        >
          Use
        </button>
      )}
      {optInDeploy ? (
        <button
          type="button"
          className="quiet-button"
          aria-label={`Turn off ${name}`}
          onClick={toggleOrgOptIn}
        >
          Turn off
        </button>
      ) : (
        <button type="button" className="quiet-button" aria-label={`Edit ${name}`} onClick={onEdit}>
          <Icon name="pen" />
          Edit
        </button>
      )}
    </div>
  );
}

interface ProfilesProps {
  readonly onEdit: (profile: Profile) => void;
  readonly onNew: () => void;
}

function Profiles({ onEdit, onNew }: ProfilesProps) {
  return (
    <Panel icon="person" title="Profiles">
      {useApp().allProfiles.map((profile) => (
        <ProfileRow key={profile.id} profile={profile} onEdit={() => onEdit(profile)} />
      ))}
      <OrganizationRow />
      <button type="button" className="quiet-button" onClick={onNew}>
        <Icon name="plus" />
        New profile
      </button>
    </Panel>
  );
}

function Appearance() {
  const { themeMode, setThemeMode } = useApp();
  return (
    <Panel icon="palette" title="Look">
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
    </Panel>
  );
}

function Keys() {
  const { slashOpensSearch, setSlashOpensSearch } = useApp();
  return (
    <Panel icon="bolt" title="Keys">
      <dl className="key-list">
        {KEYS.map(([keys, effect]) => (
          <div key={effect}>
            <dt>
              {keys.map((key) => (
                <kbd key={key}>{key}</kbd>
              ))}
            </dt>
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
    </Panel>
  );
}

interface Edited {
  readonly profile: Profile;
  readonly isNew: boolean;
}

const startNew = (): Edited => ({ profile: createNewProfile(), isNew: true });

function findEdited(profiles: readonly Profile[], wanted: string | undefined): Edited | null {
  if (wanted === NEW_PROFILE) return startNew();
  const profile = profiles.find(({ id }) => id === wanted);
  return profile && !profile.optInDeploy ? { profile, isNew: false } : null;
}

export function SettingsWindow({ profileId }: { readonly profileId?: string | undefined }) {
  const { allProfiles, closeWindow } = useApp();
  const [edited, setEdited] = useState(() => findEdited(allProfiles, profileId));
  if (edited) {
    const { profile, isNew } = edited;
    return (
      <ProfileForm
        key={profile.id}
        profile={allProfiles.find(({ id }) => id === profile.id) ?? profile}
        isNew={isNew}
        onBack={() => setEdited(null)}
      />
    );
  }
  return (
    <Dialog
      title="Settings"
      name="settings-window"
      sign={{ icon: KIND.settings.icon }}
      onClose={closeWindow}
    >
      <div className="window-body panels">
        <Profiles
          onEdit={(profile) => setEdited({ profile, isNew: false })}
          onNew={() => setEdited(startNew())}
        />
        <Appearance />
        <BackupSection />
        <Keys />
      </div>
    </Dialog>
  );
}
