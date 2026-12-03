"use client";
import {Command} from "cmdk";
import {Search} from "lucide-react";
import {useEffect, useEffectEvent, useState} from "react";
import {workspaceShortcut} from "@/lib/workspace-shortcuts";
import {Dialog} from "./ui/dialog";

type Action = {label: string; run: () => void};
type Props = {navigation: Action[]; actions: Action[]; newTask?: () => void; search?: () => void};

export function WorkspaceCommands({navigation, actions, newTask, search}: Props) {
  const [open, setOpen] = useState(false);
  const onKey = useEffectEvent((event: KeyboardEvent) => {
    if (event.defaultPrevented || document.querySelector("dialog[open]")) return;
    const target = event.target;
    const editing = target instanceof HTMLElement &&
      (target.isContentEditable || Boolean(target.closest("input, textarea, select, [role=textbox]")));
    const shortcut = workspaceShortcut(event, editing);
    const run = shortcut === "commands" ? () => setOpen(true) : shortcut === "task" ? newTask : shortcut === "search" ? search : undefined;
    if (run) {event.preventDefault(); run();}
  });
  useEffect(() => {
    const listener = (event: KeyboardEvent) => onKey(event);
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, []);
  function select(action: Action) {
    setOpen(false);
    requestAnimationFrame(action.run);
  }
  return <>
    <button type="button" className="commands-trigger" title="Commands" aria-label="Open commands" aria-haspopup="dialog" aria-keyshortcuts="Control+k Meta+k" onClick={() => setOpen(true)}>
      <Search size={17} aria-hidden="true"/>
    </button>
    {open && <Dialog title="Workspace commands" onDismiss={() => setOpen(false)}>
      <Command label="Workspace commands" loop>
        <Command.Input className="ui-field" data-initial-focus aria-label="Search commands" placeholder="Search commands..."/>
        <Command.List>
          <Command.Empty>No matching commands.</Command.Empty>
          {[{label:"Navigation",items:navigation},{label:"Quick actions",items:actions}].map(group =>
            group.items.length > 0 && <Command.Group key={group.label} heading={group.label}>
              {group.items.map(action => <Command.Item key={action.label} value={action.label} onSelect={() => select(action)}>{action.label}</Command.Item>)}
            </Command.Group>)}
        </Command.List>
      </Command>
    </Dialog>}
  </>;
}
