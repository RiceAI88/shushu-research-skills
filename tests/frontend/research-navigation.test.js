import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { catalogState, filterItems, restoreState, serializeState } from "../../src/domain.js";
import { FEATURED_DISCOVER_SKILLS, RESEARCH_WORKFLOWS } from "../../src/discoverData.js";
import { splitSearchTokens } from "../../src/search.js";
const rows = JSON.parse(readFileSync("data/rankings.json")).items;
const items = rows.filter(r => r.repository_kind === "skill");
const base = catalogState({ favorites: [], recent: [] });
test("every featured card and workflow has a live catalog target", () => {
  const targets = [...FEATURED_DISCOVER_SKILLS, ...RESEARCH_WORKFLOWS.flatMap(flow=>flow.steps)];
  for (const {repo} of targets) assert.ok(items.some(item => item.repo === repo), repo);
});
test("spoken requests keep tools, task and explicit constraints", () => {
  for (const [spoken, keyword] of [
    ["帮我写文献综述","文献综述"],["帮我读论文","读论文"],["做三线表","三线表"],
    ["把论文做成 PPT","ppt"],["我想做个组会汇报","ppt"],["找论文","文献检索"],
    ["我想写一篇硕士毕业论文的文献综述","文献综述"]
  ]) {
    const top = query => filterItems(items,{...base, query}).slice(0,3).map(r=>r.repo);
    assert.ok(top(spoken).length, spoken);
    assert.deepEqual(top(spoken),top(keyword),spoken);
  }
  assert.deepEqual(splitSearchTokens("用 Python 画图"), ["python","画图"]);
  assert.deepEqual(splitSearchTokens("免费翻译论文"), ["免费","论文翻译"]);
  assert.equal(filterItems(items,{...base, query:"zotreo",literal:true}).length,0);
  assert.ok(filterItems(items,{...base, query:"zotreo"}).length);
});
test("catalog reset clears hidden flags and shareable tabs survive reload", () => {
  const reset = catalogState({...base, activeOnly:true, webReady:true, recentOnly:true, includeRelated:true, literal:true});
  assert.equal(filterItems(rows,reset).length,items.length);
  for (const [section,key,value] of [["workflow","track","biomed"],["leaderboard","board","newest"]]) {
    const state = {...base, section,[key]:value};
    assert.equal(restoreState(null,serializeState(state),{},items)[key],value);
  }
});

test("search telemetry drops free text and URLs before invoking both analytics adapters", async t => {
  const {trackEvent} = await import("../../src/analytics.js");
  const events = [];
  const mock = (...args) => events.push(args);
  const previous = globalThis.window;
  globalThis.window = {clarity:mock, LA:{track:mock}};
  t.after(()=>{if(previous) globalThis.window=previous; else delete globalThis.window;});
  trackEvent("search_result_count",{query:"PRIVATE",url:"/#q=PRIVATE",bucket:"1-5"});
  assert.deepEqual(events,[
    ["event","search_result_count"],
    ["set","search_result_count_bucket","1-5"],
    ["search_result_count",{bucket:"1-5"}],
  ]);
});
