import {WorkspacePage} from "@/components/workspace-page";
export const metadata = {title: "Project details"};

export default async function ProjectDetail({params}:{params:Promise<{id:string}>}) {
 return <WorkspacePage projectId={(await params).id}/>;
}