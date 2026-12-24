import React, { useEffect, useRef, useState } from "react";
import { Popover } from "antd";

// 单行筛选栏右侧的紧凑排序下拉：替代原先独立占一行的排序快捷条
export function SortDropdown({ state, update, t }) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef(null);
  const menuRef = useRef(null);
  const zh = state.lang === "zh";
  const hasDiscipline = state.discipline !== "all";
  const defaultSort = hasDiscipline ? "fit" : "rank";

  // 关闭排序浮层时同步隐藏离开动画中的 tooltip 容器，避免与卡片 Tooltip 发生无障碍树冲突
  const syncA11y = (nextOpen) => {
    const container = menuRef.current?.closest('[role="tooltip"]');
    if (!container) return;
    if (nextOpen) container.removeAttribute("aria-hidden");
    else container.setAttribute("aria-hidden", "true");
  };

  const setOpenSafe = (nextOpen) => {
    syncA11y(nextOpen);
    setOpen(nextOpen);
  };

  useEffect(() => {
    syncA11y(open);
    if (!open) return undefined;
    const onKey = (event) => {
      if (event.key !== "Escape") return;
      event.stopPropagation();
      setOpenSafe(false);
      triggerRef.current?.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const searching = Boolean(state.query.trim());
  const relevance = zh ? "相关优先" : "Relevance";
  const currentLabel = (() => {
    if (searching && state.sort === "rank") return relevance;
    if (state.sort === "fit" && hasDiscipline) {
      return zh ? "专业适用优先" : "Discipline fit";
    }
    if (state.sort === "installs") {
      return zh ? "下载量优先" : "Most downloads";
    }
    if (state.sort === "delta7") {
      return t("sortDelta7");
    }
    if (state.sort === "newest") {
      return t("sortNewest");
    }
    if (state.sort === "updated") {
      return t("sortUpdated");
    }
    if (state.sort === "trend") {
      return t("sortTrend");
    }
    if (state.sort === "delta30") {
      return t("sortDelta30");
    }
    return zh ? "Stars 优先" : "Most Stars";
  })();

  const options = [
    ...(hasDiscipline
      ? [["fit", zh ? "专业适用优先" : "Discipline fit first"]]
      : []),
    ...(searching ? [["rank", relevance], ["stars", "Stars"]] : [["rank", "Stars"]]),
    ["installs", t("sortInstalls")],
    ["delta7", t("sortDelta7")],
    ["newest", t("sortNewest")],
  ];

  const isDefaultSelected = hasDiscipline
    ? state.sort === "fit"
    : ["rank", "stars", "fit"].includes(state.sort);

  const selectSort = (sort) => {
    update((s) => {
      const fallback = s.discipline !== "all" ? "fit" : "rank";
      const nextSort =
        sort === "rank" || sort === "fit"
          ? sort
          : s.sort === sort
            ? fallback
            : sort;
      return { ...s, sort: nextSort };
    });
    setOpenSafe(false);
  };

  return (
    <Popover
      trigger="click"
      placement="bottomRight"
      arrow={false}
      open={open}
      onOpenChange={setOpenSafe}
      classNames={{ root: "sort-dropdown-overlay" }}
      styles={{ container: { padding: 6 } }}
      content={
        <div
          ref={menuRef}
          className="ranking-sort-shortcuts sort-dropdown-menu"
          role="group"
          aria-label={t("sortLabel")}
        >
          {options.map(([sort, label]) => {
            const active =
              sort === "rank" && !hasDiscipline && !searching
                ? isDefaultSelected
                : state.sort === sort;
            return (
              <button
                key={sort}
                type="button"
                className={`sort-dropdown-item${active ? " is-active" : ""}`}
                aria-pressed={active}
                onClick={() => selectSort(sort)}
              >
                <span>{label}</span>
                {active && (
                  <svg
                    width="13"
                    height="13"
                    viewBox="0 0 16 16"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M3.5 8.5l3 3 6-6.5" />
                  </svg>
                )}
              </button>
            );
          })}
        </div>
      }
    >
      <button
        ref={triggerRef}
        type="button"
        className={`toolbar-btn sort-dropdown-trigger${state.sort !== defaultSort && !(state.sort === "stars" && defaultSort === "rank") ? " is-customized" : ""}`}
        data-testid="sort-dropdown-trigger"
        aria-expanded={open}
        aria-label={`${t("sortLabel")}: ${currentLabel}`}
      >
        <span>{currentLabel}</span>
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
    </Popover>
  );
}
