import { YourRulesRow } from "../controls/YourRulesRow.tsx";
import type { PromptItem } from "../domain/types.ts";
import { useApp } from "../frame/AppContext.tsx";

const TASK = "TASK_BRIEF";

/** The words for this session beside the rules that stand for all of them. */
export function TaskAndRules({ item }: { readonly item: PromptItem }) {
  const { paramValues, setParam, isCopiedValue } = useApp();
  return (
    <div className="task-and-rules">
      <div>
        <label htmlFor="task">
          <strong>Task for this session</strong>
        </label>
        <textarea
          id="task"
          rows={2}
          placeholder="A few words for this session only"
          value={paramValues[item.slug]?.[TASK] ?? ""}
          onFocus={({ target }) => {
            if (isCopiedValue(item.slug, TASK)) target.select();
          }}
          onChange={(event) => setParam(item.slug, TASK, event.target.value)}
        />
      </div>
      <YourRulesRow withCopy={false} />
    </div>
  );
}
