"use client";

import {ItemDescription} from "./item-description";
import {DndContext, DragOverlay, PointerSensor, useDraggable, useDroppable, useSensor, useSensors} from "@dnd-kit/core";
import {GripVertical} from "lucide-react";
import {useState, type ReactNode} from "react";
import {createPortal} from "react-dom";
import {statuses, type Task} from "@/lib/tasks";
import {PriorityBadge, Select, StatusBadge} from "./ui/primitives";
import {TaskDeadline, TaskRowOptions, type TaskRowsProps} from "./workspace-shared";

type Props = {
  rows: Task[];
  today: string;
  change: (task: Task, status: Task["status"]) => void;
  setEditor: TaskRowsProps["setEditor"];
};

type CardProps = Omit<Props, "rows"> & {task: Task};

function BoardCardBody({task, today, change, setEditor, handle}: CardProps & {handle: ReactNode}) {
  return <>
    <div className="kanban-task-heading">
      <button type="button" className="row-title clip-title" title={task.title} onClick={() => setEditor({kind:"task", task})}>{task.title}</button>
      {handle}
      <TaskRowOptions task={task} setEditor={setEditor}/>
    </div>
    <ItemDescription text={task.description}/>
    <div className="kanban-task-meta">
      <PriorityBadge priority={task.priority}/>
      <TaskDeadline task={task} today={today}/>
    </div>
    <Select aria-label={"Move " + task.title + " to status"} value={task.status} onChange={event => {
      const status = statuses.find(value => value === event.target.value);
      if (status) change(task, status);
    }}>
      {statuses.map(status => <option key={status}>{status}</option>)}
    </Select>
  </>;
}

function BoardCard(props: CardProps) {
  const {setNodeRef, listeners, isDragging} = useDraggable({id: props.task.id});
  return <article ref={setNodeRef} className={"kanban-task" + (isDragging ? " is-dragging" : "")}>
    <BoardCardBody {...props} handle={<span className="drag-grip" {...listeners} aria-hidden="true"><GripVertical size={17}/></span>}/>
  </article>;
}

function Column({status, rows, ...rest}: Props & {status: Task["status"]}) {
  const {setNodeRef, isOver} = useDroppable({id: status});
  return <section ref={setNodeRef} className={"kanban-column" + (isOver ? " over" : "")}>
    <h3><StatusBadge status={status}/> <span className="kanban-count">{rows.length}</span></h3>
    {rows.map(task => <BoardCard key={task.id} {...rest} task={task}/>)}
    {!rows.length && <p>No tasks</p>}
  </section>;
}

export function TaskBoard({rows, today, change, setEditor}: Props) {
  const sensors = useSensors(useSensor(PointerSensor, {activationConstraint: {distance: 6}}));
  const [draggedId, setDraggedId] = useState<string | number | null>(null);
  const dragged = rows.find(task => task.id === draggedId);

  return <DndContext
    sensors={sensors}
    onDragStart={({active}) => setDraggedId(active.id)}
    onDragCancel={() => setDraggedId(null)}
    onDragEnd={({active, over}) => {
      setDraggedId(null);
      const status = statuses.find(value => value === over?.id);
      const task = rows.find(item => item.id === active.id);
      if (task && status && task.status !== status) change(task, status);
    }}
  >
    <div className="kanban">
      {statuses.map(status => <Column key={status} status={status}
        rows={rows.filter(task => task.status === status)} today={today} setEditor={setEditor} change={change}/>)}
    </div>
    {typeof document !== "undefined" && createPortal(
      <DragOverlay dropAnimation={null} zIndex={8} className="kanban-drag-overlay">
        {dragged && <article className="kanban-task kanban-task-overlay" aria-hidden="true" inert>
          <BoardCardBody task={dragged} today={today} setEditor={setEditor} change={change}
            handle={<span className="drag-grip"><GripVertical size={17}/></span>}/>
        </article>}
      </DragOverlay>,
      document.body,
    )}
  </DndContext>;
}
