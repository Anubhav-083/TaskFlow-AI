"use client";

import {ItemDescription} from "./item-description";
import {Card, EmptyState, PriorityBadge, StatusBadge} from "@/components/ui/primitives";
import {attentionGroups} from "@/lib/attention";
import type {Task} from "@/lib/tasks";
import {ListChecks} from "lucide-react";
import type {ReactNode} from "react";
import {DueDate} from "./due-date";

function AttentionRow({task, project, edit, today, onComplete}: {
  onComplete: (id: string) => void; today: string; task: Task; project?: string; edit: () => void;
}) {
  return (
    <li className="attention-row">
      <label className="completion-hit">
        <input type="checkbox" checked={false} aria-label={"Mark " + task.title + " completed"}
          onChange={() => onComplete(task.id)}/>
      </label>
      <div className="attention-task">
        <button className="row-title clip-title" title={task.title} onClick={edit}>{task.title}</button>
        <ItemDescription text={task.description}/>
        <div className="attention-context">
          {project && <small className="clip-title" title={project}>{project}</small>}
          <StatusBadge status={task.status}/>
        </div>
      </div>
      <div className="attention-due">
        <DueDate value={task.deadline} today={today}/>
        <PriorityBadge priority={task.priority}/>
      </div>
    </li>
  );
}

export function AttentionPanel({tasks, today, names, edit, viewAll, emptyAction, onComplete, openCount, undatedCount}: {
  onComplete: (id: string) => void;
  tasks: Task[];
  today: string;
  names: Map<string, string>;
  edit: (task: Task) => void;
  viewAll: () => void;
  emptyAction: ReactNode;
  openCount: number;
  undatedCount: number;
}) {
  const {overdue, dueToday, upcoming} = attentionGroups(tasks, today);
  const groups = [
    {label: "Overdue", rows: overdue, late: true},
    {label: "Due today", rows: dueToday},
    {label: "Upcoming", rows: upcoming},
  ].filter(group => group.rows.length);
  const caughtUp = tasks.length > 0 && openCount === 0;

  return <Card className="work-panel overview-attention overview-enter">
    <div className="section-head">
      <h2>Needs attention</h2>
      <button className="text-btn" onClick={viewAll}>View all tasks</button>
    </div>
    <p className="attention-key">All open tasks: {openCount} &middot; {undatedCount} without a due date</p>
    {!today ? <p role="status">Checking deadlines...</p> : groups.length ? groups.map(group => (
      <section key={group.label} className={"attention" + (group.late ? " overdue" : "")}>
        <h3>{group.label} <span>{group.rows.length}</span></h3>
        <ul className="attention-list">
          {group.rows.map(task => (
            <AttentionRow key={task.id} task={task} today={today} project={names.get(task.project_id)}
              edit={() => edit(task)} onComplete={onComplete}/>
          ))}
        </ul>
      </section>
    )) : <EmptyState icon={<ListChecks size={26}/>}
      title={!tasks.length ? "Start your workspace" : caughtUp ? "You're caught up" : "No outstanding deadlines"}
      action={!tasks.length ? emptyAction : <button className="text-btn" onClick={viewAll}>Browse tasks</button>}>
      {!tasks.length ? "Add work to see upcoming deadlines here." : caughtUp ? "All your tasks are complete." : "Your open tasks have no due dates."}
    </EmptyState>}
  </Card>;
}
