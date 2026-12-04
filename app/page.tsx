import {connection} from "next/server";
import {createSampleData, sampleColumn, sampleProjects} from "@/lib/sample-data";
import {DueDate} from "@/components/due-date";
import {Brand} from "@/components/brand";
import {LandingHeader, LandingMotion, LandingTilt} from "@/components/landing-motion";
import {ProjectProgressRing} from "@/components/project-progress-ring";
import {buttonClass, Card, PriorityBadge, StatusBadge} from "@/components/ui/primitives";
import {ChartNoAxesColumn, ChevronDown, FolderOpen, LayoutGrid, Sparkles} from "lucide-react";
import Link from "next/link";

const features = [
  {title: "Project tracking", Icon: FolderOpen, detail: "Follow completed work and upcoming deadlines for each project."},
  {title: "Flexible task views", Icon: LayoutGrid, detail: "Sort your list or move tasks across a Kanban board."},
  {title: "Weekly progress", Icon: ChartNoAxesColumn, detail: "See how much you finished over the last seven days."},
];

const stages = [
  {name: "Todo", detail: "Capture the task, choose its priority, and set a due date."},
  {name: "In Progress", detail: "Keep active work in view with project, status, and priority filters."},
  {name: "Completed", detail: "Mark work complete to update your project progress."},
] as const;

const questions = [
  {
    question: "Can I try Taskly AI without an account?",
    answer: "Yes. Explore sample projects and tasks in the public preview. Sign in to generate AI suggestions and save your work.",
  },
  {
    question: "Can I switch between a table and a Kanban board?",
    answer: "Yes. Open Tasks and choose Table or Kanban. Search and filters apply in both views.",
  },
  {
    question: "Is AI planning available now?",
    answer: "Yes. In Projects, choose Let AI plan a project and describe your goal. You can rename, edit or skip suggested tasks before creating the project.",
  },
];

function HeroDemo({today, tasks}: ReturnType<typeof createSampleData>) {
  return <LandingTilt>
    <Card className="landing-demo" aria-label="Example workspace">
      <div className="landing-demo-heading">
        <ProjectProgressRing value={33} label="Example Web Development project completion"/>
        <div><h2>Web Development</h2><p>1 of 3 tasks completed</p></div>
      </div>
      <ul className="landing-demo-tasks" aria-label="Example tasks">
        <li><span>HTML</span><small><DueDate today={today} value={tasks[2].deadline}/> &middot; Low</small></li>
        <li><span>CSS</span><small><DueDate today={today} value={tasks[3].deadline}/> &middot; Medium</small></li>
      </ul>
    </Card>
  </LandingTilt>;
}

export default async function Home() {
  await connection();
  const {today, tasks} = createSampleData(new Date());
  return <LandingMotion>
    <a className="skip" href="#landing-main">Skip to content</a>
    <LandingHeader/>
    <main id="landing-main" tabIndex={-1} className="landing-wrap">
      <section className="landing-hero" aria-labelledby="landing-title">
        <div className="landing-hero-copy">
          <h1 id="landing-title"><span>Big plans.</span>{" "}<span className="landing-gradient-text">Clear next steps.</span></h1>
          <p>Bring your projects, priorities, and deadlines together in one focused workspace.</p>
          <div className="landing-actions">
            <Link className={buttonClass("primary", "lg")} href="/signup" prefetch={false}>Create your workspace</Link>
            <Link className={buttonClass("secondary", "lg")} href="/preview" prefetch={false}>Explore preview</Link>
          </div>
        </div>
        <HeroDemo today={today} tasks={tasks}/>
      </section>

      <section id="features" className="landing-section" aria-labelledby="landing-features" tabIndex={-1} data-landing-reveal="">
        <h2 id="landing-features">Inside your workspace</h2>
        <div className="landing-features">
          {features.map(({title, Icon, detail}) => <Card key={title} className="landing-feature">
            <span className="landing-icon"><Icon size={20} aria-hidden="true"/></span>
            <h3>{title}</h3><p>{detail}</p>
          </Card>)}
        </div>
      </section>

      <Card id="how-it-works" className="landing-section landing-panel" aria-labelledby="landing-workflow" tabIndex={-1} data-landing-reveal="">
        <h2 id="landing-workflow">How it works</h2>
        <ol className="landing-workflow">
          {stages.map(stage => <li key={stage.name}>
            <h3><StatusBadge status={stage.name}/></h3>
            <p>{stage.detail}</p>
          </li>)}
        </ol>
      </Card>

      <Card id="ai-assistant" className="landing-section landing-panel landing-ai" aria-labelledby="landing-ai" tabIndex={-1} data-landing-reveal="">
        <span className="landing-icon"><Sparkles size={20} aria-hidden="true"/></span>
        <h2 id="landing-ai">AI assistant</h2>
        <p>Use Quick add to draft a single task, or describe a project goal to get a plan with five to ten tasks. AI can make mistakes. Review the titles, priorities and dates before saving.</p>
      </Card>

      <Card id="preview" className="landing-section landing-panel" aria-labelledby="landing-preview" tabIndex={-1} data-landing-reveal="">
        <div className="landing-split">
          <div><h2 id="landing-preview">Your task board</h2><p>Explore sample tasks for a launch and a research project. Sign in to plan your own project with AI.</p></div>
          <Link className={buttonClass("secondary")} href="/preview" prefetch={false}>Open workspace preview</Link>
        </div>
        <ul className="landing-preview-columns" aria-label="Preview task statuses">
          {stages.map(stage => <li key={stage.name}><StatusBadge status={stage.name}/>{sampleColumn(tasks, stage.name).map(task =>
            <article className="sample-task" key={task.id}>
              <strong>{task.title}</strong><small>{sampleProjects.find(project => project.id === task.project_id)?.name}</small>
              <div><PriorityBadge priority={task.priority}/><DueDate value={task.deadline} today={today}/></div>
            </article>) }</li>)}
        </ul>
      </Card>

      <Card id="faq" className="landing-section landing-panel landing-faq" aria-labelledby="landing-faq" tabIndex={-1} data-landing-reveal="">
        <h2 id="landing-faq">Frequently asked questions</h2>
        {questions.map(({question, answer}) => <details key={question} name="landing-faq">
          <summary>{question}<ChevronDown size={17} aria-hidden="true"/></summary>
          <p>{answer}</p>
        </details>)}
      </Card>

      <Card className="landing-section landing-panel landing-split" aria-labelledby="landing-cta" data-landing-reveal="">
        <h2 id="landing-cta">Ready to plan your first project?</h2>
        <Link className={buttonClass()} href="/signup" prefetch={false}>Create your workspace</Link>
      </Card>
    </main>
    <footer className="landing-footer landing-wrap ui-card" data-landing-reveal="">
      <Brand/><span>Project workspace</span>
    </footer>
  </LandingMotion>;
}
