import {connection} from "next/server";
import {createSampleData, sampleProjects} from "@/lib/sample-data";
import {WorkspaceView} from "@/components/workspace-view";

export const metadata = {title: "Workspace preview"};

export default async function Preview() {
  await connection();
  const {today, tasks} = createSampleData(new Date());
  return <WorkspaceView projects={sampleProjects} tasks={tasks} previewDay={today} email="Preview account" preview/>;
}
