import React, { lazy, useEffect, useRef, useState } from "react";
import { Reveal } from "./SiteMotion";
import { suggestedTaskIds } from "../search";
import { DeferredFeature } from "./DeferredFeature";
const SearchSuggestions = lazy(() => import("./SearchSuggestions"));

function SearchMagnifierIcon({ compact = false }) {
  const size = compact ? 14 : 15;
  return (
    <span className="anticon hero-search-icon-wrap" aria-hidden="true">
      <svg
        className="hero-search-icon"
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="11" cy="11" r="7.25" />
        <path d="m20 20-3.8-3.8" />
      </svg>
    </span>
  );
}
export function SearchBox({
  inputRef,
  state,
  update,
  items,
  allItems = items,
  taskOptions,
  t,
  inputId = "searchInput",
  compact = false,
  inactive = false,
  onBlur,
}) {
  const [draft, setDraft] = useState(state.query);
  const [focused, setFocused] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [requested, setRequested] = useState(false);
  const composing = useRef(false);
  const keyHandler = useRef(null);
  useEffect(() => setDraft(state.query), [state.query]);
  function commit(value) {
    setDraft(value);
    setExpanded(true);
    update((previous) => ({ ...previous, literal: false, query: value }));
  }
  const Element = compact ? "div" : Reveal;
  return (
    <Element
      {...(!compact ? { kind: "quiet", order: 2 } : {})}
      data-clarity-mask="true"
      className={`hero-search${compact ? " compact-search" : ""}`}
      inert={inactive || undefined}
      aria-hidden={inactive || undefined}
    >
      <label htmlFor={inputId}>{t("searchLabel")}</label>
      <div
        className={`search-field ant-input-affix-wrapper${focused ? " ant-input-affix-wrapper-focused" : ""}`}
        onClick={() => inputRef.current?.focus()}
      >
        <span className="ant-input-prefix"><SearchMagnifierIcon compact={compact} /></span>
        <input
          ref={inputRef}
          id={inputId}
          aria-expanded="false"
          type="search"
          className="ant-input"
          autoComplete="off"
          placeholder={t("searchPlaceholder")}
          value={draft}
          onFocus={() => {
            setRequested(true);
            setFocused(true);
            setExpanded(true);
          }}
          onBlur={() => {
            setFocused(false);
            setExpanded(false);
            onBlur?.();
          }}
          onChange={(event) => {
            setDraft(event.target.value);
            if (!composing.current) commit(event.target.value);
          }}
          onCompositionStart={() => {
            composing.current = true;
            setExpanded(false);
          }}
          onCompositionEnd={(event) => {
            composing.current = false;
            commit(event.currentTarget.value);
          }}
          onKeyDown={(event) => {
            if (
              !composing.current &&
              !event.nativeEvent.isComposing &&
              event.keyCode !== 229
            )
              keyHandler.current?.(event);
          }}
        />
      </div>
      {requested && (
        <DeferredFeature t={t} loadingFallback={null}>
          <SearchSuggestions
            taskIds={suggestedTaskIds(state.query)}
            {...{
              state,
              update,
              items,
              allItems,
              taskOptions,
              t,
              focused,
              expanded,
              keyHandler,
            }}
            expand={() => setExpanded(true)}
            dismiss={() => setExpanded(false)}
            inputRef={inputRef}
          />
        </DeferredFeature>
      )}
    </Element>
  );
}
