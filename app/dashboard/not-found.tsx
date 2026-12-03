import {RecoveryPage} from "@/components/recovery-page";

export default function WorkspaceNotFound() {
  return <RecoveryPage title="Workspace page not found" description="This link may be out of date. Open your projects to find the work available to you."
    href="/dashboard?view=projects" linkLabel="View projects"/>;
}
