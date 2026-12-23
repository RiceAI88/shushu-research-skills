---
slug: claude-code-setup
order: 3
group: 软件安装
card_title: Claude Code 客户端
badge: 写论文推荐
card_desc: 桌面端 & VS Code 插件 · 不用敲命令
cover: guides/cover-claude-code.jpg
title: Claude Code 客户端安装教程（不用敲命令）
summary: 怕黑框命令行？直接装 Claude 桌面端或 VS Code 官方插件，点点鼠标就能用 Claude Code 润色英文论文、整理文献综述和写审稿回复。
reading_time: 5 分钟
updated: 2026-12-22
---

**Claude Code** 在英文 SCI 论文写作、长篇文献综述逻辑梳理、去除 AI 腔以及审稿意见逐条返修（Rebuttal）上表现极强。很多同学一看到命令行就被劝退——其实**完全不需要敲终端命令**，直接装 **Claude 官方桌面端** 或 **VS Code 官方图形扩展**，纯点鼠标就能用上完整能力。

## 1. 任选一种可视化客户端安装（二选一）

### 路线 A：VS Code 官方「Claude Code」图形插件（最推荐，支持红绿逐句对比改稿）

1. 先安装免费的 **VS Code** 编辑器（支持 macOS / Windows），打开后点击最左侧竖栏的积木图标（**Extensions 扩展商店**）。
2. 在搜索框输入 **`Claude Code`**，认准下面实录图里带有 **Anthropic 官方蓝标认证** 的 `Claude Code for VS Code`，点击绿色 **`Install`** 按钮一键装好：

![VS Code 官方扩展商店实录：认准 Anthropic 蓝标认证的 Claude Code for VS Code，点击绿色 Install 即可安装](guides/vscode-claude-extension.png)

3. 装好后在 VS Code 左上角点 **File → Open Folder** 打开你的论文文件夹，点击界面左侧或右上角出现的 **Claude 星芒图标**，点 **Sign in** 在浏览器里一键授权登录你的 Claude Pro / Max 账号即可（无需配置 API Key）。

> [!TIP]
> 图形插件版最香的功能是**可视化逐句对比（Diff View）**：Claude 润色你的英文段落时，左边红底标出原句、右边绿底标出改写句，你逐条确认点 `Accept` 才会写入文件，绝对不会把原始实验数据和引用标签改乱。

### 路线 B：Claude Desktop 官方桌面客户端（适合纯写 Word / Markdown 同学）

1. 前往 Claude 官方下载页（[claude.ai/download](https://claude.ai/download)）下载安装 macOS 或 Windows 版 **Claude Desktop 桌面客户端**并登录账号：

![Claude 官方下载页实录：支持 macOS 与 Windows 桌面客户端，安装后可直接授权访问本地论文文件夹](guides/claude-desktop-download.png)

2. 在软件顶栏切换到 **Code / Cowork（本地文件夹工作区模式）**，点击 **Select Folder** 选中你电脑上的论文目录，即可直接在聊天窗口读写本地 PDF 与草稿。

## 2. 一键挂载本站科研 Skills（零命令行）

在本站首页工具栏的 **「全部平台」** 下拉中直接筛出 **`Claude Code`**，挑中合适的科研 Skill：

![科研鼠鼠首页实录：在工具栏「全部平台」下拉菜单中筛选支持 Claude Code 的科研 Skills](guides/site-platform-filter.png)

点开详情抽屉即可看到 3 步上手面板：

![科研鼠鼠详情抽屉实录：点第 2 步橙色「复制客户端口令」，直接粘贴到 Claude Code 聊天框回车即可](guides/site-drawer-quickstart.png)

### 方法一：聊天框发一句话自动装（推荐）

点击第 2 步 **「复制客户端口令」**，粘贴进 Claude Code 对话框直接发送：

```text
请帮我把这个科研 Skill 仓库下载安装到当前项目的 .claude/skills/ 目录中，并确认它已生效：https://github.com/Imbad0202/academic-research-skills
```

弹出权限确认卡片时点击 **Allow（允许）**，几秒钟即自动下载并挂载到位。

### 方法二：手动下载 ZIP 拖入 `.claude/skills/`

如果校园网限制导致拉取超时，可先按 [《外网怎么用不封号》](#guide/network-and-account-safety) 开启代理的 **TUN 模式**；或者直接在 GitHub 点绿色 `<> Code → Download ZIP` 解压，把含 `SKILL.md` 的文件夹拖进论文目录下的 `.claude/skills/` 目录（隐藏文件夹显示快捷键见 [《GitHub 零基础上手》](#guide/github-beginner-guide)）：

![GitHub 下载实录：点击绿色 Code → Download ZIP 下载压缩包，解压后拖入 .claude/skills/ 即可](guides/github-download-zip.png)

## 3. 在客户端面板里润色论文与写 Rebuttal

装好 Skill 后，在 Claude Code 输入框里敲 `/` 可以看到所有已挂载的技能列表，也可以直接用 `@文件名` 指定要修改的论文草稿：

```text
请使用学术写作润色技能审阅 @manuscript.tex 的 Introduction 部分：保留全部原始实验数值与 \cite{} 引用标签，删去空泛的 AI 套话，增强段落间的论证衔接，并逐处展示修改对比供我确认。
```

## 4. 账号稳定与防封建议

- **账号门槛**：Claude Code 客户端直接绑定 Claude Pro / Max 会员即可畅用，不需要单独折腾开发者 API Key。
- **网络环境建议**：使用期间请保持稳定的固定节点（美/日/新），切忌频繁跨国切换 IP；如需续费或新开订阅，可直接前往 **[鼠鼠推荐 · AI代充（catfk.com/shop/1991）](https://catfk.com/shop/1991)**（稳定安全、拒绝黑充，质保 30 天订阅，支持开发票）。
