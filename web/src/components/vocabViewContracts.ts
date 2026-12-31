import type { AppRoute } from "../domain/routing.ts";
import type {
  ActiveTab,
  DocLinkTarget,
  Manifest,
  RefPin,
  RenderView,
  VocabDoc,
} from "../domain/types.ts";
import type { CopyFn, CopyTextFn } from "../state/uiHooks.ts";
import type { PendingDocHash } from "../state/useAppState.ts";
import type { useVocabularyState } from "../state/useVocabularyState.ts";

export interface VocabOrchestrateTarget {
  readonly docs: readonly VocabDoc[];
  readonly selectedMarkdown?: string | undefined;
  readonly titleLabel?: string | undefined;
}

export interface VocabularyViewProps {
  readonly manifest: Manifest;
  readonly vocab: ReturnType<typeof useVocabularyState>;
  readonly renderView: RenderView;
  readonly refPin: RefPin;
  readonly docsByPath: ReadonlyMap<string, DocLinkTarget>;
  readonly pendingHash: PendingDocHash | null;
  readonly onConsumeHash: () => void;
  readonly onAttachToComposer: (slugs: readonly string[]) => void;
  readonly onNewLocalVocab: () => void;
  readonly onEditLocalVocab: (doc: VocabDoc) => void;
  readonly onRenderViewChange: (mode: RenderView) => void;
  readonly onCopy: CopyFn;
  readonly onCopyText: CopyTextFn;
  readonly onOpenDoc: (tab: ActiveTab, id: string, hash?: string) => void;
  readonly buildShareUrl?: (route: AppRoute) => string;
}
