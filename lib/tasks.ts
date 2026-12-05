export const statuses = ["Todo", "In Progress", "Completed"] as const;
export const priorities = ["Low", "Medium", "High"] as const;
export type Project = {id: string; name: string; description: string | null};
export type Task = {
  id: string;
  project_id: string;
  title: string;
  description: string;
  status: typeof statuses[number];
  priority: typeof priorities[number];
  deadline: string | null;
  completed_at?: string | null;
};

export function validId(value: unknown): value is string {
  return typeof value === "string" && /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(value);
}

export function taskFields(form: FormData) {
  const title = form.get("title");
  const description = form.get("description") ?? "";
  const priority = form.get("priority");
  const status = form.get("status");
  const deadline = form.get("deadline") || null;
  if (typeof title !== "string" || !title.trim() || title.trim().length > 180)
    return {error: "Enter a task title between 1 and 180 characters."} as const;
  if (typeof description !== "string" || description.length > 4000)
    return {error: "Keep the description within 4,000 characters."} as const;
  if (!priorities.some(p => p === priority) || !statuses.some(s => s === status))
    return {error: "Choose a valid status and priority."} as const;
  if (deadline !== null) {
    if (typeof deadline !== "string" || !/^(?!0000)\d{4}-\d{2}-\d{2}$/.test(deadline))
      return {error: "Enter a valid due date."} as const;
    const date = new Date(deadline + "T00:00:00Z");
    if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0,10) !== deadline)
      return {error: "Enter a real calendar date."} as const;
  }
  return {values: {title: title.trim(), description: description.trim(), priority, status, deadline}} as const;
}