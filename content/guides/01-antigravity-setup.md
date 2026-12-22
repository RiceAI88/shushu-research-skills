---
slug: antigravity-setup
order: 2
group: 软件安装
card_title: Antigravity 客户端
badge: 上手最快
card_desc: Google 官方桌面端 · 全程点鼠标就能用
cover: guides/cover-antigravity.jpg
title: Google Antigravity 安装与配置教程
summary: 不用敲代码，全程点鼠标就能装好 Google Antigravity 客户端，打开本地论文文件夹，直接把本站的科研 Skill 装进去用。
reading_time: 5 分钟
updated: 2026-12-22
---

对于第一次使用科研 AI Agent 的本硕博同学，**Google Antigravity 桌面客户端**是最容易上手的起点：左侧是直观的论文文件夹树，中间实时预览文档与生成的科研配图，右侧是中文对话框，**全程点鼠标就能把文献精读、论文润色、画图和数据分析跑通，不需要学黑框命令行**。

## 1. 下载安装客户端并关联你的课题文件夹

1. 前往 **Google Antigravity 官方网站**（[antigravity.google](https://antigravity.google/)）点击右上角 **Download** 下载对应系统的桌面安装包（macOS 支持 Apple Silicon 与 Intel 芯片 `.dmg`，Windows 支持 Win10/11 `.exe` 安装程序），像装微信或 WPS 一样双击完成安装：

![Google Antigravity 官网实录：点击右上角 Download 按钮下载对应 macOS 或 Windows 桌面安装包](guides/antigravity-official-site.png)
2. 打开客户端并登录你的 Google 账号（请确保代理节点已切到美国/日本/新加坡等支持地区，且已按 [《外网怎么用不封号》](#guide/network-and-account-safety) 开启 TUN 模式；如果登录时弹出 `Verify` 扫码/扫脸验证或 Google 扫码验证，可直接查看 [《被 Antigravity 弹 Verify 扫码/扫脸卡疯了？》](#guide/antigravity-qr-verification) 与 [《登录 Google 账号提示扫码验证怎么解决？》](#guide/google-login-qr-verification)）。
3. 在电脑桌面新建一个专门存放当前课题的文件夹（例如 `毕业论文-2026`），把要读的 PDF 文献、实验数据 `.csv` 或 Word/LaTeX 初稿放进去。
4. 点击客户端左上角的 **File → Open Folder（打开文件夹）** 选中这个目录。

> [!TIP]
> 只要关联了课题文件夹，右侧对话框里的 AI 就能直接读取目录里的 PDF、表格和代码，并在当前文件夹直接生成高清 PDF/PNG 图表与改写后的稿件，再也不用每次手动上传附件。

## 2. 从本站一键挂载科研 Skills（无需敲命令）

在本站首页工具栏先点 **「全部平台」** 筛出 `Antigravity`（也可以顺便按专业和任务筛），挑中一款高星科研 Skill：

![科研鼠鼠首页实录：在工具栏「全部平台」下拉中直接筛选 Antigravity 适配的科研 Skills](guides/site-platform-filter.png)

点开卡片详情抽屉，你会看到下方这样的 3 步上手界面：

![科研鼠鼠详情抽屉实录：点击第 2 步「复制客户端口令」，直接发给 Antigravity 右侧对话框即可自动装好](guides/site-drawer-quickstart.png)

### 方式一：复制一句话发给右侧对话框自动装（最省心）

点击抽屉第 2 步橙色按钮 **「复制客户端口令」**，粘贴到 Antigravity 右侧聊天输入框直接回车发送：

```text
请帮我把这个科研 Skill 仓库下载并配置到当前工作区的 .agents/skills/ 文件夹中，装好后告诉我怎么用：https://github.com/K-Dense-AI/scientific-agent-skills
```

当聊天流里弹出运行确认按钮（**Run / Allow**）时，用鼠标点一下同意，客户端会自动完成下载、解压和技能目录配置。

### 方式二：客户端无法直连 GitHub 时的 ZIP 手动拖入法

如果校园网限制导致客户端拉取超时，直接在浏览器打开该 Skill 的 GitHub 页面，点击右上角绿色 **`<> Code → Download ZIP`** 下载压缩包：

![GitHub 下载实录：点击右上角绿色 Code → Download ZIP 下载压缩包，解压后拖入 .agents/skills/ 即可](guides/github-download-zip.png)

解压后，把包含 `SKILL.md` 的文件夹直接拖进你论文目录下的 `.agents/skills/` 文件夹中（如果看不到 `.agents` 目录，macOS 按 `Command + Shift + .`，Windows 勾选「查看 → 显示 → 隐藏的项目」），重启对话即可自动生效。

## 3. 在客户端发出第一句科研指令

装好后，回到本站详情抽屉，除了第 3 步的「提示词案例」，还可以往下滑看它包含的**子技能列表与典型产出文件**，点任意子技能即可一键复制调用词：

![科研鼠鼠详情抽屉实录：查看该 Skill 的典型产出文件，并点击子技能名一键复制专属调用词](guides/site-drawer-prompt.png)

把【】替换成你目录里的真实文件名发给右侧对话框：

```text
请调用已安装的科研绘图技能，读取当前文件夹中的 experiment_results.csv，绘制一张符合 Nature 子刊风格的双栏分组柱状图（含误差棒与显著性标注），导出 300 DPI PDF 矢量图并保留可复现 Python 脚本。
```

## 4. 新手高频问题 3 秒排查

- **发完口令一直转圈或报 `Connection timed out`**：代理软件未开启 **TUN / 虚拟网卡模式**，打开后彻底重启 Antigravity 即可（详见 [《外网怎么用不封号》](#guide/network-and-account-safety)）。
- **不知道装没装成功**：直接在右侧聊天框问一句“当前工作区已经加载了哪些 skills？”，AI 会把所有可用技能名列给你看。
- **想看改稿细节怕改坏原稿**：可以在指令末尾加一句“先不要覆盖原文件，把修改后的版本另存为 `draft_v2.md`”，安全无风险。
