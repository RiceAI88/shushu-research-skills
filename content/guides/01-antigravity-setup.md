---
slug: antigravity-setup
order: 1
group: 客户端可视化教程
card_title: Antigravity 客户端
badge: 新手首选
card_desc: Google 官方桌面端 · 全程点鼠标零命令行
title: Google Antigravity 客户端零基础安装与科研 Skills 挂载教程
summary: 全程图形界面、无需打开黑框命令行：5 分钟在 macOS / Windows 装好 Google Antigravity 桌面客户端，拖入论文文件夹并自动挂载科研 Skills。
reading_time: 3 分钟
updated: 2026-11-28
---

对于第一次使用科研 AI Agent 的同学，**Google Antigravity 桌面客户端**是最友好的起点：它自带左侧可视化文件夹树、中间文档与配图实时预览、右侧中文对话框，**全程点鼠标就能完成安装和科研技能挂载，完全不需要敲黑框命令行**。

## 1. 下载安装桌面客户端并打开论文文件夹

1. 前往 **Google Antigravity 官方网站**下载对应系统的桌面安装包（macOS 支持 Apple Silicon 与 Intel 芯片 `.dmg`，Windows 支持 Win10/11 `.exe` 安装程序），像安装微信或 Office 一样拖入应用或双击完成安装。
2. 打开客户端并登录 Google 账号。
3. 在电脑桌面新建一个专门存放当前课题的文件夹（例如 `我的毕业论文-2026`，把要读的 PDF 文献或实验数据 `.csv` 放进去），点击客户端左上角的 **File → Open Folder（打开文件夹）** 选中它。

> [!TIP]
> 只要用「打开文件夹」关联了你的课题目录，右侧对话框里的 AI 就能直接读取该文件夹下的 PDF 论文、Word / LaTeX 初稿与实验表格，不需要再反复手动上传附件。

![桌面科研 AI 客户端三栏工作区示意：左看课题文件夹、中看改稿预览、右发口令自动装 Skill](guides/client-workspace-flow.svg)

## 2. 零命令行把本站科研 Skills 装进客户端

看中本站榜单里的任意一款科研 Skill 后，你**不需要自己敲任何安装命令**，推荐任选以下两种纯图形界面方式：

### 方式一：复制一句话发给右侧对话框，让客户端自动帮你装（最省心）

点开本站任意 Skill 卡片复制它的 GitHub 仓库地址（或卡片上的安装口令），直接粘贴到 Antigravity 右侧聊天输入框发送，客户端内置的智能体就会自动帮你下载并挂载好：

```text
请帮我把这个科研 Skill 仓库下载并配置到当前工作区的 .agents/skills/ 文件夹中，装好后告诉我怎么用：https://github.com/K-Dense-AI/scientific-agent-skills
```

当聊天框弹出绿色的确认按钮（**Run / Allow**）时，用鼠标点一下同意，几秒钟即自动部署完成。

### 方式二：客户端面板添加或鼠标拖拽文件夹

- **内置面板管理**：点击客户端侧边栏的 **Customizations / Skills（技能与插件）** 图标，可直接查看当前已启用的全部本地技能或从市场一键添加。
- **ZIP 拖拽安装**：在目标 GitHub 仓库页面点击右上角绿色 **Code → Download ZIP** 解压到本地，直接用鼠标把包含 `SKILL.md` 的技能文件夹拖进论文目录下的 `.agents/skills/` 文件夹中，Antigravity 会立即自动识别生效。

## 3. 在客户端对话框发出第一句科研指令

装好技能后，直接在右侧对话框里输入 `@` 点选文件夹里的文献或数据表，用大白话吩咐任务即可：

```text
请调用刚装好的科研技能，精读文件夹里的 @paper.pdf，按「核心研究假设 → 实验设计 → 关键结论 → 局限性」整理成结构化中文笔记，保存为 reading-notes.md。
```

生成好的笔记、表格或高清科研配图会直接出现在左侧文件列表里，点击即可在中间窗口实时双栏预览与修改。

## 4. 常见客户端使用小贴士

- **想让所有课题文件夹共用同一套技能？** 对右侧 AI 说一句「请把这个技能放到我电脑的全局技能目录 `~/.agents/skills/` 里」，以后新建任何论文文件夹都能直接调用。
- **如何确认技能已经被成功调用？** 发送任务后，右侧对话流顶部会显示 `Reading SKILL.md` 状态卡片，代表 AI 正在严格按照该科研技能的学术规范执行。
