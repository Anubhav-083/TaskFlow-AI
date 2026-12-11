import {ItemDescription} from "./item-description";
import {Card, EmptyState} from "@/components/ui/primitives";
import type {Project, Task} from "@/lib/tasks";
import {FolderOpen} from "lucide-react";
import Link from "next/link";
import {ActionOptions} from "./action-options";
import {DueDate} from "./due-date";
import {ProjectProgressRing} from "./project-progress-ring";
import type {Editor} from "./workspace-editor";
import type {CreateButton} from "./workspace-shared";

type Props = {
  items: Project[];
  tasks: Task[];
  today: string;
  preview: boolean;
  newButton: CreateButton;
  setEditor: (editor: Editor) => void;
};

function projectProgress(id: string, tasks: Task[]) {
  const rows = tasks.filter(task => task.project_id === id);
  const done = rows.filter(task => task.status === "Completed").length;
  const nextDue = rows.filter(task => task.status !== "Completed" && task.deadline).map(task => task.deadline!).sort()[0];
  const total = rows.length;
  return {done, total, nextDue, percent: total ? Math.round(done * 100 / total) : 0};
}

function ProjectDue({nextDue, today}: {nextDue?: string; today: string}) {
  if (!nextDue) return <small className="next-date">No due date</small>;
  const overdue = Boolean(today && nextDue < today);
  return <small className={"next-date" + (overdue ? " late" : "")}>
    {overdue ? "Overdue" : "Next due"} &middot; <DueDate value={nextDue} today={today}/>
  </small>;
}

function ProjectProgressBar({percent}: {percent: number}) {
  return <div className="progress-track" aria-hidden="true"><span style={{width: percent + "%"}}/></div>;
}

export function WorkspaceProjectSummary({project, tasks, today}: {project: Project; tasks: Task[]; today: string}) {
  const {done, total, nextDue, percent} = projectProgress(project.id, tasks);
  return <Card className="project-summary work-panel">
    <ProjectProgressRing value={percent} label={project.name + " completion"}/>
    <div className="project-summary-body">
      <h2>Project progress</h2>
      <p className="project-completion">{done} of {total} completed</p>
      <ProjectProgressBar percent={percent}/>
      <ProjectDue nextDue={nextDue} today={today}/>
    </div>
  </Card>;
}

export function WorkspaceProjects(props: Props & {openPlanner: () => void}) {
  return <WorkspaceProjectList {...props} grid/>;
}

export function WorkspaceProjectList({items, tasks, today, preview, newButton, setEditor, grid, openPlanner}: Props & {grid?: boolean; openPlanner?: () => void}) {
  const empty = !items.length && <EmptyState title="No projects yet" icon={<FolderOpen/>}
    action={grid ? undefined : newButton("project", "Create your first project")}>
    Group related tasks in a project to track their progress.
  </EmptyState>;
  if (!items.length && !grid) return empty;

  return <div className={grid ? "project-card-grid" : "overview-project-list"}>
    {grid && empty && <Card className="project-tile project-empty-tile">{empty}</Card>}
    {items.map(project => {
      const {done, total, nextDue, percent} = projectProgress(project.id, tasks);
      const href = preview ? "/preview?view=tasks&project=" + project.id : "/dashboard/projects/" + project.id;
      const link = <Link className="clip-title" title={project.name} href={href}>{project.name}</Link>;
      const ring = <ProjectProgressRing value={percent} label={project.name + " completion"}/>;
      const options = <ActionOptions
        label={project.name}
        edit={() => setEditor({kind: "project", project, taskCount: total})}
        remove={() => setEditor({kind: "project", project, taskCount: total, deleteOnly: true})}
      />;

      if (!grid) {
        return <article className="overview-project" key={project.id}>
          {options}
          {ring}
          <div className="overview-project-caption">
            {link}<ItemDescription text={project.description}/><span>{done} of {total} completed</span>
          </div>
          {nextDue && <ProjectDue nextDue={nextDue} today={today}/>}
        </article>;
      }

      return <Card key={project.id} className="project-tile project-card">
        <div className="project-card-heading">
          {ring}
          <div className="project-card-copy">
            <h2>{link}</h2>
            <ItemDescription text={project.description}/>
            <p className="project-completion">{done} of {total} completed</p>
          </div>
          {options}
        </div>
        <ProjectProgressBar percent={percent}/>
        <div className="project-card-footer">
          <ProjectDue nextDue={nextDue} today={today}/>
          <Link href={href} className="project-manage" aria-label={"Manage " + project.name}>Manage</Link>
        </div>
      </Card>;
    })}
    {grid && <>
      {newButton("project", "Create a new project", "tile")}
      <button type="button" onClick={openPlanner} className="project-tile project-ai-tile">
        <span className="project-ai-title">Let AI plan a project</span>
        <span className="project-ai-copy">Turn a goal into suggested tasks and due dates.</span>
      </button>
    </>}
  </div>;
}
