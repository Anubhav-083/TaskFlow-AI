import {weeklyCompletions} from "@/lib/task-presentation";
import type {Task} from "@/lib/tasks";
import {Card} from "./ui/primitives";

export function WeeklyCompletions({tasks,today}:{tasks:Task[];today:string}) {
 const available=tasks.every(t=>"completed_at" in t);
 const days=weeklyCompletions(tasks,today);
 const peak=Math.max(1,...days.map(day=>day.count));
 return <Card className="work-panel weekly"><h2>Completed in the last 7 days</h2>
 {available?<><div className="week-bars">{days.map(day=><div key={day.label}><b>{day.count}</b><i aria-hidden="true" style={{height:Math.round(60*day.count/peak)+"px"}}/><small>{day.label}</small></div>)}</div>
 <small>Counts currently completed tasks with a recorded completion date.</small></>:<p>Completion tracking needs the weekly chart database migration.</p>}</Card>;
}