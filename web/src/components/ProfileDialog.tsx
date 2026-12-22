import { useEffect, useRef, useState } from "react";

import { LIFECYCLE_STAGE_SPECS } from "../domain/lifecycleStages.ts";
import type {
  ContextLoading,
  DeliveryMode,
  LifecycleStage,
  OutputMode,
  Profile,
  VocabDoc,
} from "../domain/types.ts";
import { resolveVocabDocs } from "../domain/vocabulary.ts";
import { Icon } from "./Icons.tsx";
import { ProfileSidebar, ProfileVocabField } from "./ProfileVocabField.tsx";

interface ProfileDialogProps {
  readonly open: boolean;
  readonly profiles: readonly Profile[];
  readonly activeProfileId: string;
  readonly adapterSlugs: readonly string[];
  readonly allVocabs: readonly VocabDoc[];
  readonly onClose: () => void;
  readonly onCreateProfile: () => string;
  readonly onDuplicateProfile: (source: Profile) => Profile;
  readonly onSaveProfile: (updated: Profile) => void;
  readonly onDeleteProfile: (profileId: string) => void;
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
    onClose,
    onCreateProfile,
    onDuplicateProfile,
    onSaveProfile,
    onDeleteProfile,
    onExportJson,
    onImportJson,
  } = props;

  const dialogRef = useRef<HTMLDialogElement>(null);
  const [editingId, setEditingId] = useState(activeProfileId);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const selected = findProfile(profiles, editingId);
  const [editedDraft, setDraft] = useState<Profile | null>(selected);
  const draft =
    editedDraft?.optInDeploy && selected?.id === editedDraft.id ? selected : editedDraft;

  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    if (open && !dlg.open) {
      setEditingId(activeProfileId);
      const initial = findProfile(profiles, activeProfileId);
      setDraft(initial ? { ...initial } : null);
      setConfirmDelete(false);
      dlg.showModal();
    } else if (!open && dlg.open) {
      dlg.close();
    }
  }, [open, activeProfileId, profiles]);

  function selectProfileToEdit(profileId: string) {
    setEditingId(profileId);
    const found = findProfile(profiles, profileId);
    setDraft(found ? { ...found } : null);
    setConfirmDelete(false);
  }

  function handleCreate() {
    const newId = onCreateProfile();
    setEditingId(newId);
    setConfirmDelete(false);
    setDraft({
      id: newId,
      name: "New profile",
      deliveryMode: "ask-before-merge",
      contextLoading: "progressive",
      defaultScope: "",
      harness: "auto",
      outputMode: "compact",
      wrapperOn: true,
      lifecycleStage: "auto",
      customRuleRefs: [],
      codingStyleOn: false,
      voiceSteOn: false,
      defaultVocabs: [],
      url: "",
      body: "",
    });
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft) return;
    onSaveProfile({
      ...draft,
      name: draft.builtin ? "Universal" : draft.name.trim() || "Untitled profile",
      defaultScope: draft.defaultScope.trim(),
      defaultVocabs: resolveVocabDocs(allVocabs, draft.defaultVocabs ?? []).map((d) => d.slug),
      url: draft.builtin ? "" : draft.url.trim(),
      body: draft.builtin ? "" : draft.body,
    });
    onClose();
  }

  const readOnly = Boolean(draft?.optInDeploy);
  const isBuiltin = Boolean(draft?.builtin);
  const locked = readOnly || isBuiltin;

  return (
    <dialog ref={dialogRef} aria-labelledby="profileDialogTitle" onClose={onClose}>
      <div className="dialog-shell">
        <div className="dialog-head">
          <div>
            <h2 id="profileDialogTitle">Profiles and global defaults</h2>
            <p>
              Defaults apply to every prompt automatically and can still be overridden per copy.
              Stored strictly in this browser.
            </p>
          </div>
          <button type="button" className="btn-icon" aria-label="Close dialog" onClick={onClose}>
            <Icon name="close" />
          </button>
        </div>

        <div className="dialog-body">
          <div className="profile-dialog-grid">
            <ProfileSidebar
              profiles={profiles}
              activeId={draft?.id}
              onCreate={handleCreate}
              onSelect={selectProfileToEdit}
              onExportJson={onExportJson}
              onImportJson={onImportJson}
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

                <div className="two-col">
                  <div className="field">
                    <label className="field-label" htmlFor="pfDelivery">
                      Default delivery mode
                    </label>
                    <select
                      id="pfDelivery"
                      disabled={readOnly}
                      className="select"
                      value={draft.deliveryMode}
                      onChange={(e) =>
                        setDraft({ ...draft, deliveryMode: e.target.value as DeliveryMode })
                      }
                    >
                      <option value="ask-before-merge">ask-before-merge</option>
                      <option value="end-to-end">end-to-end</option>
                      <option value="ask-before-commit">ask-before-commit</option>
                      <option value="read-only">read-only</option>
                    </select>
                  </div>

                  <div className="field">
                    <label className="field-label" htmlFor="pfContext">
                      Default context loading
                    </label>
                    <select
                      id="pfContext"
                      disabled={readOnly}
                      className="select"
                      value={draft.contextLoading}
                      onChange={(e) =>
                        setDraft({ ...draft, contextLoading: e.target.value as ContextLoading })
                      }
                    >
                      <option value="progressive">progressive</option>
                      <option value="exhaustive">exhaustive</option>
                    </select>
                  </div>
                </div>

                <div className="two-col">
                  <div className="field">
                    <label className="field-label" htmlFor="pfHarness">
                      Default harness adapter
                    </label>
                    <select
                      id="pfHarness"
                      disabled={readOnly}
                      className="select"
                      value={draft.harness}
                      onChange={(e) => setDraft({ ...draft, harness: e.target.value })}
                    >
                      <option value="auto">Auto (smart detection)</option>
                      {adapterSlugs.map((slug) => (
                        <option key={slug} value={slug}>
                          {slug}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="field">
                    <label className="field-label" htmlFor="pfOutput">
                      Default copy format
                    </label>
                    <select
                      id="pfOutput"
                      disabled={readOnly}
                      className="select"
                      value={draft.outputMode}
                      onChange={(e) =>
                        setDraft({ ...draft, outputMode: e.target.value as OutputMode })
                      }
                    >
                      <option value="compact">Compact URLs (recommended)</option>
                      <option value="inline">Inline (modular)</option>
                      <option value="task-only">Task only</option>
                    </select>
                  </div>
                </div>

                <div className="two-col">
                  <div className="field">
                    <label className="field-label" htmlFor="pfStage">
                      Default lifecycle stage{" "}
                      <span className="field-hint">Custom saved from Session defaults</span>
                    </label>
                    <select
                      id="pfStage"
                      disabled={readOnly}
                      className="select"
                      value={draft.lifecycleStage ?? "auto"}
                      onChange={(e) =>
                        setDraft({ ...draft, lifecycleStage: e.target.value as LifecycleStage })
                      }
                    >
                      {LIFECYCLE_STAGE_SPECS.filter(
                        (entry) =>
                          entry.id !== "custom" ||
                          draft.lifecycleStage === "custom" ||
                          (draft.customRuleRefs?.length ?? 0) > 0,
                      ).map((entry) => (
                        <option key={entry.id} value={entry.id}>
                          {entry.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="field">
                    <label className="field-label" htmlFor="pfScope">
                      Default scope <span className="field-hint">Optional — blank infers</span>
                    </label>
                    <input
                      id="pfScope"
                      type="text"
                      disabled={readOnly}
                      className="input input-mono"
                      placeholder="Leave blank to infer automatically"
                      value={draft.defaultScope}
                      onChange={(e) => setDraft({ ...draft, defaultScope: e.target.value })}
                    />
                  </div>
                </div>

                <ProfileVocabField
                  allVocabs={allVocabs}
                  selectedSlugs={draft.defaultVocabs ?? []}
                  disabled={readOnly}
                  onChange={(defaultVocabs) => setDraft({ ...draft, defaultVocabs })}
                />

                <div className="two-col">
                  <div className="switch-row profile-switch-box">
                    <span>Include universal rules</span>
                    <button
                      type="button"
                      role="switch"
                      disabled={readOnly}
                      aria-checked={draft.wrapperOn}
                      className="switch-btn"
                      aria-label="Default include universal rules"
                      onClick={() => setDraft({ ...draft, wrapperOn: !draft.wrapperOn })}
                    />
                  </div>
                  <div className="switch-row profile-switch-box">
                    <span>Coding style defaults</span>
                    <button
                      type="button"
                      role="switch"
                      disabled={readOnly}
                      aria-checked={Boolean(draft.codingStyleOn)}
                      className="switch-btn"
                      aria-label="Default coding style preferences"
                      onClick={() => setDraft({ ...draft, codingStyleOn: !draft.codingStyleOn })}
                    />
                  </div>
                  <div className="switch-row profile-switch-box">
                    <span>80% STE voice</span>
                    <button
                      type="button"
                      role="switch"
                      disabled={readOnly}
                      aria-checked={draft.voiceSteOn}
                      className="switch-btn"
                      aria-label="Default 80% STE voice override"
                      onClick={() => setDraft({ ...draft, voiceSteOn: !draft.voiceSteOn })}
                    />
                  </div>
                </div>

                <div className="field">
                  <label className="field-label" htmlFor="pfUrl">
                    Public raw overrides URL <span className="field-hint">Optional</span>
                  </label>
                  <input
                    id="pfUrl"
                    type="url"
                    disabled={locked}
                    className="input input-mono"
                    placeholder="https://raw.githubusercontent.com/<org>/<repo>/main/overrides.md"
                    value={draft.url}
                    onChange={(e) => setDraft({ ...draft, url: e.target.value })}
                  />
                </div>

                <div className="field">
                  <label className="field-label" htmlFor="pfBody">
                    Overrides Markdown{" "}
                    <span className="field-hint">
                      {readOnly ? "Fetched live from deploy URL" : "Injected into ## Overrides"}
                    </span>
                  </label>
                  <textarea
                    id="pfBody"
                    disabled={locked}
                    className="textarea"
                    rows={4}
                    placeholder={
                      "- Follow repository conventions and existing CI checks\n- Keep pull requests scoped to one concern"
                    }
                    value={draft.body}
                    onChange={(e) => setDraft({ ...draft, body: e.target.value })}
                  />
                </div>

                {confirmDelete ? (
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
                      onClick={() => {
                        const copy = onDuplicateProfile(selected ?? draft);
                        setEditingId(copy.id);
                        setDraft({ ...copy });
                      }}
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
