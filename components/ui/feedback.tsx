"use client";
import {useEffect} from "react";
import {useTheme} from "next-themes";
import {Toaster,toast} from "sonner";

export function FeedbackHost() {
  const {resolvedTheme}=useTheme();
  return <Toaster theme={resolvedTheme==="light"?"light":"dark"} position="bottom-right" closeButton duration={5000} toastOptions={{className:"feedback-toast"}}/>;
}

export function ErrorFeedback({message}:{message:string}) {
  useEffect(()=>{toast.error(message,{id:"error-"+message})},[message]);
  return <p className="notice" role="alert">{message}</p>;
}

export function ProfileSavedFeedback() {
  useEffect(()=>{
    const url=new URL(window.location.href);
    if(url.searchParams.get("message")!=="name-updated") return;
    toast.success("Name updated.",{id:"profile-saved"});
    url.searchParams.delete("message");
    window.history.replaceState(window.history.state,"",url);
  },[]);
  return null;
}
