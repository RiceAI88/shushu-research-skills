import { ActionPopover } from "./ActionPopover";
import { ScopeSwitch } from "./ScopeSwitch";
import React, { useEffect, useId, useRef, useState } from "react";
import { Drawer, Popover } from "antd";
import {
  DISCIPLINES,
  disciplineCounts,
  disciplineFit,
  professionLabel,
  selectedDiscipline,
  uniqueRepositories,
} from "../disciplines";

const PREF_KEY = "ars-last-discipline";

// 未选学科门类时右侧展示的高频二级专业快捷入口
const QUICK_MAJORS = [
  ["engineering", "ai"],
  ["engineering", "cs"],
  ["science", "biology"],
  ["medicine", "clinical-medicine"],
  ["economics", "applied-economics"],
  ["science", "statistics"],
];

function readSavedDiscipline() {
  try {
    const raw = JSON.parse(localStorage.getItem(PREF_KEY) || "null");
    return raw && DISCIPLINES.some((d) => d.id === raw.id) ? raw : null;
  } catch {
    return null;
  }
}

export function chooseDisciplineState(prev, id, major = "all") {
  return {
    ...prev,
    discipline: id,
    major,
    repo: null,
    ...(id === "all"
      ? prev.sort === "fit"
        ? { sort: "rank" }
        : {}
      : prev.sort === "rank"
        ? { sort: "fit" }
        : {}),
  };
}

/**
 * 单行筛选栏最左侧的专业选择器：
 * - 常态为轻量白底胶囊「全部专业 ▾」，选中后变为墨黑实心胶囊「理学 · 物理学 ▾」
 * - 桌面端弹出左门类、右具体专业的双栏面板；移动端弹出底部抽屉
 */
export function DisciplineSelector({ items, visible, state, update }) {
  const zh = state.lang === "zh";
  const lang = state.lang;
  const group = selectedDiscipline(state);
  const activeMajor = group?.majors.find((m) => m.id === state.major) || null;
  const [open, setOpen] = useState(false);
  const [mobile, setMobile] = useState(() => matchMedia("(max-width:760px)").matches);
  const triggerRef = useRef(null);
  const panelRef = useRef(null);
  const id = useId();

  useEffect(() => {
    const query = matchMedia("(max-width:760px)");
    const changed = () => {
      setMobile(query.matches);
      setOpen(false);
    };
    query.addEventListener("change", changed);
    return () => query.removeEventListener("change", changed);
  }, []);

  // rc-trigger 退场动画期间同步隐藏无障碍角色，避免与详情抽屉发生 role="dialog" 冲突
  const syncA11y = ( isVisible ) => {
    if (!panelRef.current) return;
    if (isVisible) panelRef.current.removeAttribute("aria-hidden");
    else panelRef.current.setAttribute("aria-hidden", "true");
  };

  useEffect(() => {
    if (!open || mobile) return undefined;
    const onKey = (event) => {
      if (event.key !== "Escape") return;
      // 若顶层「分类说明」原生 popover 正处于展开态，先关闭内层说明
      const openInfo = document.querySelector(".action-popover-panel:popover-open");
      if (openInfo) return;
      event.stopPropagation();
      syncA11y(false);
      setOpen(false);
      triggerRef.current?.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, mobile]);

  const counts = disciplineCounts(items);
  const uniqueItems = uniqueRepositories(items);

  useEffect(() => {
    if (!group) return;
    const next = { id: group.id, count: counts[group.id] || 0 };
    try {
      localStorage.setItem(PREF_KEY, JSON.stringify(next));
    } catch {
      /* ignore */
    }
  }, [group?.id, counts[group?.id]]);

  const majorCounts = group
    ? Object.fromEntries(
        group.majors.map((m) => [
          m.id,
          uniqueItems.filter(
            (i) => disciplineFit(i, { discipline: group.id, major: m.id }) === "specific",
          ).length,
        ]),
      )
    : {};

  const specific = visible.filter((i) => disciplineFit(i, state) === "specific").length;
  const common = visible.filter((i) => disciplineFit(i, state) === "common").length;

  const handleOpenChange = (next) => {
    syncA11y(next);
    setOpen(next);
  };
  const close = () => {
    syncA11y(false);
    setOpen(false);
    triggerRef.current?.focus();
  };

  const choose = (nextId) => {
    update((s) => chooseDisciplineState(s, nextId, "all"));
    if (nextId === "all") close();
  };

  const triggerText = !group
    ? zh
      ? "全部专业"
      : "All disciplines"
    : activeMajor
      ? `${group[lang]} · ${activeMajor[lang]}`
      : group[lang];

  const dialogTitle = zh ? "选择学科与专业" : "Choose discipline";
  const closeLabel = zh ? "关闭" : "Close";

  const panelBody = (
    <div className="discipline-popover-body">
      <div className="discipline-selector-heading">
        <div className="discipline-selector-title">
          <h2 id="discipline-selector-title">
            {group ? (
              <>
                {zh ? "我是 " : "For "}
                <em>{professionLabel(state, lang)}</em>
                {zh
                  ? state.major === "all"
                    ? " 类专业的学生"
                    : " 专业的学生"
                  : " students"}
              </>
            ) : zh ? (
              "按专业寻找科研 Skills"
            ) : (
              "Choose your discipline"
            )}
          </h2>
          <ActionPopover label={zh ? "分类说明" : "About classification"} lang={lang}>
            <p>
              {zh
                ? "专业归属依据项目官方文档，数量按仓库去重。尚未核验专业归属的项目可在“全部”中查看。"
                : "Discipline labels are based on official documentation and count unique repositories. Projects awaiting discipline review remain in All."}
            </p>
          </ActionPopover>
        </div>
        {!mobile && (
          <button
            type="button"
            className="discipline-popover-close"
            aria-label={closeLabel}
            onClick={close}
          >
            ×
          </button>
        )}
      </div>

      <div className="discipline-columns">
        <div className="discipline-col-left">
          <span className="discipline-col-heading">
            {zh ? "学科门类" : "Disciplines"}
          </span>
          <div
            className="discipline-options"
            role="group"
            aria-label={zh ? "学科门类" : "Disciplines"}
          >
            <button
              type="button"
              data-discipline="all"
              aria-pressed={!group}
              onClick={() => choose("all")}
            >
              <span>{zh ? "全部" : "All"}</span>
              <small aria-hidden="true">{uniqueItems.length}</small>
            </button>
            {DISCIPLINES.map((d) => (
              <button
                key={d.id}
                type="button"
                data-discipline={d.id}
                className={counts[d.id] ? "" : "discipline-zero"}
                aria-pressed={state.discipline === d.id}
                onClick={() => choose(d.id)}
              >
                <span>{d[lang]}</span>
                <small aria-hidden="true">{counts[d.id]}</small>
              </button>
            ))}
          </div>
        </div>

        <div className="discipline-col-right">
          {group ? (
            <>
              <span className="discipline-col-heading">
                {zh ? `${group.zh} · 具体专业` : `${group.en} · Majors`}
              </span>
              <div
                className="discipline-majors"
                role="group"
                aria-label={zh ? "具体专业" : "Majors"}
              >
                <button
                  type="button"
                  data-major="all"
                  aria-pressed={state.major === "all"}
                  onClick={() => {
                    update((s) => ({ ...s, major: "all" }));
                    close();
                  }}
                >
                  {zh ? `全部${group.zh}` : `All ${group.en}`}
                </button>
                {group.majors
                  .filter((m) => majorCounts[m.id] > 0 || state.major === m.id)
                  .map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      data-major={m.id}
                      className={majorCounts[m.id] ? "" : "discipline-zero"}
                      aria-pressed={state.major === m.id}
                      onClick={() => {
                        update((s) => ({ ...s, major: m.id }));
                        close();
                      }}
                    >
                      <span>{m[lang]}</span>
                      <small aria-hidden="true">{majorCounts[m.id]}</small>
                    </button>
                  ))}
              </div>
              <div className="discipline-heading-meta">
                <span>
                  {zh
                    ? `当前结果 ${visible.length}：专业适用 ${specific} ＋ 通用 ${common}`
                    : `Results ${visible.length}: ${specific} specialized + ${common} general`}
                </span>
                <label className="discipline-common-toggle">
                  <span>{zh ? "包含通用" : "Include general"}</span>
                  <ScopeSwitch
                    checked={state.includeCommon !== false}
                    aria-label={zh ? "混排跨专业通用工具" : "Show cross-disciplinary tools"}
                    onChange={(includeCommon) =>
                      update((s) => ({ ...s, includeCommon }))
                    }
                  />
                </label>
              </div>
            </>
          ) : (
            <>
              <span className="discipline-col-heading">
                {zh ? "热门细分专业直达" : "Popular majors"}
              </span>
              <p className="discipline-col-hint">
                {zh
                  ? "在左侧选择学科门类可查看全部二级专业，或直接点选高频方向："
                  : "Pick a discipline on the left to browse all majors, or jump to a popular field:"}
              </p>
              <div className="discipline-quick-majors">
                {QUICK_MAJORS.map(([discId, majorId]) => {
                  const disc = DISCIPLINES.find((d) => d.id === discId);
                  const maj = disc?.majors.find((m) => m.id === majorId);
                  if (!disc || !maj) return null;
                  const c = uniqueItems.filter(
                    (i) =>
                      disciplineFit(i, { discipline: discId, major: majorId }) ===
                      "specific",
                  ).length;
                  return (
                    <button
                      key={`${discId}-${majorId}`}
                      type="button"
                      className="discipline-quick-major-btn"
                      onClick={() => {
                        update((s) => chooseDisciplineState(s, discId, majorId));
                        close();
                      }}
                    >
                      <span>{maj[lang]}</span>
                      {c > 0 && <small aria-hidden="true">{c}</small>}
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );

  const triggerButton = (
    <button
      ref={triggerRef}
      type="button"
      className={`discipline-trigger${group ? " is-active" : ""}`}
      data-testid="discipline-trigger"
      aria-expanded={open}
      aria-controls={id}
      aria-haspopup="dialog"
      onClick={mobile ? () => handleOpenChange(!open) : undefined}
    >
      <svg
        className="discipline-trigger-icon"
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M22 10L12 5 2 10l10 5 10-5z" />
        <path d="M6 12v5c0 1.7 2.7 3 6 3s6-1.3 6-3v-5" />
      </svg>
      <span className="discipline-trigger-label">{triggerText}</span>
      <svg
        className={`toolbar-caret${open ? " is-open" : ""}`}
        width="12"
        height="12"
        viewBox="0 0 12 12"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M3 4.5L6 7.5l3-3" />
      </svg>
    </button>
  );

  return (
    <div
      className="discipline-selector"
      data-testid="discipline-selector"
    >
      {mobile ? (
        <>
          {triggerButton}
          <Drawer
            open={open}
            onClose={close}
            placement="bottom"
            size="auto"
            title={dialogTitle}
            closable={{ "aria-label": closeLabel }}
            className="discipline-overlay"
            rootClassName="discipline-overlay"
            styles={{
              section: { borderRadius: "18px 18px 0 0", maxHeight: "82dvh" },
              body: { padding: 18 },
            }}
          >
            <div id={id}>{panelBody}</div>
          </Drawer>
        </>
      ) : (
        <Popover
          trigger="click"
          placement="bottomLeft"
          arrow={false}
          open={open}
          onOpenChange={handleOpenChange}
          classNames={{ root: "discipline-overlay" }}
          styles={{ container: { padding: 16 } }}
          content={
            <div
              ref={panelRef}
              id={id}
              role="dialog"
              aria-hidden={!open || undefined}
              aria-label={dialogTitle}
            >
              {panelBody}
            </div>
          }
        >
          {triggerButton}
        </Popover>
      )}
    </div>
  );
}

/**
 * 筛选栏下方的按需状态条：仅在存在「上次浏览专业记忆」或「所选冷门专业尚无核验项目」时渲染，常态零占位
 */
export function DisciplineContextNotice({ items, visible, state, update }) {
  const zh = state.lang === "zh";
  const group = selectedDiscipline(state);
  const [savedPref, setSavedPref] = useState(readSavedDiscipline);
  const counts = disciplineCounts(items);

  useEffect(() => {
    if (!group) return;
    setSavedPref({ id: group.id, count: counts[group.id] || 0 });
  }, [group?.id, counts[group?.id]]);

  const savedGroup =
    !group && savedPref ? DISCIPLINES.find((d) => d.id === savedPref.id) : null;
  const savedDelta = savedGroup
    ? Math.max(0, (counts[savedGroup.id] || 0) - (Number(savedPref.count) || 0))
    : 0;
  const savedWeeklyNew = savedGroup
    ? uniqueRepositories(items).filter(
        (i) =>
          i.new_this_week &&
          disciplineFit(i, { discipline: savedGroup.id, major: "all" }) ===
            "specific",
      ).length
    : 0;
  const specific = group
    ? visible.filter((i) => disciplineFit(i, state) === "specific").length
    : 0;

  if (!savedGroup && !(group && !specific)) return null;

  return (
    <div className="discipline-context-strip">
      {savedGroup && (
        <div
          className="returning-discipline-bar"
          data-testid="returning-discipline-hint"
        >
          <span className="returning-discipline-copy">
            <span>
              {zh ? (
                <>
                  上次浏览 <strong>{savedGroup.zh}</strong>
                  {savedDelta > 0
                    ? ` · 距上次新增 +${savedDelta} 个本专业项目`
                    : savedWeeklyNew > 0
                      ? ` · 本周新收录 ${savedWeeklyNew} 个本专业项目`
                      : `（共 ${counts[savedGroup.id] || 0} 个本专业项目）`}
                </>
              ) : (
                <>
                  Last viewed <strong>{savedGroup.en}</strong>
                  {savedDelta > 0
                    ? ` · +${savedDelta} new since last visit`
                    : savedWeeklyNew > 0
                      ? ` · ${savedWeeklyNew} new this week`
                      : ` (${counts[savedGroup.id] || 0} projects)`}
                </>
              )}
            </span>
          </span>
          <span className="returning-discipline-actions">
            <button
              type="button"
              className="returning-discipline-apply"
              onClick={() =>
                update((s) => chooseDisciplineState(s, savedGroup.id, "all"))
              }
            >
              {zh ? `切回${savedGroup.zh} ›` : `Switch to ${savedGroup.en} ›`}
            </button>
            <button
              type="button"
              className="returning-discipline-dismiss"
              aria-label={zh ? "忽略专业记忆提示" : "Dismiss"}
              onClick={() => {
                setSavedPref(null);
                try {
                  localStorage.removeItem(PREF_KEY);
                } catch {
                  /* ignore */
                }
              }}
            >
              ×
            </button>
          </span>
        </div>
      )}
      {group && !specific && (
        <p className="discipline-empty-note">
          {zh
            ? "当前条件下，本站尚无已核验专业归属的项目。这不代表没有相关 Skills，可在专业面板或“筛选”中开启通用科研 Skills，或推荐你发现的项目。"
            : "No projects with reviewed discipline labels match these filters yet. This does not mean no such Skills exist. Include general Skills or suggest a project."}{" "}
          <a
            href="https://github.com/RiceAI88/shushu-research-skills/issues/new?template=recommend-repo.yml"
            target="_blank"
            rel="noopener noreferrer"
          >
            {zh ? "推荐项目 ↗" : "Suggest a project ↗"}
          </a>
        </p>
      )}
    </div>
  );
}
