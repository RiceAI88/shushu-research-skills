---
slug: cursor-skills-setup
order: 4
group: 客户端可视化教程
card_title: Cursor 桌面客户端
badge: 改稿最直观
card_desc: 左看论文右对话 · 红绿对比逐句点选接受修改
title: Cursor 桌面客户端零基础安装与双栏改论文实操指南
summary: 双击安装即用，通过真实官网下载页与本站抽屉实录图，带你 5 分钟完成 Cursor 桌面端安装、科研 Skill 挂载，以及“左看原稿、右发指令、红绿逐句点选接受”的高效改论文体验。
reading_time: 4 分钟
updated: 2026-12-21
---

如果你经常写 **LaTeX / Markdown 论文**，或者习惯在改论文、调代码时**亲眼盯着 AI 到底改了哪几个词、哪一行公式**，**Cursor 桌面客户端**是非常直观的双栏工作台：左边实时打开论文原稿，右边是 AI Agent 对话窗，每一处修改都会用红绿高亮标出，鼠标点「Accept」才正式落盘。

## 1. 下载安装客户端并打开课题文件夹

1. 前往 Cursor 官网下载页（[cursor.com/downloads](https://cursor.com/downloads)），点击右上角 **Download** 下载对应 macOS 或 Windows 的桌面安装包，双击一键安装并登录账号：

![Cursor 官网下载页实录：支持 macOS / Windows 桌面客户端，内置多模型与 Agent 双栏工作区](guides/cursor-official-download.png)

2. 打开软件后点击欢迎页的 **Open Project（打开项目）**，直接选中你存放论文初稿（`.tex` / `.md` / `.docx`）与实验数据的文件夹。
3. 按快捷键 `Cmd + I`（Windows 按 `Ctrl + I`）或点击右上角侧栏按钮，确保右侧 **Agent 对话面板**处于展开状态，左下角模式保持默认的 **Agent**。

## 2. 一键挂载本站科研 Skills（零命令行）

Cursor 原生兼容 `.cursor/skills/` 与 `.agents/skills/` 两种技能目录。在本站首页工具栏「全部平台」筛出 **`Cursor`**，点开任意科研 Skill 卡片的详情抽屉：

![科研鼠鼠详情抽屉实录：点击第 2 步橙色「复制客户端口令」，直接发给 Cursor 右侧 Agent 对话框](guides/site-drawer-quickstart.png)

### 方法一：直接让右侧 Agent 对话框自动下载挂载（推荐）

点击第 2 步 **「复制客户端口令」**，粘贴到 Cursor 右侧 Agent 聊天框回车发送：

```text
请帮我把这个科研 Skill 仓库下载放到当前项目的 .cursor/skills/ 文件夹中，装好后告诉我包含哪些可用技能：https://github.com/Yuan1z0825/nature-skills
```

点击对话流里弹出的运行确认按钮，Cursor 就会自动创建好目录并拉取全部规则文件。

### 方法二：手动下载 ZIP 拖入目录

1. 也可以在 GitHub 页面点击绿色 **`<> Code → Download ZIP`** 解压后，用鼠标把含 `SKILL.md` 的文件夹直接拖进左侧文件树的 `.cursor/skills/` 目录中。
2. 打开 `Cursor Settings（设置） → Rules & Skills`，即可直观看到当前项目已识别到的全部本地科研 Skills 开关。

## 3. 左看原稿、右发指令：可视化逐句改论文

在右侧聊天框输入 `@` 选中你的论文文件与想要调用的科研技能，发送具体需求：

```text
请按已安装的学术润色技能规范，优化 @section_method.tex 中的长难句表达：保留全部数学符号与引用编号，去除防御性语气和常见 AI 模板词，改完后让我逐处确认。
```

AI 改完后，左边编辑器会立刻出现清晰的红绿对照视图，你可以逐段点 **Accept（接受）** 或 **Reject（退回）**，既省时间又完全不怕被 AI 改偏原意。
