"use client";
import {useFormStatus} from "react-dom";
export function AuthSubmit({label,disabled=false}:{label:string;disabled?:boolean}) {
 const {pending}=useFormStatus();
 return <button className="btn" disabled={disabled||pending}>{pending?"Please wait?":label}</button>;
}
