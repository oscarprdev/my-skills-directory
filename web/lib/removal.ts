// A removed skill must disappear everywhere. With Cache Components, Next keeps visited routes mounted
// and reuses their data on Back, so only a full page load empties every client cache at once.

type PageLocation = Pick<Location, "pathname" | "reload" | "replace">;

/** Whether `pathname` is the page of the skill `name`: its private page or its published one. */
export function isSkillPage(pathname: string, name: string): boolean {
  const skill = `/skills/${encodeURIComponent(name)}`;
  return pathname === skill || (pathname.startsWith("/users/") && pathname.endsWith(skill));
}

/** Call after deleting or unpublishing your skill `name`. Leaves its page, which has nothing left to show. */
export function reloadAfterRemoval(name: string, location: PageLocation = window.location): void {
  if (isSkillPage(location.pathname, name)) location.replace("/");
  else location.reload();
}
