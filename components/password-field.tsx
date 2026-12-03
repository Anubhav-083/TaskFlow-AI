"use client";
import {passwordHint} from "@/lib/task-presentation";
import {Field} from "./ui/validated-form";
import {Input} from "@/components/ui/primitives";
import {useState} from "react";
import {Eye,EyeOff} from "lucide-react";

export function PasswordField({create}:{create:boolean}) {
 const [shown,setShown]=useState(false);
 const [hint,setHint]=useState(passwordHint(""));
 const Icon=shown?EyeOff:Eye;
 return <div className="password-field"><label htmlFor="auth-password">Password</label>
   <Field name="password" hint={create?"password-help":undefined}>{attrs=><div><Input {...attrs} id="auth-password" onChange={create?e=>setHint(passwordHint(e.target.value)):undefined} name="password" type={shown?"text":"password"} autoComplete={create?"new-password":"current-password"} minLength={create?8:1} required/>
   <button type="button" aria-label={shown?"Hide password":"Show password"} onClick={()=>setShown(!shown)}><Icon size={18}/></button></div>}</Field>
   {create&&<small id="password-help" aria-live="polite">{hint}</small>}</div>;
}
