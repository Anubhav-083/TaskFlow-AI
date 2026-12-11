"use client";

import {ItemDescription} from "./item-description";
import {guardWorkspaceAction} from "@/lib/workspace-action";
import {Dialog} from "./ui/dialog";
import {completeTask} from "@/app/dashboard/actions";
import {Button, buttonClass, Card, EmptyState} from "@/components/ui/primitives";
import {localDate} from "@/lib/attention";
import {applyTaskStatus} from "@/lib/optimistic-tasks";
import type {Project, Task} from "@/lib/tasks";
import {viewNames, viewSlug, workspaceViewName, type View} from "@/lib/workspace-views";
import {Clock, Sparkles} from "lucide-react";
import Link from "next/link";
import {useRouter} from "next/navigation";
import {useEffect, useOptimistic, useRef, useState, useSyncExternalStore, useTransition} from "react";
import {toast} from "sonner";
import {ErrorFeedback, ProfileSavedFeedback} from "./ui/feedback";
import {WorkspaceCommands} from "./workspace-commands";
import {ProjectPlanner} from "./project-planner";
import {WorkspaceEditor, type Editor} from "./workspace-editor";
import {WorkspaceOverview, WorkspaceOverviewHeading} from "./workspace-overview";
import {WorkspaceProjects, WorkspaceProjectSummary} from "./workspace-projects";
import {useWorkspaceQuery} from "./workspace-query";
import {WorkspaceCreateButton, isPhone, serverWidth, subscribeToWidth, type CreateButton} from "./workspace-shared";
import {WorkspaceShell} from "./workspace-shell";
import {WorkspaceTasks} from "./workspace-tasks";

type Props={projects:Project[];tasks:Task[];email:string;displayName?:string;preview?:boolean;previewDay?:string;message?:string;loadError?:boolean;detailId?:string};

const plannedViews: Partial<Record<View, string>> = {
  Calendar: "See tasks and project deadlines together in a calendar.",
  Analytics: "See how your work is progressing over time.",
};

export function WorkspaceView({projects,tasks:savedTasks,email,displayName="",preview=false,previewDay,message,loadError,detailId}:Props) {
 const [tasks,optimisticallyComplete]=useOptimistic(savedTasks,applyTaskStatus);
 const [,startCompletion]=useTransition();
 const [prompt,showPrompt]=useState(false);
 const [planning,setPlanning]=useState(false);
 const protect = <Args extends unknown[],>(action:(...args:Args)=>void) => guardWorkspaceAction(preview,()=>showPrompt(true),action);
 const changeStatus=protect((id:string,status:Task["status"]="Completed") => {
   startCompletion(async()=>{
     optimisticallyComplete({id,status});
     try {
       const issue=await completeTask(id,status);
       if(issue) toast.error(issue);
       else toast.success("Task moved to "+status+".");
     } catch {toast.error("Could not confirm completion. Refresh and try again.")}
   });
 });
 const {params,update}=useWorkspaceQuery();
 const view = detailId ? "Tasks" : workspaceViewName(params.get("view"));
 const plannedView = plannedViews[view];
 const router=useRouter();
 const searchField=useRef<HTMLInputElement>(null);
 useEffect(()=>{
   document.title=(detailId ? (projects[0]?.name ?? "Project details") : preview ? view+" preview" : view)+" | Taskly AI";
 },[detailId,preview,projects,view]);
 function focusSearch(){
   if(!detailId && view!=="Tasks")navigate("Tasks");
   requestAnimationFrame(()=>searchField.current?.focus());
 }
 function openNewTask(){
   if(!projects.length){toast.info("Create a project first to add tasks.");setEditor({kind:"project"});return;}
   updateEditor({kind:"task"});
 }
 const phone=useSyncExternalStore(subscribeToWidth,isPhone,serverWidth);
 const [mobile,openMobile]=useState(false);
 const [account,openAccount]=useState(false),[editor,updateEditor]=useState<Editor|null>(null);
 const setEditor=protect((next:Editor)=>updateEditor(next));
 const openPlanner=protect(()=>setPlanning(true));
 const heading=useRef<HTMLHeadingElement>(null);
 function viewHref(next: View) {
   const destination = new URLSearchParams(detailId ? undefined : params);
   destination.set("view", viewSlug(next));
   return (preview ? "/preview" : "/dashboard") + "?" + destination.toString();
 }
 function navigate(next: View) {
   openMobile(false);
   openAccount(false);
   if (detailId) {
     router.push(viewHref(next));
     return;
   }
   update({view: viewSlug(next)}, true);
   requestAnimationFrame(() => heading.current?.focus());
 }
 const [greeting,setGreeting]=useState("Welcome");
 const [currentDay,setToday]=useState("");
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
 const today=previewDay ?? currentDay;
 const [filtersOpen,setFiltersOpen]=useState(false);
 const names=new Map(projects.map(p=>[p.id,p.name]));
 function clearFilters(){update({q:"",status:"",priority:"",project:""})}
 const newButton: CreateButton = (kind, label, appearance) => <WorkspaceCreateButton
   kind={kind} label={label} appearance={appearance} onCreate={() => kind==="task" ? openNewTask() : setEditor({kind})}
 />;
 const newTask = !loadError ? openNewTask : undefined;
 return <WorkspaceShell activeView={detailId ? "Projects" : view} preview={preview} displayName={displayName} email={email}
   mobile={mobile} openMobile={openMobile} account={account} openAccount={openAccount} navigate={navigate} viewHref={viewHref} newTask={newTask}
   editor={<>{editor&&<WorkspaceEditor editor={editor} projects={projects} close={()=>updateEditor(null)}
     previewPrompt={preview ? ()=>showPrompt(true) : undefined}/>}
     {planning && !preview && <ProjectPlanner close={()=>setPlanning(false)}/>}
     {prompt && <Dialog title="Sign up to save your own projects and tasks" onDismiss={()=>showPrompt(false)}>
     <div className="dialog-actions"><Link className={buttonClass("secondary")} href="/login">Log in</Link><Link className={buttonClass()} href="/signup">Sign up</Link></div>
   </Dialog>}</>} commands={
 <WorkspaceCommands navigation={viewNames.map(name=>({label:name,run:()=>navigate(name)}))}
   newTask={newTask} search={!loadError?focusSearch:undefined}
   actions={loadError?[]:[{label:"Search tasks",run:focusSearch},...[{label:"New task",run:openNewTask},{label:"New project",run:()=>setEditor({kind:"project"})}]]}/>
 }>
 {preview && <Card className="workspace-preview-banner" aria-label="Workspace preview">
   <p><Sparkles size={16} aria-hidden="true"/> Sample workspace</p>
   <Link className={buttonClass("secondary", "sm")} href="/signup">Create your workspace</Link>
 </Card>}
 {view === "Overview" ? <WorkspaceOverviewHeading today={today} greeting={greeting} displayName={displayName} headingRef={heading}/> :
   <div className={"page-head" + (view === "Projects" || detailId ? " projects-heading" :
     view === "Tasks" ? " tasks-heading" : "")}>
     <div>
       <h1 ref={heading} tabIndex={-1} className={detailId ? "clip-title" : undefined} title={detailId ? projects[0]?.name : undefined}>
         {detailId ? projects[0]?.name ?? "Project" : view}
       </h1>
       {detailId && <ItemDescription text={projects[0]?.description}/>}
       {!plannedView && <p>{view === "AI assistant" ? "AI can make mistakes. Review suggestions before saving." : view === "Projects" ? "Track completion across your projects." :
         detailId ? "Find and manage tasks in this project." : "Find and manage tasks across your workspace."}</p>}
     </div>
     {!loadError && !plannedView && view !== "AI assistant" && newButton(view === "Projects" || !projects.length ? "project" : "task")}
   </div>}
 {message==="name-updated"?<ProfileSavedFeedback/>:message&&<ErrorFeedback message={message==="logout"?"Logout failed. Please try again.":"Changes could not be saved. Please try again."}/>}
 {plannedView?<Card className="work-panel"><EmptyState title="Coming soon" icon={<Clock/>}>{plannedView}</EmptyState></Card>
 :loadError?<Card className="work-panel workspace-error-state">
   <h2>Workspace unavailable</h2>
   <ErrorFeedback message="Check the database connection and migration."/>
   <Button variant="secondary" onClick={() => location.reload()}>Retry</Button>
 </Card>:<>
 {view==="Overview"&&<WorkspaceOverview projects={projects} tasks={tasks} names={names} today={today} preview={preview}
   newButton={newButton} setEditor={setEditor} changeStatus={changeStatus} navigate={navigate} clearFilters={clearFilters}/>}
 {view==="Projects"&&<WorkspaceProjects items={projects} tasks={tasks} today={today} preview={preview} newButton={newButton} setEditor={setEditor} openPlanner={openPlanner}/>}
 {view==="AI assistant" && <div className="project-card-grid">
   <Card className="project-tile"><h2>Quick add</h2><p>Describe one task to draft its title, priority, due date and project.</p>
     <Button variant="secondary" onClick={openNewTask}>Open Quick add</Button></Card>
   <Card className="project-tile"><h2>Plan a project</h2><p>Turn a goal into a project with five to ten suggested tasks. Edit the plan and choose which tasks to keep.</p>
     <Button variant="secondary" onClick={openPlanner}>Open project planner</Button></Card>
 </div>}
 {detailId && projects[0] && <WorkspaceProjectSummary project={projects[0]} tasks={tasks} today={today}/>}
 {view==="Tasks"&&<WorkspaceTasks projects={projects} tasks={tasks} names={names} today={today} detailId={detailId}
   phone={phone} params={params} update={update} searchField={searchField} filtersOpen={filtersOpen} setFiltersOpen={setFiltersOpen}
   newButton={newButton} setEditor={setEditor} changeStatus={changeStatus} clearFilters={clearFilters}/>}</>}
 </WorkspaceShell>;
}
