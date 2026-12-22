---
slug: codex-cli-setup
order: 4
group: 软件安装
card_title: OpenAI Codex 客户端
badge: 跑数据推荐
card_desc: 直接登 ChatGPT 账号 · 免折腾 API Key
cover: guides/cover-codex-cli.jpg
title: OpenAI Codex 客户端安装教程（直接登 ChatGPT 账号）
summary: 不用折腾 API Key，直接用平时的 ChatGPT Plus / Pro 账号登录 OpenAI Codex 插件或桌面端，就能拿来写代码、跑 Stata/R/Python 回归和画图。
reading_time: 5 分钟
updated: 2026-12-22
---

**OpenAI Codex** 在数学推导、Stata/R/Python 实证统计回归、消融实验代码复现与顶刊数据绘图上表现非常稳。很多人以为用 Codex 必须配命令行和按量收费的 API Key——其实 **OpenAI 官方已经提供免费的可视化 VS Code 扩展与桌面客户端，直接用你的 ChatGPT Plus / Pro / Team 账号网页一键登录就能用**。

## 1. 安装 OpenAI Codex 可视化客户端（推荐 VS Code 官方扩展）

### 方式一：在 VS Code 中一键装「OpenAI Codex」官方图形面板（Windows / macOS 全通用）

1. 打开免费的 **VS Code**，点击最左侧竖栏的 **Extensions（扩展商店）** 图标。
2. 搜索 **`Codex`**，认准下面实录图里带有 **OpenAI 官方蓝标认证** 的 `Codex – OpenAI's coding agent`，点击绿色 **`Install`** 按钮：

![VS Code 官方扩展商店实录：认准 OpenAI 蓝标认证的 Codex 扩展，支持直接使用 ChatGPT Plus / Pro 账号登录](guides/vscode-codex-extension.png)

3. 安装完成后点击左侧栏出现的 **Codex 图标**呼出聊天侧栏，点击 **Sign in with ChatGPT** 在弹出的浏览器里授权登录，**无需填写任何 API Key**（若登录时提示「电话号码是必填项」或想开启 OTP 防止频繁二次验证，可直接看 [《Codex 登录卡在「电话号码是必填项」怎么办？》](#guide/codex-phone-verification-and-otp)）。
4. 点击顶部 **File → Open Folder** 打开你的实验数据或论文文件夹。

### 方式二：安装 OpenAI Codex 独立桌面客户端

macOS / Windows 用户也可以在 OpenAI 官方文档页查看并下载 Codex 桌面客户端，打开后同样点击 **Sign in with ChatGPT** 登录，左上角点 **Choose project** 选中课题文件夹即可开始使用：

![OpenAI Codex 官方文档与客户端界面实录：左侧管理多个科研项目目录，右侧直接用自然语言发科研任务](guides/openai-codex-docs.png)

> [!TIP]
> Codex 内置了直观的**操作审批卡片**：每当它准备运行 Python/R 脚本、清洗数据表或修改文档时，界面会先列出预览，你点一下 `Approve` 才会执行，完全可控。

## 2. 一键挂载本站科研 Skills（无需手动敲命令）

在本站首页工具栏「全部平台」中筛选 **`Codex (GPT)`**，挑中你的学科 Skill：

![科研鼠鼠首页实录：在工具栏「全部平台」中直接筛出适配 Codex (GPT) 的科研 Skills](guides/site-platform-filter.png)

点开任意高星科研 Skill 卡片的详情抽屉：

![科研鼠鼠详情抽屉实录：点第 2 步橙色「复制客户端口令」，发给 Codex 对话框即可自动配置到位](guides/site-drawer-quickstart.png)

### 方法一：聊天框发一句话自动装（推荐）

点击抽屉第 2 步的 **「复制客户端口令」**，粘贴到 Codex 对话框直接发送：

```text
请帮我把这个 GitHub 仓库里的科研技能下载并配置到当前项目的 .agents/skills/ 文件夹中：https://github.com/K-Dense-AI/scientific-agent-skills
```

在对话框弹出的网络与写入确认卡片上点 **Approve（批准）**，Codex 会自动把整套技能包配置进 `.agents/skills/` 目录。

### 方法二：手动下载 ZIP 拖入目录

如果校园网限制导致拉取超时，可先按 [《外网怎么用不封号》](#guide/network-and-account-safety) 开启代理 **TUN 模式**；或在浏览器打开 GitHub 点绿色 `<> Code → Download ZIP` 解压后，直接把含 `SKILL.md` 的文件夹拖进课题目录下的 `.agents/skills/` 中：

![GitHub 下载实录：点绿色 Code → Download ZIP 下载压缩包，解压后将含 SKILL.md 的文件夹拖入 .agents/skills/](guides/github-download-zip.png)

## 3. 在客户端里跑通数据分析与论文配图

把你的实验数据（如 `experiment.csv` 或 `.dta`）放进课题文件夹后，在 Codex 对话框里直接用中文发需求：

```text
请使用已安装的科学数据分析与绘图技能，读取当前文件夹下的 experiment.csv：先做正态性与组间显著性检验并汇总成学术三线表，再生成一张期刊投稿级高清箱线散点组合图（保存为 figure1.pdf 和可复现脚本）。
```

跑完后，你可以直接在左侧文件树里点开生成的 `figure1.pdf` 预览；如果坐标轴字号太小或配色想换成色盲友好蓝橙色板，直接用中文追问一句，Codex 会自动修改脚本并重新出图。
