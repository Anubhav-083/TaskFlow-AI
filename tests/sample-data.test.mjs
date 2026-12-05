import test from "node:test";
import assert from "node:assert/strict";
import {createSampleData, sampleColumn, sampleProjects} from "../lib/sample-data.ts";
import {weeklyCompletions} from "../lib/task-presentation.ts";
import {guardWorkspaceAction} from "../lib/workspace-action.ts";

test("sample columns partition six tasks across the sample projects", () => {
  const {today, tasks: sampleTasks} = createSampleData(new Date("2024-02-28T23:59:59Z"));
  assert.equal(today, "2024-02-28");
  assert.deepEqual(sampleTasks.map(task => task.deadline), ["2024-02-26", "2024-03-02", today, "2024-02-29", "2024-03-05", "2024-02-23"]);
  assert.deepEqual(weeklyCompletions(sampleTasks, today).map(day => day.count), [0, 1, 0, 0, 0, 1, 0]);
  assert.deepEqual(createSampleData(new Date(today)), {today, tasks: sampleTasks});
  const columns = ["Todo", "In Progress", "Completed"].map(status => sampleColumn(sampleTasks, status));
  assert.deepEqual(columns.map(tasks => tasks.length), [2, 2, 2]);
  assert.equal(new Set(columns.flat().map(task => task.id)).size, sampleTasks.length);
  assert.ok(sampleTasks.every(task => sampleProjects.some(project => project.id === task.project_id)));
});

test("demo mutations only open the signup prompt", t => {
  const serverAction = t.mock.fn();
  const prompt = t.mock.fn();
  guardWorkspaceAction(true, prompt, serverAction)("copy", "Completed");
  assert.equal(prompt.mock.callCount(), 1);
  assert.equal(serverAction.mock.callCount(), 0);
  guardWorkspaceAction(false, prompt, serverAction)("copy", "Completed");
  assert.deepEqual(serverAction.mock.calls[0].arguments, ["copy", "Completed"]);
});

test("preview tasks have short topics and descriptions and every project has a description", () => {
  const {tasks} = createSampleData(new Date("2024-02-28"));
  for (const task of tasks) {
    assert.ok(task.title.trim().length > 0 && task.title.length <= 40);
    assert.ok(task.title.split(/\s+/).length <= 3);
    assert.ok(task.description.trim().length > 0 && task.description.length <= 300);
  }
  assert.ok(sampleProjects.every(project => project.description.trim().length > 0 && project.description.length <= 500));
});
