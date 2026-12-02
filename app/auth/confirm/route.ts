import { redirect } from "next/navigation";
import { client, configured } from "@/lib/supabase";

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const hash = params.get("token_hash");
  const code = params.get("code");

  if (configured() && (hash || code)) {
    const db = await client();
    const result = hash
      ? await db.auth.verifyOtp({ token_hash: hash, type: "email" })
      : await db.auth.exchangeCodeForSession(code!);
    if (!result.error && result.data.session) redirect("/dashboard");
  }
  redirect("/login?message=expired");
}
