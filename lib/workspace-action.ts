export function guardWorkspaceAction<Args extends unknown[]>(
  preview: boolean, prompt: () => void, action: (...args: Args) => void,
) {
  return (...args: Args) => {
    if (preview) prompt();
    else action(...args);
  };
}
