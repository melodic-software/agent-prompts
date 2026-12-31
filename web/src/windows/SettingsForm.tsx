import { type ReactNode, useId } from "react";

import { pluralizeLists } from "../domain/effectiveSettings.ts";
import { getSelectableRuleModules, LIFECYCLE_STAGE_SPECS } from "../domain/lifecycleStages.ts";
import type {
  ContextLoading,
  LifecycleStage,
  OutputMode,
  Profile,
  PromptSettings,
  RefPin,
} from "../domain/types.ts";
import { resolveVocabDocs } from "../domain/vocabulary.ts";
import { useApp } from "../frame/AppContext.tsx";
import { manifest } from "../library.ts";

type Choices<T extends string> = readonly (readonly [value: T, words: string])[];

const FORMS: Choices<OutputMode> = [
  ["compact", "Links, short: the agent fetches the files"],
  ["inline", "Full text: works without internet"],
  ["task-only", "Without the operating rules"],
];
const AGENTS: Choices<string> = [
  ["auto", "The agent finds out itself"],
  ...Object.keys(manifest.adapters).map((slug): readonly [string, string] => [
    slug,
    slug
      .split("-")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" "),
  ]),
];
const OWN_STAGE_WORDS: Partial<Record<LifecycleStage, string>> = {
  auto: "The agent finds out itself",
  custom: "Own choice of rule files",
};
const STAGES: Choices<LifecycleStage> = LIFECYCLE_STAGE_SPECS.map(({ id, shortLabel }) => [
  id,
  OWN_STAGE_WORDS[id] ?? shortLabel.replace(/^\d+\s+/, ""),
]);
const READING: Choices<ContextLoading> = [
  ["progressive", "What the task needs"],
  ["exhaustive", "All of them first"],
];
const VERSIONS: Choices<RefPin> = [
  ["main", "Always the newest"],
  ["sha", `As on this page (${manifest.headSha.slice(0, 7)})`],
];
const RULES: Choices<"on" | "off"> = [
  ["on", "In every prompt"],
  ["off", "Left out"],
];

const wordsOf = <T extends string>(choices: Choices<T>, value: T): string =>
  choices.find(([choice]) => choice === value)?.[1] ?? value;

export function Setting({
  label,
  children,
}: {
  readonly label: string;
  readonly children: (id: string) => ReactNode;
}) {
  const id = useId();
  return (
    <div className="setting">
      <label htmlFor={id}>{label}</label>
      {children(id)}
    </div>
  );
}

interface ChoiceSettingProps<T extends string> {
  readonly label: string;
  readonly choices: Choices<T>;
  readonly value: T | null;
  readonly profileValue?: T | undefined;
  readonly onChange: (value: T | null) => void;
}

function ChoiceSetting<T extends string>(props: ChoiceSettingProps<T>) {
  const { label, choices, value, profileValue, onChange } = props;
  return (
    <Setting label={label}>
      {(id) => (
        <select
          id={id}
          value={value ?? ""}
          onChange={(event) =>
            onChange(event.target.value === "" ? null : (event.target.value as T))
          }
        >
          {profileValue === undefined ? null : (
            <option value="">As in the profile: {wordsOf(choices, profileValue)}</option>
          )}
          {choices.map(([choice, words]) => (
            <option key={choice} value={choice}>
              {words}
            </option>
          ))}
        </select>
      )}
    </Setting>
  );
}

interface RuleFilesProps {
  readonly chosen: readonly string[];
  readonly onChange: (chosen: readonly string[]) => void;
}

function RuleFiles({ chosen, onChange }: RuleFilesProps) {
  const modules = getSelectableRuleModules(manifest);
  return (
    <fieldset className="setting">
      <legend className="unseen">Rule files</legend>
      <span aria-hidden="true">Rule files</span>
      <div>
        {modules.map(({ id, title }) => (
          <label key={id} className="choice">
            <input
              type="checkbox"
              checked={chosen.includes(id)}
              onChange={() =>
                onChange(
                  modules
                    .map((module) => module.id)
                    .filter((other) =>
                      other === id ? !chosen.includes(id) : chosen.includes(other),
                    ),
                )
              }
            />
            {title}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

type SharedSettings = Pick<
  PromptSettings,
  | "outputMode"
  | "harness"
  | "lifecycleStage"
  | "customRuleRefs"
  | "contextLoading"
  | "wrapperOn"
  | "scope"
>;

const readProfile = (profile: Profile): SharedSettings => ({
  outputMode: profile.outputMode,
  harness: profile.harness,
  lifecycleStage: profile.lifecycleStage ?? "auto",
  customRuleRefs: profile.customRuleRefs ?? [],
  contextLoading: profile.contextLoading,
  wrapperOn: profile.wrapperOn,
  scope: profile.defaultScope,
});

interface SharedFieldsProps {
  readonly now: SharedSettings;
  readonly profile?: SharedSettings;
  readonly onChange: (patch: Partial<SharedSettings>) => void;
}

function SharedFields({ now, profile, onChange }: SharedFieldsProps) {
  const switchWord = (on: boolean | null | undefined) => (on ? "on" : "off");
  const stage = now.lifecycleStage ?? profile?.lifecycleStage;
  return (
    <>
      <ChoiceSetting
        label="Form of the text"
        choices={FORMS}
        value={now.outputMode}
        profileValue={profile?.outputMode ?? undefined}
        onChange={(outputMode) => onChange({ outputMode })}
      />
      <ChoiceSetting
        label="Coding agent"
        choices={AGENTS}
        value={now.harness}
        profileValue={profile?.harness ?? undefined}
        onChange={(harness) => onChange({ harness })}
      />
      <ChoiceSetting
        label="Stage of the work"
        choices={STAGES}
        value={now.lifecycleStage}
        profileValue={profile?.lifecycleStage ?? undefined}
        onChange={(lifecycleStage) => onChange({ lifecycleStage })}
      />
      {stage === "custom" ? (
        <RuleFiles
          chosen={now.customRuleRefs ?? profile?.customRuleRefs ?? []}
          onChange={(customRuleRefs) => onChange({ customRuleRefs })}
        />
      ) : null}
      <ChoiceSetting
        label="Reading the rules"
        choices={READING}
        value={now.contextLoading}
        profileValue={profile?.contextLoading ?? undefined}
        onChange={(contextLoading) => onChange({ contextLoading })}
      />
      <ChoiceSetting
        label="Operating rules"
        choices={RULES}
        value={now.wrapperOn === null ? null : switchWord(now.wrapperOn)}
        profileValue={profile ? switchWord(profile.wrapperOn) : undefined}
        onChange={(on) => onChange({ wrapperOn: on === null ? null : on === "on" })}
      />
    </>
  );
}

function PromptSettingsForm({
  onChange,
}: {
  readonly onChange: (patch: Partial<PromptSettings>) => void;
}) {
  const { sessionOverrides, activeProfile, selectedItem } = useApp();
  const hasScopeValue = selectedItem.params.some(({ name }) => name === "SCOPE");
  return (
    <>
      <SharedFields
        now={sessionOverrides}
        profile={readProfile(activeProfile)}
        onChange={onChange}
      />
      <ChoiceSetting
        label="Version of the rules"
        choices={VERSIONS}
        value={sessionOverrides.refPin}
        onChange={(refPin) => onChange({ refPin: refPin ?? "main" })}
      />
      {hasScopeValue ? null : (
        <Setting label="Scope">
          {(id) => (
            <input
              id={id}
              type="text"
              value={sessionOverrides.scope ?? ""}
              placeholder={activeProfile.defaultScope || "The agent finds out itself"}
              onChange={(event) => onChange({ scope: event.target.value || null })}
            />
          )}
        </Setting>
      )}
    </>
  );
}

function AlwaysOn({
  profile,
  onChange,
}: {
  readonly profile: Profile;
  readonly onChange: (patch: Partial<Profile>) => void;
}) {
  const { lists, vocab } = useApp();
  const always = profile.defaultVocabs ?? [];
  return (
    <div className="setting">
      <span>Lists that are always on</span>
      <div>
        <p>
          {always.length > 0
            ? resolveVocabDocs(vocab.allVocabs, always)
                .map(({ title }) => title)
                .join(", ")
            : "None"}
        </p>
        <p className="setting-acts">
          {lists.on.length > 0 ? (
            <button
              type="button"
              className="text-button"
              onClick={() => onChange({ defaultVocabs: lists.on })}
            >
              Take the {pluralizeLists(lists.on.length)} on now
            </button>
          ) : null}
          {always.length > 0 ? (
            <button
              type="button"
              className="text-button"
              onClick={() => onChange({ defaultVocabs: [] })}
            >
              None
            </button>
          ) : null}
        </p>
      </div>
    </div>
  );
}

function ProfileSettingsForm({
  profile,
  onChange,
}: {
  readonly profile: Profile;
  readonly onChange: (patch: Partial<Profile>) => void;
}) {
  return (
    <>
      <SharedFields
        now={readProfile(profile)}
        onChange={({ scope: _scope, ...patch }) => onChange(patch as Partial<Profile>)}
      />
      <Setting label="Scope">
        {(id) => (
          <input
            id={id}
            type="text"
            value={profile.defaultScope}
            placeholder="The agent finds out itself"
            onChange={(event) => onChange({ defaultScope: event.target.value })}
          />
        )}
      </Setting>
      <Setting label="Address of more rules">
        {(id) => (
          <input
            id={id}
            type="url"
            value={profile.url}
            placeholder="https://"
            onChange={(event) => onChange({ url: event.target.value })}
          />
        )}
      </Setting>
      <AlwaysOn profile={profile} onChange={onChange} />
    </>
  );
}

type SettingsFormProps =
  | {
      readonly of: "prompt";
      readonly onChange: (patch: Partial<PromptSettings>) => void;
    }
  | {
      readonly of: Profile;
      readonly onChange: (patch: Partial<Profile>) => void;
    };

/** The rare settings of a copy: for one prompt instead of what the profile says, or for the profile itself. */
export function SettingsForm(props: SettingsFormProps) {
  return props.of === "prompt" ? (
    <PromptSettingsForm onChange={props.onChange} />
  ) : (
    <ProfileSettingsForm profile={props.of} onChange={props.onChange} />
  );
}
