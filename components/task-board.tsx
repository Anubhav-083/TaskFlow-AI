"use client";
import {DndContext,PointerSensor,useSensor,useSensors,useDraggable,useDroppable} from "@dnd-kit/core";
import {GripVertical} from "lucide-react";
import {statuses,type Task} from "@/lib/tasks";
import {PriorityBadge,StatusBadge,Select} from "./ui/primitives";
import {DueDate} from "./due-date";
type Props={rows:Task[];today:string;change:(task:Task,status:Task["status"])=>void;edit:(task:Task)=>void};
function BoardCard({task,today,change,edit}:{task:Task}&Omit<Props,"rows">) {
 const {setNodeRef,listeners,transform}=useDraggable({id:task.id});
 return <article ref={setNodeRef} className="kanban-task" style={transform?{transform:"translate("+transform.x+"px,"+transform.y+"px)",zIndex:2}:undefined}>
 <div><button className="row-title clip-title" title={task.title} onClick={()=>edit(task)}>{task.title}</button>
 <span className="drag-grip" {...listeners} aria-hidden="true"><GripVertical size={16}/></span></div>
 <PriorityBadge priority={task.priority}/> <span className={task.deadline && task.deadline<today && task.status!=="Completed"?"late":undefined}>{task.deadline && task.deadline<today && task.status!=="Completed" && "Overdue: "}<DueDate value={task.deadline} today={today}/></span>
 <Select aria-label={"Move "+task.title+" to status"} value={task.status} onChange={e=>{const status=statuses.find(s=>s===e.target.value);if(status)change(task,status)}}>{statuses.map(s=><option key={s}>{s}</option>)}</Select></article>;
}
function Column({status,rows,...rest}:Props & {status:Task["status"]}) {
 const {setNodeRef,isOver}=useDroppable({id:status});
 return <section ref={setNodeRef} className={"kanban-column"+(isOver?" over":"")}><h3><StatusBadge status={status}/> <small>{rows.length}</small></h3>
 {rows.map(task=><BoardCard key={task.id} task={task} {...rest}/>)}{!rows.length&&<p>No tasks</p>}</section>;
}
export function TaskBoard(props:Props) {
 const sensors=useSensors(useSensor(PointerSensor,{activationConstraint:{distance:6}}));
 return <DndContext sensors={sensors} onDragEnd={({active,over})=>{
 const status=statuses.find(s=>s===over?.id),task=props.rows.find(t=>t.id===active.id);
 if(task&&status&&task.status!==status)props.change(task,status);
 }}><div className="kanban">{statuses.map(status=><Column key={status} {...props} status={status} rows={props.rows.filter(t=>t.status===status)}/>)}</div></DndContext>;
}