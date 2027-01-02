import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { catalogState, filterItems } from "../domain";
import { trackEvent } from "../analytics";
import { FEATURED_DISCOVER_SKILLS } from "../discoverData";
import { SearchHighlight } from "./SearchHighlight";

// 高频科研痛点直达词：仅在用户点击搜索框且未输入时展开，不占用首页任何视觉留白
const QUICK_PAIN_QUERIES = {
  zh: [
    { label: "去AI味润色", query: "去AI味" },
    { label: "中文毕设排版", query: "毕业论文" },
    { label: "知网检索", query: "知网" },
    { label: "Zotero 文献", query: "Zotero" },
    { label: "Stata 实证", query: "Stata" },
    { label: "Meta 分析", query: "Meta" },
    { label: "顶刊配图", query: "科研绘图" },
    { label: "答辩 PPT", query: "PPT" },
    { label: "审稿 Rebuttal", query: "Rebuttal" },
  ],
  en: [
    { label: "De-AI polish", query: "humanizer" },
    { label: "Zotero workflow", query: "Zotero" },
    { label: "LaTeX writing", query: "LaTeX" },
    { label: "Publication figures", query: "figures" },
    { label: "Stata / Econometrics", query: "Stata" },
    { label: "Meta-analysis", query: "meta-analysis" },
    { label: "Peer review & Rebuttal", query: "rebuttal" },
    { label: "Academic PPT", query: "pptx" },
  ],
};

export default function SearchSuggestions({
  state,
  update,
  items,
  allItems = items,
  discovery = false, openInContext, flow, onOpenWorkflow,
  indexPending = false,
  taskOptions = [],
  taskIds,
  t,
  focused,
  expanded,
  expand,
  dismiss,
  keyHandler,
  inputRef,
}) {
  const [active, setActive] = useState(-1);
  const listRef = useRef(null);
  const zh = state.lang === "zh";

  useEffect(
    () => setActive(-1),
    [
      state.query,
      state.task,
      state.category,
      state.agent,
      state.favOnly,
      state.sort,
      state.lang,
      focused,
    ],
  );
  useEffect(() => {
    if (!expanded) setActive(-1);
  }, [expanded]);

  const q = state.query.trim().toLowerCase();
  const results = React.useMemo(
    () => discovery && q ? filterItems(items, catalogState(state, { query: q })) : items,
    [discovery, q, items, state],
  );
  const matchedQuery = results[0]?.matchedQuery;
  const options = q
    ? [
        ...taskOptions
          .filter(
            (task) =>
              taskIds.includes(task.id) || task.label.toLowerCase().includes(q),
          )
          .slice(0, 2)
          .map((task) => ({ ...task, kind: "task" })),
        ...results.slice(0, 5).map((item) => ({
          id: item.repo,
          label: !discovery ? item.repo : (zh && FEATURED_DISCOVER_SKILLS.find(f => f.repo === item.repo)?.title_zh) || item.repo.split("/").pop(),
          item,
          kind: "repo",
        })),
      ]
    : [];
  const open = focused && expanded && options.length > 0;
  const recentViewedItems =
    focused && expanded && !q
      ? (state.recent || [])
          .slice(0, 3)
          .map((repo) => (allItems || items).find((it) => it.repo === repo))
          .filter(Boolean)
      : [];
  const showEmptyGuide = focused && expanded && !q && (!discovery || recentViewedItems.length > 0);
  const noResults = discovery && expanded && q && !options.length;
  const quickQueries = QUICK_PAIN_QUERIES[zh ? "zh" : "en"];
  const activeOption = open && options[active];

  useEffect(() => {
    if (open && active >= 0)
      listRef.current
        ?.querySelector(`#search-option-${active}`)
        ?.scrollIntoView({ block: "nearest" });
  }, [open, active]);

  useLayoutEffect(() => {
    keyHandler.current = keyDown;
    return () => {
      keyHandler.current = null;
    };
  });

  useLayoutEffect(() => {
    const input = inputRef.current;
    if (!input) return;
    input.setAttribute("aria-expanded", String(open));
    input.setAttribute("aria-autocomplete", "list");
    if (open) input.setAttribute("aria-controls", "search-suggestions");
    else input.removeAttribute("aria-controls");
    if (activeOption)
      input.setAttribute("aria-activedescendant", `search-option-${active}`);
    else input.removeAttribute("aria-activedescendant");
    return () => {
      input.setAttribute("aria-expanded","false");
      input.removeAttribute("aria-controls");
      input.removeAttribute("aria-activedescendant");
    };
  }, [open, active, activeOption, inputRef]);

  useLayoutEffect(() => {
    if (!open || !discovery) return;
    const viewport = window.visualViewport;
    const fit = () => {
      const list = listRef.current;
      if (!list) return;
      const space = (viewport?.height || innerHeight) + (viewport?.offsetTop || 0) - list.getBoundingClientRect().top;
      const limit = Math.max(72, Math.min(340, space - (flow ? 108 : 68)));
      // 尽量在完整选项之后收口，避免底部操作栏盖住下一条标题。
      const top = list.getBoundingClientRect().top - list.scrollTop;
      const padding = parseFloat(getComputedStyle(list).paddingBottom);
      let height = 0;
      for (const row of list.children) {
        const bottom = Math.ceil(row.getBoundingClientRect().bottom - top + padding);
        if (bottom > limit) break;
        height = bottom;
      }
      list.style.maxHeight = (height || limit) + "px";
    };
    fit();
    viewport?.addEventListener("resize", fit);
    viewport?.addEventListener("scroll", fit);
    return () => {
      viewport?.removeEventListener("resize", fit);
      viewport?.removeEventListener("scroll", fit);
    };
  }, [open, discovery, flow, options.length, q, zh]);
  const workflowLink = flow && <button type="button" className="discover-quick-chip"
    onPointerDown={e => e.preventDefault()} onClick={() => onOpenWorkflow(flow.id)}>
    {zh ? "工作流 · " + flow.name_zh : "Workflow · " + flow.name_en} →
  </button>;
  function choose(option) {
    dismiss();
    setActive(-1);
    if (option.kind === "task") {
      update((previous) => ({
        ...previous,
        query: "",
        task: option.id,
        category: "all",
      }));
    } else if (discovery) openInContext(option.id, results);
    else update((previous) => ({ ...previous, repo: option.id }));
    if (option.kind === "repo") trackEvent("search_open_result", {source: discovery ? "home" : "catalog"});
  }

  function keyDown(event) {
    if (event.nativeEvent.isComposing || event.keyCode === 229) return;
    if (["ArrowDown", "ArrowUp"].includes(event.key) && options.length) {
      event.preventDefault();
      expand();
      setActive((previous) =>
        event.key === "ArrowDown"
          ? (previous + 1) % options.length
          : previous <= 0
            ? options.length - 1
            : previous - 1,
      );
    } else if (event.key === "Enter") {
      if (activeOption) {
        event.preventDefault();
        choose(activeOption);
      } else dismiss();
    } else if (event.key === "Escape") {
      if (open || showEmptyGuide || noResults) {
        event.preventDefault();
        event.stopPropagation();
      }
      dismiss();
      setActive(-1);
    } else if (event.key === "Tab") dismiss();
  }

  return (
    <>
      <span className="sr-only" role="status">
        {open
          ? t("searchSuggestionCount").replace("{count}", options.length)
          : ""}
      </span>
      {noResults && (
        <div className="search-popup search-empty" role="status">
          {indexPending
            ? (zh ? "正在搜索子技能…" : "Searching sub-skills…")
            : (zh ? "没有找到匹配的 Skill，试试更短的关键词" : "No matches. Try a shorter search.")}
          {workflowLink}
          {!indexPending && <button className="discover-quick-chip" type="submit"
            onPointerDown={e => e.preventDefault()}>{zh ? "查看相关任务与筛选建议 →" : "Explore related tasks →"}</button>}
        </div>
      )}
      {open && (
        <div className="search-popup">
          <ul
            ref={listRef}
            id="search-suggestions"
            role="listbox"
            aria-label={t("searchSuggestions")}
          >
            {options.map((option, index) => (
              <li
                key={`${option.kind}-${option.id}`}
                id={`search-option-${index}`}
                role="option"
                aria-selected={index === active}
                data-suggestion-kind={option.kind}
                data-suggestion-repo={
                  option.kind === "repo" ? option.id : undefined
                }
                onPointerDown={(event) => event.preventDefault()}
                onClick={() => choose(option)}
                onMouseEnter={() => setActive(index)}
              >
                <div className="search-option-heading">
                  <span>
                    <SearchHighlight text={option.label} query={matchedQuery || state.query} />
                  </span>
                  {discovery && (
                    <small className="suggest-source" title={option.item.repo}>
                      <SearchHighlight
                        text={option.label === option.item.repo.split("/").pop()
                          ? "@" + option.item.repo.split("/")[0] : option.item.repo}
                        query={matchedQuery || state.query}
                      />
                    </small>
                  )}
                  <small>
                    {discovery ? "☆ " + option.item.stars.toLocaleString() : t(
                      option.kind === "task"
                        ? "searchTask"
                        : "searchRepository",
                    )}
                  </small>
                </div>
                {(zh && option.item?.curated_use_zh
                  ? option.item.curated_use_zh
                  : option.item?.description) && (
                  <div className="search-option-description">
                    <SearchHighlight
                      text={
                        zh && option.item?.curated_use_zh
                          ? option.item.curated_use_zh
                          : option.item.description
                      }
                      query={matchedQuery || state.query}
                    />
                  </div>
                )}
              </li>
            ))}
          </ul>
          {workflowLink}
          <div className="search-suggestion-hint">
            {discovery && matchedQuery ?
              <button type="button" className="corrected" title={zh ? "按原词查找" : "Use original query"}
                onPointerDown={e => e.preventDefault()}
                onClick={() => update(s => catalogState(s, {query:state.query, literal:true}))}>
                {zh ? "按 " + matchedQuery + " 匹配 · 撤销" : matchedQuery + " · Undo"}
              </button> :
            <span className={matchedQuery ? "corrected" : ""}>{matchedQuery
              ? (zh ? "相近结果：" : "Closest match: ") + matchedQuery
              : t("searchSuggestionHint")}</span>}
            {discovery && (
              <button
                type="submit"
                onPointerDown={e => e.preventDefault()}
              >
                {indexPending
                  ? (zh ? "查看全部结果" : "View all results")
                  : (zh ? `查看全部 ${results.length} 条结果` : `View all ${results.length} results`)} →
              </button>
            )}
          </div>
        </div>
      )}
      {showEmptyGuide && (
        <div
          className="search-popup search-recent-bar search-quick-guide"
          data-testid="search-recent-repos"
          onPointerDown={(event) => event.preventDefault()}
        >
          {!discovery && <div className="search-quick-row">
            <span className="search-recent-label">
              {zh ? "高频科研需求" : "Popular tasks"}
            </span>
            <div className="search-quick-chips">
              {quickQueries.map((chip) => (
                <button
                  key={chip.label}
                  type="button"
                  className="search-recent-item search-quick-chip"
                  data-testid="search-quick-chip"
                  onClick={() => {
                    dismiss();
                    update((prev) => ({
                      ...prev,
                      section: "ranking",
                      query: chip.query,
                    }));
                  }}
                >
                  {chip.label}
                </button>
              ))}
            </div>
          </div>}
          {recentViewedItems.length > 0 && (
            <div className="search-quick-row is-recent">
              <span className="search-recent-label">
                {zh ? "最近浏览" : "Recent"}
              </span>
              <div className="search-quick-chips">
                {recentViewedItems.map((it) => (
                  <button
                    key={it.repo}
                    type="button"
                    className="search-recent-item"
                    onClick={() => {
                      dismiss();
                      trackEvent("recent_reopen", {source: discovery ? "home" : "catalog"});
                      if (discovery) openInContext(it.repo, recentViewedItems);
                      else update((prev) => ({ ...prev, repo: it.repo }));
                    }}
                  >
                    {it.repo.split("/").pop()}
                  </button>
                ))}
                <button type="button" className="search-recent-item" onClick={() => update(prev => ({...prev, recent: []}))}>
                  {zh ? "清空记录" : "Clear history"}
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </>
  );
}
