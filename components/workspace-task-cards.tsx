import {ItemDescription} from "./item-description";
import {Button, PriorityBadge, Select, StatusBadge} from "@/components/ui/primitives";
import {TaskCheckbox, TaskDeadline, TaskRowOptions, type TaskRowsProps} from "./workspace-shared";

export function WorkspaceTaskCards({
  rows, names, today, sortKey, descending, toggleSort, changeStatus, setEditor, setSort,
}: TaskRowsProps & {setSort: (key: string) => void}) {
  return <>
    <div className="task-card-sort">
      <label>Sort by
        <Select value={sortKey} onChange={event => setSort(event.target.value)}>
          <option value="title">Title</option><option value="priority">Priority</option><option value="deadline">Due date</option>
        </Select>
      </label>
      <Button variant="secondary" size="sm" onClick={() => toggleSort(sortKey)}>
        {descending ? "Descending" : "Ascending"}
      </Button>
    </div>
    <ul className="task-cards" aria-label="Tasks">
      {rows.map(task => <li key={task.id}>
        <div className="task-card-head">
          <label className="completion-hit"><TaskCheckbox task={task} changeStatus={changeStatus}/></label>
          <button type="button" className="row-title clip-title" title={task.title}
            onClick={() => setEditor({kind: "task", task})}>{task.title}</button>
          <TaskRowOptions task={task} setEditor={setEditor}/>
        </div>
        <ItemDescription text={task.description}/>
        <span className="clip-title task-card-project" title={names.get(task.project_id)}>
          Project &middot; {names.get(task.project_id)}
        </span>
        <div className="task-card-meta">
          <div className="task-card-badges"><StatusBadge status={task.status}/><PriorityBadge priority={task.priority}/></div>
          <TaskDeadline task={task} today={today}/>
        </div>
      </li>)}
    </ul>
  </>;
}
