import {Card,Input} from "@/components/ui/primitives";
import {AuthSubmit} from "@/components/auth-submit";
import {ErrorFeedback} from "@/components/ui/feedback";
import Link from "next/link";
import { Brand } from "@/components/brand";
import { updateName } from "@/app/auth/actions";
import { workspace } from "@/lib/supabase";

export const metadata = {title: "Profile"};

export default async function Profile({searchParams}: {searchParams: Promise<{message?: string}>}) {
  const {user} = await workspace();
  const {message} = await searchParams;
  const name = user.user_metadata?.display_name;
  return <main className="auth"><Brand/><Card className="panel auth-card">
    <h1>Your name</h1><p>This name appears in your dashboard and account menu.</p>
    {message && <ErrorFeedback message={message === "name" ? "Enter a name between 1 and 80 characters." : "Could not save your name. Please try again."}/>}
    <form action={updateName}><label>Name<Input name="display_name" autoComplete="name" required maxLength={80} defaultValue={typeof name === "string" ? name : ""}/></label><AuthSubmit label="Save name"/></form>
    <Link href="/dashboard">Back to dashboard</Link>
  </Card></main>;
}
