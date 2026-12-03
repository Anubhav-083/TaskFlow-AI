import type {Task} from "./tasks";

const rank = {High:0, Medium:1, Low:2};

export function attentionGroups(tasks:Task[], today:string) {
  const dated = tasks.filter((task):task is Task & {deadline:string} =>
    task.status !== "Completed" && Boolean(task.deadline)
  ).sort((a,b)=>rank[a.priority]-rank[b.priority] || a.deadline.localeCompare(b.deadline) || a.title.localeCompare(b.title));
  const overdue = dated.filter(t=>t.deadline<today);
  const dueToday = dated.filter(t=>t.deadline===today);
  const upcoming = dated.filter(t=>t.deadline>today).sort((a,b)=>a.deadline.localeCompare(b.deadline));
  return {overdue,dueToday,upcoming,next:upcoming[0]};
}

export function localDate(date:Date) {
  return [date.getFullYear(),String(date.getMonth()+1).padStart(2,"0"),String(date.getDate()).padStart(2,"0")].join("-");
}
