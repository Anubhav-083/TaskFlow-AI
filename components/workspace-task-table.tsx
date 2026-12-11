import {ItemDescription} from "./item-description";
import {PriorityBadge, StatusBadge} from "@/components/ui/primitives";
import type {SortKey} from "@/lib/task-presentation";
import {TaskCheckbox, TaskDeadline, TaskRowOptions, type TaskRowsProps} from "./workspace-shared";

const columns = [
  {label: "Task", sort: "title", className: "table-title"},
  {label: "Project", className: "table-project"},
  {label: "Status", className: "table-status"},
  {label: "Priority", sort: "priority", className: "table-priority"},
  {label: "Due date", sort: "deadline", className: "table-date"},
] satisfies {label: string; sort?: SortKey; className: string}[];

export function WorkspaceTaskTable({rows, names, today, sortKey, descending, toggleSort, changeStatus, setEditor}: TaskRowsProps) {
  return <table aria-label="Tasks" className="tasks-table">
    <thead>
      <tr>
        <th className="table-check" scope="col"><span className="sr-only">Completion</span></th>
        {columns.map(({label, sort, className}) => {
          const active = sort === sortKey;
          return <th key={label} className={className} scope="col"
            aria-sort={active ? (descending ? "descending" : "ascending") : undefined}>
            {sort ? <button type="button" onClick={() => toggleSort(sort)}>
              {label}<span aria-hidden="true">{active ? (descending ? "\u2193" : "\u2191") : "\u2195"}</span>
            </button> : label}
          </th>;
        })}
        <th className="table-options" scope="col"><span className="sr-only">Actions</span></th>
      </tr>
    </thead>
    <tbody>
      {rows.map(task => <tr key={task.id}>
        <td className="table-check"><label className="completion-hit"><TaskCheckbox task={task} changeStatus={changeStatus}/></label></td>
        <td className="table-title"><button type="button" className="row-title clip-title" title={task.title}
          onClick={() => setEditor({kind: "task", task})}>{task.title}</button>
          <ItemDescription text={task.description}/></td>
        <td className="table-project"><span className="clip-title" title={names.get(task.project_id)}>
          {names.get(task.project_id)}
        </span></td>
        <td className="table-status"><StatusBadge status={task.status}/></td>
        <td className="table-priority"><PriorityBadge priority={task.priority}/></td>
        <td className="table-date"><TaskDeadline task={task} today={today}/></td>
        <td className="table-options"><TaskRowOptions task={task} setEditor={setEditor}/></td>
      </tr>)}
    </tbody>
  </table>;
}
