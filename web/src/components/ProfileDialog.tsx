import { useEffect, useRef, useState } from "react";

import type { ContextLoading, DeliveryMode, OutputMode, Profile } from "../domain/types.ts";
import { Icon } from "./Icons.tsx";

interface ProfileDialogProps {
  readonly open: boolean;
  readonly profiles: readonly Profile[];
  readonly activeProfileId: string;
  readonly adapterSlugs: readonly string[];
  readonly onClose: () => void;
  readonly onCreateProfile: () => string;
  readonly onDuplicateProfile: (source: Profile) => Profile;
  readonly onSaveProfile: (updated: Profile) => void;
  readonly onDeleteProfile: (profileId: string) => void;
  readonly onExportJson: () => void;
  readonly onImportJson: (file: File) => void;
}

export function ProfileDialog(props: ProfileDialogProps) {
  const {
    open,
    profiles,
    activeProfileId,
    adapterSlugs,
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

  const selected = profiles.find((p) => p.id === editingId) ?? profiles[0];
  const [draft, setDraft] = useState<Profile | null>(selected ?? null);

  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    if (open && !dlg.open) {
      setEditingId(activeProfileId);
      const initial = profiles.find((p) => p.id === activeProfileId) ?? profiles[0] ?? null;
      setDraft(initial ? { ...initial } : null);
      setConfirmDelete(false);
      dlg.showModal();
    } else if (!open && dlg.open) {
      dlg.close();
    }
  }, [open, activeProfileId, profiles]);

  function selectProfileToEdit(profileId: string) {
    setEditingId(profileId);
    const found = profiles.find((p) => p.id === profileId) ?? profiles[0] ?? null;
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
      outputMode: "inline",
      wrapperOn: true,
      voiceSteOn: false,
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
      url: draft.builtin ? "" : draft.url.trim(),
      body: draft.builtin ? "" : draft.body,
    });
    onClose();
  }

  const readOnly = Boolean(draft?.optInDeploy);
  const isBuiltin = Boolean(draft?.builtin);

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
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <div
                style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}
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
                  Profiles
                </span>
                <button type="button" className="btn btn-quiet btn-sm" onClick={handleCreate}>
                  + New
                </button>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                {profiles.map((p) => {
                  const active = p.id === draft?.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      className="btn btn-quiet btn-sm"
                      style={{
                        justifyContent: "flex-start",
                        width: "100%",
                        background: active ? "var(--accent-soft)" : undefined,
                        color: active ? "var(--accent)" : "var(--ink)",
                        fontWeight: active ? 600 : undefined,
                      }}
                      onClick={() => selectProfileToEdit(p.id)}
                    >
                      <span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>{p.name}</span>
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
                  gap: 6,
                }}
              >
                <button type="button" className="btn btn-secondary btn-sm" onClick={onExportJson}>
                  Export JSON
                </button>
                <label className="btn btn-secondary btn-sm" style={{ cursor: "pointer" }}>
                  Import JSON
                  <input
                    type="file"
                    accept=".json"
                    className="sr-only"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) onImportJson(file);
                      e.target.value = "";
                    }}
                  />
                </label>
              </div>
            </div>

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
                    disabled={readOnly || isBuiltin}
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
                      <option value="inline">Inline (self-contained)</option>
                      <option value="compact">Compact URLs</option>
                      <option value="task-only">Task only</option>
                    </select>
                  </div>
                </div>

                <div className="field">
                  <label className="field-label" htmlFor="pfScope">
                    Default scope{" "}
                    <span className="field-hint">Optional — blank infers from task or repo</span>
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

                <div className="two-col">
                  <div
                    className="switch-row"
                    style={{
                      padding: "6px 10px",
                      border: "var(--hairline) solid var(--border)",
                      borderRadius: "var(--radius-sm)",
                    }}
                  >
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
                  <div
                    className="switch-row"
                    style={{
                      padding: "6px 10px",
                      border: "var(--hairline) solid var(--border)",
                      borderRadius: "var(--radius-sm)",
                    }}
                  >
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
                    disabled={readOnly || isBuiltin}
                    className="input input-mono"
                    placeholder="https://raw.githubusercontent.com/<org>/<repo>/main/overrides.md"
                    value={draft.url}
                    onChange={(e) => setDraft({ ...draft, url: e.target.value })}
                  />
                </div>

                <div className="field">
                  <label className="field-label" htmlFor="pfBody">
                    Overrides Markdown{" "}
                    <span className="field-hint">Injected into ## Overrides</span>
                  </label>
                  <textarea
                    id="pfBody"
                    disabled={readOnly || isBuiltin}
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
                        const copy = onDuplicateProfile(draft);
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
