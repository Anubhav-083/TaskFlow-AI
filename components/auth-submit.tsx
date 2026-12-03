"use client";
import {Button} from "@/components/ui/primitives";
import {useFormStatus} from "react-dom";
export function AuthSubmit({label,disabled=false}:{label:string;disabled?:boolean}) {
 const {pending}=useFormStatus();
 return <Button type="submit" loading={pending} disabled={disabled}>{label}</Button>;
}
