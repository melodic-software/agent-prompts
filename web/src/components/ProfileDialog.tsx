import { type RefObject, useEffect, useEffectEvent, useState } from "react";

import { createNewProfile } from "../domain/sources.ts";
import type { Profile, VocabDoc } from "../domain/types.ts";
import { resolveVocabSlugs } from "../domain/vocabulary.ts";
import type { BackupReview } from "../state/backup.ts";
import { type DraftStore, useDraft, useModalDialog } from "../state/uiHooks.ts";
import type { RemoteOverridesStatus } from "../state/useProfilesState.ts";
import { Icon } from "./Icons.tsx";
import { ProfileDefaultsFields } from "./ProfileFormFields.tsx";
import { ProfileDialogBanners, ProfileSidebar } from "./ProfileVocabField.tsx";

interface ProfileDialogProps {
  readonly open: boolean;
  readonly profiles: readonly Profile[];
  readonly activeProfileId: string;
  readonly adapterSlugs: readonly string[];
  readonly allVocabs: readonly VocabDoc[];
  readonly triggerRef?: RefObject<HTMLElement | null>;
  readonly remoteOverridesStatus?: RemoteOverridesStatus;
  readonly remoteOverridesError?: string | null;
  readonly storageWarning?: string | null;
  readonly drafts: DraftStore;
  readonly onClose: () => void;
  readonly onDuplicateProfile: (source: Profile) => Profile;
  readonly onSaveProfile: (updated: Profile, options?: { readonly use?: boolean }) => void;
  readonly onDeleteProfile: (profileId: string) => void;
  readonly onRetryRemoteOverrides?: () => void;
  readonly onExportJson: () => void;
  readonly onReviewImport: (file: File) => Promise<BackupReview | null>;
  readonly onImport: (review: BackupReview) => void;
}

function findProfile(profiles: readonly Profile[], id: string): Profile | null {
  return profiles.find((p) => p.id === id) ?? profiles[0] ?? null;
}

export function ProfileDialog(props: ProfileDialogProps) {
  const {
    open,
    profiles,
    activeProfileId,
    adapterSlugs,
    allVocabs,
    triggerRef,
    remoteOverridesStatus = "idle",
    remoteOverridesError = null,
    storageWarning = null,
    drafts,
    onDuplicateProfile,
    onSaveProfile,
    onDeleteProfile,
    onRetryRemoteOverrides,
    onExportJson,
    onReviewImport,
    onImport,
  } = props;

  const [editingId, setEditingId] = useState(activeProfileId);
  const [importReview, setImportReview] = useState<BackupReview | null>(null);
  const [pendingAction, setPendingAction] = useState<{ readonly run: () => void } | null>(null);
  // Why: a new profile is stored only when it is saved.
  const [newProfile, setNewProfile] = useState(createNewProfile);
  const isNew = editingId === newProfile.id;
  const listed = isNew ? [...profiles, newProfile] : profiles;

  const selected = findProfile(listed, editingId) ?? newProfile;
  const {
    fields: draft,
    isDirty,
    patch,
    clear,
  } = useDraft(drafts, `profile:${isNew ? "new" : selected.id}`, selected);

  function onClose() {
    clear();
    props.onClose();
  }

  const { dialogRef, confirmingClose, requestClose, confirmDiscard, cancelDiscard } =
    useModalDialog({ open, onClose, isDirty, ...(triggerRef ? { triggerRef } : {}) });

  const startEditing = useEffectEvent(() => setEditingId(activeProfileId));
  useEffect(() => {
    if (open) startEditing();
    setImportReview(null);
    setPendingAction(null);
  }, [open]);

  useEffect(() => {
    if (!isDirty || confirmingClose) setPendingAction(null);
  }, [isDirty, confirmingClose]);

  function setDraft(next: Profile) {
    const keys = Object.keys(next) as (keyof Profile)[];
    const changed = keys.filter((key) => next[key] !== draft[key]);
    patch(Object.fromEntries(changed.map((key) => [key, next[key]])));
  }

  function selectProfileToEdit(profileId: string) {
    setEditingId(profileId);
    setPendingAction(null);
  }

  function guardDirty(action: () => void) {
    if (!isDirty) {
      action();
      return;
    }
    cancelDiscard();
    setPendingAction({ run: action });
  }

  function handleSelectProfile(profileId: string) {
    if (profileId === draft.id) return;
    guardDirty(() => selectProfileToEdit(profileId));
  }

  function handleCancelDiscard() {
    setPendingAction(null);
    cancelDiscard();
  }

  function handleConfirmDiscard() {
    if (pendingAction) {
      const next = pendingAction;
      setPendingAction(null);
      clear();
      next.run();
      return;
    }
    confirmDiscard();
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const { submitter } = event.nativeEvent as SubmitEvent;
    const saved: Profile = {
      ...draft,
      name: draft.builtin ? "Universal" : draft.name.trim() || "Untitled profile",
      defaultScope: draft.defaultScope.trim(),
      defaultVocabs: resolveVocabSlugs(allVocabs, draft.defaultVocabs ?? []),
      url: draft.builtin ? "" : draft.url.trim(),
      body: draft.builtin ? "" : draft.body,
    };
    onSaveProfile(saved, { use: submitter?.getAttribute("value") === "use" });
    if (isNew) setNewProfile(createNewProfile());
    onClose();
  }

  const readOnly = Boolean(draft.optInDeploy);
  const isBuiltin = Boolean(draft.builtin);
  const locked = readOnly || isBuiltin;

  return (
    <dialog ref={dialogRef} aria-labelledby="profileDialogTitle">
      <div className="dialog-shell">
        <div className="dialog-head">
          <div>
            <h2 id="profileDialogTitle">Profiles and global defaults</h2>
            <p>
              Defaults apply to every prompt automatically and can still be overridden per copy.
              Stored strictly in this browser.
            </p>
          </div>
          <button
            type="button"
            className="btn-icon"
            aria-label="Close dialog"
            onClick={requestClose}
          >
            <Icon name="close" />
          </button>
        </div>

        <div className="dialog-body">
          <ProfileDialogBanners
            confirmingClose={confirmingClose || pendingAction !== null}
            onCancelDiscard={handleCancelDiscard}
            onConfirmDiscard={handleConfirmDiscard}
            importReview={importReview}
            onCancelImport={() => setImportReview(null)}
            onConfirmImport={() => {
              if (importReview) onImport(importReview);
              setImportReview(null);
            }}
            remoteOverridesStatus={remoteOverridesStatus}
            remoteOverridesError={remoteOverridesError}
            onRetryRemoteOverrides={onRetryRemoteOverrides}
            storageWarning={storageWarning}
          />

          <div className="profile-dialog-grid">
            <ProfileSidebar
              profiles={listed}
              activeId={draft.id}
              onCreate={() => guardDirty(() => selectProfileToEdit(newProfile.id))}
              onSelect={handleSelectProfile}
              onExportJson={onExportJson}
              onSelectImportFile={(file) => void onReviewImport(file).then(setImportReview)}
            />

            <form
              onSubmit={handleSubmit}
              style={{ display: "flex", flexDirection: "column", gap: 12 }}
            >
              <div className="field">
                <label className="field-label" htmlFor="pfName">
                  Profile name
                </label>
                <input
                  id="pfName"
                  type="text"
                  required
                  disabled={locked}
                  className="input"
                  placeholder="e.g., Team conventions"
                  value={draft.name}
                  onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                />
              </div>

              <ProfileDefaultsFields
                draft={draft}
                adapterSlugs={adapterSlugs}
                allVocabs={allVocabs}
                readOnly={readOnly}
                locked={locked}
                onChange={setDraft}
              />

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 10,
                  paddingTop: 4,
                }}
              >
                {readOnly ? (
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() =>
                      guardDirty(() => selectProfileToEdit(onDuplicateProfile(draft).id))
                    }
                  >
                    Duplicate to custom
                  </button>
                ) : isBuiltin ? (
                  <span />
                ) : (
                  <button
                    type="button"
                    className="btn btn-quiet btn-sm"
                    style={{ color: "var(--danger)" }}
                    onClick={() => {
                      clear();
                      if (!isNew) onDeleteProfile(draft.id);
                      selectProfileToEdit("universal");
                    }}
                  >
                    Delete
                  </button>
                )}
                <div style={{ display: "flex", gap: 8 }}>
                  <button type="submit" disabled={readOnly} className="btn btn-primary">
                    Save defaults
                  </button>
                  {readOnly || draft.id === activeProfileId ? null : (
                    <button type="submit" value="use" className="btn btn-secondary">
                      Save and use
                    </button>
                  )}
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
    </dialog>
  );
}
