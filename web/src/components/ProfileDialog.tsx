import { type RefObject, useEffect, useState } from "react";

import type { Profile, VocabDoc } from "../domain/types.ts";
import { resolveVocabSlugs } from "../domain/vocabulary.ts";
import { useModalDialog } from "../state/uiHooks.ts";
import type { RemoteOverridesStatus } from "../state/useProfilesState.ts";
import { Icon } from "./Icons.tsx";
import { ProfileDefaultsFields } from "./ProfileFormFields.tsx";
import { ProfileDialogBanners, ProfileSidebar } from "./ProfileVocabField.tsx";

const NOOP = () => {};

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
  readonly onClose: () => void;
  readonly onCreateProfile: () => string;
  readonly onDuplicateProfile: (source: Profile) => Profile;
  readonly onSaveProfile: (updated: Profile) => void;
  readonly onDeleteProfile: (profileId: string) => void;
  readonly onRetryRemoteOverrides?: () => void;
  readonly onExportJson: () => void;
  readonly onImportJson: (file: File) => void;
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
    onClose,
    onCreateProfile,
    onDuplicateProfile,
    onSaveProfile,
    onDeleteProfile,
    onRetryRemoteOverrides,
    onExportJson,
    onImportJson,
  } = props;

  const [editingId, setEditingId] = useState(activeProfileId);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [pendingImportFile, setPendingImportFile] = useState<File | null>(null);
  const [pendingAction, setPendingAction] = useState<{ readonly run: () => void } | null>(null);

  const selected = findProfile(profiles, editingId);
  const [edits, setEdits] = useState<{
    readonly source: Profile | null;
    readonly draft: Profile;
  } | null>(null);
  const draft = edits?.source === selected ? edits.draft : selected;
  const isDirty = Boolean(
    edits && edits.source === selected && JSON.stringify(edits.draft) !== JSON.stringify(selected),
  );

  const { dialogRef, confirmingClose, requestClose, confirmDiscard, cancelDiscard } =
    useModalDialog({
      open: Boolean(open),
      onClose: onClose ?? NOOP,
      isDirty,
      ...(triggerRef ? { triggerRef } : {}),
    });

  useEffect(() => {
    if (!open) {
      setPendingImportFile(null);
      setPendingAction(null);
      return;
    }
    setEditingId(activeProfileId);
    setEdits(null);
    setConfirmDelete(false);
    setPendingImportFile(null);
    setPendingAction(null);
  }, [open, activeProfileId]);

  useEffect(() => {
    if (!isDirty || confirmingClose) setPendingAction(null);
  }, [isDirty, confirmingClose]);

  function setDraft(next: Profile) {
    setEdits({ source: selected, draft: next });
  }

  function selectProfileToEdit(profileId: string) {
    setEditingId(profileId);
    setEdits(null);
    setConfirmDelete(false);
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
    if (profileId === draft?.id) return;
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
      next.run();
      return;
    }
    confirmDiscard();
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft) return;
    onSaveProfile({
      ...draft,
      name: draft.builtin ? "Universal" : draft.name.trim() || "Untitled profile",
      defaultScope: draft.defaultScope.trim(),
      defaultVocabs: resolveVocabSlugs(allVocabs, draft.defaultVocabs ?? []),
      url: draft.builtin ? "" : draft.url.trim(),
      body: draft.builtin ? "" : draft.body,
    });
    onClose();
  }

  const readOnly = Boolean(draft?.optInDeploy);
  const isBuiltin = Boolean(draft?.builtin);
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
            pendingImportFile={pendingImportFile}
            onCancelImport={() => setPendingImportFile(null)}
            onConfirmImport={() => {
              if (pendingImportFile) onImportJson(pendingImportFile);
              setPendingImportFile(null);
            }}
            remoteOverridesStatus={remoteOverridesStatus}
            remoteOverridesError={remoteOverridesError}
            onRetryRemoteOverrides={onRetryRemoteOverrides}
            storageWarning={storageWarning}
          />

          <div className="profile-dialog-grid">
            <ProfileSidebar
              profiles={profiles}
              activeId={draft?.id}
              onCreate={() => guardDirty(() => selectProfileToEdit(onCreateProfile()))}
              onSelect={handleSelectProfile}
              onExportJson={onExportJson}
              onSelectImportFile={setPendingImportFile}
            />

            {draft ? (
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

                {confirmDelete && !locked ? (
                  <div className="callout">
                    <span>Delete this profile from browser storage?</span>
                    <div style={{ display: "flex", gap: 8 }}>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => setConfirmDelete(false)}
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => {
                          onDeleteProfile(draft.id);
                          selectProfileToEdit("universal");
                        }}
                      >
                        Delete profile
                      </button>
                    </div>
                  </div>
                ) : null}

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
                      onClick={() => setConfirmDelete(true)}
                    >
                      Delete
                    </button>
                  )}
                  <button type="submit" disabled={readOnly} className="btn btn-primary">
                    Save defaults
                  </button>
                </div>
              </form>
            ) : null}
          </div>
        </div>
      </div>
    </dialog>
  );
}
