import type {Project, Task} from "./tasks";

export const sampleProjects: Project[] = [
  {id: "launch", name: "Spring launch"},
  {id: "research", name: "Customer research"},
];

export function createSampleData(reference: Date) {
  const midnight = Date.UTC(reference.getUTCFullYear(), reference.getUTCMonth(), reference.getUTCDate());
  const dateAt = (offset: number) => new Date(midnight + offset * 86_400_000).toISOString().slice(0, 10);

  function task(id: string, project_id: string, title: string, status: Task["status"],
    priority: Task["priority"], daysUntilDue: number, completedDaysAgo?: number): Task {
    // Sample completions use local wall time so the chart shows the same weekday in every timezone.
    const completed_at = completedDaysAgo === undefined ? null : dateAt(-completedDaysAgo) + "T12:00:00";
    return {id, project_id, title, status, priority, deadline: dateAt(daysUntilDue), description: "", completed_at};
  }

  const tasks = [
    task("copy", "launch", "Review launch email copy", "Todo", "High", -2),
    task("invite", "research", "Invite pilot customers", "Todo", "Medium", 3),
    task("pricing", "launch", "Polish the pricing page", "In Progress", "High", 0),
    task("notes", "research", "Summarize interview notes", "In Progress", "Medium", 1),
    task("brief", "launch", "Review the AI-suggested launch plan", "Completed", "Medium", 6, 1),
    task("guide", "research", "Draft the interview guide", "Completed", "Low", -5, 5),
  ];
  return {today: dateAt(0), tasks};
}

export function sampleColumn(tasks: Task[], status: Task["status"]) {
  return tasks.filter(task => task.status === status);
}
