"use client";
import {toast} from "sonner";
import {Field,ValidatedForm} from "./ui/validated-form";
import {useState,useTransition, type FormEvent} from "react";
import {Dialog,ConfirmDialog} from "./ui/dialog";
import {Button,Input,Select,Textarea} from "./ui/primitives";
import {deleteItem, saveProject, saveTask} from "@/app/dashboard/actions";
import {statuses, priorities, type Project, type Task} from "@/lib/tasks";

export type Editor = (
  | {kind:"project"; project?:Project; taskCount?:number}
  | {kind:"task"; task?:Task; project?:string}) & {deleteOnly?:boolean};

export function WorkspaceEditor({editor,projects,close}:{editor:Editor;projects:Project[];close:()=>void}) {
  const [error,setError]=useState("");
  const [busy,startTransition]=useTransition();
  const [confirming,setConfirming]=useState(Boolean(editor.deleteOnly));


  const project=editor.kind==="project"?editor.project:undefined;
  const task=editor.kind==="task"?editor.task:undefined;
  const item=project??task;
  const label=project?.name??task?.title;
  const title=editor.kind==="project"
    ? project?"Rename project":"New project" : task?"Edit task":"New task";

  function mutate(form?:FormData) {
    if(busy) return;
    setError("");
    startTransition(async()=>{
    try {
      const issue=form ? (editor.kind==="project" ? await saveProject(form) : await saveTask(form))
        : item ? await deleteItem(editor.kind,item.id) : "Select an item to delete.";
      if(issue){setError(issue);toast.error(issue)}
      else {toast.success((editor.kind==="task"?"Task":"Project")+(form?(item?" updated.":" created."):" deleted."));close()}
    } catch {
      const message="Could not confirm the change. Check your connection and refresh before retrying.";
      setError(message);toast.error(message);
    }
    });
  }

  function submit(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void mutate(new FormData(event.currentTarget));
  }
  const confirmation=confirming && item && <ConfirmDialog title={"Delete "+editor.kind+"?"} confirmLabel={"Delete "+editor.kind} busy={busy} error={error}
    onConfirm={()=>mutate()} onDismiss={()=>{if(editor.deleteOnly)close();else{setConfirming(false);setError("")}}}>
    Permanently delete <strong>{label}</strong>? {editor.kind==="project"&&"All tasks in this project will also be deleted (currently "+editor.taskCount+"). "}This cannot be undone.
  </ConfirmDialog>;
  if(editor.deleteOnly)return confirmation;
  return <Dialog title={title} onDismiss={close} busy={busy}>
    <ValidatedForm onSubmit={submit} aria-busy={busy}>
      {item&&<input type="hidden" name="id" value={item.id}/>}
      <fieldset disabled={busy} className="editor-fields">
        <label>{editor.kind==="project"?"Project name":"Task title"}<Field name={editor.kind==="project"?"name":"title"}>{attrs=><Input {...attrs} required name={editor.kind==="project"?"name":"title"} maxLength={editor.kind==="project"?120:180} defaultValue={label}/>}</Field></label>
        {editor.kind==="task"&&<>
          {!task&&<label>Project<Field name="project">{attrs=><Select {...attrs} name="project" required defaultValue={editor.project}>{projects.map(p=><option value={p.id} key={p.id}>{p.name}</option>)}</Select>}</Field></label>}
          <label>Description (optional)<Field name="description">{attrs=><Textarea {...attrs} name="description" rows={3} maxLength={4000} defaultValue={task?.description}/>}</Field></label>
          <div className="field-grid"><label>Status<Field name="status">{attrs=><Select {...attrs} name="status" defaultValue={task?.status}>{statuses.map(s=><option key={s}>{s}</option>)}</Select>}</Field></label>
          <label>Priority<Field name="priority">{attrs=><Select {...attrs} name="priority" defaultValue={task?.priority??"Medium"}>{priorities.map(p=><option key={p}>{p}</option>)}</Select>}</Field></label></div>
          <label>Due date (optional)<Field name="deadline">{attrs=><Input {...attrs} type="date" name="deadline" defaultValue={task?.deadline??""}/>}</Field></label>
        </>}
      </fieldset>

      {error&&!confirming&&<p role="alert" className="notice">{error}</p>}
      <div className="dialog-actions">
        {item&&<button type="button" className="delete-link" disabled={busy} onClick={()=>{setError("");setConfirming(true)}}>Delete {editor.kind}</button>}
        <Button variant="secondary" disabled={busy} onClick={close}>Cancel</Button>
        <Button type="submit" loading={busy}>{item?"Save changes":"Create "+editor.kind}</Button>
      </div>
    </ValidatedForm>
    {confirmation}
  </Dialog>;
}