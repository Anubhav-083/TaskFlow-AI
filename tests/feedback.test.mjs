import {test} from "node:test";
import assert from "node:assert/strict";
import {fieldProblem} from "../lib/field-feedback.ts";
import {applyTaskStatus} from "../lib/optimistic-tasks.ts";

const valid={badInput:false,typeMismatch:false,patternMismatch:false};
test("form feedback respects field rules and leaves login passwords intact",()=>{
  assert.match(fieldProblem("name","   ",valid,true,-1,120),/project name/);
  assert.match(fieldProblem("title","",valid,true,-1,180),/task title/);
  assert.match(fieldProblem("email","bad",{...valid,typeMismatch:true},true,-1,-1),/name@example/);
  assert.match(fieldProblem("password","short",valid,true,8,-1),/8/);
  assert.equal(fieldProblem("password"," short ",valid,true,1,-1),"");
  assert.match(fieldProblem("description","long",valid,false,-1,3),/3/);
  assert.match(fieldProblem("deadline","",{...valid,badInput:true},false,-1,-1),/date/);
  assert.equal(fieldProblem("deadline","",valid,false,-1,-1),"");
});

test("optimistic completion preserves the server snapshot for rollback and composes by task ID",()=>{
  const base=[{id:"1",status:"Todo"},{id:"2",status:"In Progress"}];
  const preview=applyTaskStatus(base,{id:"1",status:"Completed"});
  assert.equal(base[0].status,"Todo");
  assert.equal(preview[0].status,"Completed");
  assert.equal(preview[1],base[1]);
  assert.equal(applyTaskStatus(preview,{id:"1",status:"Todo"})[0].status,"Todo");
  assert.equal(applyTaskStatus(preview,{id:"1",status:"Completed"})[0],preview[0]);
  assert.deepEqual(applyTaskStatus(preview,{id:"2",status:"Completed"}).map(t=>t.status),["Completed","Completed"]);
});
