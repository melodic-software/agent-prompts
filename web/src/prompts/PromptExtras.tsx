import { Markdown } from "../controls/Markdown.tsx";
import { href, TAB_STARTS } from "../domain/addresses.ts";
import { GENERAL_SLUG } from "../domain/sources.ts";
import type { PromptItem } from "../domain/types.ts";
import { useApp } from "../frame/AppContext.tsx";
import { manifest } from "../library.ts";
import { SettingsForm } from "../windows/SettingsForm.tsx";

/** The lists that go with every prompt, by name. They are switched on the tab Vocabulary. */
export function ListsThatAreOn() {
  const { attachedVocabs } = useApp();
  return (
    <section>
      <div className="section-name">
        <h2>Vocabulary lists</h2>
        {attachedVocabs.length === 0 ? <span className="muted">None on.</span> : null}
        {attachedVocabs.map(({ slug, domainSlug, title }) => (
          <a key={slug} href={href({ kind: "vocab-list", domainSlug, slug })}>
            {title}
          </a>
        ))}
        <a href={href(TAB_STARTS.vocabulary)}>Choose lists</a>
      </div>
    </section>
  );
}

const WITHOUT_A_TASK: readonly (readonly [value: string, words: string])[] = [
  ["apply-to-session", "The rules apply to the session"],
  ["omit", "Say nothing about a task"],
  ["audit-repo", "The agent checks the repository"],
];

function WithoutATask({ item }: { readonly item: PromptItem }) {
  const { paramValues, setParam } = useApp();
  const spec = item.params.find(({ name }) => name === "EMPTY_TASK_MODE");
  if (!spec) return null;
  return (
    <label className="setting">
      <span>Without a task</span>
      <select
        value={paramValues[item.slug]?.[spec.name] ?? spec.default}
        onChange={(event) => setParam(item.slug, spec.name, event.target.value)}
      >
        {WITHOUT_A_TASK.map(([value, words]) => (
          <option key={value} value={value}>
            {words}
          </option>
        ))}
      </select>
    </label>
  );
}

export function MoreSettings({ item }: { readonly item: PromptItem }) {
  const app = useApp();
  const { activeProfile, copies, patchSession, resetSession, saveSessionToProfile } = app;
  const { effective, parts } = copies.page;
  const changed = parts.flatMap((part) => (part.kind === "setting" ? [part.words] : []));
  return (
    <details className="more">
      <summary>
        <h2>More settings for this prompt</h2>
        {changed.length > 0 ? <span className="muted">{changed.join(" · ")}</span> : null}
      </summary>
      <div className="settings">
        <WithoutATask item={item} />
        <SettingsForm of="prompt" onChange={patchSession} />
        {effective.isModifiedFromProfile ? (
          <p className="more-acts">
            {effective.canSaveToProfile && !activeProfile.optInDeploy ? (
              <button type="button" className="button" onClick={saveSessionToProfile}>
                Save to profile {activeProfile.name}
              </button>
            ) : null}
            <button type="button" className="text-button" onClick={resetSession}>
              Back to the profile
            </button>
          </p>
        ) : null}
      </div>
    </details>
  );
}

export function PromptText({ item }: { readonly item: PromptItem }) {
  const isGeneral = item.slug === GENERAL_SLUG;
  const text = isGeneral
    ? manifest.composerStarters.standalone.content
    : (item.promptMd ?? item.verbatimMd ?? "");
  return (
    <details className="more">
      <summary>
        <h2>What this prompt says</h2>
      </summary>
      <Markdown content={text} path={item.primaryPath} headingOffset={2} />
    </details>
  );
}
