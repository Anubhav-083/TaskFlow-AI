import {createServerClient} from "@supabase/ssr";
import {cookies} from "next/headers";
import {redirect} from "next/navigation";

export function configured() {
 return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
}
export async function client() {
 const jar = await cookies();
 return createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
   cookies: {getAll:()=>jar.getAll(), setAll(items) {
     // Server Components read cookies. The proxy writes refreshed sessions.
     try { for(const {name,value,options} of items) jar.set(name,value,options); } catch {}
   }}
 });
}
export async function workspace() {
 if(!configured()) redirect("/login");
 const db=await client();
 const {data,error}=await db.auth.getUser();
 if(error || !data.user) redirect("/login");
 return {db,user:data.user};
}