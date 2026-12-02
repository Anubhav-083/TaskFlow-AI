"use client";
import Link from "next/link";
import {useEffect, useRef, useState} from "react";
import {Activity, BadgeCheck, CalendarDays, CheckCheck, ChevronDown, CircleCheck, ClipboardList, Folder, FolderOpen, Grid2X2, LayoutDashboard, ListTodo, LogOut, Menu, PanelLeftClose, PanelLeftOpen, Plus, Search, Sparkles, X} from "lucide-react";
import {DueDate} from "./due-date";
import {AttentionPanel} from "./attention-panel";
import {localDate} from "@/lib/attention";
import {Brand} from "./brand";
import {WorkspaceEditor,type Editor} from "./workspace-editor";
import {logout} from "@/app/auth/actions";
import {statuses,priorities,type Project,type Task} from "@/lib/tasks";

const views=[{name:"Overview",Icon:LayoutDashboard},{name:"Projects",Icon:FolderOpen},{name:"Tasks",Icon:ListTodo}] as const;
type View=typeof views[number]["name"];
type Props={projects:Project[];tasks:Task[];email:string;displayName?:string;preview?:boolean;message?:string;loadError?:boolean};

export function WorkspaceView({projects,tasks,email,displayName="",preview=false,message,loadError}:Props) {
 const [view,setView]=useState<View>("Overview"),[collapsed,collapse]=useState(false),[mobile,openMobile]=useState(false);
 const [account,openAccount]=useState(false),[editor,setEditor]=useState<Editor|null>(null);
 const [query,search]=useState(""),[status,filterStatus]=useState(""),[priority,filterPriority]=useState(""),[project,filterProject]=useState("");
 const accountRef=useRef<HTMLDivElement>(null),accountButton=useRef<HTMLButtonElement>(null),menuButton=useRef<HTMLButtonElement>(null),heading=useRef<HTMLHeadingElement>(null);
 useEffect(()=>{
   function dismiss(e:PointerEvent){if(!accountRef.current?.contains(e.target as Node))openAccount(false)}
   function escape(e:KeyboardEvent){if(e.key!=="Escape")return;if(account){openAccount(false);accountButton.current?.focus()}else if(mobile){openMobile(false);menuButton.current?.focus()}}
   document.addEventListener("pointerdown",dismiss);document.addEventListener("keydown",escape);
   return ()=>{document.removeEventListener("pointerdown",dismiss);document.removeEventListener("keydown",escape)};
 },[account,mobile]);
 useEffect(()=>{if(mobile)document.querySelector<HTMLButtonElement>("#sidebar nav button[aria-current]")?.focus()},[mobile]);
 function navigate(next:View){setView(next);openMobile(false);openAccount(false);requestAnimationFrame(()=>heading.current?.focus())}
 const [today,setToday]=useState("");
 useEffect(()=>{
   let timer:ReturnType<typeof setTimeout>;
   function sync(){
     clearTimeout(timer);
     const now=new Date();
     setToday(localDate(now));
     timer=setTimeout(sync,new Date(now.getFullYear(),now.getMonth(),now.getDate()+1).getTime()-now.getTime());
   }
   sync();window.addEventListener("focus",sync);
   return ()=>{clearTimeout(timer);window.removeEventListener("focus",sync)};
 },[]);
 const [filtersOpen,setFiltersOpen]=useState(false);
 const chips=[
   {label:status,remove:()=>filterStatus("")},
   {label:priority && priority+" priority",remove:()=>filterPriority("")},
   {label:projects.find(p=>p.id===project)?.name,remove:()=>filterProject("")}
 ].filter(c=>c.label);
 const names=new Map(projects.map(p=>[p.id,p.name]));
 const recent=[...tasks].reverse();
 const filtered=recent.filter(t=>(!status||t.status===status)&&(!priority||t.priority===priority)&&(!project||t.project_id===project)&&(t.title+" "+(names.get(t.project_id)??"")).toLowerCase().includes(query.trim().toLowerCase()));
 const completed=tasks.filter(t=>t.status==="Completed").length;
 function clearFilters(){search("");filterStatus("");filterPriority("");filterProject("")}
 function newButton(kind:"task"|"project",label?:string){
  return preview?<Link className="btn" href="/signup">Create workspace</Link>:<button className="btn" onClick={()=>setEditor({kind})}><Plus size={17}/>{label??(kind==="project"?"New project":"New task")}</button>
 }
 function projectList(items:Project[]){return items.length?<div className="project-list">{items.map((p,i)=>{
   const rows=tasks.filter(t=>t.project_id===p.id), done=rows.filter(t=>t.status==="Completed").length;
   const nextDue=rows.filter(t=>t.status!=="Completed"&&t.deadline).map(t=>t.deadline!).sort()[0];
   const percent=rows.length?Math.round(done*100/rows.length):0;
   return <article key={p.id} className={"progress-item color-"+i%3}><div className="project-title"><span className="project-icon"><Folder size={16}/></span><button onClick={()=>{clearFilters();filterProject(p.id);navigate("Tasks")}}>{p.name}</button>{!preview&&<button className="manage-project" aria-label={"Manage "+p.name} onClick={()=>setEditor({kind:"project",project:p,taskCount:rows.length})}>Manage</button>}</div>
   <div className="progress-meta"><span>{done} of {rows.length} completed</span><b>{percent}%</b></div><progress value={percent} max={100} aria-label={p.name+" completion"}/>{nextDue&&<small className={"next-date"+(today&&nextDue<today?" late":"")}>{today&&nextDue<today?"Overdue":"Next due"} &middot; <DueDate value={nextDue} today={today}/></small>}</article>;
 })}</div>:<p className="empty-msg">Create your first project to start tracking progress.</p>}
 function taskList(rows:Task[]){return <table className="tasks-table"><thead><tr>{["Task","Project","Status","Priority","Due date"].map(h=><th scope="col" key={h}>{h}</th>)}</tr></thead><tbody>{rows.map(t=>{
   const late=t.status!=="Completed"&&t.deadline&&today&&t.deadline<today;
   return <tr key={t.id}><td className="table-title">{t.status==="Completed"&&<CircleCheck className="completed-mark" size={15} aria-label="Completed"/>}<button className="row-title" onClick={()=>setEditor({kind:"task",task:t})}>{t.title}</button></td>
     <td className="table-project">{names.get(t.project_id)}</td><td><span className={"status status-"+t.status.split(" ")[0]}>{t.status}</span></td>
     <td className="table-priority">{t.priority}<span> priority</span></td><td className={"table-date"+(late?" late":"")}>{late&&"Overdue: "}<DueDate value={t.deadline} today={today}/></td></tr>
 })}</tbody></table>}
 return <div className={"work-app"+(collapsed?" compact":"")+(mobile?" mobile-open":"")}><a className="skip" href="#work-main">Skip to content</a>
 <aside id="sidebar" className="rail"><Brand/><span className="rail-label">Workspace</span><nav aria-label="Workspace">{views.map(({name,Icon})=><button key={name} title={name} aria-label={name} aria-current={view===name?"page":undefined} onClick={()=>navigate(name)}><Icon size={19}/><span>{name}</span></button>)}</nav>
 <button className="collapse" onClick={()=>collapse(!collapsed)} aria-expanded={!collapsed} aria-label={collapsed?"Expand sidebar":"Collapse sidebar"}>{collapsed?<PanelLeftOpen/>:<PanelLeftClose/>}<span>Collapse sidebar</span></button></aside>
 <div className="work-body"><header className="work-header"><button ref={menuButton} className="icon-btn mobile-toggle" aria-label="Toggle navigation" aria-controls="sidebar" aria-expanded={mobile} onClick={()=>openMobile(!mobile)}>{mobile?<X/>:<Menu/>}</button>
 <span className="crumb"><Grid2X2 size={16}/> Workspace <i>/</i> <b>{view}</b></span>
 <div ref={accountRef} className="account" onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))openAccount(false)}}><button ref={accountButton} aria-expanded={account} aria-controls="account-options" aria-label="Account options" onClick={()=>openAccount(!account)}><span className="avatar">{preview?"P":(displayName||email).slice(0,1).toUpperCase()}</span>{displayName&&<span className="header-name">{displayName}</span>}<ChevronDown size={15}/></button>
 {account&&<div id="account-options" className="account-options"><b>{displayName||email}</b>{displayName&&<small className="account-email">{email}</small>}{!preview&&<Link className="edit-name" href="/dashboard/profile">{displayName?"Edit name":"Add name"}</Link>}{preview?<Link href="/login">Sign in</Link>:<form action={logout}><button><LogOut size={15}/>Log out</button></form>}</div>}</div></header>
 <main id="work-main" className="work-main" tabIndex={-1}>
 {preview&&<p className="preview-note"><Sparkles size={14}/> Empty workspace preview</p>}
 <div className={"page-head "+(view==="Overview"?"daily-head":"")}><div><h1 ref={heading} tabIndex={-1}>{view}</h1><p>{view==="Overview"?(today?new Intl.DateTimeFormat("en",{dateStyle:"full",timeZone:"UTC"}).format(new Date(today+"T00:00:00Z")):""):view==="Projects"?"Track completion across your projects.":"Find and manage tasks across your workspace."}</p></div>
 {!loadError&&newButton(view==="Projects"||!projects.length?"project":"task")}</div>
 {message&&<p className="notice" role="alert">{message==="logout"?"Logout failed. Please try again.":"Changes could not be saved. Please try again."}</p>}
 {loadError?<section className="work-panel"><h2>Workspace unavailable</h2><p role="alert">Check the database connection and migration.</p><button className="text-btn" onClick={()=>location.reload()}>Retry</button></section>:<>
 {view==="Overview"&&<><div className="metric-grid">{[{title:"Total projects",count:projects.length,Icon:FolderOpen,style:"blue"},{title:"Active tasks",count:tasks.length-completed,Icon:Activity,style:"purple"},{title:"Completed tasks",count:completed,Icon:BadgeCheck,style:"mint"}].map(({title,count,Icon,style})=><article key={title} className={"metric "+style}><span className="metric-icon"><Icon size={21}/></span><div><h2>{title}</h2><strong>{count}</strong></div></article>)}</div>
 <div className="overview-grid"><AttentionPanel emptyAction={newButton(projects.length?"task":"project",projects.length?"Add a task":"Create your first project")} tasks={tasks} today={today} names={names} edit={task=>setEditor({kind:"task",task})} viewAll={()=>{clearFilters();navigate("Tasks")}}/>
 <section className="work-panel"><div className="section-head"><h2><CheckCheck/>Project progress</h2></div>{projectList(projects.slice(0,4))}{projects.length>4&&<button className="text-btn" onClick={()=>navigate("Projects")}>View all projects</button>}</section></div></>}
 {view==="Projects"&&<section className="work-panel">{projectList(projects)}</section>}
 {view==="Tasks"&&<section className="work-panel"><button className="filter-toggle btn light" aria-expanded={filtersOpen} aria-controls="task-filters" onClick={()=>setFiltersOpen(!filtersOpen)}>Filters ({chips.length})</button><div id="task-filters" className={"filters"+(filtersOpen?" expanded":"")}><label>Search tasks<span className="search-box"><Search size={16}/><input type="search" placeholder="Task or project name" value={query} onChange={e=>search(e.target.value)}/></span></label>
 <label>Status<select value={status} onChange={e=>filterStatus(e.target.value)}><option value="">All statuses</option>{statuses.map(s=><option key={s}>{s}</option>)}</select></label>
 <label>Priority<select value={priority} onChange={e=>filterPriority(e.target.value)}><option value="">All priorities</option>{priorities.map(s=><option key={s}>{s}</option>)}</select></label>
 <label>Project<select value={project} onChange={e=>filterProject(e.target.value)}><option value="">All projects</option>{projects.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label></div>
 <div className="filter-chips">{chips.map((c,i)=><button key={i} aria-label={"Remove filter "+c.label} onClick={c.remove}>{c.label}<X size={13}/></button>)}</div>
 <div className="section-head"><span role="status">{filtered.length} {filtered.length===1?"task":"tasks"}</span>{(status||priority||project||query)&&<button className="text-btn" onClick={clearFilters}>Clear filters</button>}</div>
 {filtered.length?taskList(filtered):<p className="empty-msg">{tasks.length?"No tasks match these filters.":"No tasks yet. Create a task to get started."}</p>}</section>}</>}
 </main></div>{editor&&<WorkspaceEditor editor={editor} projects={projects} close={()=>setEditor(null)}/>}</div>;
}