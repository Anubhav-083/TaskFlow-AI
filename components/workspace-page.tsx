import { WorkspaceView } from "@/components/workspace-view";
import {workspace} from "@/lib/supabase";
import type {Task, Project} from "@/lib/tasks";

import {notFound} from "next/navigation";
import {validId} from "@/lib/tasks";
import {allRows} from "@/lib/all-rows";
export async function WorkspacePage({projectId,message}:{projectId?:string;message?:string}){
 const {db,user}=await workspace();
 if(projectId&&!validId(projectId))notFound();
 const [projects,tasks]=await Promise.all([
 allRows<Project>((a,b)=>{let q=db.from("projects").select("id,name,description").eq("owner_id",user.id);if(projectId)q=q.eq("id",projectId);return q.order("created_at").order("id").range(a,b)}),
 allRows<Task>((a,b)=>{let q=db.from("tasks").select("*");if(projectId)q=q.eq("project_id",projectId);return q.order("created_at").order("id").range(a,b)})]);
 if(projectId && projects?.length===0)notFound();
 return <WorkspaceView detailId={projectId} displayName={typeof user.user_metadata?.display_name==="string"?user.user_metadata.display_name.trim():""} email={user.email??"Account"} tasks={tasks??[]} projects={projects??[]} loadError={!projects||!tasks} message={message}/>;
}
