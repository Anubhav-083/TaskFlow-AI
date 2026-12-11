"use server";

import type {PlannerOptions} from "@/lib/planner";
import {planProject as generatePlan} from "@/lib/ai-workflows";

export async function planProject(goal: string, options?: PlannerOptions) {
  return generatePlan(goal, options);
}
