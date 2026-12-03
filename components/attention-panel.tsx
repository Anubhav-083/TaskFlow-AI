"use client";
import {Card,EmptyState,PriorityBadge,StatusBadge} from "@/components/ui/primitives";

import {DueDate} from "./due-date";
import {ClipboardList, ListChecks} from "lucide-react";

import {attentionGroups} from "@/lib/attention";
import type {Task} from "@/lib/tasks";

function AttentionRow({task,project,edit,today,onComplete}:{onComplete:(id:string)=>void;today:string;task:Task;project?:string;edit:()=>void}) {
  return <li className="attention-row">
    <label className="completion-hit"><input type="checkbox" checked={false} aria-label={"Mark "+task.title+" completed"} onChange={()=>onComplete(task.id)}/></label>
    <div><button className="row-title clip-title" title={task.title} onClick={edit}>{task.title}</button><small><span className="clip-title" title={project}>{project}</span> <PriorityBadge priority={task.priority}/> <StatusBadge status={task.status}/></small></div>
    <DueDate value={task.deadline} today={today}/>

  </li>;
}

export function AttentionPanel({tasks,today,names,edit,viewAll,emptyAction,onComplete}:{onComplete:(id:string)=>void;tasks:Task[];today:string;names:Map<string,string>;edit:(task:Task)=>void;viewAll:()=>void;emptyAction:React.ReactNode}) {
  const {overdue,dueToday,upcoming}=attentionGroups(tasks,today);
  const groups=[{label:"Overdue",rows:overdue},{label:"Due today",rows:dueToday},{label:"Upcoming",rows:upcoming}];
  return <Card className="work-panel"><div className="section-head"><h2><ClipboardList/>Needs attention</h2>
    <button className="text-btn" onClick={viewAll}>View all tasks</button></div>
    {!today?<p role="status">Checking deadlines...</p>:groups.some(g=>g.rows.length)?groups.filter(g=>g.rows.length).map(g=>
      <section key={g.label} className={g.label==="Overdue"?"attention overdue":"attention"}><h3>{g.label} <span>{g.rows.length}</span></h3>
      <ul>{g.rows.map(task=><AttentionRow onComplete={onComplete} today={today} key={task.id} task={task} project={names.get(task.project_id)} edit={()=>edit(task)}/>)}</ul></section>
    ):<EmptyState icon={<ListChecks size={26}/>} title={!tasks.length?"Start your workspace":tasks.every(t=>t.status==="Completed")?"You're caught up":"No outstanding deadlines"} action={!tasks.length?emptyAction:<button className="text-btn" onClick={viewAll}>Browse tasks</button>}>{!tasks.length?"Add work to see upcoming deadlines here.":tasks.every(t=>t.status==="Completed")?"All your tasks are complete.":"Your open tasks have no due dates."}</EmptyState>}
  </Card>;
}
