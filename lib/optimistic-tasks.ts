import type {Task} from "./tasks";

export function applyTaskStatus(tasks:Task[],{id,status}:{id:string;status:Task["status"]}):Task[] {
  return tasks.map(task=>task.id===id && task.status!==status?{...task,status}:task);
}
