import {Skeleton} from "./primitives";

export function AuthSkeleton() {
  return <main className="auth page-placeholder" aria-busy="true" aria-label="Loading account form">
    <Skeleton className="placeholder-brand"/><div className="panel auth-card"><Skeleton className="placeholder-title"/>
    <Skeleton className="placeholder-field"/><Skeleton className="placeholder-field"/><Skeleton className="placeholder-button"/></div>
  </main>;
}
export function WorkspaceSkeleton() {
  return <main className="workspace-placeholder page-placeholder" aria-busy="true" aria-label="Loading workspace">
    <div className="placeholder-rail"/><section><Skeleton className="placeholder-title"/>
    <div className="placeholder-metrics">{[0,1,2].map(i=><Skeleton key={i}/>)}</div>
    <div className="placeholder-panels"><Skeleton/><Skeleton/></div></section>
  </main>;
}