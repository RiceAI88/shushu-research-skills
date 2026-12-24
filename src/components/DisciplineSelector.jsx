import { DeferredDrawer as Drawer } from "./DeferredDrawer";
import { ActionPopover } from "./ActionPopover";
import { ScopeSwitch } from "./ScopeSwitch";
import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import { Popover } from "antd";
import { filterItems } from "../domain";
import {
  DISCIPLINES,
  disciplineCounts,
  disciplineFit,
  professionLabel,
  selectedDiscipline,
  uniqueRepositories,
} from "../disciplines";

const PREF_KEY = "ars-last-discipline";

// 未选学科门类时右侧展示的 6 个高频二级专业直达项（与 config/disciplines.json 精确对齐）
const QUICK_MAJORS = [
  ["engineering", "ai"],
  ["engineering", "computer-science"],
  ["science", "biology"],
  ["medicine", "clinical"],
  ["economics", "finance"],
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

export function chooseDisciplineState(prev, id, major = "all", includeCommon) {
  return {
    ...prev,
    discipline: id,
    major,
    repo: null,
    ...(typeof includeCommon === "boolean" ? { includeCommon } : {}),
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
 * 单行筛选栏左侧的专业选择器：
 * - 去图标极简轻胶囊按钮（未选为柔和灰底「全部专业 ▾」，选中为绿点浅翡底「理学 · 物理学 ▾」）
 * - 浮层内采用暂存草稿（draft）交互：点选学科门类、二级专业或「包含通用」开关仅实时预览数量，
 *   点击底部「确定」后才一次性提交筛选，彻底消除点选过程中的背景页面跳动
 */
export function DisciplineSelector({ items, visible, state, update }) {
  const zh = state.lang === "zh";
  const lang = state.lang;
  const committedGroup = selectedDiscipline(state);
  const committedMajor =
    committedGroup?.majors.find((m) => m.id === state.major) || null;

  const [open, setOpen] = useState(false);
  const [mobile, setMobile] = useState(() => matchMedia("(max-width:760px)").matches);
  const [draft, setDraft] = useState(() => ({
    discipline: state.discipline,
    major: state.major,
    includeCommon: state.includeCommon !== false,
  }));

  const triggerRef = useRef(null);
  const panelRef = useRef(null);
  const id = useId();

  // 每次打开浮层或外部 URL 状态变化时，将草稿同步为当前已生效的筛选值
  useEffect(() => {
    setDraft({
      discipline: state.discipline,
      major: state.major,
      includeCommon: state.includeCommon !== false,
    });
  }, [state.discipline, state.major, state.includeCommon, open]);

  useEffect(() => {
    const query = matchMedia("(max-width:760px)");
    const changed = () => {
      setMobile(query.matches);
      setOpen(false);
    };
    query.addEventListener("change", changed);
    return () => query.removeEventListener("change", changed);
  }, []);

  const syncA11y = (isVisible) => {
    if (!panelRef.current) return;
    if (isVisible) panelRef.current.removeAttribute("aria-hidden");
    else panelRef.current.setAttribute("aria-hidden", "true");
  };

  useEffect(() => {
    if (!open || mobile) return undefined;
    const onKey = (event) => {
      if (event.key !== "Escape") return;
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

  // 仅在已确认生效的专业变化时写入回访记忆
  useEffect(() => {
    if (!committedGroup) return;
    const next = { id: committedGroup.id, count: counts[committedGroup.id] || 0 };
    try {
      localStorage.setItem(PREF_KEY, JSON.stringify(next));
    } catch {
      /* ignore */
    }
  }, [committedGroup?.id, counts[committedGroup?.id]]);

  const draftGroup = DISCIPLINES.find((d) => d.id === draft.discipline) || null;
  const majorCounts = draftGroup
    ? Object.fromEntries(
        draftGroup.majors.map((m) => [
          m.id,
          uniqueItems.filter(
            (i) =>
              disciplineFit(i, { discipline: draftGroup.id, major: m.id }) ===
              "specific",
          ).length,
        ]),
      )
    : {};

  // 基于暂存草稿实时计算预计结果数，完全不触碰背后页面列表
  const previewState = useMemo(
    () => ({
      ...state,
      discipline: draft.discipline,
      major: draft.major,
      includeCommon: draft.includeCommon,
    }),
    [state, draft.discipline, draft.major, draft.includeCommon],
  );
  const previewVisible = useMemo(
    () => (open ? filterItems(items, previewState) : visible),
    [open, items, previewState, visible],
  );
  const previewSpecific = draftGroup
    ? previewVisible.filter((i) => disciplineFit(i, previewState) === "specific").length
    : 0;
  const previewCommon = draftGroup
    ? previewVisible.filter((i) => disciplineFit(i, previewState) === "common").length
    : 0;

  const handleOpenChange = (next) => {
    syncA11y(next);
    setOpen(next);
  };
  const close = () => {
    syncA11y(false);
    setOpen(false);
    triggerRef.current?.focus();
  };

  const applyDraft = () => {
    update((s) =>
      chooseDisciplineState(s, draft.discipline, draft.major, draft.includeCommon),
    );
    close();
  };

  const isDefaultDraft =
    draft.discipline === "all" &&
    draft.major === "all" &&
    draft.includeCommon !== false;

  const triggerText = !committedGroup
    ? zh
      ? "全部专业"
      : "All disciplines"
    : committedMajor
      ? `${committedGroup[lang]} · ${committedMajor[lang]}`
      : committedGroup[lang];

  const dialogTitle = zh ? "选择学科与专业" : "Choose discipline";
  const closeLabel = zh ? "关闭" : "Close";

  const panelBody = (
    <div className="discipline-popover-body">
      <div className="discipline-selector-heading">
        <div className="discipline-selector-title">
          <h2 id="discipline-selector-title">
            {draftGroup ? (
              <>
                {zh ? "我是 " : "For "}
                <em>{professionLabel(previewState, lang)}</em>
                {zh
                  ? draft.major === "all"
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
              aria-pressed={!draftGroup}
              onClick={() =>
                setDraft((d) => ({ ...d, discipline: "all", major: "all" }))
              }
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
                aria-pressed={draft.discipline === d.id}
                onClick={() =>
                  setDraft((prev) => ({
                    ...prev,
                    discipline: d.id,
                    major: "all",
                  }))
                }
              >
                <span>{d[lang]}</span>
                <small aria-hidden="true">{counts[d.id]}</small>
              </button>
            ))}
          </div>
        </div>

        <div className="discipline-col-right">
          {draftGroup ? (
            <>
              <span className="discipline-col-heading">
                {zh ? `${draftGroup.zh} · 具体专业` : `${draftGroup.en} · Majors`}
              </span>
              <div
                className="discipline-majors"
                role="group"
                aria-label={zh ? "具体专业" : "Majors"}
              >
                <button
                  type="button"
                  data-major="all"
                  aria-pressed={draft.major === "all"}
                  onClick={() => setDraft((d) => ({ ...d, major: "all" }))}
                >
                  {zh ? `全部${draftGroup.zh}` : `All ${draftGroup.en}`}
                </button>
                {draftGroup.majors
                  .filter((m) => majorCounts[m.id] > 0 || draft.major === m.id)
                  .map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      data-major={m.id}
                      className={majorCounts[m.id] ? "" : "discipline-zero"}
                      aria-pressed={draft.major === m.id}
                      onClick={() => setDraft((d) => ({ ...d, major: m.id }))}
                    >
                      <span>{m[lang]}</span>
                      <small aria-hidden="true">{majorCounts[m.id]}</small>
                    </button>
                  ))}
              </div>
              <label className="discipline-common-row">
                <span className="discipline-common-copy">
                  <strong>{zh ? "同时显示跨专业通用工具" : "Include general tools"}</strong>
                  <small>
                    {zh
                      ? "除了本专业专属项目外，一并保留文献、写作、绘图等跨学科 Skills"
                      : "Keep cross-disciplinary writing, search, and plotting Skills"}
                  </small>
                </span>
                <ScopeSwitch
                  checked={draft.includeCommon !== false}
                  aria-label={zh ? "混排跨专业通用工具" : "Show cross-disciplinary tools"}
                  onChange={(includeCommon) =>
                    setDraft((d) => ({ ...d, includeCommon }))
                  }
                />
              </label>
            </>
          ) : (
            <>
              <span className="discipline-col-heading">
                {zh ? "热门细分专业直达" : "Popular majors"}
              </span>
              <p className="discipline-col-hint">
                {zh
                  ? "先在左侧点选学科门类，或直接选择下方高频方向，选好后点右下角「确定」生效："
                  : "Select a discipline on the left or pick a popular field below, then click Apply:"}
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
                      onClick={() =>
                        setDraft((d) => ({
                          ...d,
                          discipline: discId,
                          major: majorId,
                        }))
                      }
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

      {/* 底部确认栏：实时预览匹配数量，点击「确定」才刷新页面列表 */}
      <div className="discipline-popover-footer">
        <div className="discipline-heading-meta">
          {draftGroup ? (
            <span>
              {zh
                ? `当前结果 ${previewVisible.length}：专业适用 ${previewSpecific} ＋ 通用 ${previewCommon}`
                : `Preview ${previewVisible.length}: ${previewSpecific} specialized + ${previewCommon} general`}
            </span>
          ) : (
            <span>
              {zh
                ? `当前范围：全部专业（共 ${previewVisible.length} 款）`
                : `Scope: All disciplines (${previewVisible.length} Skills)`}
            </span>
          )}
        </div>
        <div className="discipline-footer-actions">
          <button
            type="button"
            className="discipline-reset-btn"
            data-testid="discipline-reset"
            disabled={isDefaultDraft}
            onClick={() =>
              setDraft({
                discipline: "all",
                major: "all",
                includeCommon: true,
              })
            }
          >
            {zh ? "重置" : "Reset"}
          </button>
          <button
            type="button"
            className="discipline-apply-btn"
            data-testid="discipline-apply"
            onClick={applyDraft}
          >
            {zh ? "确定" : "Apply"}
          </button>
        </div>
      </div>
    </div>
  );

  const triggerButton = (
    <button
      ref={triggerRef}
      type="button"
      className={`discipline-trigger${committedGroup ? " is-active" : ""}${open ? " is-open" : ""}`}
      data-testid="discipline-trigger"
      aria-expanded={open}
      aria-controls={id}
      aria-haspopup="dialog"
      onClick={mobile ? () => handleOpenChange(!open) : undefined}
    >
      {committedGroup && (
        <i className="discipline-active-dot" aria-hidden="true" />
      )}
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
    <div className="discipline-selector" data-testid="discipline-selector">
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
              section: { borderRadius: "18px 18px 0 0", maxHeight: "84dvh" },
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
