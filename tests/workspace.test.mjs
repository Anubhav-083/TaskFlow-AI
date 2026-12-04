import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {PGlite} from "@electric-sql/pglite";
import {taskFields,validId} from "../lib/tasks.ts";

test("validate editable task fields, IDs, and actual calendar dates", () => {
  const form = new FormData();
  for (const [key,value] of Object.entries({title:" Plan ",description:" Notes ",status:"Todo",priority:"High",deadline:"2028-02-29"})) {
    form.set(key,value);
  }
  assert.deepEqual(taskFields(form).values, {title:"Plan",description:"Notes",status:"Todo",priority:"High",deadline:"2028-02-29"});
  for (const [key,value] of [["deadline","2027-02-29"],["deadline","2026-04-31"],["title"," "],["description","x".repeat(4001)],["status","Done"],["priority","Urgent"]]) {
    const previous=form.get(key); form.set(key,value);
    assert.ok(taskFields(form).error,key); form.set(key,previous);
  }
  form.set("deadline","");assert.equal(taskFields(form).values.deadline,null);
  assert.ok(validId("677bf36c-48fd-476e-8bc8-5e0406170c4b"));
  assert.equal(validId("not-a-uuid"),false);
});

test("migrations preserve old records and enforce owner-only project and task CRUD", async () => {
  const db=new PGlite();
  const owner="10000000-0000-4000-8000-000000000001";
  const other="10000000-0000-4000-8000-000000000002";
  const migrate=async file=>db.exec(await readFile(new URL("../supabase/migrations/"+file,import.meta.url),"utf8"));
  const query=(sql,params=[])=>db.query(sql,params);
  const login=id=>query("select set_config('request.jwt.claim.sub',$1,false)",[id]);
  try {
    // Supply the roles and authenticated identity normally provided by Supabase.
    await db.exec(`create role anon; create role authenticated;
      create schema auth; create table auth.users(id uuid primary key);
      create function auth.uid() returns uuid language sql stable as
        'select nullif(current_setting(''request.jwt.claim.sub'',true),'''')::uuid';
      grant usage on schema auth,public to authenticated;`);
    await query("insert into auth.users values ($1),($2)",[owner,other]);
    await migrate("001_workspace.sql");
    await db.exec("set role authenticated");
    await login(owner);
    const project=(await query("insert into projects(name) values ('First') returning id")).rows[0].id;
    const task=(await query("insert into tasks(project_id,title) values ($1,'Draft') returning id",[project])).rows[0].id;
    await db.exec("reset role");
    await migrate("002_workspace_crud.sql");
    await migrate("003_task_completion_time.sql");
    await migrate("004_rls_hardening.sql");
    await db.exec("set role authenticated");
    assert.equal((await query("select description from tasks where id=$1",[task])).rows[0].description,"");
    await query("update projects set name=$1 where id=$2",["Renamed",project]);
    await query("update tasks set title=$1, description=$2, priority=$3, deadline=$4,status=$5 where id=$6",
      ["Ship","Review checklist","High","2027-02-15","Completed",task]);
    assert.deepEqual((await query("select title,description,priority,deadline::text,status from tasks where id=$1",[task])).rows[0],
      {title:"Ship",description:"Review checklist",priority:"High",deadline:"2027-02-15",status:"Completed"});
    assert.equal((await query("select name from projects where id=$1",[project])).rows[0].name,"Renamed");
    const timestamp = async () => (await query("select completed_at::text as stamp from tasks where id=$1",[task])).rows[0].stamp;
    const completedAt=await timestamp();
    assert.ok(completedAt);
    await query("update tasks set priority='Medium' where id=$1",[task]);
    assert.equal(await timestamp(),completedAt);
    await query("update tasks set status='In Progress' where id=$1",[task]);
    assert.equal(await timestamp(),null);
    await query("update tasks set status='Completed' where id=$1",[task]);
    assert.ok(await timestamp());
    await login(other);
    assert.equal((await query("select id from tasks")).rows.length,0);
    assert.equal((await query("select id from projects")).rows.length,0);
    await assert.rejects(query("insert into tasks(project_id,title) values ($1,'Foreign')",[project]),{code:"42501"});
    await assert.rejects(query("insert into projects(name,owner_id) values ('Foreign',$1)",[owner]),{code:"42501"});
    for (const [sql,id] of [
      ["update projects set name='Changed' where id=$1 returning id",project],
      ["delete from projects where id=$1 returning id",project],
      ["update tasks set status='Todo' where id=$1 returning id",task],
      ["delete from tasks where id=$1 returning id",task]
    ]) assert.equal((await query(sql,[id])).rows.length,0);
    const independent=(await query("insert into projects(name) values ('Other') returning id")).rows[0].id;
    const ownTask=(await query("insert into tasks(project_id,title) values ($1,'Own task') returning id",[independent])).rows[0].id;
    await assert.rejects(query("update tasks set project_id=$1 where id=$2",[project,ownTask]),{code:"42501"});
    assert.deepEqual((await query("select project_id from tasks where id=$1",[ownTask])).rows,[{project_id:independent}]);
    await assert.rejects(query("insert into projects(name,created_at) values ('Backdated',now())"),{code:"42501"});
    await assert.rejects(query("insert into tasks(project_id,title,completed_at) values ($1,'Stamped',now())",[independent]),{code:"42501"});
    await login(owner);
    const extra=(await query("insert into tasks(project_id,title) values ($1,'Second') returning id",[project])).rows[0].id;
    assert.deepEqual((await query("select count(*)::int as total,count(*) filter(where status='Completed')::int as completed from tasks")).rows[0],
      {total:2,completed:1});
    assert.equal((await query("delete from tasks where id=$1 returning id",[extra])).rows.length,1);
    assert.equal((await query("delete from projects where id=$1 returning id",[project])).rows.length,1);
    assert.equal((await query("select id from tasks")).rows.length,0);
    await login(other);
    assert.deepEqual((await query("select id from projects")).rows,[{id:independent}]);
  } finally {await db.close()}
});
