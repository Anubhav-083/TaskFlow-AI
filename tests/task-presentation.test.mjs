import test from "node:test";
import assert from "node:assert/strict";
import {sortTasks,weeklyCompletions,passwordHint} from "../lib/task-presentation.ts";
test("task sorting orders priorities, dates and titles without mutating input",()=>{
 const rows=[{title:"B",priority:"Low",deadline:null},{title:"A",priority:"High",deadline:"2026-12-03"},{title:"C",priority:"Medium",deadline:"2026-12-06"}];
 for(const [key,desc,expected] of [["priority",false,"ACB"],["priority",true,"BCA"],["deadline",true,"CAB"],["title",false,"ABC"]]){
  assert.equal(sortTasks(rows,key,desc).map(t=>t.title).join(""),expected);
 }
 assert.equal(rows[0].title,"B");
});
test("chart includes only known local completion dates within the displayed week",()=>{
 const dates=[null,new Date(2026,10,26,12),new Date(2026,10,27,12),new Date(2026,11,3,12)];
 const tasks=dates.map(d=>({status:"Completed",completed_at:d?.toISOString()}));
 tasks.push({status:"Todo",completed_at:dates[3].toISOString()});
 assert.deepEqual(weeklyCompletions(tasks,"2026-12-03").map(d=>d.count),[1,0,0,0,0,0,1]);
});
test("signup strength guidance distinguishes minimum length and longer passphrases",()=>{
 assert.match(passwordHint("abc"),/Too short/);assert.match(passwordHint("12345678"),/minimum/);
 assert.match(passwordHint("a long passphrase"),/Good length/);
});