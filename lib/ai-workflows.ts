import "server-only";

import {z} from "zod";
import {aiActionError, plannerActionError, extractTask, generateProjectPlan} from "@/lib/ai";
import {plannerOptions, plannerEndDate, type PlannerOptions} from "@/lib/planner";
import {allRows} from "@/lib/all-rows";
import {client} from "@/lib/supabase";

async function prepareRequest(text: string, limit: number) {
  const db = await client();
  const {data: {user}, error} = await db.auth.getUser();
  if (error || !user) return {error: "unauthenticated"} as const;
  const input = z.string().trim().min(1).max(limit).safeParse(text);
  if (!input.success) return {error: "invalid-input"} as const;

  const today = new Date().toISOString().slice(0, 10);
  const {count, error: usageError} = await db.from("ai_usage").select("slot", {count: "exact", head: true})
    .eq("user_id", user.id).eq("usage_day", today);
  if (usageError || count === null) throw new Error("Usage check failed");
  if (count >= 20) return {error: "daily-limit"} as const;
  return {db, user, text: input.data, today} as const;
}

// The existing RPC atomically claims one of 20 slots, including concurrent completions.
async function countSuccess(db: Awaited<ReturnType<typeof client>>) {
  const {data, error} = await db.rpc("reserve_ai_request");
  if (error || typeof data !== "boolean") throw new Error("Usage update failed");
  return data;
}

export async function planProject(goal: string, options: PlannerOptions = {}) {
  try {
    const started = performance.now();
    const request = await prepareRequest(goal, 500);
    if (request.error) return {error: request.error} as const;
    const inputs = plannerOptions.safeParse(options);
    if (!inputs.success) return {error: "invalid-input"} as const;
    const end = plannerEndDate(request.text, request.today, inputs.data.deadline);
    if (!end) return {error: "invalid-deadline"} as const;
    const plan = await generateProjectPlan(request.text, request.today, started, inputs.data, end);
    if (!await countSuccess(request.db)) return {error: "daily-limit"} as const;
    return {plan} as const;
  } catch (error) {
    return {error: plannerActionError(error)} as const;
  }
}

export async function parseQuickTask(text: string) {
  try {
    const started = performance.now();
    const request = await prepareRequest(text, 300);
    if (request.error) return {error: request.error} as const;
    const {db, user} = request;
    const draft = await extractTask(request.text, request.today, started);
    let projectName: string | null = null;
    if (draft.projectName) {
      const projects = await allRows((start, end) => db.from("projects").select("name")
        .eq("owner_id", user.id).order("id").range(start, end));
      if (!projects) throw new Error("Project lookup failed");
      const name = draft.projectName.toLowerCase();
      projectName = projects.find(project => project.name.toLowerCase() === name)?.name ?? null;
    }
    if (!await countSuccess(db)) return {error: "daily-limit"} as const;
    return {draft: {...draft, projectName}} as const;
  } catch (error) {
    return {error: aiActionError(error)} as const;
  }
}
