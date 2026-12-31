import { useMemo, useState } from "react";

import type { Profile, Work } from "../domain/types.ts";
import {
  askToKeepData,
  type BackupContents,
  type BackupParts,
  type BackupReview,
  downloadText,
  exportBackupJson,
  LAST_BACKUP_KEY,
  readLastBackup,
  reviewBackup,
  takeFingerprint,
} from "./backup.ts";
import { readUnreadableState } from "./storage.ts";
import type { SayFn } from "./useMessages.ts";
import { useStoredValue } from "./useStoredValue.ts";
import type { Session } from "./useWork.ts";

function usePayload(work: Work): BackupParts {
  const { universalProfile, customProfiles, localPrompts, localVocabs } = work;
  const { customVocabPresets, pinned, temporaryRules } = work;
  return useMemo(
    () => ({
      universalProfile,
      customProfiles,
      localPrompts,
      localVocabs,
      customVocabPresets,
      pinned,
      temporaryRules,
    }),
    [
      universalProfile,
      customProfiles,
      localPrompts,
      localVocabs,
      customVocabPresets,
      pinned,
      temporaryRules,
    ],
  );
}

interface BackupOptions {
  readonly session: Session;
  readonly activeProfileId: string;
  readonly say: SayFn;
}

export function useBackup({ session, activeProfileId, say }: BackupOptions) {
  const { store, work } = session;
  const payload = usePayload(work);
  const [last, changeLast] = useStoredValue(LAST_BACKUP_KEY, readLastBackup);
  const [isUnreadableSaved, setUnreadableSaved] = useState(false);

  function handleExportJson() {
    exportBackupJson(payload);
    askToKeepData();
    const backup = { at: Date.now(), fingerprint: takeFingerprint(payload) };
    changeLast(() => backup);
    say("Saved a backup file");
  }

  const lastBackup = useMemo(
    () => last && { at: last.at, changedSince: last.fingerprint !== takeFingerprint(payload) },
    [last, payload],
  );

  async function reviewImport(file: File): Promise<BackupReview | null> {
    const review = await reviewBackup(file);
    if (!review) say(`“${file.name}” is not a backup of this page. Nothing was changed.`, "danger");
    return review;
  }

  function applyImport({ fileName, contents }: BackupReview) {
    const isActive = (profile: Profile) => profile.id === activeProfileId;
    const removesActive =
      contents.customProfiles !== undefined &&
      work.customProfiles.some(isActive) &&
      !contents.customProfiles.some(isActive);
    store.step(`Restored “${fileName}”`, () => {
      for (const key of Object.keys(contents) as (keyof BackupContents)[]) {
        const value = contents[key];
        if (value !== undefined) store.set(key, value);
      }
      if (removesActive) store.set("activeProfileId", "universal");
    });
  }

  function exportUnreadable() {
    const text = readUnreadableState();
    if (!text) {
      say("The data that could not be read is no longer in this browser", "danger");
      return;
    }
    downloadText("agent-prompts-unreadable-data.json", text);
    setUnreadableSaved(true);
  }

  return {
    savedParts: payload,
    handleExportJson,
    lastBackup,
    reviewImport,
    applyImport,
    isUnreadableSaved,
    exportUnreadable,
  };
}
