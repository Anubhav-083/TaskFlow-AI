import type {ComponentProps, ReactNode} from "react";
import type {Task} from "@/lib/tasks";

type Variant = "primary" | "secondary" | "ghost" | "danger";
type Size = "sm" | "md" | "lg";

export function buttonClass(variant:Variant = "primary", size:Size = "md") {
  return `ui-button ui-button--${variant} ui-button--${size}`;
}

export function Button({variant, size, loading = false, disabled, children, className = "", type = "button", ...props}:
  ComponentProps<"button"> & {variant?:Variant; size?:Size; loading?:boolean}) {
  return <button {...props} type={type} disabled={disabled || loading} aria-busy={loading || undefined}
    className={buttonClass(variant,size)+" "+className}>
    {loading && <span className="ui-spinner" aria-hidden="true"/>}{children}
  </button>;
}

export function Card({className = "", ...props}:ComponentProps<"section">) {
  return <section {...props} className={"ui-card "+className}/>;
}

export function Input({className = "", ...props}:ComponentProps<"input">) {
  return <input {...props} className={"ui-field "+className}/>;
}
export function Select({className = "", ...props}:ComponentProps<"select">) {
  return <select {...props} className={"ui-field "+className}/>;
}
export function Textarea({className = "", ...props}:ComponentProps<"textarea">) {
  return <textarea {...props} className={"ui-field "+className}/>;
}

type Tone = "slate" | "indigo" | "green" | "red" | "amber";
export function Badge({tone = "slate", children, className}:{tone?:Tone;children:ReactNode;className?:string}) {
  return <span className={"ui-badge ui-badge--"+tone+(className ? " "+className : "")}>{children}</span>;
}
const statusTone:Record<Task["status"],Tone> = {"Todo":"slate","In Progress":"indigo","Completed":"green"};
const priorityTone:Record<Task["priority"],Tone> = {High:"red",Medium:"amber",Low:"slate"};
export function StatusBadge({status}:{status:Task["status"]}) {
  return <Badge tone={statusTone[status]}>{status}</Badge>;
}
export function PriorityBadge({priority}:{priority:Task["priority"]}) {
  return <Badge tone={priorityTone[priority]} className="ui-badge--priority"><span className="sr-only">Priority: </span>{priority}</Badge>;
}
export function Skeleton({className = ""}:{className?:string}) {
  return <div aria-hidden="true" className={"ui-skeleton "+className}/>;
}
export function EmptyState({title,children,icon,action}:{title:string;children?:ReactNode;icon?:ReactNode;action?:ReactNode}) {
  return <div className="ui-empty">
    {icon && <span className="empty-glyph" aria-hidden="true">{icon}</span>}
    <h3>{title}</h3>{children && <p>{children}</p>}{action}
  </div>;
}