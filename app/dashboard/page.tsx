import {WorkspacePage} from "@/components/workspace-page";
export const dynamic="force-dynamic";
export async function generateMetadata({searchParams}:{searchParams:Promise<{view?:string}>}) {
 const {view}=await searchParams;
 return {title:view==="tasks"?"Tasks":view==="projects"?"Projects":"Overview"};
}
export default async function Dashboard({searchParams}:{searchParams:Promise<{message?:string}>}) {
 return <WorkspacePage message={(await searchParams).message}/>;
}