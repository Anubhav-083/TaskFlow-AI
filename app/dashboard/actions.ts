"use server";
import {z} from "zod";
import {revalidatePath} from "next/cache";
import {workspace} from "@/lib/supabase";
import {taskFields, validId,statuses,type Task} from "@/lib/tasks";

const unavailable = "This item is no longer available. Close the editor and refresh your workspace.";

function finish(result: {data: unknown; error: {code: string} | null}) {
  if (result.error?.code === "PGRST116" || result.error?.code === "23503") return unavailable;
  if (result.error?.code === "42501") return "Access denied. Check your account and database permissions.";
  if (result.error) return "The database could not confirm this change. Refresh before retrying.";
  if (!result.data) return unavailable;
  revalidatePath("/dashboard","layout");
}

export async function saveProject(form: FormData, returnId = false) {
  const {db,user} = await workspace();
  if (!(form instanceof FormData)) return unavailable;
  const name = form.get("name");
  const id = form.get("id");
  if (typeof name !== "string" || !name.trim() || name.trim().length > 120)
    return "Enter a project name between 1 and 120 characters.";
  if (id !== null && !validId(id)) return unavailable;
  const description = z.string().max(500).trim().safeParse(form.get("description") ?? "");
  if (!description.success) return "Keep the project description within 500 characters.";
  const projects = db.from("projects");
  const values = {
    name: name.trim(),
    ...(form.has("description") && {description: description.data || null}),
  };
  const query = id === null ? projects.insert({...values, owner_id:user.id})
    : projects.update(values).eq("id",id).eq("owner_id",user.id);
  const result = await query.select("id").single();
  if (returnId && result.status === 0) throw new Error("Project creation could not be confirmed");
  const issue = finish(result);
  if (issue) return issue;
  if (returnId) return {id: String(result.data!.id)};
}

export async function saveTask(form: FormData | FormData[]) {
  const {db} = await workspace();
  if (Array.isArray(form)) {
    if (form.length < 1 || form.length > 10) return "Choose between 1 and 10 tasks.";
    const rows = [];
    for (const entry of form) {
      if (!(entry instanceof FormData) || entry.has("id")) return unavailable;
      const project = entry.get("project");
      if (!validId(project)) return unavailable;
      const parsed = taskFields(entry);
      if (parsed.error) return parsed.error;
      rows.push({...parsed.values, project_id: project});
    }
    // One INSERT keeps the selected tasks together even if a row fails validation or RLS.
    const result = await db.from("tasks").insert(rows).select("id");
    if (result.status === 0) throw new Error("Task creation could not be confirmed");
    return finish(result);
  }
  if (!(form instanceof FormData)) return unavailable;
  const parsed = taskFields(form);
  if (parsed.error) return parsed.error;
  const id = form.get("id");
  const project = form.get("project");
  if (id === null ? !validId(project) : !validId(id)) return unavailable;
  const tasks = db.from("tasks");
  const query = id === null ? tasks.insert({...parsed.values, project_id:project})
    : tasks.update(parsed.values).eq("id",id);
  return finish(await query.select("id").single());
}

export async function deleteItem(kind: "project" | "task", id: string) {
  const {db,user} = await workspace();
  if (!validId(id) || (kind !== "project" && kind !== "task")) return unavailable;
  const query = kind === "project"
    ? db.from("projects").delete().eq("id",id).eq("owner_id",user.id)
    : db.from("tasks").delete().eq("id",id);
  return finish(await query.select("id").single());
}
export async function completeTask(id:string,status:Task["status"]="Completed") {
  const {db}=await workspace();
  if (!validId(id) || !statuses.includes(status)) return unavailable;
  return finish(await db.from("tasks").update({status}).eq("id",id).select("id").single());
}
