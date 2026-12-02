import Link from "next/link";
import { Brand } from "@/components/brand";
import { updateName } from "@/app/auth/actions";
import { workspace } from "@/lib/supabase";

export default async function Profile({searchParams}: {searchParams: Promise<{message?: string}>}) {
  const {user} = await workspace();
  const {message} = await searchParams;
  const name = user.user_metadata?.display_name;
  return <main className="auth"><Brand/><section className="panel auth-card">
    <h1>Your name</h1><p>This name appears in your dashboard and account menu.</p>
    {message && <p role="alert" className="notice">{message === "name" ? "Enter a name between 1 and 80 characters." : "Could not save your name. Please try again."}</p>}
    <form action={updateName}><label>Name<input name="display_name" autoComplete="name" required maxLength={80} defaultValue={typeof name === "string" ? name : ""}/></label><button className="btn">Save name</button></form>
    <Link href="/dashboard">Back to dashboard</Link>
  </section></main>;
}
