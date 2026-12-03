import Link from "next/link";
export function Brand() {
  return <Link href="/" className="brand" aria-label="Taskly AI home"><span className="mark" aria-hidden="true"><i/><i/><i/></span>Taskly <b>AI</b></Link>;
}