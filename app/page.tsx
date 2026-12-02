import Link from "next/link";
import {  Layers3, CircleDashed, CircleCheck, CircleDot, LayoutGrid, SquareCheckBig } from "lucide-react";
import { Brand } from "@/components/brand";

const stages = [
  {name:"Todo", icon:CircleDashed, art:"contours", detail:"Capture the task, choose its priority, and set a due date."},
  {name:"In Progress", icon:CircleDot, art:"tiles", detail:"Keep active work in view with project, status, and priority filters."},
  {name:"Completed", icon:CircleCheck, art:"orbits", detail:"Mark work complete to update your project progress."}
];
function Art({kind}:{kind:string}) {
  return <div aria-hidden="true" className={"art "+kind}>{Array.from({length:kind==="tiles"?28:16},(_,i)=><i key={i} style={{"--i":i} as React.CSSProperties}/>)}</div>;
}
export default function Home() {
 return <><header className="nav wrap"><Brand/><nav><a className="nav-preview" href="/preview">Workspace preview</a><Link href="/login">Log in</Link><Link className="btn" href="/signup">Get started</Link></nav></header>
 <main><section className="hero"><div className="grid-bg"/><div className="hero-inner wrap">
 <h1>Big plans.<br/><em>Clear next steps.</em></h1><p>Bring your projects, priorities, and deadlines together<br className="desktop"/> in one focused workspace.</p>
 <div className="actions"><Link href="/signup" className="btn">Create your workspace</Link><a className="btn light" href="/preview"><LayoutGrid size={16}/>Explore preview</a></div></div></section>
 <section className="board workflow wrap" aria-label="Task workflow"><div className="board-inside"><div className="board-heading"><h2>Task workflow</h2></div>
 <div className="columns">{stages.map(({name,icon:Icon,art,detail})=><article className="workflow-stage" key={name}><Art kind={art}/><h3 className="flex items-center gap-2 font-semibold"><Icon size={16}/>{name}</h3><p>{detail}</p></article>)}</div></div></section></main>
 <footer className="wrap"><Brand/><span><SquareCheckBig size={15}/>Project workspace</span></footer></>;
}