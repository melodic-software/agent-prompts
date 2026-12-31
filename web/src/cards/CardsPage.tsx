import { CardGrid } from "../controls/CardGrid.tsx";
import { YourRulesRow } from "../controls/YourRulesRow.tsx";
import type { AppRoute } from "../domain/addresses.ts";
import { useApp } from "../frame/AppContext.tsx";
import { Bar } from "../frame/Bar.tsx";
import { PageHead } from "../frame/PageHead.tsx";

type CardsRoute = Extract<AppRoute, { readonly kind: "cards" }>;

export function CardsPage({ route }: { readonly route: CardsRoute }) {
  const { cards, lists, copyLink, tabHref } = useApp();
  const hasCards = cards.selectedSlugs.length > 0;
  const { included, lines } = cards.ownRules;
  const isOn = hasCards || lists.on.length > 0 || (included && lines > 0);
  return (
    <>
      <PageHead
        title="Cards"
        lead="Short rules for a session. Copy one into a running session, or switch cards on: they then go with every prompt that you copy."
        actions={<YourRulesRow withCopy={true} />}
      />
      <CardGrid withCopy={true} openCard={route.card ?? null} />
      <Bar
        name={isOn ? "For a running session" : null}
        request={isOn ? { from: "extras", take: ["lists", "cards", "own-rules"] } : null}
        label="Copy without prompt"
        copyAs={
          hasCards
            ? [
                {
                  label: "Link to these cards",
                  about: "Not your rules.",
                  run: () => copyLink({ kind: "cards" }),
                },
              ]
            : []
        }
      >
        <a className="text-button" href={tabHref("prompts")}>
          For a new one, choose a prompt
        </a>
      </Bar>
    </>
  );
}
