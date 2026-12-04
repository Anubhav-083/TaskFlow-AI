"use server";

import {z} from "zod";
import {extractTask, generateProjectPlan} from "@/lib/ai";
import {allRows} from "@/lib/all-rows";
import {client} from "@/lib/supabase";

async function reserveRequest(text: string, limit: number) {
    const db = await client();
    const {data: {user}, error} = await db.auth.getUser();
    if (error || !user) return {error: "unauthenticated"} as const;
    const input = z.string().trim().min(1).max(limit).safeParse(text);
    if (!input.success) return {error: "invalid-input"} as const;

    const reservation = await db.rpc("reserve_ai_request");
    if (reservation.error) throw new Error("Usage check failed");
    if (reservation.data === false) return {error: "rate-limit"} as const;
    if (reservation.data !== true) throw new Error("Invalid usage response");
    return {db, user, text: input.data, today: new Date().toISOString().slice(0, 10)} as const;
}

export async function planProject(goal: string) {
  try {
    const request = await reserveRequest(goal, 500);
    if (request.error) return {error: request.error} as const;
    return {plan: await generateProjectPlan(request.text, request.today)} as const;
  } catch {
    return {error: "unavailable"} as const;
  }
}

export async function parseQuickTask(text: string) {
  try {
    const request = await reserveRequest(text, 300);
    if (request.error) return {error: request.error} as const;
    const {db, user} = request;
    const draft = await extractTask(request.text, request.today);
    let projectName: string | null = null;
    if (draft.projectName) {
      const projects = await allRows((start, end) => db.from("projects").select("name")
        .eq("owner_id", user.id).order("id").range(start, end));
      if (!projects) throw new Error("Project lookup failed");
      const name = draft.projectName.toLowerCase();
      projectName = projects.find(project => project.name.toLowerCase() === name)?.name ?? null;
    }
    return {draft: {...draft, projectName}} as const;
  } catch {
    return {error: "unavailable"} as const;
  }
}
