"use server";

import {planProject as generatePlan} from "@/lib/ai-workflows";

export async function planProject(goal: string) {
  return generatePlan(goal);
}
