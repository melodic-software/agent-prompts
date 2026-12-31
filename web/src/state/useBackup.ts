import type { Profile } from "../domain/types.ts";
import {
  type BackupContents,
  type BackupReview,
  downloadText,
  exportBackupJson,
  reviewBackup,
} from "./backup.ts";
import { readUnreadableCopy } from "./storage.ts";
import type { ShowToastFn } from "./useToast.ts";
import { lastUndoAction, type useWork } from "./useWork.ts";

interface BackupOptions {
  readonly session: ReturnType<typeof useWork>;
  readonly activeProfileId: string;
  readonly showToast: ShowToastFn;
}

export function useBackup({ session, activeProfileId, showToast }: BackupOptions) {
  const { store, work } = session;

  function handleExportJson() {
    const { universalProfile, customProfiles, localPrompts, localVocabs } = work;
    const { customVocabPresets, pinned, temporaryRules } = work;
    exportBackupJson({
      universalProfile,
      customProfiles,
      localPrompts,
      localVocabs,
      customVocabPresets,
      pinned,
      temporaryRules,
    });
    showToast("Exported local backup JSON", lastUndoAction(store));
  }

  async function reviewImport(file: File): Promise<BackupReview | null> {
    const review = await reviewBackup(file, store.getSnapshot().work);
    if (!review) {
      showToast(`"${file.name}" is not a backup of this page. Nothing was changed.`, {
        tone: "error",
      });
    }
    return review;
  }

  function applyImport({ fileName, contents }: BackupReview) {
    const isActive = (profile: Profile) => profile.id === activeProfileId;
    const removesActive =
      contents.customProfiles !== undefined &&
      work.customProfiles.some(isActive) &&
      !contents.customProfiles.some(isActive);
    store.step(`Imported "${fileName}"`, () => {
      for (const key of Object.keys(contents) as (keyof BackupContents)[]) {
        const value = contents[key];
        if (value !== undefined) store.set(key, value);
      }
      if (removesActive) store.set("activeProfileId", "universal");
    });
  }

  return {
    handleExportJson,
    reviewImport,
    applyImport,
    exportUnreadable: () =>
      downloadText("agent-prompts-unreadable-data.json", readUnreadableCopy()),
  };
}
