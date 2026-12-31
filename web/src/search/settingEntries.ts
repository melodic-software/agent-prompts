import type { SearchSetting } from "../domain/searchIndex.ts";
import type { App } from "../frame/AppContext.tsx";
import { NEW_PROFILE } from "../windows/newProfile.ts";

interface SettingEntry extends SearchSetting {
  readonly open: (app: App) => void;
}

const openSettings = ({ openWindow }: App): void => openWindow({ kind: "settings" });

/** The settings and small acts that Search finds by name. */
export const SETTING_ENTRIES: readonly SettingEntry[] = [
  {
    id: "theme",
    name: "Theme",
    otherNames: ["dark", "light", "appearance"],
    open: openSettings,
  },
  {
    id: "back-up",
    name: "Save backup",
    otherNames: ["export", "back up", "download"],
    open: openSettings,
  },
  {
    id: "restore",
    name: "Restore…",
    otherNames: ["import", "backup"],
    open: openSettings,
  },
  {
    id: "profiles",
    name: "Profiles",
    otherNames: ["defaults"],
    open: openSettings,
  },
  {
    id: "new-profile",
    name: "New profile",
    otherNames: ["add profile"],
    open: ({ openWindow }) => openWindow({ kind: "settings", profileId: NEW_PROFILE }),
  },
  {
    id: "new-prompt",
    name: "New prompt",
    otherNames: ["write a prompt"],
    open: ({ openWindow }) => openWindow({ kind: "edit-prompt" }),
  },
  {
    id: "new-list",
    name: "New list",
    otherNames: ["new vocabulary list"],
    open: ({ openWindow }) => openWindow({ kind: "edit-list" }),
  },
  {
    id: "keys",
    name: "Keys",
    otherNames: ["shortcuts", "keyboard"],
    open: openSettings,
  },
];
