import { CardGrid } from "../controls/CardGrid.tsx";
import { PermissionButtons } from "../controls/PermissionButtons.tsx";
import { YourRulesRow } from "../controls/YourRulesRow.tsx";
import { isInLibrary } from "../domain/addresses.ts";
import { offerFormats } from "../domain/copyFormats.ts";
import { allowedPermissions, describePermission, resolvePermission } from "../domain/permission.ts";
import { blobBaseUrl, GENERAL_SLUG, rawBaseUrl } from "../domain/sources.ts";
import type { OutputMode, PromptItem } from "../domain/types.ts";
import { type App, useApp } from "../frame/AppContext.tsx";
import { Bar } from "../frame/Bar.tsx";
import type { CopyAs } from "../frame/CopyAsMenu.tsx";
import { PageHead } from "../frame/PageHead.tsx";
import { placeOf } from "../frame/places.ts";
import { manifest } from "../library.ts";
import { Icon } from "../look/Icon.tsx";
import { KIND } from "../look/look.ts";
import { PartHead } from "./PartHead.tsx";
import { ListsThatAreOn, MoreSettings, PromptText } from "./PromptExtras.tsx";
import { TaskField } from "./TaskField.tsx";
import { ValueFields } from "./ValueFields.tsx";

const ABOUT_FORMS: Readonly<Record<OutputMode, string>> = {
  compact: "Short; the agent fetches the files.",
  inline: "Everything is in the text; the agent needs no internet.",
  "task-only": "This prompt with its values, cards, lists and your rules.",
};

function otherForms({ copies }: App, slug: string): readonly CopyAs[] {
  const takeAs = (outputMode: OutputMode) => ({ from: "prompt-page", slug, outputMode }) as const;
  const { options, chosen } = offerFormats(
    copies.page.effective.outputMode,
    (form) => copies.preview(takeAs(form))?.text ?? "",
  );
  return options
    .filter(([form]) => form !== chosen)
    .map(([form, label]) => ({ label, about: ABOUT_FORMS[form], request: takeAs(form) }));
}

function otherCopies(app: App, { slug, primaryPath }: PromptItem): readonly CopyAs[] {
  const route = { kind: "prompt", slug } as const;
  return [
    ...otherForms(app, slug),
    {
      label: "Without the prompt",
      about: "Task, cards, lists and your rules, for a session that already runs.",
      request: { from: "extras", take: ["task", "lists", "cards", "own-rules"] },
    },
    ...(isInLibrary(route, manifest)
      ? [
          {
            label: "Link to this page",
            about: "Opens it with its lists; not your cards, values or rules.",
            run: () => app.copyLink(route),
          },
          {
            label: "Address of the Markdown file",
            about: primaryPath,
            run: () =>
              void app.copies.copyText(
                `${rawBaseUrl(manifest, "main")}/${primaryPath}`,
                "Copied the address of the Markdown file",
              ),
          },
        ]
      : []),
  ];
}

function Actions({ item }: { readonly item: PromptItem }) {
  const { pinned, togglePin, openWindow } = useApp();
  const { slug, isLocal = false, primaryPath } = item;
  return (
    <>
      {slug === GENERAL_SLUG ? null : (
        <>
          <button type="button" className="quiet-button" onClick={() => togglePin(slug)}>
            <Icon name="pin" />
            {pinned.has(slug) ? "Unpin" : "Pin"}
          </button>
          <button
            type="button"
            className="quiet-button"
            onClick={() =>
              openWindow(
                isLocal ? { kind: "edit-prompt", slug } : { kind: "edit-prompt", from: slug },
              )
            }
          >
            <Icon name={isLocal ? "pen" : "duplicate"} />
            {isLocal ? "Edit" : "Edit a copy"}
          </button>
        </>
      )}
      {isLocal ? null : (
        <a
          className="quiet-button"
          href={`${blobBaseUrl(manifest, "main")}/${primaryPath}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          <Icon name="external" />
          Source
        </a>
      )}
    </>
  );
}

export function PromptPage() {
  const app = useApp();
  const { selectedItem: item, activeProfile, copies, cards } = app;
  const { slug, title, summary } = item;
  const { effective } = copies.page;
  const byProfile = resolvePermission(item, activeProfile, null, {}).deliveryMode;
  const { hue } = placeOf(app.route).look;
  return (
    <>
      <div className="prompt-sheet" data-hue={hue}>
        <PageHead title={title} lead={summary} actions={<Actions item={item} />} />
        <div className="prompt-setup">
          <PermissionButtons
            value={effective.deliveryMode}
            allowed={allowedPermissions(item)}
            onChange={(mode) => app.setPermission(slug, mode)}
            note={
              byProfile === effective.deliveryMode
                ? null
                : `Profile ${activeProfile.name}: ${describePermission(byProfile)}.`
            }
          />
          <YourRulesRow withCopy={false} />
        </div>
        <div className="values">
          <ValueFields item={item} />
          <TaskField item={item} />
        </div>
      </div>
      <section className="prompt-part">
        <PartHead look={KIND.cards} title="Cards" count={cards.selectedSlugs.length}>
          <span className="muted">What is on goes with every prompt that you copy.</span>
        </PartHead>
        <CardGrid withCopy={false} />
      </section>
      <ListsThatAreOn />
      <MoreSettings item={item} />
      <PromptText item={item} hue={hue} />
      <Bar
        name={title}
        request={{ from: "prompt-page", slug }}
        label="Copy prompt"
        copyAs={otherCopies(app, item)}
      />
    </>
  );
}
