import {weeklyCompletions} from "@/lib/task-presentation";
import type {Task} from "@/lib/tasks";
import {Card} from "./ui/primitives";

export function WeeklyCompletions({tasks, today}: {tasks: Task[]; today: string}) {
  const available = tasks.every(task => "completed_at" in task);
  const days = weeklyCompletions(tasks, today);
  const peak = Math.max(1, ...days.map(day => day.count));

  return <Card className="work-panel weekly overview-enter">
    <h2>Completed in the last 7 days</h2>
    {available ? <>
      <ul className="week-bars" aria-label="Completed tasks by day">
        {days.map(day => <li key={day.label}>
          <div className="week-bar-column">
            <b>{day.count}</b>
            <i aria-hidden="true" style={{height: Math.round(60 * day.count / peak) + "px"}}/>
          </div>
          <small>{day.label}</small>
        </li>)}
      </ul>
      <small>Counts currently completed tasks with a recorded completion date.</small>
    </> : <p>Completion tracking needs the weekly chart database migration.</p>}
  </Card>;
}
