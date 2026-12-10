/** Native modal dialogs escape ancestor inertness, but not inert within the dialog. */
export function isElementInert(element: HTMLElement): boolean {
  for (let node: HTMLElement | null = element; node; node = node.parentElement) {
    if (node.inert) return true;
    if (node.matches(":modal")) return false;
  }
  return false;
}
