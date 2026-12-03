import {WorkspaceView} from "@/components/workspace-view";

export const metadata = {title: "Workspace preview"};

export default function Preview() {
  return <WorkspaceView projects={[]} tasks={[]} email="Preview account" preview/>;
}
