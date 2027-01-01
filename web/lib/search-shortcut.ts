type KeyPress = Pick<KeyboardEvent, "key" | "ctrlKey" | "metaKey" | "altKey" | "defaultPrevented">;

/** Whether a key press anywhere on the page should jump to the search field. */
export function isSearchShortcut(event: KeyPress, page: { typing: boolean; dialogOpen: boolean }): boolean {
  if (event.key !== "/" || event.defaultPrevented) return false;
  if (event.ctrlKey || event.metaKey || event.altKey) return false;
  return !page.typing && !page.dialogOpen;
}
