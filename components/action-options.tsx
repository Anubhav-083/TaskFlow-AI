"use client";
import {useRef} from "react";
import {MoreHorizontal} from "lucide-react";
export function ActionOptions({label,edit,remove}:{label:string;edit:()=>void;remove:()=>void}) {
 const ref=useRef<HTMLDetailsElement>(null);
 function close(){if(ref.current)ref.current.open=false}
 return <details ref={ref} className="action-options" onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))close()}} onKeyDown={e=>{if(e.key==="Escape"){close();ref.current?.querySelector("summary")?.focus()}}}>
 <summary aria-label={"Actions for "+label}><MoreHorizontal size={18}/></summary><div>
 <button onClick={()=>{close();ref.current?.querySelector("summary")?.focus();edit()}}>Edit</button>
 <button onClick={()=>{close();ref.current?.querySelector("summary")?.focus();remove()}}>Delete</button></div></details>;
}