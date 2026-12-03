import {buttonClass} from "@/components/ui/primitives";
import {StatusBadge} from "@/components/ui/primitives";
import Link from "next/link";
import {  CircleDashed, CircleCheck, CircleDot, LayoutGrid, SquareCheckBig } from "lucide-react";
import { Brand } from "@/components/brand";

const stages = [
  {name:"Todo", icon:CircleDashed, art:"contours", detail:"Capture the task, choose its priority, and set a due date."},
  {name:"In Progress", icon:CircleDot, art:"tiles", detail:"Keep active work in view with project, status, and priority filters."},
  {name:"Completed", icon:CircleCheck, art:"orbits", detail:"Mark work complete to update your project progress."}
] as const;
function Art({kind}:{kind:string}) {
  return <div aria-hidden="true" className={"art "+kind}>{Array.from({length:kind==="tiles"?28:16},(_,i)=><i key={i} style={{"--i":i} as React.CSSProperties}/>)}</div>;
}
export default function Home() {
 return <><header className="nav wrap"><Brand/><nav><a className="nav-preview" href="/preview">Workspace preview</a><Link href="/login">Log in</Link><Link className={buttonClass()} href="/signup">Get started</Link></nav></header>
 <main><section className="hero"><div className="grid-bg"/><div className="hero-inner wrap">
 <h1>Big plans.<br/><em>Clear next steps.</em></h1><p>Bring your projects, priorities, and deadlines together<br className="desktop"/> in one focused workspace.</p>
 <div className="actions"><Link href="/signup" className={buttonClass()}>Create your workspace</Link><a className={buttonClass("secondary")} href="/preview"><LayoutGrid size={16}/>Explore preview</a></div></div></section>
 <section className="landing-preview wrap" aria-label="Product preview"><div className="section-head"><h2>Your task board</h2><Link href="/preview">Explore workspace preview</Link></div>
 <div className="preview-shelf">{stages.map(s=><div key={s.name}><StatusBadge status={s.name}/><span>0 tasks</span></div>)}</div></section>
 <section className="feature-section wrap"><h2>Inside your workspace</h2><div className="feature-grid">
 <article><h3>Project tracking</h3><p>Follow completed work and upcoming deadlines for each project.</p></article>
 <article><h3>Flexible task views</h3><p>Sort your list or move tasks across a Kanban board.</p></article>
 <article><h3>AI planning</h3><p>Planned feature: turn a project brief into suggested tasks for your review.</p></article>
 </div></section>
 <section className="board workflow wrap" aria-label="Task workflow"><div className="board-inside"><div className="board-heading"><h2>How it works</h2></div>
 <div className="columns">{stages.map(({name,icon:Icon,art,detail})=><article className="workflow-stage" key={name}><Art kind={art}/><h3 className="flex items-center gap-2 font-semibold"><Icon size={16}/>{name}</h3><p>{detail}</p></article>)}</div></div></section><section className="final-cta wrap"><h2>Ready to plan your first project?</h2><Link className={buttonClass("secondary")} href="/signup">Create your workspace</Link></section></main>
 <footer className="wrap"><Brand/><span><SquareCheckBig size={15}/>Project workspace</span></footer></>;
}