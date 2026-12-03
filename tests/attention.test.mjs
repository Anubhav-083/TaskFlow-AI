import test from "node:test";
import assert from "node:assert/strict";
import {attentionGroups,localDate} from "../lib/attention.ts";

test("attention uses unfinished dated tasks and prioritizes urgent work",()=>{
  const row=(title,deadline,priority="Medium",status="Todo")=>({title,deadline,priority,status});
  const tasks=[row("old","2026-12-01"),row("urgent","2026-12-01","High"),row("today","2026-12-02"),row("finished","2026-11-30","High","Completed"),row("undated",null)];
  const result=attentionGroups(tasks,"2026-12-02");
  assert.deepEqual(result.overdue.map(t=>t.title),["urgent","old"]);
  assert.deepEqual(result.dueToday.map(t=>t.title),["today"]);
  assert.equal(result.next,undefined);
});

test("the fallback is the nearest future date; an empty workspace has no next task",()=>{
 const tasks=["2026-12-15","2026-12-04"].map(deadline=>({deadline,title:deadline,status:"In Progress",priority:"Low"}));
 assert.equal(attentionGroups(tasks,"2026-12-02").next.deadline,"2026-12-04");
 assert.deepEqual(attentionGroups([],"2026-12-02"),{overdue:[],dueToday:[],upcoming:[],next:undefined});
 assert.equal(localDate(new Date(2026,11,2,0,1)),"2026-12-02");
});
