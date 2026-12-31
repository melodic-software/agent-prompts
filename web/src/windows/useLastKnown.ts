import { useState } from "react";

export function useLastKnown<T extends object>(found: T | undefined): T | undefined {
  const [known, setKnown] = useState(found);
  if (found && found !== known) setKnown(found);
  return found ?? known;
}
