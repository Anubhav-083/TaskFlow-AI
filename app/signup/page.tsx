import {AuthForm} from "@/components/auth-form";
export const metadata = {title: "Create an account"};

export default async function Page({searchParams}:{searchParams:Promise<{message?:string}>}){
 return <AuthForm create message={(await searchParams).message}/>;
}