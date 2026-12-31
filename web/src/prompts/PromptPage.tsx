import { CardGrid } from "../controls/CardGrid.tsx";
import { PermissionButtons } from "../controls/PermissionButtons.tsx";
import { canBeShared } from "../domain/addresses.ts";
import { allowedPermissions, describePermission, resolvePermission } from "../domain/permission.ts";
import { blobBaseUrl, GENERAL_SLUG, rawBaseUrl } from "../domain/sources.ts";
import type { PromptItem } from "../domain/types.ts";
import { type App, useApp } from "../frame/AppContext.tsx";
import { Bar } from "../frame/Bar.tsx";
import type { CopyAs } from "../frame/CopyAsMenu.tsx";
import { PageHead } from "../frame/PageHead.tsx";
import { manifest } from "../library.ts";
import { ListsThatAreOn, MoreSettings, PromptText } from "./PromptExtras.tsx";
import { TaskAndRules } from "./TaskAndRules.tsx";
import { ValueFields } from "./ValueFields.tsx";

const GENERAL_LEAD =
  "Paste it into a coding agent to start any session: rules for good work, plus the cards and your own rules that are on here.";

function otherCopies(app: App, { slug, primaryPath }: PromptItem): readonly CopyAs[] {
  const route = { kind: "prompt", slug } as const;
  const isInline = app.copies.page.effective.outputMode === "inline";
  return [
    isInline
      ? {
          label: "Links",
          about: "Short; the agent fetches the files.",
          request: { from: "prompt-page", slug, outputMode: "compact" },
        }
      : {
          label: "Full text",
          about: "Everything is in the text; the agent needs no internet.",
          request: { from: "prompt-page", slug, outputMode: "inline" },
        },
    {
      label: "Without the operating rules",
      about: "This prompt with its values, cards, lists and your rules.",
      request: { from: "prompt-page", slug, outputMode: "task-only" },
    },
    {
      label: "Without the prompt",
      about: "Task, cards, lists and your rules, for a session that already runs.",
      request: {
        from: "extras",
        take: ["task", "lists", "cards", "own-rules"],
      },
    },
    ...(canBeShared(route)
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
          <button type="button" className="text-button" onClick={() => togglePin(slug)}>
            {pinned.has(slug) ? "Unpin" : "Pin"}
          </button>
          <button
            type="button"
            className="text-button"
            onClick={() =>
              openWindow(
                isLocal ? { kind: "edit-prompt", slug } : { kind: "edit-prompt", from: slug },
              )
            }
          >
            {isLocal ? "Edit" : "Duplicate"}
          </button>
        </>
      )}
      {isLocal ? null : (
        <a
          className="text-button"
          href={`${blobBaseUrl(manifest, "main")}/${primaryPath}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          Source
        </a>
      )}
    </>
  );
}

/** One prompt with everything that goes along with it. The start page is General session. */
export function PromptPage() {
  const app = useApp();
  const { selectedItem: item, activeProfile, copies, cards } = app;
  const { slug, title, summary } = item;
  const { effective } = copies.page;
  const byProfile = resolvePermission(item, activeProfile, null, {}).deliveryMode;
  const cardsOn = cards.selectedSlugs.length;
  return (
    <>
      <PageHead
        title={title}
        lead={slug === GENERAL_SLUG ? GENERAL_LEAD : summary}
        actions={<Actions item={item} />}
      />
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
      <ValueFields item={item} />
      <TaskAndRules item={item} />
      <div className="section-name">
        <h2>Cards</h2>
        {cardsOn > 0 ? <span>{cardsOn} on</span> : null}
        <span className="muted">What is on goes with every prompt that you copy.</span>
      </div>
      <CardGrid withCopy={false} />
      <ListsThatAreOn />
      <MoreSettings item={item} />
      <PromptText item={item} />
      <Bar
        name={title}
        request={{ from: "prompt-page", slug }}
        label="Copy prompt"
        copyAs={otherCopies(app, item)}
      />
    </>
  );
}
