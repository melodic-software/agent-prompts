import { Row } from "../controls/Row.tsx";
import { type AppRoute, href } from "../domain/addresses.ts";
import type { VocabFlow, VocabFlowStage } from "../domain/types.ts";
import { resolveFlowStageSlugs, resolveVocabDocs } from "../domain/vocabulary.ts";
import { useApp } from "../frame/AppContext.tsx";
import { PageHead } from "../frame/PageHead.tsx";
import { manifest } from "../library.ts";
import { Icon } from "../look/Icon.tsx";
import { stageLook } from "../look/look.ts";
import { AllOfThem, ListRows, ListsBar } from "./ListRows.tsx";

type FlowsRoute = Extract<AppRoute, { readonly kind: "vocab-flows" }>;
type FlowRoute = Extract<AppRoute, { readonly kind: "vocab-flow" }>;

export function FlowsPage({ route }: { readonly route: FlowsRoute }) {
  return (
    <>
      <PageHead
        title="Flows"
        lead="The stages of a kind of project, each with the lists that help in it."
      />
      <div className="list-rows flow-rows">
        {manifest.vocabFlows.map(({ id, name, summary, stages }) => (
          <Row
            key={id}
            name={name}
            purpose={summary}
            href={href({ kind: "vocab-flow", flowId: id })}
            on={false}
          >
            <span className="muted small">{stages.length} stages</span>
          </Row>
        ))}
      </div>
      <ListsBar route={route} />
    </>
  );
}

interface StageProps {
  readonly flow: VocabFlow;
  readonly stage: VocabFlowStage;
  readonly modifiers: readonly string[];
}

function Stage({ flow, stage, modifiers }: StageProps) {
  const { vocab } = useApp();
  const { order, name, goal, roles, exitGate } = stage;
  const { hue, icon } = stageLook(order);
  const docs = resolveVocabDocs(
    vocab.allVocabs,
    resolveFlowStageSlugs(flow, stage, new Set(modifiers)),
  );
  return (
    <section className="list-group flow-stage" data-stage={order} data-hue={hue}>
      <h2>
        <Icon name={icon} />
        {order} {name}
      </h2>
      <p>{goal}</p>
      <p className="muted small">
        {roles.join(", ")}
        <br />
        Done when: {exitGate}
      </p>
      <AllOfThem
        name={`stage ${name}`}
        docs={docs}
        copy={{ kind: "stage", flowId: flow.id, stage: order, modifiers }}
      />
      <ListRows docs={docs} />
    </section>
  );
}

export function FlowPage({ route }: { readonly route: FlowRoute }) {
  const { flowAddons } = useApp();
  const flow = manifest.vocabFlows.find(({ id }) => id === route.flowId);
  if (!flow) return null;
  const { id, name, summary, stages, modifiers } = flow;
  const chosen = flowAddons.of(id);
  return (
    <>
      <PageHead title={name} lead={summary} />
      {modifiers.length > 0 ? (
        <fieldset className="flow-addons">
          <legend>Add lists for</legend>
          {modifiers.map((modifier) => (
            <label key={modifier.id} className="choice">
              <input
                type="checkbox"
                checked={chosen.includes(modifier.id)}
                onChange={() => flowAddons.toggle(id, modifier.id)}
              />
              {modifier.label}
            </label>
          ))}
        </fieldset>
      ) : null}
      {stages.map((stage) => (
        <Stage key={stage.order} flow={flow} stage={stage} modifiers={chosen} />
      ))}
      <ListsBar route={route} />
    </>
  );
}
