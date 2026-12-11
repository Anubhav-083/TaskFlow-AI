"use client";

import {useState, useTransition, type FormEvent} from "react";
import {toast} from "sonner";
import {aiFailureMessage} from "@/lib/ai-messages";
import {planProject} from "@/app/dashboard/quick-task";
import {saveProject, saveTask} from "@/app/dashboard/actions";
import type {PlannerOptions} from "@/lib/planner";
import type {ProjectPlan} from "@/lib/ai";
import {priorities} from "@/lib/tasks";
import {Dialog} from "./ui/dialog";
import {Button, Input, Select, Textarea} from "./ui/primitives";

type Row = Omit<ProjectPlan["tasks"][number], "dueDate"> & {dueDate: string | null; key: number; included: boolean};

export function ProjectPlanner({close}: {close: () => void}) {
  const [goal, setGoal] = useState("");
  const [topics, setTopics] = useState("");
  const [level, setLevel] = useState<PlannerOptions["level"]>();
  const [hours, setHours] = useState("");
  const [deadline, setDeadline] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [rows, setRows] = useState<Row[]>([]);
  const [projectId, setProjectId] = useState("");
  const [uncertain, setUncertain] = useState(false);
  const [message, setMessage] = useState("");
  const [busy, start] = useTransition();
  const selected = rows.filter(row => row.included);

  function change(key: number, fields: Partial<Row>) {
    setRows(previous => previous.map(row => row.key === key ? {...row, ...fields} : row));
  }

  function generate(event: FormEvent) {
    event.preventDefault();
    if (busy || !goal.trim()) return;
    setMessage("");
    start(async () => {
      const failure = aiFailureMessage();
      try {
        const result = await planProject(goal, {
          topics: topics.trim() || undefined, level, hoursPerWeek: hours ? Number(hours) : undefined, deadline: deadline.trim() || undefined,
        });
        if (!result.plan) {
          setMessage(aiFailureMessage(result.error));
          return;
        }
        setName(result.plan.projectName);
        setDescription(result.plan.projectDescription);
        setRows(result.plan.tasks.map((task, key) => ({...task, key, included: true})));
        setMessage("Plan ready. Review the project name and suggested tasks.");
      } catch {
        setMessage(failure);
      }
    });
  }

  function create(event: FormEvent) {
    event.preventDefault();
    if (busy || uncertain || !selected.length) return;
    setMessage("");
    start(async () => {
      try {
        let id = projectId;
        if (!id) {
          const form = new FormData();
          form.set("name", name);
          form.set("description", description);
          const result = await saveProject(form, true);
          if (typeof result === "string") {setMessage(result); return;}
          if (!result) throw new Error("Missing project ID");
          id = result.id;
          setProjectId(id);
        }
        const forms = selected.map(row => {
          const form = new FormData();
          form.set("project", id);
          form.set("title", row.title);
          form.set("description", row.description);
          form.set("priority", row.priority);
          form.set("deadline", row.dueDate ?? "");
          form.set("status", "Todo");
          return form;
        });
        const issue = await saveTask(forms);
        if (issue) {setMessage("Project created. " + issue); return;}
        toast.success("Project and tasks created.");
        close();
      } catch {
        setUncertain(true);
        setMessage("The connection was interrupted. Close this dialog and check your project and tasks before retrying.");
      }
    });
  }

  return <Dialog title="Let AI plan a project" onDismiss={close} busy={busy}>
    {rows.length === 0 && !projectId ? <form onSubmit={generate}>
      <label>Project goal<Textarea required maxLength={500} rows={3} value={goal} disabled={busy}
        onChange={event => setGoal(event.target.value)}/></label>
      <label>Syllabus or topics (optional, paste your list)<Textarea rows={4} maxLength={1500} value={topics}
        disabled={busy} aria-describedby="planner-topics-count" onChange={event => setTopics(event.target.value)}/></label>
      <small id="planner-topics-count">{topics.length} / 1500 characters</small>
      <label>Your level (optional)<Select value={level ?? ""} disabled={busy}
        onChange={event => setLevel(event.target.value as PlannerOptions["level"] || undefined)}>
        <option value="">Choose a level</option>
        {["Beginner", "Intermediate", "Advanced"].map(value => <option key={value}>{value}</option>)}
      </Select></label>
      <label>Hours per week (optional)<Input type="number" min={1} max={80} step="any" value={hours}
        disabled={busy} onChange={event => setHours(event.target.value)}/></label>
      <label>Deadline or duration (optional)<Input value={deadline} maxLength={50} placeholder="e.g. 2 months"
        disabled={busy} onChange={event => setDeadline(event.target.value)}/></label>
      <div className="dialog-actions"><Button type="submit" disabled={!goal.trim()} loading={busy}>Generate</Button></div>
    </form> : <form onSubmit={create}>
      <fieldset className="editor-fields plan-fields" disabled={busy || uncertain}>
        <label>Project name<Input value={name} maxLength={120} required readOnly={!!projectId}
          onChange={event => setName(event.target.value)}/></label>
        <label>Project description<Textarea rows={2} maxLength={500} readOnly={!!projectId} value={description}
          onChange={event => setDescription(event.target.value)}/></label>
        <p>AI can make mistakes. Review each suggestion and choose which tasks to create.</p>
        {rows.map(row => <fieldset key={row.key} className="editor-fields plan-task">
          <legend>Task {row.key + 1}</legend>
          <label className="plan-include"><input type="checkbox" checked={row.included}
            onChange={event => change(row.key, {included: event.target.checked})}/> Include task</label>
          <label>Title (1 to 3 words)<Input required pattern={String.raw`\s*\S+(\s+\S+){0,2}\s*`} disabled={!row.included} maxLength={40} value={row.title}
            onChange={event => change(row.key, {title: event.target.value})}/></label>
          <label>Description<Textarea required disabled={!row.included} rows={3} maxLength={300} value={row.description}
            onChange={event => change(row.key, {description: event.target.value})}/></label>
          <div className="field-grid"><label>Priority<Select disabled={!row.included} value={row.priority}
            onChange={event => change(row.key, {priority: event.target.value as Row["priority"]})}>
            {priorities.map(priority => <option key={priority}>{priority}</option>)}</Select></label>
          <label>Due date<Input type="date" disabled={!row.included} value={row.dueDate ?? ""}
            onChange={event => change(row.key, {dueDate: event.target.value || null})}/></label></div>
        </fieldset>)}
      </fieldset>
      <div className="dialog-actions"><Button type="submit" loading={busy} disabled={uncertain || !name.trim() ||
        !selected.length || selected.some(row => !row.title.trim() || !row.description.trim())}>{projectId ? "Retry creating tasks" : "Create project and tasks"}</Button></div>
    </form>}
    <p role="status" aria-live="polite">{busy ? (rows.length || projectId ? "Creating project and tasks…" : "Generating plan…") : message}</p>
  </Dialog>;
}
