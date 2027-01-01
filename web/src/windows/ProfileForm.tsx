import { useRef, useState } from "react";

import { PermissionButtons } from "../controls/PermissionButtons.tsx";
import { href } from "../domain/addresses.ts";
import { sameValue } from "../domain/changes.ts";
import { createProfileDefaults } from "../domain/sources.ts";
import type { Profile } from "../domain/types.ts";
import { useApp } from "../frame/AppContext.tsx";
import { Dialog } from "../frame/Dialog.tsx";
import { Icon } from "../look/Icon.tsx";
import { useDraft } from "../state/uiHooks.ts";
import { Panel } from "./Panel.tsx";
import { Setting, SettingsForm } from "./SettingsForm.tsx";

interface ProfileFormProps {
  readonly profile: Profile;
  readonly isNew: boolean;
  readonly onBack: () => void;
}

const asSaved = (fields: Profile): Profile => ({ ...fields, name: fields.name.trim() });

const holdsRules = ({ body }: Profile): boolean => body.trim() !== "";

const showsRulesOf = (profile: Profile, fields: Profile): boolean =>
  !profile.builtin || holdsRules(profile) || holdsRules(fields);

export function ProfileForm({ profile, isNew, onBack }: ProfileFormProps) {
  const app = useApp();
  const { drafts, activeProfile, saveProfile, duplicateProfile, deleteProfile, closeWindow } = app;
  const start: Profile = { ...createProfileDefaults(), ...profile };
  const draftKey = `profile:${isNew ? "new" : profile.id}`;
  const { fields, patch, clear } = useDraft(drafts, draftKey, start);
  const isDraft = !sameValue(asSaved(fields), asSaved(start));
  const [wasDraft] = useState(isDraft);
  const [isAsked, setIsAsked] = useState(false);
  const nameField = useRef<HTMLInputElement>(null);
  const inUse = profile.id === activeProfile.id;
  const isMissing = isAsked && !fields.name.trim();
  const isUniversal = profile.builtin === true;
  const showsRules = showsRulesOf(profile, fields);
  const save = (use: boolean) => {
    if (!fields.name.trim()) {
      setIsAsked(true);
      nameField.current?.focus();
      return;
    }
    saveProfile(asSaved(fields), { use });
    clear();
    onBack();
  };
  return (
    <Dialog
      name="settings-window"
      sign={{ icon: "person" }}
      title={isNew ? "New profile" : `Profile ${profile.name}`}
      main={
        inUse
          ? { label: "Save", run: () => save(false) }
          : { label: "Save and use", run: () => save(true) }
      }
      more={
        <>
          {inUse ? null : (
            <button type="button" className="button" onClick={() => save(false)}>
              Save
            </button>
          )}
          {isNew ? null : (
            <button
              type="button"
              className="text-button"
              onClick={() => {
                duplicateProfile({ ...fields, name: fields.name.trim() || profile.name });
                clear();
                onBack();
              }}
            >
              Duplicate
            </button>
          )}
          {isNew || isUniversal ? null : (
            <button
              type="button"
              className="text-button"
              onClick={() => {
                deleteProfile(profile.id);
                clear();
                onBack();
              }}
            >
              Delete
            </button>
          )}
        </>
      }
      onClose={closeWindow}
    >
      <div className="window-body profile-panels">
        <button type="button" className="quiet-button" onClick={onBack}>
          <Icon name="left" />
          Back to settings
        </button>
        {wasDraft && isDraft ? (
          <p className="page-note">
            This is a draft.{" "}
            <button type="button" className="text-button" onClick={clear}>
              Discard
            </button>
          </p>
        ) : null}
        <Panel icon="person" title="This profile">
          {isUniversal ? null : (
            <Setting label={isMissing ? "Name (needed)" : "Name"}>
              {(id) => (
                <input
                  ref={nameField}
                  id={id}
                  type="text"
                  autoComplete="off"
                  aria-invalid={isMissing || undefined}
                  value={fields.name}
                  onChange={(event) => patch({ name: event.target.value })}
                />
              )}
            </Setting>
          )}
          <PermissionButtons
            withPromptDefault
            value={fields.deliveryMode}
            onChange={(deliveryMode) => patch({ deliveryMode })}
          />
          {isUniversal ? (
            <p>
              <a href={href({ kind: "own-rules" })}>Your rules apply to every profile</a>
            </p>
          ) : null}
          {showsRules ? (
            <Setting label="Rules only for this profile">
              {(id) => (
                <textarea
                  id={id}
                  rows={6}
                  spellCheck={false}
                  value={fields.body}
                  onChange={(event) => patch({ body: event.target.value })}
                />
              )}
            </Setting>
          ) : null}
        </Panel>
        <Panel icon="gear" title="More about the copies" isFolded>
          <SettingsForm of={fields} onChange={patch} />
        </Panel>
      </div>
    </Dialog>
  );
}
