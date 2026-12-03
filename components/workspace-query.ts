"use client";
import {useSyncExternalStore} from "react";
const subscribe=(notify:()=>void)=>{window.addEventListener("popstate",notify);window.addEventListener("workspace-query",notify);return ()=>{window.removeEventListener("popstate",notify);window.removeEventListener("workspace-query",notify)}};
export function useWorkspaceQuery() {
 const search=useSyncExternalStore(subscribe,()=>window.location.search,()=>"");
 function update(values:Record<string,string>,push=false) {
   const url=new URL(window.location.href);
   for(const [key,value] of Object.entries(values)){if(value)url.searchParams.set(key,value);else url.searchParams.delete(key)}
   window.history[push?"pushState":"replaceState"](null,"",url);
   window.dispatchEvent(new Event("workspace-query"));
 }
 return {params:new URLSearchParams(search),update};
}