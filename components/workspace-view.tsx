"use client";
import {Button,Card,EmptyState,Input,PriorityBadge,Select,StatusBadge,buttonClass} from "@/components/ui/primitives";
import {toast} from "sonner";
import {completeTask} from "@/app/dashboard/actions";
import {applyTaskStatus} from "@/lib/optimistic-tasks";
import {WeeklyCompletions} from "./weekly-completions";
import {sortTasks,type SortKey} from "@/lib/task-presentation";
import {useWorkspaceQuery} from "./workspace-query";
import {useRouter} from "next/navigation";
import {WorkspaceCommands} from "./workspace-commands";
import {ThemeControl} from "./theme-control";
import {Dialog} from "./ui/dialog";
import {TaskBoard} from "./task-board";
import {ActionOptions} from "./action-options";
import {ErrorFeedback,ProfileSavedFeedback} from "./ui/feedback";
import {AuthSubmit} from "./auth-submit";
import Link from "next/link";
import {useEffect, useOptimistic, useRef, useState, useSyncExternalStore, useTransition} from "react";
import {Activity, BadgeCheck, CheckCheck, ChevronDown, Folder, FolderOpen, Grid2X2, LayoutDashboard, ListTodo, Menu, PanelLeftClose, PanelLeftOpen, Plus, Search, Sparkles, X} from "lucide-react";
import {DueDate} from "./due-date";
import {AttentionPanel} from "./attention-panel";
import {localDate} from "@/lib/attention";
import {Brand} from "./brand";
import {WorkspaceEditor,type Editor} from "./workspace-editor";
import {logout} from "@/app/auth/actions";
import {statuses,priorities,type Project,type Task} from "@/lib/tasks";

const views=[{name:"Overview",Icon:LayoutDashboard},{name:"Projects",Icon:FolderOpen},{name:"Tasks",Icon:ListTodo}] as const;
type View=typeof views[number]["name"];
type Props={projects:Project[];tasks:Task[];email:string;displayName?:string;preview?:boolean;message?:string;loadError?:boolean;detailId?:string};

const phoneQuery = "(max-width:700px)";
function subscribeToWidth(notify:()=>void) {
  const media = window.matchMedia(phoneQuery);
  media.addEventListener("change",notify);
  return ()=>media.removeEventListener("change",notify);
}
const isPhone = ()=>window.matchMedia(phoneQuery).matches;
const serverWidth = ()=>false;

export function WorkspaceView({projects,tasks:savedTasks,email,displayName="",preview=false,message,loadError,detailId}:Props) {
 const [tasks,optimisticallyComplete]=useOptimistic(savedTasks,applyTaskStatus);
 const [,startCompletion]=useTransition();
 function changeStatus(id:string,status:Task["status"]="Completed") {
   startCompletion(async()=>{
     optimisticallyComplete({id,status});
     try {
       const issue=await completeTask(id,status);
       if(issue) toast.error(issue);
       else toast.success("Task moved to "+status+".");
     } catch {toast.error("Could not confirm completion. Refresh and try again.")}
   });
 }
 const {params,update}=useWorkspaceQuery();
 const view:View=detailId?"Tasks":views.find(v=>v.name.toLowerCase()===params.get("view"))?.name??"Overview";
 const router=useRouter();
 const searchField=useRef<HTMLInputElement>(null);
 useEffect(()=>{
   document.title=(detailId ? (projects[0]?.name ?? "Project details") : preview ? view+" preview" : view)+" | TaskFlow AI";
 },[detailId,preview,projects,view]);
 function focusSearch(){
   if(!detailId && view!=="Tasks")navigate("Tasks");
   requestAnimationFrame(()=>searchField.current?.focus());
 }
 function openNewTask(){
   if(!projects.length){toast.info("Create a project first to add tasks.");setEditor({kind:"project"});return;}
   setEditor({kind:"task"});
 }
 const board=params.get("layout")==="board";
 const sortKey:SortKey=params.get("sort")==="priority"?"priority":params.get("sort")==="deadline"?"deadline":"title";
 const descending=params.get("dir")==="desc";
 function toggleSort(key:SortKey){update({sort:key,dir:key===sortKey&&!descending?"desc":"asc"})}
 const phone=useSyncExternalStore(subscribeToWidth,isPhone,serverWidth);
 const [collapsed,collapse]=useState(false),[mobile,openMobile]=useState(false);
 const [account,openAccount]=useState(false),[editor,setEditor]=useState<Editor|null>(null);
 const query=params.get("q")??"",status=params.get("status")??"",priority=params.get("priority")??"",project=detailId??params.get("project")??"";
 const search=(q:string)=>update({q}),filterStatus=(status:string)=>update({status}),filterPriority=(priority:string)=>update({priority}),filterProject=(project:string)=>update({project});
 const accountRef=useRef<HTMLDivElement>(null),accountButton=useRef<HTMLButtonElement>(null),heading=useRef<HTMLHeadingElement>(null);
 useEffect(()=>{
   function dismiss(e:PointerEvent){if(!accountRef.current?.contains(e.target as Node))openAccount(false)}
   function escape(e:KeyboardEvent){if(e.key!=="Escape")return;if(account){openAccount(false);accountButton.current?.focus()}}
   document.addEventListener("pointerdown",dismiss);document.addEventListener("keydown",escape);
   return ()=>{document.removeEventListener("pointerdown",dismiss);document.removeEventListener("keydown",escape)};
 },[account]);
 useEffect(()=>{
   function dismissOnDesktop(){
     if(isPhone() || !document.querySelector(".nav-drawer[open]"))return;
     openMobile(false);
     requestAnimationFrame(()=>document.querySelector<HTMLElement>("#sidebar [aria-current], #sidebar nav a")?.focus());
   }
   return subscribeToWidth(dismissOnDesktop);
 },[]);
 function navigate(next:View){update({view:next.toLowerCase()},true);openMobile(false);openAccount(false);requestAnimationFrame(()=>heading.current?.focus())}
 const [greeting,setGreeting]=useState("Welcome");
 const [today,setToday]=useState("");
 useEffect(()=>{
   let timer:ReturnType<typeof setTimeout>;
   function sync(){
     clearTimeout(timer);
     const now=new Date();
     setToday(localDate(now));
     setGreeting(now.getHours()<12?"Good morning":now.getHours()<18?"Good afternoon":"Good evening");
     timer=setTimeout(sync,new Date(now.getFullYear(),now.getMonth(),now.getDate(),now.getHours()+1).getTime()-now.getTime());
   }
   sync();window.addEventListener("focus",sync);
   return ()=>{clearTimeout(timer);window.removeEventListener("focus",sync)};
 },[]);
 const [filtersOpen,setFiltersOpen]=useState(false);
 const chips=[
   {label:status,remove:()=>filterStatus("")},
   {label:priority && priority+" priority",remove:()=>filterPriority("")},
   {label:!detailId&&projects.find(p=>p.id===project)?.name,remove:()=>filterProject("")}
 ].filter(c=>c.label);
 const names=new Map(projects.map(p=>[p.id,p.name]));
 const recent=tasks;
 const filtered=sortTasks(recent.filter(t=>(!status||t.status===status)&&(!priority||t.priority===priority)&&(!project||t.project_id===project)&&(t.title+" "+(names.get(t.project_id)??"")).toLowerCase().includes(query.trim().toLowerCase())),sortKey,descending);
 const completed=tasks.filter(t=>t.status==="Completed").length;
 function clearFilters(){update({q:"",status:"",priority:"",project:""})}
 function newButton(kind:"task"|"project",label?:string){
  return preview?<Link className={buttonClass()} href="/signup">Create workspace</Link>:<Button onClick={()=>setEditor({kind})}><Plus size={17}/>{label??(kind==="project"?"New project":"New task")}</Button>
 }
 function projectList(items:Project[]){return items.length?<div className={view==="Projects"?"project-card-grid":"project-list"}>{items.map((p,i)=>{
   const rows=tasks.filter(t=>t.project_id===p.id), done=rows.filter(t=>t.status==="Completed").length;
   const nextDue=rows.filter(t=>t.status!=="Completed"&&t.deadline).map(t=>t.deadline!).sort()[0];
   const percent=rows.length?Math.round(done*100/rows.length):0;
   return <article key={p.id} className={"progress-item color-"+i%3}><div className="project-title"><span className="project-icon"><Folder size={16}/></span><Link className="clip-title" title={p.name} href={"/dashboard/projects/"+p.id}>{p.name}</Link>{!preview&&<ActionOptions label={p.name} edit={()=>setEditor({kind:"project",project:p,taskCount:rows.length})} remove={()=>setEditor({kind:"project",project:p,taskCount:rows.length,deleteOnly:true})}/>}</div>
   <div className="progress-meta"><span>{done} of {rows.length} completed</span><b>{percent}%</b></div><div className="progress-track" role="progressbar" aria-label={p.name+" completion"} aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}><span style={{width:percent+"%"}}/></div>{nextDue&&<small className={"next-date"+(today&&nextDue<today?" late":"")}>{today&&nextDue<today?"Overdue":"Next due"} &middot; <DueDate value={nextDue} today={today}/></small>}</article>;
 })}</div>:<EmptyState title="No projects yet" icon={<FolderOpen/>} action={newButton("project","Create your first project")}>Group related tasks in a project to track their progress.</EmptyState>}
 function navigation(){return <nav aria-label="Workspace">{views.map(({name,Icon})=>detailId?<Link key={name} className="rail-link" href={"/dashboard?view="+name.toLowerCase()} aria-label={name}><Icon size={19}/><span>{name}</span></Link>:<button key={name} title={name} aria-label={name} aria-current={view===name?"page":undefined} onClick={()=>navigate(name)}><Icon size={19}/><span>{name}</span></button>)}</nav>}
 function checkbox(t:Task){return <input type="checkbox" aria-label={"Mark "+t.title+(t.status==="Completed"?" incomplete":" complete")} checked={t.status==="Completed"} onChange={()=>changeStatus(t.id,t.status==="Completed"?"Todo":"Completed")}/>}
 function actions(t:Task){return <ActionOptions label={t.title} edit={()=>setEditor({kind:"task",task:t})} remove={()=>setEditor({kind:"task",task:t,deleteOnly:true})}/>}
 function isOverdue(t:Task){return Boolean(t.status!=="Completed" && t.deadline && today && t.deadline<today)}
 function taskList(rows:Task[]){
   if(phone) return <>
     <div className="card-sort"><label>Sort by<Select value={sortKey} onChange={e=>update({sort:e.target.value,dir:"asc"})}>
       <option value="title">Title</option><option value="priority">Priority</option><option value="deadline">Due date</option>
     </Select></label><Button variant="secondary" size="sm" onClick={()=>toggleSort(sortKey)}>{descending?"Descending":"Ascending"}</Button></div>
     <ul className="task-cards" aria-label="Tasks">{rows.map(t=><li key={t.id}>
       <div className="task-card-head"><label className="completion-hit">{checkbox(t)}</label>
         <button className="row-title clip-title" title={t.title} onClick={()=>setEditor({kind:"task",task:t})}>{t.title}</button>{actions(t)}</div>
       <span className="clip-title card-project" title={names.get(t.project_id)}>Project &middot; {names.get(t.project_id)}</span>
       <div className="card-badges"><StatusBadge status={t.status}/><PriorityBadge priority={t.priority}/></div>
       <div className={isOverdue(t)?"late":undefined}>{isOverdue(t)&&"Overdue: "}<DueDate value={t.deadline} today={today}/></div>
     </li>)}</ul>
   </>;
   return <table aria-label="Tasks" className="tasks-table"><thead><tr>{(["title","Project","Status","priority","deadline","Actions"] as const).map(h=>{
 const sortable=h==="title"||h==="priority"||h==="deadline";
 return <th key={h} scope="col" aria-sort={sortable&&sortKey===h?(descending?"descending":"ascending"):undefined}>{sortable?<button onClick={()=>toggleSort(h)}>{h==="title"?"Task":h==="deadline"?"Due date":"Priority"} {sortKey===h?(descending?"\u2193":"\u2191"):"\u2195"}</button>:h}</th>})}</tr></thead><tbody>{rows.map(t=>{
   const late=isOverdue(t);
   return <tr key={t.id}><td className="table-title">{checkbox(t)}<button className="row-title clip-title" title={t.title} onClick={()=>setEditor({kind:"task",task:t})}>{t.title}</button></td>
     <td className="table-project"><span className="clip-title" title={names.get(t.project_id)}>{names.get(t.project_id)}</span></td><td><StatusBadge status={t.status}/></td>
     <td className="table-priority"><PriorityBadge priority={t.priority}/></td><td className={"table-date"+(late?" late":"")}>{late&&"Overdue: "}<DueDate value={t.deadline} today={today}/></td><td>{actions(t)}</td></tr>
 })}</tbody></table>}
 return <div className={"work-app"+(collapsed?" compact":"")}><a className="skip" href="#work-main">Skip to content</a>
 <aside id="sidebar" className="rail"><Brand/><span className="rail-label">Workspace</span>{navigation()}
 <button className="collapse" onClick={()=>collapse(!collapsed)} aria-expanded={!collapsed} aria-label={collapsed?"Expand sidebar":"Collapse sidebar"}>{collapsed?<PanelLeftOpen/>:<PanelLeftClose/>}<span>Collapse sidebar</span></button></aside>
 {mobile&&<Dialog className="nav-drawer" title="Workspace navigation" onDismiss={()=>openMobile(false)} dismissOnBackdrop>
   {navigation()}
 </Dialog>}
 <div className="work-body"><header className="work-header"><button className="icon-btn mobile-toggle" aria-label="Open workspace navigation" aria-haspopup="dialog" aria-expanded={mobile} onClick={()=>openMobile(true)}><Menu/></button>
 <span className="crumb"><Grid2X2 size={16}/> Workspace <i>/</i> <b>{view}</b></span>
 <WorkspaceCommands navigation={views.map(({name})=>({label:name,run:()=>detailId?router.push("/dashboard?view="+name.toLowerCase()):navigate(name)}))}
   newTask={!loadError&&!preview?openNewTask:undefined} search={!loadError?focusSearch:undefined}
   actions={loadError?[]:[{label:"Search tasks",run:focusSearch},...(preview?[{label:"Create workspace",run:()=>router.push("/signup")}]:[{label:"New task",run:openNewTask},{label:"New project",run:()=>setEditor({kind:"project"})}])]}/>
 <div ref={accountRef} className="account" onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))openAccount(false)}}><button ref={accountButton} aria-expanded={account} aria-controls="account-options" aria-label="Account options" onClick={()=>openAccount(!account)}><span className="avatar">{preview?"P":(displayName||email).slice(0,1).toUpperCase()}</span>{displayName&&<span className="header-name">{displayName}</span>}<ChevronDown size={15}/></button>
 {account&&<div id="account-options" className="account-options"><b>{displayName||email}</b><ThemeControl/>{displayName&&<small className="account-email">{email}</small>}{!preview&&<Link className="edit-name" href="/dashboard/profile">{displayName?"Edit name":"Add name"}</Link>}{preview?<Link href="/login">Sign in</Link>:<form action={logout}><AuthSubmit label="Log out"/></form>}</div>}</div></header>
 <main id="work-main" className="work-main" tabIndex={-1}>
 {preview&&<p className="preview-note"><Sparkles size={14}/> Empty workspace preview</p>}
 <div className={"page-head "+(view==="Overview"?"daily-head":"")}><div><h1 ref={heading} tabIndex={-1} className={detailId?"clip-title":undefined} title={detailId?projects[0]?.name:undefined}>{detailId?projects[0]?.name??"Project":view==="Overview"?greeting+(displayName?", "+displayName:""):view}</h1><p>{view==="Overview"?(today?new Intl.DateTimeFormat("en",{dateStyle:"full",timeZone:"UTC"}).format(new Date(today+"T00:00:00Z")):""):view==="Projects"?"Track completion across your projects.":"Find and manage tasks across your workspace."}</p></div>
 {!loadError&&newButton(view==="Projects"||!projects.length?"project":"task")}</div>
 {message==="name-updated"?<ProfileSavedFeedback/>:message&&<ErrorFeedback message={message==="logout"?"Logout failed. Please try again.":"Changes could not be saved. Please try again."}/>}
 {loadError?<Card className="work-panel"><h2>Workspace unavailable</h2><ErrorFeedback message="Check the database connection and migration."/><button className="text-btn" onClick={()=>location.reload()}>Retry</button></Card>:<>
 {view==="Overview"&&<><div className="metric-grid">{[{title:"Total projects",count:projects.length,Icon:FolderOpen,style:"blue"},{title:"All open tasks",count:tasks.length-completed,Icon:Activity,style:"purple"},{title:"Completed tasks",count:completed,Icon:BadgeCheck,style:"mint"}].map(({title,count,Icon,style})=><article key={title} className={"metric "+style}><span className="metric-icon"><Icon size={21}/></span><div><h2>{title}</h2><strong>{count}</strong></div></article>)}</div>
 <p className="attention-key">{tasks.length-completed} open tasks, including {tasks.filter(t=>t.status!=="Completed"&&!t.deadline).length} without a due date. Needs attention shows dated work.</p><div className="overview-grid"><AttentionPanel onComplete={changeStatus} emptyAction={newButton(projects.length?"task":"project",projects.length?"Add a task":"Create your first project")} tasks={tasks} today={today} names={names} edit={task=>setEditor({kind:"task",task})} viewAll={()=>{clearFilters();navigate("Tasks")}}/>
 <Card className="work-panel"><div className="section-head"><h2><CheckCheck/>Project progress</h2></div>{projectList(projects.slice(0,4))}{projects.length>4&&<button className="text-btn" onClick={()=>navigate("Projects")}>View all projects</button>}</Card></div>{today&&<WeeklyCompletions today={today} tasks={tasks}/>}</>}
 {view==="Projects"&&<Card className="work-panel">{projectList(projects)}</Card>}
 {view==="Tasks"&&<Card className="work-panel"><div className="layout-switch" aria-label="Task layout">{["Table","Kanban"].map((label,i)=><Button key={label} variant={board===Boolean(i)?"primary":"secondary"} size="sm" aria-pressed={board===Boolean(i)} onClick={()=>update({layout:i?"board":"table"})}>{label}</Button>)}</div><button className="filter-toggle btn light" aria-expanded={filtersOpen} aria-controls="task-filters" onClick={()=>setFiltersOpen(!filtersOpen)}>Filters ({chips.length})</button><div id="task-filters" className={"filters"+(filtersOpen?" expanded":"")}><label>Search tasks<span className="search-box"><Search size={16}/><Input ref={searchField} aria-keyshortcuts="/" type="search" placeholder="Task or project name" value={query} onChange={e=>search(e.target.value)}/></span></label>
 <label>Status<Select value={status} onChange={e=>filterStatus(e.target.value)}><option value="">All statuses</option>{statuses.map(s=><option key={s}>{s}</option>)}</Select></label>
 <label>Priority<Select value={priority} onChange={e=>filterPriority(e.target.value)}><option value="">All priorities</option>{priorities.map(s=><option key={s}>{s}</option>)}</Select></label>
 {!detailId&&<label>Project<Select value={project} onChange={e=>filterProject(e.target.value)}><option value="">All projects</option>{projects.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</Select></label>}</div>
 <div className="filter-chips">{chips.map((c,i)=><button key={i} aria-label={"Remove filter "+c.label} onClick={c.remove}>{c.label}<X size={13}/></button>)}</div>
 <div className="section-head"><span role="status">{filtered.length} {filtered.length===1?"task":"tasks"}</span>{(status||priority||(!detailId&&project)||query)&&<button className="text-btn" onClick={clearFilters}>Clear filters</button>}</div>
 {!filtered.length ? (tasks.length
   ? <EmptyState title="No matching tasks" icon={<Search/>} action={<Button variant="secondary" onClick={()=>{clearFilters();document.querySelector<HTMLInputElement>(".search-box input")?.focus()}}>Clear search and filters</Button>}>Try a different search or clear your filters to see all tasks.</EmptyState>
   : <EmptyState title="No tasks yet" icon={<ListTodo/>} action={projects.length?newButton("task","Create a task"):newButton("project","Create your first project")}>{projects.length?"Add a task to start tracking work.":"Create a project first, then add your tasks."}</EmptyState>
 ) : board?<TaskBoard rows={filtered} today={today} edit={task=>setEditor({kind:"task",task})} change={(task,status)=>changeStatus(task.id,status)}/>:taskList(filtered)}</Card>}</>}
 </main></div>{editor&&<WorkspaceEditor editor={editor} projects={projects} close={()=>setEditor(null)}/>}</div>;
}