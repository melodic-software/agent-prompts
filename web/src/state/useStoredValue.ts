import { useCallback, useEffect, useState } from "react";

import type { StorageWriteResult } from "./storage.ts";
import { createStoredValue, watchStorage } from "./storedValue.ts";

type Change<T> = (update: (value: T) => T) => StorageWriteResult;

export function useStoredValue<T>(
  key: string,
  read: (raw: unknown) => T,
): readonly [value: T, change: Change<T>] {
  const [stored] = useState(() => createStoredValue(key, read));
  const [value, setValue] = useState<T>(stored.get);
  useEffect(() => watchStorage([key], () => setValue(() => stored.refresh())), [key, stored]);
  const change = useCallback<Change<T>>(
    (update) => {
      const result = stored.change(update);
      setValue(() => stored.get());
      return result;
    },
    [stored],
  );
  return [value, change];
}
