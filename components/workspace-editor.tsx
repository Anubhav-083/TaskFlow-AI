"use client";
import {toast} from "sonner";
import {Field,ValidatedForm} from "./ui/validated-form";
import {useState,useTransition, type FormEvent} from "react";
import {Dialog,ConfirmDialog} from "./ui/dialog";
import {Button,Input,Select,Textarea} from "./ui/primitives";
import {deleteItem, saveProject, saveTask} from "@/app/dashboard/actions";
import {aiFailureMessage} from "@/lib/ai-messages";
import type {parseQuickTask} from "@/lib/ai-workflows";
import {statuses, priorities, type Project, type Task} from "@/lib/tasks";

export type Editor = (
  | {kind:"project"; project?:Project; taskCount?:number}
  | {kind:"task"; task?:Task; project?:string}) & {deleteOnly?:boolean};

export function WorkspaceEditor({editor,projects,close,previewPrompt}:{editor:Editor;projects:Project[];close:()=>void;previewPrompt?:()=>void}) {
  const [error,setError]=useState("");
  const [busy,startTransition]=useTransition();
  const [confirming,setConfirming]=useState(Boolean(editor.deleteOnly));
  const [description,setDescription]=useState("");
  const [itemDescription, setItemDescription] = useState(
    (editor.kind === "project" ? editor.project?.description : editor.task?.description) ?? "");
  const descriptionLimit = editor.kind === "project" ? 500 : 4000;
  const [filling,startFill]=useTransition();
  const [fillStatus,setFillStatus]=useState("");

  function fill(form: HTMLFormElement | null) {
    if (previewPrompt) return previewPrompt();
    if (!form || filling || !description.trim()) return;
    setFillStatus("");
    startFill(async () => {
      const unavailable = aiFailureMessage();
      try {
        const response = await fetch("/api/ai/quick-add", {
          method: "POST", headers: {"Content-Type": "application/json"},
          body: JSON.stringify({text: description}),
        });
        const result: Awaited<ReturnType<typeof parseQuickTask>> = await response.json();
        if (!result.draft) {
          const message = aiFailureMessage(result.error);
          setFillStatus(message);
          toast.error(message);
          return;
        }
        const {title, priority, dueDate, projectName} = result.draft;
        setItemDescription(result.draft.description);
        const project = projects.find(item => item.name === projectName);
        for (const [name, value] of Object.entries({title, priority, deadline: dueDate ?? "", project: project?.id ?? ""})) {
          const control = form.elements.namedItem(name);
          if (control instanceof HTMLInputElement || control instanceof HTMLSelectElement) {
            control.value = value;
            control.dispatchEvent(new Event("input", {bubbles: true}));
          }
        }
        setFillStatus("Fields filled. Review your task before creating it.");
      } catch {
        setFillStatus(unavailable);
        toast.error(unavailable);
      }
    });
  }

  const project=editor.kind==="project"?editor.project:undefined;
  const task=editor.kind==="task"?editor.task:undefined;
  const item=project??task;
  const label=project?.name??task?.title;
  const title=editor.kind==="project"
    ? project?"Edit project":"New project" : task?"Edit task":"New task";

  function mutate(form?:FormData) {
    if(previewPrompt) return previewPrompt();
    if(busy) return;
    setError("");
    startTransition(async()=>{
    try {
      const issue=form ? (editor.kind==="project" ? await saveProject(form) : await saveTask(form))
        : item ? await deleteItem(editor.kind,item.id) : "Select an item to delete.";
      if(typeof issue === "string"){setError(issue);toast.error(issue)}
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
  return <Dialog title={title} onDismiss={close} busy={busy || filling}>
    <ValidatedForm onSubmit={submit} aria-busy={busy || filling}>
      {item&&<input type="hidden" name="id" value={item.id}/>}
      <fieldset disabled={busy || filling} className="editor-fields">
        {editor.kind==="task" && !task && <div className="quick-add">
          <label>Describe your task (optional)<Textarea rows={2} maxLength={300} value={description}
            onChange={event=>setDescription(event.target.value)}/></label>
          <Button variant="secondary" size="sm" loading={filling} disabled={!previewPrompt && !description.trim()}
            onClick={event=>fill(event.currentTarget.form)}>Fill with AI</Button>
          <span className="sr-only" role="status" aria-live="polite">{filling ? "Filling task fields" : fillStatus}</span>
        </div>}
        <label>{editor.kind==="project"?"Project name":"Task title"}<Field name={editor.kind==="project"?"name":"title"}>{attrs=><Input {...attrs} required name={editor.kind==="project"?"name":"title"} maxLength={editor.kind==="project"?120:180} defaultValue={label}/>}</Field></label>
        <label>Description (optional)<Field name="description" hint="description-count">{attrs=><Textarea {...attrs}
          name="description" rows={3} maxLength={descriptionLimit} value={itemDescription}
          onChange={event => setItemDescription(event.target.value)}/>}</Field>
          <small id="description-count">{itemDescription.length} / {descriptionLimit} characters</small>
        </label>
        {editor.kind==="task"&&<>
          {!task&&<label>Project<Field name="project">{attrs=><Select {...attrs} name="project" required defaultValue={editor.project ?? projects[0]?.id}><option value="">Choose a project</option>{projects.map(p=><option value={p.id} key={p.id}>{p.name}</option>)}</Select>}</Field></label>}
          <div className="field-grid"><label>Status<Field name="status">{attrs=><Select {...attrs} name="status" defaultValue={task?.status}>{statuses.map(s=><option key={s}>{s}</option>)}</Select>}</Field></label>
          <label>Priority<Field name="priority">{attrs=><Select {...attrs} name="priority" defaultValue={task?.priority??"Medium"}>{priorities.map(p=><option key={p}>{p}</option>)}</Select>}</Field></label></div>
          <label>Due date (optional)<Field name="deadline">{attrs=><Input {...attrs} type="date" name="deadline" defaultValue={task?.deadline??""}/>}</Field></label>
        </>}
      </fieldset>

      {error&&!confirming&&<p role="alert" className="notice">{error}</p>}
      <div className="dialog-actions">
        {item&&<button type="button" className="delete-link" disabled={busy} onClick={()=>{setError("");setConfirming(true)}}>Delete {editor.kind}</button>}
        <Button variant="secondary" disabled={busy || filling} onClick={close}>Cancel</Button>
        <Button type="submit" disabled={filling} loading={busy}>{item?"Save changes":"Create "+editor.kind}</Button>
      </div>
    </ValidatedForm>
    {confirmation}
  </Dialog>;
}
