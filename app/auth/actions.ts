"use server";
import {redirect} from "next/navigation";
import {revalidatePath} from "next/cache";
import {client,configured,workspace} from "@/lib/supabase";

async function authenticate(form:FormData, signup:boolean) {
 const route=signup?"/signup":"/login";
 if(!configured()) redirect(route);
 if (!(form instanceof FormData)) redirect(route+"?message=invalid");
 const address=form.get("email"), password=form.get("password");
 const email=typeof address === "string" ? address.trim() : "";
 if (!/^[^\s@]+@[^\s@]+$/.test(email) || typeof password !== "string" ||
     !password || (signup && password.length<8)) redirect(route+"?message=invalid");
 const db=await client();
 if(signup) {
   const name = readName(form);
   if (!name) redirect("/signup?message=name");
   const site = process.env.NEXT_PUBLIC_SITE_URL?.trim();
   const {data,error}=await db.auth.signUp({
     email, password,
     options: {
       data: { display_name: name },
       emailRedirectTo: site ? new URL("/auth/confirm", site).href : undefined
     }
   });
   if (error) {
     const code = error.code && /^[a-z0-9_]{1,80}$/.test(error.code)
       ? error.code : error.name === "AuthRetryableFetchError" ? "auth_unavailable" : "signup_error";
     console.warn("Supabase signup failed", {code, status: error.status});
     redirect("/signup?message=auth_" + code);
   }
   if(!data.session) redirect("/login?message=confirm");
 } else {
   const {error}=await db.auth.signInWithPassword({email,password});
   if(error) redirect(route+"?message=login");
 }
 redirect("/dashboard");
}
export async function signup(form:FormData){await authenticate(form,true)}
export async function login(form:FormData){await authenticate(form,false)}
export async function logout(){
 const {db}=await workspace();
 const {error}=await db.auth.signOut({scope:"local"});
 if(error) redirect("/dashboard?message=logout");
 redirect("/login");
}
function readName(form: FormData) {
 if (!(form instanceof FormData)) return null;
 const value = form.get("display_name");
 if (typeof value !== "string") return null;
 const name = value.trim();
 return name.length && name.length <= 80 ? name : null;
}

export async function updateName(form: FormData) {
 const {db} = await workspace();
 const name = readName(form);
 if (!name) redirect("/dashboard/profile?message=name");
 const {error} = await db.auth.updateUser({data: {display_name: name}});
 if (error) redirect("/dashboard/profile?message=save");
 revalidatePath("/dashboard");
 redirect("/dashboard?message=name-updated");
}

