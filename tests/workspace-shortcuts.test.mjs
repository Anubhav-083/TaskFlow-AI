import test from "node:test";
import assert from "node:assert/strict";
import {workspaceShortcut} from "../lib/workspace-shortcuts.ts";

test("workspace shortcuts support Ctrl and Command and leave typing alone", () => {
  const event = {key:"n",ctrlKey:false,metaKey:false,altKey:false,shiftKey:false,repeat:false,isComposing:false};
  for (const [overrides, expected] of [
    [{}, "task"], [{key:"/"}, "search"], [{key:"k",ctrlKey:true}, "commands"], [{key:"k",metaKey:true}, "commands"],
    [{repeat:true}, undefined], [{altKey:true}, undefined], [{ctrlKey:true}, undefined], [{shiftKey:true}, undefined], [{isComposing:true}, undefined],
  ]) {
    assert.equal(workspaceShortcut({...event,...overrides}, false), expected);
    assert.equal(workspaceShortcut({...event,...overrides}, true), undefined);
  }
});
