import {Card} from "@/components/ui/primitives";
import Link from "next/link";
import {VerificationNotice} from "./verification-notice";
import {AuthFields} from "./auth-fields";
import {ErrorFeedback} from "./ui/feedback";
import {Brand} from "./brand";
import {configured} from "@/lib/supabase";


const messages:Record<string,string>={name:"Enter a name between 1 and 80 characters.",expired:"This confirmation link is invalid or has expired.",login:"Sign-in failed. Check your email, password, and email confirmation.",signup:"If you received a verification email, open its link.",invalid:"Enter a valid email and password."};
const signupErrors:Record<string,string>={
 over_email_send_rate_limit:"Supabase has limited verification emails. If a verification link already arrived, use it now. Otherwise wait before requesting another.",
 over_request_rate_limit:"Too many signup attempts. Use your existing verification email or try again later.",
 weak_password:"Choose a stronger password that meets the project's password requirements.",
 email_address_invalid:"Check the email address and try again.",
 email_address_not_authorized:"This email address is not authorized by the project's email delivery settings.",
 signup_disabled:"Signup is disabled for this project.",
 user_already_exists:"Try signing in, or use your existing verification email.",
 email_exists:"Try signing in, or use your existing verification email.",
 auth_unavailable:"The authentication service could not be reached. If your verification email arrived, you can still use it."
};
export function AuthForm({create=false,message}:{create?:boolean,message?:string}) {
 const ready=configured();
 const code=message?.match(/^auth_([a-z0-9_]{1,80})$/)?.[1];
 const feedback=code ? (Object.hasOwn(signupErrors,code)?signupErrors[code]:"Supabase could not complete this request ("+code+"). If an email arrived, open the verification link.") : message && Object.hasOwn(messages,message) ? messages[message] : undefined;
 return <main className="auth"><Brand/><Card className="panel auth-card"><h1>{create?"Create an account":"Welcome back"}</h1><p>{create?"Start organizing your projects and tasks.":"Sign in to your TaskFlow AI workspace."}</p>
 {!ready&&<p role="status" className="notice">Authentication needs setup. Add the Supabase project URL and publishable key to .env.local and restart the app.</p>}
 {feedback&&<ErrorFeedback message={feedback}/>}
 {message==="confirm"&&<VerificationNotice/>}
 <AuthFields create={create} ready={ready}/>
 <p>{create?"Already have an account?":"New to TaskFlow AI?"} <Link href={create?"/login":"/signup"}>{create?"Log in":"Sign up"}</Link></p></Card></main>;
}