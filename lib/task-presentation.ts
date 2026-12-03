import type {Task} from "./tasks";

export type SortKey="title"|"priority"|"deadline";
export function sortTasks(tasks:Task[],key:SortKey,descending:boolean) {
  const rank={High:0,Medium:1,Low:2};
  return [...tasks].sort((a,b)=>{
    if(key==="deadline" && (!a.deadline || !b.deadline)) return Number(!a.deadline)-Number(!b.deadline);
    const order=key==="priority"?rank[a.priority]-rank[b.priority]:String(a[key]).localeCompare(String(b[key]));
    return (descending?-order:order)||a.title.localeCompare(b.title);
  });
}
export function weeklyCompletions(tasks:Task[],today:string) {
  const pivot=new Date(today+"T12:00:00");
  return Array.from({length:7},(_,i)=>{
    const start=new Date(pivot);start.setDate(start.getDate()-6+i);start.setHours(0,0,0,0);
    const end=new Date(start);end.setDate(end.getDate()+1);
    const count=tasks.filter(t=>{
      if(t.status!=="Completed"||!t.completed_at)return false;
      const time=Date.parse(t.completed_at);
      return time>=start.getTime()&&time<end.getTime();
    }).length;
    return {label:start.toLocaleDateString("en",{weekday:"short"}),count};
  });
}
export function passwordHint(value:string) {
  if(!value) return "Use at least 8 characters.";
  if(value.length<8) return "Too short. Use at least 8 characters.";
  if(value.length<14) return "Meets the minimum. A longer passphrase is stronger.";
  return "Good length. Use a unique passphrase.";
}