import { type AppRoute, flowStageId, href } from "../domain/addresses.ts";
import type { VocabFlow, VocabFlowStage } from "../domain/types.ts";
import { resolveFlowStageSlugs, resolveVocabDocs } from "../domain/vocabulary.ts";
import { useApp } from "../frame/AppContext.tsx";
import { PageHead } from "../frame/PageHead.tsx";
import { manifest } from "../library.ts";
import { Icon } from "../look/Icon.tsx";
import { stageLook } from "../look/look.ts";
import { ListGroup } from "./ListGroup.tsx";
import { AllOfThem, ListRows, ListsBar } from "./ListRows.tsx";

type FlowsRoute = Extract<AppRoute, { readonly kind: "vocab-flows" }>;
type FlowRoute = Extract<AppRoute, { readonly kind: "vocab-flow" }>;

function Stops({ stages }: { readonly stages: readonly VocabFlowStage[] }) {
  return (
    <ol className="stops">
      {stages.map(({ order, name }) => {
        const { hue, icon } = stageLook(order);
        return (
          <li key={order} data-hue={hue}>
            <span className="stop">
              <Icon name={icon} />
            </span>
            {name}
          </li>
        );
      })}
    </ol>
  );
}

export function FlowsPage({ route }: { readonly route: FlowsRoute }) {
  return (
    <>
      <PageHead
        title="Flows"
        lead="The stages of a kind of project, each with the lists that help in it."
      />
      <ul className="flow-tiles">
        {manifest.vocabFlows.map(({ id, name, summary, stages }) => (
          <li key={id} className="flow-tile">
            <h2>
              <a className="flow-name" href={href({ kind: "vocab-flow", flowId: id })}>
                {name}
              </a>
            </h2>
            <p>{summary}</p>
            <Stops stages={stages} />
          </li>
        ))}
      </ul>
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
    <ListGroup
      id={flowStageId(order)}
      hue={hue}
      icon={icon}
      name={`${order} ${name}`}
      tools={
        <AllOfThem
          name={`stage ${name}`}
          docs={docs}
          copy={{ kind: "stage", flowId: flow.id, stage: order, modifiers }}
        />
      }
    >
      <div className="stage-words">
        <p>
          <strong>{goal}</strong>
        </p>
        <p>
          <strong>Done when:</strong> {exitGate}
        </p>
        <p className="muted small">{roles.join(", ")}</p>
      </div>
      <ListRows docs={docs} />
    </ListGroup>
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
          {modifiers.map((modifier) => {
            const on = chosen.includes(modifier.id);
            return (
              <label key={modifier.id} className="choice">
                <input
                  type="checkbox"
                  checked={on}
                  onChange={() => flowAddons.toggle(id, modifier.id)}
                />
                <Icon name={on ? "check" : "plus"} />
                {modifier.label}
              </label>
            );
          })}
        </fieldset>
      ) : null}
      {stages.map((stage) => (
        <Stage key={stage.order} flow={flow} stage={stage} modifiers={chosen} />
      ))}
      <ListsBar route={route} />
    </>
  );
}
