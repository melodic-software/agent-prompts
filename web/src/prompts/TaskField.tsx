import type { PromptItem } from "../domain/types.ts";
import { useApp } from "../frame/AppContext.tsx";

const TASK = "TASK_BRIEF";

/** The words for this session only. */
export function TaskField({ item }: { readonly item: PromptItem }) {
  const { paramValues, setParam, isCopiedValue } = useApp();
  return (
    <div className="value" data-task="">
      <label htmlFor="task">Task for this session</label>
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
  );
}
