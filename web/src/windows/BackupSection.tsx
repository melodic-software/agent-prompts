import { useState } from "react";

import { keepIdentity } from "../domain/changes.ts";
import { countLines, pluralizeLines } from "../domain/ownRules.ts";
import { describePermission } from "../domain/permission.ts";
import { createProfileDefaults } from "../domain/sources.ts";
import type { Profile } from "../domain/types.ts";
import { type App, useApp } from "../frame/AppContext.tsx";
import {
  type BackupContents,
  type BackupParts,
  type BackupReview,
  normalizeParts,
} from "../state/backup.ts";
import { dayOf } from "../state/clock.ts";
import { Panel } from "./Panel.tsx";

interface PartWords<Value> {
  readonly name: string;
  readonly describe: (value: Value, now: Value) => string;
}

interface Row {
  readonly id: string;
  readonly name: string;
  readonly now: string;
  readonly after: string;
}

const isSame = (now: unknown, after: unknown): boolean => keepIdentity(now, after) === now;
const isOtherText = (text: string, now: string): boolean =>
  text !== now && countLines(text) === countLines(now);

const describeRules = (text: string, now: string): string =>
  `${pluralizeLines(countLines(text))}${isOtherText(text, now) ? ", other text" : ""}`;

function describeItems(items: readonly unknown[], now: readonly unknown[]): string {
  const changed = items.filter((item) => !now.some((known) => isSame(known, item))).length;
  return changed > 0 ? `${items.length}, ${changed} new or changed` : String(items.length);
}

function describeProfile(profile: Profile, now: Profile): string {
  const { deliveryMode, body, url } = profile;
  const rules = isOtherText(body, now.body) ? "other rules" : "rules";
  return [
    describePermission(deliveryMode),
    body.trim() && `${pluralizeLines(countLines(body))} of ${rules}`,
    url.trim() && `more rules from ${url.trim()}`,
    !isSame({ ...now, deliveryMode, body, url }, profile) && "other settings",
  ]
    .filter(Boolean)
    .join(", ");
}

const PARTS: { readonly [Key in keyof BackupParts]: PartWords<BackupParts[Key]> } = {
  temporaryRules: { name: "Your rules", describe: describeRules },
  universalProfile: { name: "Universal profile", describe: describeProfile },
  customProfiles: { name: "Profiles", describe: describeItems },
  localPrompts: { name: "Prompts", describe: describeItems },
  localVocabs: { name: "Lists", describe: describeItems },
  customVocabPresets: { name: "Presets", describe: describeItems },
  pinned: { name: "Pins", describe: describeItems },
};
const PART_KEYS = Object.keys(PARTS) as (keyof BackupParts)[];

function compareProfile(id: string, now: Profile | undefined, after: Profile | undefined): Row {
  const { name = "" } = after ?? now ?? {};
  const plain = { ...createProfileDefaults(), id, name, builtin: false, optInDeploy: false };
  return {
    id: `profile-${id}`,
    name: `Profile “${name}”`,
    now: now ? describeProfile(now, now) : "none",
    after: after ? describeProfile(after, now ?? plain) : "removed",
  };
}

function compareProfiles(now: readonly Profile[], after: readonly Profile[] = now): Row[] {
  const ids = [...new Set([...now, ...after].map(({ id }) => id))];
  return ids.flatMap((id) => {
    const before = now.find((profile) => profile.id === id);
    const next = after.find((profile) => profile.id === id);
    return isSame(before, next) ? [] : [compareProfile(id, before, next)];
  });
}

function compare<Key extends keyof BackupParts>(
  key: Key,
  parts: BackupParts,
  contents: BackupContents,
): Row {
  const { name, describe }: PartWords<BackupParts[Key]> = PARTS[key];
  const now = parts[key];
  const after: BackupParts[Key] | undefined = contents[key];
  return {
    id: key,
    name,
    now: describe(now, now),
    after: after === undefined ? "stays" : describe(after, now),
  };
}

function compareAll(parts: BackupParts, contents: BackupContents): Row[] {
  return PART_KEYS.flatMap((key) => [
    compare(key, parts, contents),
    ...(key === "customProfiles"
      ? compareProfiles(parts.customProfiles, contents.customProfiles)
      : []),
  ]);
}

function Review({ review, onEnd }: { readonly review: BackupReview; readonly onEnd: () => void }) {
  const app = useApp();
  const rows = compareAll(normalizeParts(app.savedParts), review.contents);
  return (
    <div className="restore">
      <p>“{review.fileName}” replaces what is here now:</p>
      <table>
        <thead>
          <tr>
            <th scope="col">Part</th>
            <th scope="col">Now</th>
            <th scope="col">After</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ id, name, now, after }) => (
            <tr key={id}>
              <th scope="row">{name}</th>
              <td>{now}</td>
              <td className={after === "stays" ? "muted" : undefined}>{after}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="setting-acts">
        <button
          type="button"
          className="button button-main"
          onClick={() => {
            app.applyImport(review);
            onEnd();
          }}
        >
          Replace
        </button>
        <button type="button" className="text-button" onClick={onEnd}>
          Cancel
        </button>
      </p>
    </div>
  );
}

function describeLast(lastBackup: App["lastBackup"]): string {
  if (!lastBackup) return "None made yet";
  return `Last one ${dayOf(lastBackup.at)}${lastBackup.changedSince ? ", changed since" : ""}`;
}

export function BackupSection() {
  const { lastBackup, handleExportJson, reviewImport } = useApp();
  const [review, setReview] = useState<BackupReview | null>(null);
  const [refused, setRefused] = useState("");
  const read = async (file: File | undefined) => {
    if (!file) return;
    const found = await reviewImport(file);
    setReview(found);
    setRefused(found ? "" : file.name);
  };
  return (
    <Panel icon="database" title="Backup" note={describeLast(lastBackup)}>
      <p className="setting-acts">
        <button type="button" className="button" onClick={handleExportJson}>
          Save backup
        </button>
        <label className="button file-button">
          Restore…
          <input
            type="file"
            className="unseen"
            accept="application/json,.json"
            onChange={(event) => {
              void read(event.target.files?.[0]);
              event.target.value = "";
            }}
          />
        </label>
      </p>
      {refused ? (
        <p className="danger" role="alert">
          “{refused}” is not a backup of this page. Nothing was changed.
        </p>
      ) : null}
      {review ? <Review review={review} onEnd={() => setReview(null)} /> : null}
    </Panel>
  );
}
