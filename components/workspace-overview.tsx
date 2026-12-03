import {Card} from "@/components/ui/primitives";
import type {Project, Task} from "@/lib/tasks";
import type {View} from "@/lib/workspace-views";
import {animate, motion, useMotionValue, useReducedMotion, useTransform} from "motion/react";
import {useEffect, useRef, type Ref} from "react";
import {AttentionPanel} from "./attention-panel";
import {WeeklyCompletions} from "./weekly-completions";
import type {Editor} from "./workspace-editor";
import {WorkspaceProjectList} from "./workspace-projects";
import type {ChangeStatus, CreateButton} from "./workspace-shared";

type Props = {
  projects: Project[];
  tasks: Task[];
  names: Map<string, string>;
  today: string;
  preview: boolean;
  newButton: CreateButton;
  setEditor: (editor: Editor) => void;
  changeStatus: ChangeStatus;
  navigate: (view: View) => void;
  clearFilters: () => void;
};

const overviewDate = new Intl.DateTimeFormat("en", {
  weekday: "long", month: "long", day: "numeric", timeZone: "UTC",
});

export function WorkspaceOverviewHeading({today, greeting, displayName, headingRef}: {
  today: string; greeting: string; displayName: string; headingRef: Ref<HTMLHeadingElement>;
}) {
  return (
    <div className="overview-heading overview-enter">
      <div className="overview-date">
        {today && <time dateTime={today}>{overviewDate.format(new Date(today + "T00:00:00Z"))}</time>}
      </div>
      <h1 ref={headingRef} tabIndex={-1}>{greeting}{displayName ? ", " + displayName : ""}</h1>
    </div>
  );
}

function OverviewCount({value, reduceMotion}: {value: number; reduceMotion: boolean}) {
  const hasStarted = useRef(false);
  const count = useMotionValue(value);
  const rounded = useTransform(count, Math.round);
  useEffect(() => {
    const from = hasStarted.current ? count.get() : 0;
    hasStarted.current = true;
    if (reduceMotion) {
      count.jump(value);
      return;
    }

    count.jump(from);
    if (from === value) return;
    const animation = animate(count, value, {duration: 0.48, ease: "easeOut"});
    return () => animation.stop();
  }, [count, reduceMotion, value]);

  return (
    <strong className="overview-count">
      <span className="overview-count-value">{value}</span>
      <motion.span className="overview-count-animated" aria-hidden="true">{rounded}</motion.span>
    </strong>
  );
}

export function WorkspaceOverview({
  projects, tasks, names, today, preview, newButton, setEditor, changeStatus, navigate, clearFilters,
}: Props) {
  const reduceMotion = Boolean(useReducedMotion());
  const completed = tasks.filter(task => task.status === "Completed").length;
  const openCount = tasks.length - completed;
  const undatedCount = tasks.filter(task => task.status !== "Completed" && !task.deadline).length;
  const metrics = [
    {title: "Total projects", count: projects.length},
    {title: "Active tasks", count: openCount},
    {title: "Completed", count: completed, accent: true},
  ];

  return <>
    <div className="overview-stats">
      {metrics.map(({title, count, accent}) => (
        <Card key={title} className={"overview-stat overview-enter" + (accent ? " overview-stat-completed" : "")}>
          <h2>{title}</h2>
          <OverviewCount value={count} reduceMotion={reduceMotion}/>
        </Card>
      ))}
    </div>
    <div className="overview-panels">
      <AttentionPanel
        onComplete={changeStatus}
        emptyAction={newButton(projects.length ? "task" : "project", projects.length ? "Add a task" : "Create your first project")}
        tasks={tasks} today={today} names={names} openCount={openCount} undatedCount={undatedCount}
        edit={task => setEditor({kind: "task", task})}
        viewAll={() => {clearFilters(); navigate("Tasks");}}
      />
      <Card className="work-panel overview-projects overview-enter">
        <div className="section-head"><h2>Project progress</h2></div>
        <WorkspaceProjectList
          items={projects.slice(0, 4)} tasks={tasks} today={today}
          preview={preview} newButton={newButton} setEditor={setEditor}
        />
        {projects.length > 4 && <button className="text-btn" onClick={() => navigate("Projects")}>View all projects</button>}
      </Card>
    </div>
    {today && <WeeklyCompletions today={today} tasks={tasks}/>}
  </>;
}
