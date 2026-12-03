import {Skeleton} from "@/components/ui/primitives";
export default function Loading() {
  return <main className="wrap page-placeholder" aria-busy="true" aria-label="Loading page">
    <Skeleton className="placeholder-brand"/><Skeleton className="placeholder-title"/><Skeleton className="placeholder-content"/>
  </main>;
}