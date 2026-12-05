import {WorkspacePage} from "@/components/workspace-page";
import {workspaceViewName} from "@/lib/workspace-views";
export const maxDuration = 60;
export const dynamic="force-dynamic";
export async function generateMetadata({searchParams}:{searchParams:Promise<{view?:string}>}) {
 const {view}=await searchParams;
 return {title:workspaceViewName(view)};
}
export default async function Dashboard({searchParams}:{searchParams:Promise<{message?:string}>}) {
 return <WorkspacePage message={(await searchParams).message}/>;
}
