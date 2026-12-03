import {AuthForm} from "@/components/auth-form";
export const metadata = {title: "Sign in"};

export default async function Page({searchParams}:{searchParams:Promise<{message?:string}>}){
 return <AuthForm  message={(await searchParams).message}/>;
}