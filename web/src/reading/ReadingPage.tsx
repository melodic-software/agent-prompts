import { useMemo } from "react";

import { Markdown } from "../controls/Markdown.tsx";
import { type AppRoute, href } from "../domain/addresses.ts";
import { pluralizeLines } from "../domain/ownRules.ts";
import { blobBaseUrl, rawBaseUrl } from "../domain/sources.ts";
import type { RuleBindAction } from "../domain/types.ts";
import { useApp } from "../frame/AppContext.tsx";
import { Bar } from "../frame/Bar.tsx";
import { PageHead } from "../frame/PageHead.tsx";
import { placeOf } from "../frame/places.ts";
import { manifest } from "../library.ts";
import { Icon } from "../look/Icon.tsx";
import { outlineOf } from "./outline.ts";
import { findOpenText } from "./ReadingList.tsx";
import { SectionRail } from "./SectionRail.tsx";
import { useSectionsBeside } from "./useSectionsBeside.ts";

type ReadingRoute = Extract<AppRoute, { readonly kind: "rule" | "guide" }>;

const ABOUT: Readonly<Record<string, string>> = {
  "Core rules": "For the agent, in every session.",
  References: "For the agent, loaded when the task needs them.",
  Workflows: "For the agent, one way of working each.",
  Adapters: "For one coding agent each.",
  Starters: "Texts that start a session.",
};

function RuleAction({ action }: { readonly action: RuleBindAction }) {
  const { applyRuleBindAction } = useApp();
  if (action.type === "open-prompt") {
    return (
      <a className="text-button" href={href({ kind: "prompt", slug: action.slug })}>
        <Icon name="prompt" />
        Use it as a prompt
      </a>
    );
  }
  const name = action.slug.charAt(0).toUpperCase() + action.slug.slice(1).replaceAll("-", " ");
  return (
    <button type="button" className="text-button" onClick={() => applyRuleBindAction(action)}>
      <Icon name="plug" />
      Use {name} adapter
    </button>
  );
}

/** A rule or a guide to read. */
export function ReadingPage({ route }: { readonly route: ReadingRoute }) {
  const { copies, copyLink } = useApp();
  const doc = findOpenText(route);
  const { content = "", title = "" } = doc ?? {};
  const outline = useMemo(() => outlineOf(content, title), [content, title]);
  const isBeside = useSectionsBeside();
  if (!doc) return null;
  const { path, lines } = doc;
  const action = "bindAction" in doc ? doc.bindAction : null;
  const { section: _place, ...page } = route;
  return (
    <>
      <div className="reading-page" data-hue={placeOf(route).look.hue}>
        <article className="reading-sheet">
          <PageHead
            title={title}
            lead={"summary" in doc ? doc.summary : ABOUT[doc.group]}
            actions={
              <>
                {action ? <RuleAction action={action} /> : null}
                <a
                  className="text-button"
                  href={`${blobBaseUrl(manifest, "main")}/${path}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Icon name="external" />
                  Source
                </a>
              </>
            }
          />
          <Markdown
            content={content}
            path={path}
            route={page}
            size="page"
            headingOffset={outline.headingOffset}
            skipTitle={outline.repeatsTitle}
          />
        </article>
        {isBeside && outline.sections.length > 0 ? (
          <SectionRail
            sections={outline.sections}
            toHref={(section) => href({ ...page, section } as AppRoute)}
          />
        ) : null}
      </div>
      <Bar
        name={title}
        hint={pluralizeLines(lines)}
        request={{ kind: "document", path }}
        label={route.kind === "guide" ? "Copy guide" : "Copy rule"}
        copyAs={[
          { label: "Link to this page", about: "Opens this text here.", run: () => copyLink(page) },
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
