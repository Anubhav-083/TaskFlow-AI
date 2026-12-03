import {Button, buttonClass} from "@/components/ui/primitives";
import type {SortKey} from "@/lib/task-presentation";
import type {Task} from "@/lib/tasks";
import {Plus} from "lucide-react";
import Link from "next/link";
import type {ReactNode} from "react";
import {ActionOptions} from "./action-options";
import {DueDate} from "./due-date";
import type {Editor} from "./workspace-editor";

export type CreateButton = (kind: "task" | "project", label?: string, appearance?: "tile") => ReactNode;
export type ChangeStatus = (id: string, status?: Task["status"]) => void;
export type TaskRowsProps = {
  rows: Task[];
  names: Map<string, string>;
  today: string;
  sortKey: SortKey;
  descending: boolean;
  toggleSort: (key: SortKey) => void;
  changeStatus: ChangeStatus;
  setEditor: (editor: Editor) => void;
};

const phoneQuery = "(max-width:700px)";
export function subscribeToWidth(notify:()=>void) {
  const media = window.matchMedia(phoneQuery);
  media.addEventListener("change",notify);
  return ()=>media.removeEventListener("change",notify);
}
export const isPhone = ()=>window.matchMedia(phoneQuery).matches;
export const serverWidth = ()=>false;

export function WorkspaceCreateButton({kind, label, preview, onCreate, appearance}: {
  kind: "task" | "project"; label?: string; preview: boolean; onCreate: () => void; appearance?: "tile";
}) {
  const tile = appearance === "tile";
  const className = tile ? "project-tile project-create-tile" : undefined;
  const icon = <Plus size={tile ? 24 : 17} aria-hidden="true"/>;
  return preview
    ? <Link className={className ?? buttonClass()} href="/signup">{tile && icon}Create workspace</Link>
    : <Button className={className} variant={tile ? "ghost" : undefined} onClick={onCreate}>
        {icon}{label ?? (kind === "project" ? "New project" : "New task")}
      </Button>;
}

export function TaskCheckbox({task, changeStatus}: {task: Task; changeStatus: ChangeStatus}) {
  const completed = task.status === "Completed";
  return <input type="checkbox" aria-label={"Mark "+task.title+(completed?" incomplete":" complete")} checked={completed} onChange={()=>changeStatus(task.id,completed?"Todo":"Completed")}/>;
}

export function TaskRowOptions({task, setEditor}: {task: Task; setEditor: TaskRowsProps["setEditor"]}) {
  return <ActionOptions label={task.title} edit={()=>setEditor({kind:"task",task})} remove={()=>setEditor({kind:"task",task,deleteOnly:true})}/>;
}

export function TaskDeadline({task, today}: {task: Task; today: string}) {
  const late = Boolean(task.status !== "Completed" && task.deadline && today && task.deadline < today);
  return <span className={"task-due" + (late ? " late" : "")}>
    {late && "Overdue: "}<DueDate value={task.deadline} today={today}/>
  </span>;
}
