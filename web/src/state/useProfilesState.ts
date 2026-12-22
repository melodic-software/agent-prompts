import { useEffect, useMemo, useState } from "react";

import type { PersistedState, Profile } from "../domain/types.ts";
import {
  createOptInOrgProfile,
  fetchRemoteOverrides,
  getOptInOrgProfileName,
  getOptInOrgProfileUrl,
} from "./storage.ts";

const OPT_IN_ORG_URL = getOptInOrgProfileUrl();
const OPT_IN_ORG_NAME = getOptInOrgProfileName();

export function useProfilesState(options: {
  readonly initial: PersistedState;
  readonly onResetSession: () => void;
  readonly showToast: (message: string) => void;
}) {
  const { initial, onResetSession, showToast } = options;

  const [universalProfile, setUniversalProfile] = useState<Profile>(initial.universalProfile);
  const [customProfiles, setCustomProfiles] = useState<readonly Profile[]>(initial.customProfiles);
  const [orgOptInEnabled, setOrgOptInEnabled] = useState(
    Boolean(OPT_IN_ORG_URL && initial.orgOptInEnabled),
  );
  const [optInOrgBody, setOptInOrgBody] = useState("");
  const [activeProfileId, setActiveProfileId] = useState(initial.activeProfileId);
  const [overridesOn, setOverridesOn] = useState(initial.overridesOn);

  const optInOrgProfile = useMemo(
    () =>
      OPT_IN_ORG_URL ? createOptInOrgProfile(OPT_IN_ORG_URL, OPT_IN_ORG_NAME, optInOrgBody) : null,
    [optInOrgBody],
  );

  useEffect(() => {
    if (!OPT_IN_ORG_URL || !orgOptInEnabled) return;
    const ctrl = new AbortController();
    void fetchRemoteOverrides(OPT_IN_ORG_URL, ctrl.signal).then((text) => {
      if (!ctrl.signal.aborted && text) setOptInOrgBody(text);
    });
    return () => ctrl.abort();
  }, [orgOptInEnabled]);

  const allProfiles = useMemo<readonly Profile[]>(() => {
    const list: Profile[] = [universalProfile];
    if (optInOrgProfile && orgOptInEnabled) list.push(optInOrgProfile);
    return [...list, ...customProfiles];
  }, [universalProfile, optInOrgProfile, orgOptInEnabled, customProfiles]);

  const activeProfile = useMemo(
    () => allProfiles.find((p) => p.id === activeProfileId) ?? universalProfile,
    [allProfiles, activeProfileId, universalProfile],
  );

  function createProfile(): string {
    const id = `custom-${Date.now()}`;
    setCustomProfiles((prev) => [
      ...prev,
      {
        id,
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
      },
    ]);
    return id;
  }

  function duplicateProfile(source: Profile): Profile {
    const id = `custom-${Date.now()}`;
    const copy: Profile = {
      ...source,
      id,
      name: `${source.name.replace(/\s*\(opt-in\)$/i, "")} (custom)`,
      builtin: false,
      optInDeploy: false,
    };
    setCustomProfiles((prev) => [...prev, copy]);
    setActiveProfileId(id);
    onResetSession();
    showToast(`Created editable copy "${copy.name}"`);
    return copy;
  }

  function saveProfile(updated: Profile) {
    if (updated.builtin) {
      setUniversalProfile(updated);
    } else {
      setCustomProfiles((prev) => {
        const exists = prev.some((p) => p.id === updated.id);
        return exists ? prev.map((p) => (p.id === updated.id ? updated : p)) : [...prev, updated];
      });
    }
    setActiveProfileId(updated.id);
    onResetSession();
    showToast(`Saved defaults for "${updated.name}"`);
  }

  function deleteProfile(profileId: string) {
    setCustomProfiles((prev) => prev.filter((p) => p.id !== profileId));
    if (activeProfileId === profileId) setActiveProfileId("universal");
    onResetSession();
    showToast("Profile deleted");
  }

  function toggleOrgOptIn() {
    const next = !orgOptInEnabled;
    setOrgOptInEnabled(next);
    if (next && optInOrgProfile) {
      setActiveProfileId(optInOrgProfile.id);
      showToast("Opt-in organization profile enabled");
    } else {
      if (activeProfileId === optInOrgProfile?.id) setActiveProfileId("universal");
      showToast("Opt-in organization profile disabled");
    }
    onResetSession();
  }

  function selectProfile(id: string) {
    setActiveProfileId(id);
    onResetSession();
    const found = allProfiles.find((p) => p.id === id);
    if (found) showToast(`Switched profile to "${found.name}"`);
  }

  function applyProfileUpdate(updated: Profile) {
    if (updated.builtin) setUniversalProfile(updated);
    else setCustomProfiles((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
  }

  function pruneVocabSlug(slug: string) {
    setUniversalProfile((prev) =>
      prev.defaultVocabs?.includes(slug)
        ? { ...prev, defaultVocabs: prev.defaultVocabs.filter((s) => s !== slug) }
        : prev,
    );
    setCustomProfiles((prev) =>
      prev.map((p) =>
        p.defaultVocabs?.includes(slug)
          ? { ...p, defaultVocabs: p.defaultVocabs.filter((s) => s !== slug) }
          : p,
      ),
    );
  }

  function importProfiles(nextUniversal?: Profile, nextCustom?: readonly Profile[]) {
    if (nextUniversal) setUniversalProfile(nextUniversal);
    if (Array.isArray(nextCustom)) setCustomProfiles(nextCustom);
  }

  return {
    universalProfile,
    customProfiles,
    orgOptInEnabled,
    optInOrgProfile,
    activeProfileId,
    overridesOn,
    setOverridesOn,
    allProfiles,
    activeProfile,
    createProfile,
    duplicateProfile,
    saveProfile,
    deleteProfile,
    toggleOrgOptIn,
    selectProfile,
    applyProfileUpdate,
    pruneVocabSlug,
    importProfiles,
  };
}
