import {Input} from "@/components/ui/primitives";
import {AccountPage} from "@/components/account-page";
import {AuthSubmit} from "@/components/auth-submit";
import {ErrorFeedback} from "@/components/ui/feedback";
import Link from "next/link";
import { updateName } from "@/app/auth/actions";
import { workspace } from "@/lib/supabase";

export const metadata = {title: "Profile"};

export default async function Profile({searchParams}: {searchParams: Promise<{message?: string}>}) {
  const {user} = await workspace();
  const {message} = await searchParams;
  const name = user.user_metadata?.display_name;
  return <AccountPage title="Your name" description="This name appears in your dashboard and account menu.">
    {message && <ErrorFeedback message={message === "name" ? "Enter a name between 1 and 80 characters." : "Could not save your name. Please try again."}/>}
    <form className="account-form" action={updateName}>
      <label>Name<Input name="display_name" autoComplete="name" required maxLength={80} defaultValue={typeof name === "string" ? name : ""}/></label>
      <AuthSubmit label="Save name"/>
    </form>
    <p className="account-footer"><Link href="/dashboard">Back to dashboard</Link></p>
  </AccountPage>;
}
