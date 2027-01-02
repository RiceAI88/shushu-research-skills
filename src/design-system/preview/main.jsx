import React, { useState, useRef, useEffect, useId } from "react";
import { createRoot } from "react-dom/client";
import {
  DesktopOutlined,
  TabletOutlined,
  MobileOutlined,
  SunOutlined,
  MoonOutlined,
  DownOutlined,
  CheckOutlined,
  SearchOutlined,
  CloseOutlined,
  ArrowRightOutlined,
  StarOutlined,
  StarFilled,
  ExpandOutlined,
  LaptopOutlined,
  CopyOutlined,
} from "@ant-design/icons";
import { FEATURED_DISCOVER_SKILLS as skills } from "../../discoverData";
import examples from "../../../config/usage-examples.json";
import { caseTrustInfo, outputCase } from "../../outputCases";
import "../tokens/index.css";
import "./preview.css";

import { Switch } from "../Switch";
import "../modal.css";

function Client({ t, value, change }) {
  const ref = useRef(null),
    trigger = useRef(null);
  const [open, set] = useState(false);
  const items = [
    t("自动匹配", "Auto detect"),
    "Claude Code",
    "Codex",
    "Cursor",
  ];
  function move(i) {
    ref.current
      .querySelectorAll("[role=menuitemradio]")
      [(i + items.length) % items.length]?.focus();
  }
  useEffect(() => {
    if (open) move(value);
  }, [open, value]);
  return (
    <div
      className="client"
      ref={ref}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) set(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          e.preventDefault();
          set(false);
          trigger.current.focus();
        }
        if (["ArrowDown", "ArrowUp"].includes(e.key)) {
          e.preventDefault();
          if (!open) set(true);
          else
            move(
              Number(e.target.dataset.index) + (e.key === "ArrowDown" ? 1 : -1),
            );
        }
      }}
    >
      <button
        className="outline"
        ref={trigger}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => set(!open)}
      >
        <LaptopOutlined />
        {items[value]}
        <DownOutlined />
      </button>
      {open && (
        <div className="menu" role="menu">
          {items.map((v, i) => (
            <button
              role="menuitemradio"
              aria-checked={i === value}
              data-index={i}
              key={i}
              onClick={() => {
                change(i);
                set(false);
                trigger.current.focus();
              }}
            >
              {v}
              {value === i && <CheckOutlined />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function Search({ t, lang }) {
  const [q, set] = useState(""),
    [open, show] = useState(false),
    [index, at] = useState(0);
  const id = useId(),
    title = "title_" + lang;
  const found = skills
    .filter((s) =>
      (s[title] + s.repo + s["desc_" + lang])
        .toLowerCase()
        .includes(q.trim().toLowerCase()),
    )
    .slice(0, 5);
  function pick(s) {
    if (s) set(s[title]);
    show(false);
    at(0);
  }
  return (
    <div className="search">
      <SearchOutlined />
      <input
        role="combobox"
        aria-expanded={open}
        aria-controls={id}
        aria-activedescendant={open && found.length ? id + index : undefined}
        placeholder={t("搜索任务或仓库", "Search tasks or repositories")}
        value={q}
        onChange={(e) => {
          set(e.target.value);
          show(true);
          at(0);
        }}
        onFocus={() => show(true)}
        onBlur={() => show(false)}
        onKeyDown={(e) => {
          if (e.nativeEvent.isComposing) return;
          if (e.key === "Escape") show(false);
          if (e.key === "Enter" && open) pick(found[index]);
          if (["ArrowDown", "ArrowUp"].includes(e.key) && found.length) {
            e.preventDefault();
            show(true);
            at(
              (index + (e.key === "ArrowDown" ? 1 : -1) + found.length) %
                found.length,
            );
          }
        }}
      />
      {open && (
        <div role="listbox" id={id} className="menu">
          {found.map((s, i) => (
            <button
              tabIndex={-1}
              key={s.repo}
              role="option"
              id={id + i}
              aria-selected={index === i}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => pick(s)}
            >
              {s[title]}
            </button>
          ))}
          {!found.length && <p>{t("未找到相关任务", "No matches")}</p>}
        </div>
      )}
    </div>
  );
}

// 两种文案共享一个网格单元，由较高的一项撑开，避免切换时推动后续步骤。
function StableText({ index, items }) {
  return (
    <span className="stable">
      {items.map((text, i) => (
        <span
          key={i}
          style={{ visibility: i === index ? "visible" : "hidden" }}
        >
          {text}
        </span>
      ))}
    </span>
  );
}
function Steps({ t, notify }) {
  const [mode, setMode] = useState(0),
    [agent, setAgent] = useState(0);
  const example = examples[skills[1].repo];
  const prompt = t(example.prompt_zh, example.prompt_en);
  const prompts = [
    t("请帮我安装", "Please install") +
      " " +
      skills[1].repo +
      (agent ? " · " + ["", "Claude Code", "Codex", "Cursor"][agent] : ""),
    "git clone https://github.com/" + skills[1].repo,
  ];
  async function copy(text) {
    try {
      await navigator.clipboard.writeText(text);
      notify(t("已复制到剪贴板", "Copied to clipboard"));
    } catch {
      notify(t("请手动复制", "Copy manually"));
    }
  }
  return (
    <div className="steps">
      <h3>
        <b>01</b>
        {t("安装到你的 AI Agent", "Install in your AI agent")}
      </h3>
      <div className="row">
        <Switch
          items={[
            t("客户端自动装", "Agent install"),
            t("终端命令", "Terminal"),
          ]}
          value={mode}
          change={setMode}
        />
        {mode ? (
          <small className="terminal">Git · Shell</small>
        ) : (
          <Client t={t} value={agent} change={setAgent} />
        )}
      </div>
      <div className="snippet row">
        <StableText index={mode} items={prompts} />
        <button className="primary" onClick={() => copy(prompts[mode])}>
          <CopyOutlined />
          {t("复制指令", "Copy")}
        </button>
      </div>
      <hr />
      <h3>
        <b>02</b>
        {t("装好后，发送这段话开始使用", "Get started")}
      </h3>
      <div className="snippet">
        <div className="row">
          <small>{t("提示词示例", "Tailored example")}</small>
          <button onClick={() => copy(prompt)}>
            <CopyOutlined />
            {t("复制提示词", "Copy prompt")}
          </button>
        </div>
        <p>{prompt}</p>
      </div>
    </div>
  );
}

const skill = skills[1];
const sample = outputCase(skill.repo);
const figure = `/thumbs/${sample.id}/official.webp.webp`;
const sizes = ["xs", "sm", "md", "lg", "xl"];
function App() {
  const [lang, L] = useState("zh"),
    [dark, D] = useState(false),
    [device, W] = useState(0),
    [star, S] = useState(false),
    [tab, T] = useState(0),
    [message, M] = useState(""),
    [active, A] = useState(0);
  const drawer = useRef(null),
    modal = useRef(null),
    timer = useRef();
  const t = (zh, en) => (lang === "zh" ? zh : en);
  const trust = caseTrustInfo(sample, lang === "zh");
  const source = <small className="official">{trust.label}</small>;
  const sections = [
    t("组件组合", "Composition"),
    t("色彩", "Color"),
    t("交互控件", "Controls"),
    t("字体层级", "Typography"),
    t("数据表格", "Table"),
  ];
  function notify(text) {
    clearTimeout(timer.current);
    M(text);
    timer.current = setTimeout(() => M(""), 2200);
  }
  useEffect(() => {
    function sync() {
      const rows = [...document.querySelectorAll("main section")];
      A(
        window.scrollY + innerHeight >=
          document.documentElement.scrollHeight - 1
          ? rows.length - 1
          : Math.max(
              0,
              rows.findLastIndex((el) => el.getBoundingClientRect().top < 150),
            ),
      );
    }
    window.addEventListener("scroll", sync);
    sync();
    return () => window.removeEventListener("scroll", sync);
  }, [device]);
  const image = (
    <img
      src={figure}
      alt={t("多模型分组柱状图", "Grouped comparison of model results")}
    />
  );
  const close = (ref) => (
    <button
      aria-label={t("关闭", "Close")}
      className="icon"
      onClick={() => ref.current.close()}
    >
      <CloseOutlined />
    </button>
  );
  return (
    <div data-ss={dark ? "dark" : "light"} lang={lang}>
      <header>
        <strong>
          <img src="/assets/hamster-logo.png" alt="" />
          科研鼠鼠 <small>Design System 1.0</small>
        </strong>
        <div className="devices">
          <Switch
            value={device}
            change={W}
            items={[DesktopOutlined, TabletOutlined, MobileOutlined].map(
              (Icon, i) => (
                <span
                  title={["Desktop", "Tablet", "Mobile"][i]}
                  aria-label={["Desktop", "Tablet", "Mobile"][i]}
                  key={i}
                >
                  <Icon />
                </span>
              ),
            )}
          />
        </div>
        <div className="tools">
          <button onClick={() => L(t("en", "zh"))}>{t("EN", "中文")}</button>
          <button
            className="icon"
            aria-label={t("切换主题", "Theme")}
            onClick={() => D(!dark)}
          >
            {dark ? <SunOutlined /> : <MoonOutlined />}
          </button>
        </div>
      </header>
      <div className="layout">
        <nav>
          {sections.map((name, i) => (
            <a
              href={"#part" + i}
              key={i}
              aria-current={active === i ? "location" : undefined}
            >
              <small>0{i + 1}</small>
              {name}
            </a>
          ))}
        </nav>
        <main style={{ maxWidth: ["100%", "768px", "390px"][device] }}>
          <section id="part0">
            <div className="intro">
              <h1>
                {t("科研", "Research ")}
                <em>Skill</em>
                {t(" 详情", " detail")}
              </h1>
              <small>SM · 28 px / 12 px / 500</small>
            </div>
            <div className="demo">
              <article>
                <div className="row">
                  <h3>{skill["title_" + lang]}</h3>
                  <button
                    className="icon"
                    aria-label={t("收藏", "Save")}
                    aria-pressed={star}
                    onClick={() => S(!star)}
                  >
                    {star ? <StarFilled /> : <StarOutlined />}
                  </button>
                </div>
                <small>{skill.repo}</small>
                <button
                  aria-label={t("放大图表", "Expand figure")}
                  className="figure"
                  onClick={() => modal.current.showModal()}
                >
                  {image}
                  <ExpandOutlined />
                </button>
                <div className="row">
                  {source}
                  <button
                    className="link"
                    onClick={() => drawer.current.showModal()}
                  >
                    {t("查看详情", "View details")}
                    <ArrowRightOutlined />
                  </button>
                </div>
              </article>
              <Steps t={t} notify={notify} />
            </div>
          </section>
          <section id="part1">
            <h2>{sections[1]}</h2>
            <div className="colors">
              {[
                "bg",
                "soft",
                "line",
                "muted",
                "ink",
                "brand",
                "action-hover",
                "action",
                "link",
                "official",
                "verified",
              ].map((key) => (
                <button
                  key={key}
                  onClick={async (e) => {
                    const hex = e.currentTarget.lastChild.textContent;
                    try {
                      await navigator.clipboard.writeText(hex);
                      notify(t("已复制 ", "Copied ") + hex);
                    } catch {
                      notify(hex);
                    }
                  }}
                >
                  <i style={{ background: "var(--ss-" + key + ")" }} />
                  {key}
                  <small
                    ref={(el) => {
                      if (el)
                        el.textContent = getComputedStyle(el)
                          .getPropertyValue("--ss-" + key)
                          .trim()
                          .toUpperCase();
                    }}
                  />
                </button>
              ))}
            </div>
          </section>
          <section id="part2">
            <h2>{sections[2]}</h2>
            <div className="row">
              {sizes.map((size) => (
                <button
                  key={size}
                  className="primary"
                  style={Object.fromEntries(
                    ["height", "font", "pad"].map((k) => [
                      "--" + k,
                      "var(--ss-" + size + "-" + k + ")",
                    ]),
                  )}
                  onClick={(e) =>
                    notify(
                      size.toUpperCase() +
                        " · " +
                        e.currentTarget.offsetHeight +
                        " px",
                    )
                  }
                >
                  {size.toUpperCase()}
                </button>
              ))}
              <button disabled>{t("不可用", "Disabled")}</button>
            </div>
            <div className="fields">
              <input placeholder={t("输入研究主题", "Research topic")} />
              <Search t={t} lang={lang} />
            </div>
            <Switch
              tabs
              items={[t("交互反馈", "Feedback"), t("弹出层", "Overlays")]}
              value={tab}
              change={T}
            />
            <div className="row">
              {tab ? (
                <>
                  <button
                    className="outline"
                    onClick={() => drawer.current.showModal()}
                  >
                    Drawer
                  </button>
                  <button
                    className="outline"
                    onClick={() => modal.current.showModal()}
                  >
                    Modal
                  </button>
                </>
              ) : (
                <button
                  className="outline"
                  onClick={() => notify(t("已保存", "Saved"))}
                >
                  Toast
                </button>
              )}
            </div>
          </section>
          <section id="part3">
            <h2>{sections[3]}</h2>
            {[
              "display",
              "h1",
              "h2",
              "detail",
              "card",
              "module",
              "text",
              "desc",
              "label",
              "caption",
            ].map((k) => (
              <div className="sample" key={k}>
                <small>{k}</small>
                <span style={{ font: "var(--ss-" + k + ")" }}>
                  {t("科研工具", "Research")} Skills
                </span>
              </div>
            ))}
          </section>
          <section id="part4">
            <h2>{sections[4]}</h2>
            <table>
              <thead>
                <tr>
                  {[
                    t("网络深度", "Depth"),
                    t("单裁剪错误率", "Single crop"),
                    t("十裁剪错误率", "Ten crop"),
                  ].map((v) => (
                    <th key={v}>{v}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[
                  [121, "25.02", "23.61"],
                  [169, "23.80", "22.08"],
                  [201, "22.58", "21.46"],
                  [264, "22.15", "20.80"],
                ].map(([n, a, b]) => (
                  <tr key={n}>
                    <td>{n}</td>
                    <td>{a}%</td>
                    <td>{b}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
          <dialog className="drawer" ref={drawer}>
            <div className="row">
              <h2>{skill["title_" + lang]}</h2>
              {close(drawer)}
            </div>
            <p>{skill["desc_" + lang]}</p>
            <div className="case">
              {source}
              <button
                className="figure"
                aria-label={t("放大图表", "Expand figure")}
                onClick={() => modal.current.showModal()}
              >
                {image}
                <ExpandOutlined />
              </button>
            </div>
            <Steps t={t} notify={notify} />
            {message && <output>{message}</output>}
          </dialog>
          <dialog className="modal" ref={modal}>
            <div className="row">
              <h3>{skill["title_" + lang]}</h3>
              {close(modal)}
            </div>
            {image}
          </dialog>
          {message && <output>{message}</output>}
        </main>
      </div>
    </div>
  );
}
if (import.meta.env.DEV)
  createRoot(document.getElementById("root")).render(<App />);
