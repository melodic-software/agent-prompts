import { useCallback, useEffect, useEffectEvent, useMemo, useRef, useState } from "react";

import { describeOverrides, pluralizeLists } from "../domain/effectiveSettings.ts";
import type { Profile } from "../domain/types.ts";
import {
  createOptInOrgProfile,
  fetchRemoteOverrides,
  getOptInOrgProfileName,
  getOptInOrgProfileUrl,
  type StorageWriteResult,
} from "./storage.ts";
import type { ShowToastFn, ToastOptions } from "./useToast.ts";
import type { useWork } from "./useWork.ts";

const OPT_IN_ORG_URL = getOptInOrgProfileUrl();
const OPT_IN_ORG_NAME = getOptInOrgProfileName();

export type RemoteOverridesStatus = "idle" | "loading" | "ready" | "error";
export type StorageErrorKey = "theme" | "sessionDefaults";

export function withoutDefaultVocab(profile: Profile, slug: string): Profile {
  return profile.defaultVocabs?.includes(slug)
    ? { ...profile, defaultVocabs: profile.defaultVocabs.filter((s) => s !== slug) }
    : profile;
}

export function useProfilesState(options: {
  readonly session: ReturnType<typeof useWork>;
  readonly showToast: ShowToastFn;
  readonly optInOrgUrl?: string;
  readonly optInOrgName?: string;
}) {
  const {
    session: { store, work },
    showToast,
    optInOrgUrl = OPT_IN_ORG_URL,
    optInOrgName = OPT_IN_ORG_NAME,
  } = options;

  const { universalProfile, customProfiles, activeProfileId, overridesOn } = work;
  const orgOptInEnabled = Boolean(optInOrgUrl && work.orgOptInEnabled);
  const [optInOrgBody, setOptInOrgBody] = useState("");
  const [remoteOverridesStatus, setRemoteOverridesStatus] = useState<RemoteOverridesStatus>(
    orgOptInEnabled ? "loading" : "idle",
  );
  const [remoteOverridesError, setRemoteOverridesError] = useState<string | null>(null);
  const [storageErrors, setStorageErrors] = useState<Record<StorageErrorKey, string | null>>({
    theme: null,
    sessionDefaults: null,
  });
  const announcedOptInRef = useRef(false);
  const remoteAbortRef = useRef<AbortController | null>(null);
  const lastStorageErrorsRef = useRef<Record<StorageErrorKey, string | null>>({
    theme: null,
    sessionDefaults: null,
  });

  const notifyToast = useEffectEvent((message: string, toastOptions?: ToastOptions) => {
    showToast(message, toastOptions);
  });

  const optInOrgProfile = useMemo(
    () => (optInOrgUrl ? createOptInOrgProfile(optInOrgUrl, optInOrgName, optInOrgBody) : null),
    [optInOrgUrl, optInOrgName, optInOrgBody],
  );

  const runRemoteFetch = useCallback((url: string, announceOnSuccess: boolean) => {
    remoteAbortRef.current?.abort();
    const ctrl = new AbortController();
    remoteAbortRef.current = ctrl;
    setRemoteOverridesStatus("loading");
    setRemoteOverridesError(null);
    void fetchRemoteOverrides(url, ctrl.signal).then((result) => {
      if (ctrl.signal.aborted || (!result.ok && result.aborted)) return;
      if (result.ok) {
        setOptInOrgBody(result.text);
        setRemoteOverridesStatus("ready");
        setRemoteOverridesError(null);
        if (announceOnSuccess) notifyToast("Opt-in organization profile loaded");
        return;
      }
      setRemoteOverridesStatus("error");
      setRemoteOverridesError(result.error);
      notifyToast(result.error, { tone: "error" });
    });
  }, []);

  useEffect(() => {
    if (!optInOrgUrl || !orgOptInEnabled) {
      remoteAbortRef.current?.abort();
      remoteAbortRef.current = null;
      setRemoteOverridesStatus("idle");
      setRemoteOverridesError(null);
      return;
    }
    const announce = announcedOptInRef.current;
    announcedOptInRef.current = false;
    runRemoteFetch(optInOrgUrl, announce);
    return () => {
      remoteAbortRef.current?.abort();
      remoteAbortRef.current = null;
    };
  }, [optInOrgUrl, orgOptInEnabled, runRemoteFetch]);

  const retryRemoteOverrides = useCallback(() => {
    if (!optInOrgUrl || !orgOptInEnabled) return;
    runRemoteFetch(optInOrgUrl, true);
  }, [optInOrgUrl, orgOptInEnabled, runRemoteFetch]);

  const reportStorageResult = useCallback((key: StorageErrorKey, result: StorageWriteResult) => {
    const nextError = result.ok ? null : result.error;
    if (lastStorageErrorsRef.current[key] === nextError) return;
    lastStorageErrorsRef.current[key] = nextError;
    setStorageErrors((prev) => (prev[key] === nextError ? prev : { ...prev, [key]: nextError }));
    if (nextError) notifyToast(nextError, { tone: "error" });
  }, []);

  const storageWarning = storageErrors.theme ?? storageErrors.sessionDefaults;

  const allProfiles = useMemo<readonly Profile[]>(() => {
    const list: Profile[] = [universalProfile];
    if (optInOrgProfile && orgOptInEnabled) list.push(optInOrgProfile);
    return [...list, ...customProfiles];
  }, [universalProfile, optInOrgProfile, orgOptInEnabled, customProfiles]);

  const activeProfile = useMemo(
    () => allProfiles.find((p) => p.id === activeProfileId) ?? universalProfile,
    [allProfiles, activeProfileId, universalProfile],
  );

  const activeName = activeProfile.name;
  const lastNameRef = useRef(activeName);
  const activeIsMissing = !allProfiles.some((p) => p.id === activeProfileId);
  useEffect(() => {
    if (!activeIsMissing) lastNameRef.current = activeName;
    else if (lastNameRef.current !== activeName) {
      notifyToast(`"${lastNameRef.current}" was deleted. This tab uses "${activeName}" now.`);
      lastNameRef.current = activeName;
    }
  }, [activeIsMissing, activeName]);

  function activate(profile: Pick<Profile, "id">) {
    store.set("activeProfileId", profile.id);
    store.set("promptSettings", {});
    store.set("attachedVocabs", null);
  }

  function describeSwitch(name: string): string {
    const ended = Object.values(work.promptSettings).flatMap(describeOverrides);
    const lists = work.attachedVocabs?.length ?? 0;
    const removed = [...new Set(ended), ...(lists > 0 ? [pluralizeLists(lists)] : [])];
    const message = `Switched profile to "${name}"`;
    return removed.length > 0 ? `${message}, removed: ${removed.join(", ")}` : message;
  }

  function duplicateProfile(source: Profile): Profile {
    const copy: Profile = {
      ...source,
      id: `custom-${Date.now()}`,
      name: `${source.name.replace(/\s*\(opt-in\)$/i, "")} (custom)`,
      builtin: false,
      optInDeploy: false,
    };
    store.set("customProfiles", (prev) => [...prev, copy]);
    showToast(`Created editable copy "${copy.name}"`);
    return copy;
  }

  function applyProfileUpdate(updated: Profile) {
    if (updated.builtin) store.set("universalProfile", updated);
    else {
      store.set("customProfiles", (prev) =>
        prev.some((p) => p.id === updated.id)
          ? prev.map((p) => (p.id === updated.id ? updated : p))
          : [...prev, updated],
      );
    }
  }

  function saveProfile(updated: Profile, options: { readonly use?: boolean } = {}) {
    const switches = options.use === true && updated.id !== activeProfile.id;
    const label = `Saved defaults for "${updated.name}"`;
    store.step(switches ? `${label}. ${describeSwitch(updated.name)}` : label, () => {
      applyProfileUpdate(updated);
      if (switches) activate(updated);
    });
  }

  function deleteProfile(profileId: string) {
    const name = customProfiles.find((p) => p.id === profileId)?.name ?? "";
    store.step(`Deleted profile "${name}"`, () => {
      store.set("customProfiles", (prev) => prev.filter((p) => p.id !== profileId));
      if (activeProfileId === profileId) store.set("activeProfileId", "universal");
    });
  }

  function toggleOrgOptIn() {
    if (!optInOrgProfile) return;
    const next = !orgOptInEnabled;
    announcedOptInRef.current = next;
    const target = next ? optInOrgProfile : universalProfile;
    const switches = next || activeProfileId === optInOrgProfile.id;
    if (!next) setOptInOrgBody("");
    const label = switches ? describeSwitch(target.name) : "Opt-in organization profile disabled";
    store.step(label, () => {
      store.set("orgOptInEnabled", next);
      if (switches) activate(target);
    });
  }

  function selectProfile(id: string) {
    const found = allProfiles.find((p) => p.id === id);
    if (!found || id === activeProfile.id) return;
    store.step(describeSwitch(found.name), () => activate(found));
  }

  return {
    universalProfile,
    customProfiles,
    orgOptInEnabled,
    optInOrgProfile,
    remoteOverridesStatus,
    remoteOverridesError,
    retryRemoteOverrides,
    storageWarning,
    reportStorageResult,
    activeProfileId,
    overridesOn,
    toggleOverrides: () => store.set("overridesOn", (on) => !on),
    allProfiles,
    activeProfile,
    duplicateProfile,
    saveProfile,
    deleteProfile,
    toggleOrgOptIn,
    selectProfile,
    applyProfileUpdate,
  };
}
