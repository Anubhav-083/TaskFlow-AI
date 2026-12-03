"use client";
import {createContext,useContext,useId,useState,type ComponentProps,type ReactNode} from "react";
import {toast} from "sonner";
import {fieldProblem} from "@/lib/field-feedback";

type Control = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
function isControl(el:EventTarget|null):el is Control {
  return el instanceof HTMLInputElement || el instanceof HTMLSelectElement || el instanceof HTMLTextAreaElement;
}
function problem(el:Control) {
  return fieldProblem(el.name,el.value,el.validity,el.required,"minLength" in el?el.minLength:-1,"maxLength" in el?el.maxLength:-1);
}
const Fields=createContext({prefix:"",errors:{} as Record<string,string>});

export function ValidatedForm({children,...props}:ComponentProps<"form">) {
  const prefix=useId();
  const [errors,setErrors]=useState<Record<string,string>>({});
  function update(el:Control) {setErrors(previous=>({...previous,[el.name]:problem(el)}))}
  return <Fields.Provider value={{prefix,errors}}><form {...props} noValidate
    onBlur={event=>{if(isControl(event.target)&&event.target.name)update(event.target)}}
    onChange={event=>{if(isControl(event.target)&&errors[event.target.name])update(event.target)}}
    onSubmitCapture={event=>{
      const issues:Record<string,string>={};
      let first:Control|undefined;
      for(const el of event.currentTarget.elements) {
        if(!isControl(el)||!el.name||!el.willValidate) continue;
        const issue=problem(el);
        if(issue){issues[el.name]=issue;first??=el}
      }
      setErrors(issues);
      if(first){event.preventDefault();event.stopPropagation();toast.error("Check the highlighted fields.",{id:prefix+"-invalid"});first.focus()}
    }}>{children}</form></Fields.Provider>;
}

export function Field({name,children,hint}:{name:string;hint?:string;children:(attrs:{"aria-invalid":boolean|undefined;"aria-describedby":string|undefined})=>ReactNode}) {
  const {prefix,errors}=useContext(Fields);
  const error=errors[name];
  const id=prefix+"-"+name+"-error";
  return <>{children({"aria-invalid":error?true:undefined,"aria-describedby":[hint,error?id:undefined].filter(Boolean).join(" ")||undefined})}
    {error&&<small id={id} className="field-error">{error}</small>}</>;
}
