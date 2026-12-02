import { WorkspaceView } from "@/components/workspace-view";
import {workspace} from "@/lib/supabase";
import type {Task, Project} from "@/lib/tasks";

export const dynamic="force-dynamic";
async function allRows<T>(read:(start:number,end:number)=>PromiseLike<{data:T[]|null;error:unknown}>) {
 const rows:T[]=[];
 for(;;){
  const {data,error}=await read(rows.length,rows.length+99);
  if(error || !data) return null;
  rows.push(...data);
  if(data.length<100) return rows;
 }
}
export default async function Dashboard({searchParams}:{searchParams:Promise<{message?:string}>}){
 const {db,user}=await workspace();
 const [projects,tasks]=await Promise.all([
 allRows<Project>((a,b)=>db.from("projects").select("id,name").eq("owner_id",user.id).order("created_at").order("id").range(a,b)),
 allRows<Task>((a,b)=>db.from("tasks").select("id,project_id,title,description,status,priority,deadline").order("created_at").order("id").range(a,b))]);
 const {message}=await searchParams;
 return <WorkspaceView displayName={typeof user.user_metadata?.display_name==="string"?user.user_metadata.display_name.trim():""} email={user.email??"Account"} tasks={tasks??[]} projects={projects??[]} loadError={!projects||!tasks} message={message}/>;
}
