const OUT_OF_REACH = "[hidden], [inert], dialog:not([open])";

function findFront(): ParentNode {
  return Array.from(document.querySelectorAll("dialog[open]")).at(-1) ?? document;
}

export function findMainCopy(): HTMLButtonElement | undefined {
  const buttons = findFront().querySelectorAll<HTMLButtonElement>("[data-main-copy]:enabled");
  return Array.from(buttons).find((button) => !button.closest(OUT_OF_REACH));
}
