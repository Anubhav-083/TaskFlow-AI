import test from "node:test";
import assert from "node:assert/strict";
import {allRows} from "../lib/all-rows.ts";

for (const total of [0, 1, 100, 137]) {
  test("workspace loads all " + total + " tasks in order", async () => {
    const tasks = Array.from({length: total}, (_, id) => ({id, title: "Long title ".repeat(12) + id}));
    const result = await allRows((start, end) => Promise.resolve({data: tasks.slice(start, end + 1), error: null}));
    assert.deepEqual(result, tasks);
  });
}
test("a failed later page reports failure instead of displaying partial totals", async () => {
  const result = await allRows(start => Promise.resolve(start
    ? {data: null, error: "read failed"}
    : {data: Array.from({length: 100}, (_, id) => id), error: null}));
  assert.equal(result, null);
});
