"use client";
import {login,signup} from "@/app/auth/actions";
import {Input} from "./ui/primitives";
import {Field,ValidatedForm} from "./ui/validated-form";
import {PasswordField} from "./password-field";
import {AuthSubmit} from "./auth-submit";

export function AuthFields({create,ready}:{create:boolean;ready:boolean}) {
  return <ValidatedForm className="account-form" action={create?signup:login}>
    {create&&<label>Name<Field name="display_name">{attrs=><Input {...attrs} name="display_name" autoComplete="name" required maxLength={80}/>}</Field></label>}
    <label>Email address<Field name="email">{attrs=><Input {...attrs} name="email" autoComplete="email" type="email" required/>}</Field></label>
    <PasswordField create={create}/><AuthSubmit disabled={!ready} label={create?"Create account":"Log in"}/>
  </ValidatedForm>;
}
