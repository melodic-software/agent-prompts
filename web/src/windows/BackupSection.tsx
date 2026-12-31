import { useState } from "react";

import { countLines, pluralizeLines } from "../domain/ownRules.ts";
import { type App, useApp } from "../frame/AppContext.tsx";
import type { BackupReview } from "../state/backup.ts";
import { dayOf } from "../state/clock.ts";

interface Part {
  readonly name: string;
  readonly now: string;
  readonly after: string;
}

function compare(app: App, { contents }: BackupReview): readonly Part[] {
  const { cards, vocab, customProfiles, allPrompts, pinned } = app;
  const rules = (text: string) => pluralizeLines(countLines(text));
  const count = (items: readonly unknown[] | undefined) => (items ? String(items.length) : "stays");
  return [
    {
      name: "Your rules",
      now: rules(cards.temporaryRules),
      after: contents.temporaryRules === undefined ? "stays" : rules(contents.temporaryRules),
    },
    {
      name: "Profiles",
      now: String(customProfiles.length),
      after: count(contents.customProfiles),
    },
    {
      name: "Prompts",
      now: String(allPrompts.filter(({ isLocal }) => isLocal).length),
      after: count(contents.localPrompts),
    },
    {
      name: "Lists",
      now: String(vocab.localVocabs.length),
      after: count(contents.localVocabs),
    },
    {
      name: "Presets",
      now: String(vocab.customVocabPresets.length),
      after: count(contents.customVocabPresets),
    },
    { name: "Pins", now: String(pinned.size), after: count(contents.pinned) },
  ];
}

function Review({ review, onEnd }: { readonly review: BackupReview; readonly onEnd: () => void }) {
  const app = useApp();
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
          {compare(app, review).map(({ name, now, after }) => (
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
          className="button"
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
    <div className="setting">
      <span>Backup</span>
      <div>
        <p className="muted">{describeLast(lastBackup)}</p>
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
      </div>
    </div>
  );
}
