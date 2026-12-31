import type { AppRoute } from "../domain/addresses.ts";
import { AllLists } from "./AllLists.tsx";
import { DomainPage } from "./DomainPage.tsx";
import { FlowPage, FlowsPage } from "./FlowPages.tsx";
import { ListPage } from "./ListPage.tsx";
import { PresetPage, PresetsPage } from "./PresetPages.tsx";

export type VocabularyRoute = Extract<AppRoute, { readonly kind: `vocab-${string}` }>;

export function VocabularyPage({ route }: { readonly route: VocabularyRoute }) {
  switch (route.kind) {
    case "vocab-lists":
      return <AllLists route={route} />;
    case "vocab-domain":
      return <DomainPage route={route} />;
    case "vocab-list":
      return <ListPage route={route} />;
    case "vocab-presets":
      return <PresetsPage route={route} />;
    case "vocab-preset":
      return <PresetPage route={route} />;
    case "vocab-flows":
      return <FlowsPage route={route} />;
    case "vocab-flow":
      return <FlowPage route={route} />;
  }
}
