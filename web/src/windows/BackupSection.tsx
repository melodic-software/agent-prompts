import { useState } from "react";

import { keepIdentity } from "../domain/changes.ts";
import { countLines, pluralizeLines } from "../domain/ownRules.ts";
import { describePermission } from "../domain/permission.ts";
import type { Profile } from "../domain/types.ts";
import { type App, useApp } from "../frame/AppContext.tsx";
import type { BackupContents, BackupReview } from "../state/backup.ts";
import { dayOf } from "../state/clock.ts";
import { Panel } from "./Panel.tsx";

type Parts = Required<BackupContents>;

interface PartWords<Value> {
  readonly name: string;
  readonly describe: (value: Value, now: Value) => string;
}

const describeRules = (text: string) => pluralizeLines(countLines(text));
const describeCount = (items: readonly unknown[]) => String(items.length);

function hasOtherChanges(profile: Profile, now: Profile): boolean {
  const hasSameLines = countLines(profile.body) === countLines(now.body);
  const { deliveryMode, url } = now;
  const rest = { ...profile, deliveryMode, url, body: hasSameLines ? profile.body : now.body };
  return keepIdentity(now, rest) !== now;
}

function describeProfile(profile: Profile, now: Profile): string {
  const { deliveryMode, body, url } = profile;
  return [
    describePermission(deliveryMode),
    body.trim() && `${describeRules(body)} of rules`,
    url.trim() && `more rules from ${url.trim()}`,
    hasOtherChanges(profile, now) && "other settings",
  ]
    .filter(Boolean)
    .join(", ");
}

const PARTS: { readonly [Key in keyof Parts]: PartWords<Parts[Key]> } = {
  temporaryRules: { name: "Your rules", describe: describeRules },
  universalProfile: { name: "Universal profile", describe: describeProfile },
  customProfiles: { name: "Profiles", describe: describeCount },
  localPrompts: { name: "Prompts", describe: describeCount },
  localVocabs: { name: "Lists", describe: describeCount },
  customVocabPresets: { name: "Presets", describe: describeCount },
  pinned: { name: "Pins", describe: describeCount },
};
const PART_KEYS = Object.keys(PARTS) as (keyof Parts)[];

const readParts = ({ cards, vocab, allPrompts, pinned, ...app }: App): Parts => ({
  temporaryRules: cards.temporaryRules,
  universalProfile: app.universalProfile,
  customProfiles: app.customProfiles,
  localPrompts: allPrompts.filter(({ isLocal }) => isLocal),
  localVocabs: vocab.localVocabs,
  customVocabPresets: vocab.customVocabPresets,
  pinned: [...pinned],
});

function compare<Key extends keyof Parts>(key: Key, parts: Parts, contents: BackupContents) {
  const { name, describe }: PartWords<Parts[Key]> = PARTS[key];
  const now = parts[key];
  const after: Parts[Key] | undefined = contents[key];
  return {
    name,
    now: describe(now, now),
    after: after === undefined ? "stays" : describe(after, now),
  };
}

function Review({ review, onEnd }: { readonly review: BackupReview; readonly onEnd: () => void }) {
  const app = useApp();
  const parts = readParts(app);
  const rows = PART_KEYS.map((key) => compare(key, parts, review.contents));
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
          {rows.map(({ name, now, after }) => (
            <tr key={name}>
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
