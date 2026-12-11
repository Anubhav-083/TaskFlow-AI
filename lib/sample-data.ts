import type {Project, Task} from "./tasks";

export const sampleProjects: Project[] = [
  {id: "launch", name: "Spring launch", description: "Prepare the email and pricing page so customers can try the spring release."},
  {id: "research", name: "Customer research", description: "Interview pilot customers to learn which problems to solve next."},
];

export function createSampleData(reference: Date) {
  const midnight = Date.UTC(reference.getUTCFullYear(), reference.getUTCMonth(), reference.getUTCDate());
  const dateAt = (offset: number) => new Date(midnight + offset * 86_400_000).toISOString().slice(0, 10);

  function task(id: string, project_id: string, title: string, description: string, status: Task["status"],
    priority: Task["priority"], daysUntilDue: number, completedDaysAgo?: number): Task {
    // Sample completions use local wall time so the chart shows the same weekday in every timezone.
    const completed_at = completedDaysAgo === undefined ? null : dateAt(-completedDaysAgo) + "T12:00:00";
    return {id, project_id, title, status, priority, deadline: dateAt(daysUntilDue), description, completed_at};
  }

  const tasks = [
    task("copy", "launch", "Launch email", "Read the launch email and test its signup link so readers can try the release.", "Todo", "High", -2),
    task("invite", "research", "Pilot invitations", "Invite five pilot customers to interviews to hear how they use the product.", "Todo", "Medium", 3),
    task("pricing", "launch", "Pricing page", "Check each plan against the price list so customers can compare their options.", "In Progress", "High", 0),
    task("notes", "research", "Interview notes", "Group recurring complaints from the interviews to identify the next research question.", "In Progress", "Medium", 1),
    task("brief", "launch", "Launch plan", "Review the proposed milestones and flag dependencies before scheduling the release.", "Completed", "Medium", 6, 1),
    task("guide", "research", "Interview guide", "Draft five open-ended questions to learn how customers handle their daily tasks.", "Completed", "Low", -5, 5),
  ];
  return {today: dateAt(0), tasks};
}

export function sampleColumn(tasks: Task[], status: Task["status"]) {
  return tasks.filter(task => task.status === status);
}
