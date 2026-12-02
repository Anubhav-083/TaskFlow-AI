"use client";
import {useEffect, useRef, useState, type FormEvent} from "react";
import {X} from "lucide-react";
import {deleteItem, saveProject, saveTask} from "@/app/dashboard/actions";
import {statuses, priorities, type Project, type Task} from "@/lib/tasks";

export type Editor =
  | {kind:"project"; project?:Project; taskCount?:number}
  | {kind:"task"; task?:Task; project?:string};

export function WorkspaceEditor({editor,projects,close}:{editor:Editor;projects:Project[];close:()=>void}) {
  const [error,setError]=useState("");
  const [busy,setBusy]=useState(false);
  const [confirming,setConfirming]=useState(false);
  const dialog=useRef<HTMLDialogElement>(null);
  const cancelDelete=useRef<HTMLButtonElement>(null);
  useEffect(()=>{const el=dialog.current!;el.showModal();return ()=>el.close()},[]);
  useEffect(()=>{if(confirming) cancelDelete.current?.focus()},[confirming]);

  const project=editor.kind==="project"?editor.project:undefined;
  const task=editor.kind==="task"?editor.task:undefined;
  const item=project??task;
  const label=project?.name??task?.title;
  const title=confirming?"Delete "+editor.kind+"?":editor.kind==="project"
    ? project?"Rename project":"New project" : task?"Edit task":"New task";

  async function submit(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if(busy) return;
    const form=new FormData(event.currentTarget);
    setError("");
    setBusy(true);
    try {
      const issue=confirming&&item ? await deleteItem(editor.kind,item.id)
        : editor.kind==="project" ? await saveProject(form) : await saveTask(form);
      if(issue) setError(issue);
      else close();
    } catch {
      setError("Could not confirm the change. Check your connection and refresh before retrying.");
    } finally {setBusy(false)}
  }

  return <dialog ref={dialog} className="work-dialog" aria-labelledby="editor-title"
    onCancel={event=>{event.preventDefault();if(!busy)close()}}>
    <div className="section-head"><h2 id="editor-title">{title}</h2><button className="icon-btn" disabled={busy} onClick={close} aria-label="Close editor"><X/></button></div>
    <form onSubmit={submit} aria-busy={busy}>
      {item&&<input type="hidden" name="id" value={item.id}/>}
      <fieldset hidden={confirming} disabled={busy||confirming} className="editor-fields">
        <label>{editor.kind==="project"?"Project name":"Task title"}<input autoFocus required name={editor.kind==="project"?"name":"title"} maxLength={editor.kind==="project"?120:180} defaultValue={label}/></label>
        {editor.kind==="task"&&<>
          {!task&&<label>Project<select name="project" required defaultValue={editor.project}>{projects.map(p=><option value={p.id} key={p.id}>{p.name}</option>)}</select></label>}
          <label>Description (optional)<textarea name="description" rows={3} maxLength={4000} defaultValue={task?.description}/></label>
          <div className="field-grid"><label>Status<select name="status" defaultValue={task?.status}>{statuses.map(s=><option key={s}>{s}</option>)}</select></label>
          <label>Priority<select name="priority" defaultValue={task?.priority??"Medium"}>{priorities.map(p=><option key={p}>{p}</option>)}</select></label></div>
          <label>Due date (optional)<input type="date" name="deadline" defaultValue={task?.deadline??""}/></label>
        </>}
      </fieldset>
      {confirming&&<p className="delete-message">Permanently delete <strong>{label}</strong>? {editor.kind==="project"&&"All tasks in this project will also be deleted (currently "+editor.taskCount+"). "}This cannot be undone.</p>}
      {error&&<p role="alert" className="notice">{error}</p>}
      <div className="dialog-actions">
        {item&&!confirming&&<button type="button" className="delete-link" disabled={busy} onClick={()=>{setError("");setConfirming(true)}}>Delete {editor.kind}</button>}
        <button ref={cancelDelete} type="button" className="btn light" disabled={busy} onClick={()=>{if(confirming){setConfirming(false);setError("")}else close()}}>Cancel</button>
        <button className={"btn"+(confirming?" danger":"")} disabled={busy}>{busy?confirming?"Deleting…":"Saving…":confirming?"Delete "+editor.kind:item?"Save changes":"Create "+editor.kind}</button>
      </div>
    </form>
  </dialog>;
}