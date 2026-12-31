import { Markdown } from "../controls/Markdown.tsx";
import { href, TAB_STARTS } from "../domain/addresses.ts";
import { GENERAL_SLUG } from "../domain/sources.ts";
import type { PromptItem } from "../domain/types.ts";
import { useApp } from "../frame/AppContext.tsx";
import { manifest } from "../library.ts";
import { Icon } from "../look/Icon.tsx";
import { domainLook, KIND } from "../look/look.ts";
import { SettingsForm } from "../windows/SettingsForm.tsx";
import { PartHead } from "./PartHead.tsx";

/** The lists that go with every prompt, by name. They are switched on the tab Vocabulary. */
export function ListsThatAreOn() {
  const { attachedVocabs } = useApp();
  return (
    <section className="prompt-part">
      <PartHead look={KIND.vocabulary} title="Vocabulary lists" count={attachedVocabs.length}>
        {attachedVocabs.map(({ slug, domainSlug, title, isLocal }) => {
          const { hue, icon } = isLocal ? KIND.own : domainLook(domainSlug);
          return (
            <a
              key={slug}
              className="chip"
              data-hue={hue}
              href={href({ kind: "vocab-list", domainSlug, slug })}
            >
              <Icon name={icon} />
              {title}
            </a>
          );
        })}
        <a className="quiet-button" href={href(TAB_STARTS.vocabulary)}>
          <Icon name="plus" />
          Choose lists
        </a>
      </PartHead>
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
    <details className="more prompt-more" data-hue={KIND.settings.hue}>
      <summary>
        <Icon name={KIND.settings.icon} />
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

interface PromptTextProps {
  readonly item: PromptItem;
  readonly hue: string;
}

export function PromptText({ item, hue }: PromptTextProps) {
  const isGeneral = item.slug === GENERAL_SLUG;
  const text = isGeneral
    ? manifest.composerStarters.standalone.content
    : (item.promptMd ?? item.verbatimMd ?? "");
  return (
    <details className="more prompt-more" data-hue={hue}>
      <summary>
        <Icon name="text" />
        <h2>What this prompt says</h2>
      </summary>
      <Markdown content={text} path={item.primaryPath} headingOffset={2} />
    </details>
  );
}
