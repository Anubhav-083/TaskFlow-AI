import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import test from "node:test";
import {createElement} from "react";
import {renderToStaticMarkup} from "react-dom/server";
import ts from "typescript";

const source = await readFile(new URL("../components/ui/primitives.tsx",import.meta.url),"utf8");
const {outputText} = ts.transpileModule(source,{compilerOptions:{
  module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX
}});
const moduleText = outputText.replace('"react/jsx-runtime"',JSON.stringify(import.meta.resolve("react/jsx-runtime")));
const ui = await import("data:text/javascript;base64,"+Buffer.from(moduleText).toString("base64"));
const render = (component, props) => renderToStaticMarkup(createElement(component, props));

test("buttons default to a non-submitting type and disable submission while loading",()=>{
  assert.match(render(ui.Button,{children:"Open"}),/type="button"/);
  const html=render(ui.Button,{type:"submit",loading:true,children:"Save"});
  for(const part of ['type="submit"','disabled=""','aria-busy="true"','Save']) assert.ok(html.includes(part));
});
test("task badges preserve labels and map each value to its intended tone",()=>{
  for(const [value,tone] of [["High","red"],["Medium","amber"],["Low","slate"]]) {
    const html=render(ui.PriorityBadge,{priority:value});
    assert.ok(html.includes("ui-badge--"+tone) && html.includes(value) && html.includes("Priority"));
  }
  for(const [value,tone] of [["Todo","slate"],["In Progress","indigo"],["Completed","green"]]) {
    const html=render(ui.StatusBadge,{status:value});
    assert.ok(html.includes("ui-badge--"+tone) && html.includes(value));
  }
});

function luminance(hex) {
  const channels=hex.match(/\w\w/g).map(value=>{
    const s=parseInt(value,16)/255;
    return s<=0.04045?s/12.92:((s+0.055)/1.055)**2.4;
  });
  return channels[0]*0.2126+channels[1]*0.7152+channels[2]*0.0722;
}
test("badge text meets AA contrast in both token palettes",async()=>{
  const css=await readFile(new URL("../app/design-system.css",import.meta.url),"utf8");
  for(const palette of [css.split('[data-theme')[0],css.split('.dark {')[1].split('}')[0]]) {
    for(const tone of ["slate","indigo","green","red","amber"]) {
      const [dark,light]=["bg","text"].map(key=>luminance(palette.match(new RegExp("--ui-"+tone+"-"+key+":#([a-f0-9]{6})"))[1])).sort((a,b)=>a-b);
      assert.ok((light+0.05)/(dark+0.05)>=4.5,tone);
    }
  }
});

test("workspace navigation text and focus stay legible on the glass pills", async () => {
  const css = await readFile(new URL("../app/workspace.css",import.meta.url),"utf8");
  const tokens = await readFile(new URL("../app/design-system.css",import.meta.url),"utf8");
  assert.match(css,/\.workspace-nav-indicator \{[^}]*background:var\(--ui-primary-soft\)/);
  assert.match(css,/\.mobile-menu-rows a\[aria-current\] \{ background:var\(--ui-primary-soft\)/);
  const palettes = [tokens.split(":root:not(")[0],tokens.split(".dark {")[1].split("}")[0]];
  const contrast = (a,b) => {
    const [low,high] = [luminance(a),luminance(b)].sort((x,y)=>x-y);
    return (high + 0.05) / (low + 0.05);
  };
  function overlay(background,rgba) {
    const [red,green,blue,alpha] = rgba.match(/[\d.]+/g).map(Number);
    return background.match(/../g).map((channel,index) => {
      const value = Number.parseInt(channel,16) * (1 - alpha) + [red,green,blue][index] * alpha;
      return Math.round(value).toString(16).padStart(2,"0");
    }).join("");
  }
  for (const palette of palettes) {
    const value = key => palette.match(new RegExp("--ui-"+key+":([^;]+)"))[1];
    const canvas = value("canvas").slice(1);
    const raised = value("surface-raised");
    const defaultText = value("muted").slice(1);
    const activeText = value("text").slice(1);
    const ring = value("focus").slice(1);
    for (const glow of ["aurora-violet","aurora-cyan"]) {
      const backdrop = overlay(canvas,value(glow));
      const backgrounds = [
        overlay(overlay(backdrop,value("header-glass")),value("nav-glass")),
        overlay(overlay(backdrop,raised),value("nav-glass")),
        overlay(backdrop,raised),
      ];
      for (const background of backgrounds) {
        const active = overlay(background,value("primary-soft"));
        assert.ok(contrast(defaultText,background) >= 4.5);
        assert.ok(contrast(activeText,active) >= 4.5);
        assert.ok(contrast(ring,background) >= 3);
      }
    }
  }
});
