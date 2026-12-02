"use client";
import {useState,useTransition} from "react";
import {DueDate} from "./due-date";
import {ClipboardList, ListChecks} from "lucide-react";
import {completeTask} from "@/app/dashboard/actions";
import {attentionGroups} from "@/lib/attention";
import type {Task} from "@/lib/tasks";

function AttentionRow({task,project,edit,today}:{today:string;task:Task;project?:string;edit:()=>void}) {
  const [pending,start]=useTransition();
  const [error,setError]=useState("");
  return <li className="attention-row">
    <label className="completion-hit"><input type="checkbox" checked={false} disabled={pending} aria-label={"Mark "+task.title+" completed"} onChange={()=>start(async()=>{
      setError("");
      try {setError(await completeTask(task.id) || "")}
      catch {setError("Could not confirm completion. Refresh and try again.")}
    })}/></label>
    <div><button className="row-title" onClick={edit}>{task.title}</button><small>{project} &middot; {task.priority} priority</small></div>
    <DueDate value={task.deadline} today={today}/>
    {error&&<p className="notice" role="alert">{error}</p>}
  </li>;
}

export function AttentionPanel({tasks,today,names,edit,viewAll,emptyAction}:{tasks:Task[];today:string;names:Map<string,string>;edit:(task:Task)=>void;viewAll:()=>void;emptyAction:React.ReactNode}) {
  const {overdue,dueToday,next}=attentionGroups(tasks,today);
  const groups = overdue.length || dueToday.length
    ? [{label:"Overdue",rows:overdue},{label:"Due today",rows:dueToday}]
    : [{label:"Up next",rows:next?[next]:[]}];
  return <section className="work-panel"><div className="section-head"><h2><ClipboardList/>Needs attention</h2>
    <button className="text-btn" onClick={viewAll}>View all tasks</button></div>
    {!today?<p role="status">Checking deadlines...</p>:groups.some(g=>g.rows.length)?groups.filter(g=>g.rows.length).map(g=>
      <section key={g.label} className={g.label==="Overdue"?"attention overdue":"attention"}><h3>{g.label} <span>{g.rows.length}</span></h3>
      <ul>{g.rows.map(task=><AttentionRow today={today} key={task.id} task={task} project={names.get(task.project_id)} edit={()=>edit(task)}/>)}</ul></section>
    ):<div className="attention-empty"><span className="empty-glyph"><ListChecks size={26}/></span><h3>{!tasks.length?"Start your workspace":tasks.every(t=>t.status==="Completed")?"You're caught up":"No outstanding deadlines"}</h3><p>{!tasks.length?"Add work to see upcoming deadlines here.":tasks.every(t=>t.status==="Completed")?"All your tasks are complete.":"Your open tasks have no due dates."}</p>{!tasks.length?emptyAction:<button className="text-btn" onClick={viewAll}>Browse tasks</button>}</div>}
  </section>;
}
