import { Markdown } from "../controls/Markdown.tsx";
import { type AppRoute, href } from "../domain/addresses.ts";
import { pluralizeLines } from "../domain/ownRules.ts";
import { blobBaseUrl, rawBaseUrl } from "../domain/sources.ts";
import type { RuleBindAction } from "../domain/types.ts";
import { useApp } from "../frame/AppContext.tsx";
import { Bar } from "../frame/Bar.tsx";
import { PageHead } from "../frame/PageHead.tsx";
import { manifest } from "../library.ts";
import { findOpenText } from "./ReadingList.tsx";

type ReadingRoute = Extract<AppRoute, { readonly kind: "rule" | "guide" }>;

function RuleAction({ action }: { readonly action: RuleBindAction }) {
  const { applyRuleBindAction } = useApp();
  if (action.type === "open-prompt") {
    return (
      <a className="text-button" href={href({ kind: "prompt", slug: action.slug })}>
        Use it as a prompt
      </a>
    );
  }
  const name = action.slug.charAt(0).toUpperCase() + action.slug.slice(1).replaceAll("-", " ");
  return (
    <button type="button" className="text-button" onClick={() => applyRuleBindAction(action)}>
      Use {name} adapter
    </button>
  );
}

/** A rule or a guide to read. */
export function ReadingPage({ route }: { readonly route: ReadingRoute }) {
  const { copies, copyLink } = useApp();
  const doc = findOpenText(route);
  if (!doc) return null;
  const { title, path, content, lines } = doc;
  const action = "bindAction" in doc ? doc.bindAction : null;
  const { section: _place, ...page } = route;
  return (
    <>
      <article className="reading-page">
        <div className="page-actions">
          {action ? <RuleAction action={action} /> : null}
          <a
            className="text-button"
            href={`${blobBaseUrl(manifest, "main")}/${path}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            Source
          </a>
        </div>
        {content.trimStart().startsWith("# ") ? null : <PageHead title={title} />}
        <Markdown content={content} path={path} route={page} size="page" />
      </article>
      <Bar
        name={title}
        hint={pluralizeLines(lines)}
        request={{ kind: "document", path }}
        label={route.kind === "guide" ? "Copy guide" : "Copy rule"}
        copyAs={[
          {
            label: "Link to this page",
            about: "Opens this text here.",
            run: () => copyLink(page),
          },
          {
            label: "Address of the Markdown file",
            about: path,
            run: () =>
              void copies.copyText(
                `${rawBaseUrl(manifest, "main")}/${path}`,
                "Copied the address of the Markdown file",
              ),
          },
        ]}
      />
    </>
  );
}
