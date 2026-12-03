export type WorkspaceShortcut = "commands" | "task" | "search";
type Key = Pick<KeyboardEvent, "key" | "ctrlKey" | "metaKey" | "altKey" | "shiftKey" | "repeat" | "isComposing">;

export function workspaceShortcut(event: Key, editing: boolean): WorkspaceShortcut | undefined {
  if (editing || event.repeat || event.isComposing || event.altKey) return;
  const key = event.key.toLowerCase();
  if (event.ctrlKey || event.metaKey) return key === "k" && !event.shiftKey ? "commands" : undefined;
  if (key === "/") return "search";
  if (key === "n" && !event.shiftKey) return "task";
}
