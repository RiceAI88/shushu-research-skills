# 科研鼠鼠 · Skills 导航站

**简体中文** · **[English (README_EN.md)](README_EN.md)**

**面向大学生和研究生，按专业找到适合自己的科研 Skills。**

**科研鼠鼠 · Skills 导航站**（`shushu-research-skills`）由 RiceAI88 整理维护，汇集 GitHub 上用于文献检索、论文阅读、写作、绘图、实验复现、投稿审稿、数据分析和研究计算的 Agent Skills。支持按 12 个学科门类与具体专业、8 类科研任务和适用 AI Agent 筛选，提供中文一句话导读、3 步快速上手指引（标注终端或 AI Agent 对话框执行位置、一键复制安装与双语提示词案例）、10 条专业科研路径与维护状态参考。科研相关工具、工作流与学习资料单独标注。

### [打开科研 Skills 导航 →](https://riceai985.cc/)

[![Skills](https://img.shields.io/badge/Skills-687-e85518)](#skills-榜单)
[![Updated](https://img.shields.io/badge/updated-2026--12--24-64748b)](#收录与更新)
[![CI](https://github.com/RiceAI88/shushu-research-skills/actions/workflows/ci.yml/badge.svg)](https://github.com/RiceAI88/shushu-research-skills/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-64748b)](LICENSE)

[按专业找](#按专业找-skills) · [按任务找](#按科研任务找-skills) · [新手入门](#网站怎么用) · [今日新增](#今日新增-skills) · [Skills 榜单](#skills-榜单) · [科研相关项目](#科研相关项目) · [收录与更新](#收录与更新) · [推荐项目](CONTRIBUTING.md) · [English](README_EN.md)

[![科研 Skills 导航：专业分类、科研任务与项目安装入口](assets/readme-dashboard.png)](https://riceai985.cc/)

*Studio 新版界面预览（极净瓷白 / 深色曜石双主题）；图片中的数量仅代表截图时的数据，最新结果以网站为准。*

觉得有帮助，欢迎点一个 Star 🌟；有好用的 Skills，也欢迎[提交推荐](https://github.com/RiceAI88/shushu-research-skills/issues/new?template=recommend-repo.yml)。

## 按专业找 Skills

先选择学科门类，再选择具体专业和你想完成的科研任务：

[理学](https://riceai985.cc/#discipline=science) · [工学](https://riceai985.cc/#discipline=engineering) · [医学](https://riceai985.cc/#discipline=medicine) · [农学](https://riceai985.cc/#discipline=agriculture) · [经济学](https://riceai985.cc/#discipline=economics) · [管理学](https://riceai985.cc/#discipline=management)

[法学](https://riceai985.cc/#discipline=law) · [文学](https://riceai985.cc/#discipline=literature) · [历史学](https://riceai985.cc/#discipline=history) · [哲学](https://riceai985.cc/#discipline=philosophy) · [教育学](https://riceai985.cc/#discipline=education) · [艺术学](https://riceai985.cc/#discipline=arts)

专业归属依据官方文档（目前已核对覆盖 698 个项目的专业档案，全站 Skills 100% 配备中文导读，持续补充中）；尚未核验专业归属的项目可在“全部”中浏览。选择学科门类后可直观查看各门类数量，并通过栏内“包含通用”开关或工具栏“收录范围”决定是否合并展示跨专业通用 Skills 及科研相关项目。

## 按科研任务找 Skills

| 你想做什么 | 从这里开始 |
|---|---|
| 查找论文、检索参考文献 | [找文献](https://riceai985.cc/#task=find) |
| 阅读、总结或翻译论文 | [读论文](https://riceai985.cc/#task=read) |
| 整理写作思路、修改表达、处理 LaTeX | [写论文](https://riceai985.cc/#task=write) |
| 制作论文配图、图表和科研示意图 | [科研绘图](https://riceai985.cc/#task=figures) |
| 复现实验、运行评估与基准测试 | [实验复现](https://riceai985.cc/#task=reproduce) |
| 准备投稿、审稿与返修回复 | [投稿审稿](https://riceai985.cc/#task=review) |
| 数据处理、统计分析与计量研究 | [数据分析](https://riceai985.cc/#task=analyze) |
| 数值计算、仿真与数学建模 | [研究计算](https://riceai985.cc/#task=compute) |

一个项目可以用于多个场景。网站默认只展示有 `SKILL.md` 文件证据的 Skills；需要科研工具或学习资料时，可在“收录范围”中打开“含科研相关项目”。

## 网站怎么用

- **本周看点 & 三维增长图谱**：首屏点击“本周看点”快速查看近 7 日增速最快的科研 Skills 与精选推荐；点击“增长图谱”可展开可交互三维增长地形 / 环形轨迹视图，直观追踪热门项目趋势。
- **零门槛上手与新手指南**：顶栏内置“新手指南”博客专栏（涵盖外网防封设置、GitHub 零基础上手、Antigravity / Claude Code / Codex / Cursor 安装教程，以及 Google / Antigravity / Codex 登录验证与 OTP 指南）；没装命令行工具的同学也可复制提示词在网页版 DeepSeek / Kimi / ChatGPT 直接用。
- **按专业、任务与科研路径查找**：按 12 个学科门类、具体专业、8 类科研任务及 10 条“专业路径”快速筛选，支持中文意图词搜索（如“润色”“降重”“画流程图”“跑实验”“计量”），并可按 Stars、下载量、近 7 日增长或最近更新排序。
- **3 步极简上手详情抽屉**：点击任意卡片打开右侧详情抽屉，按“01 适用 AI Agent 与运行环境 → 02 一键安装（客户端自动装 / 终端命令行 / 国内镜像加速）→ 03 复制双语科研提示词开用”三步落地，同时展示子技能检索、官方文档来源与同场景替代推荐。
- **筛选适用 AI Agent 与收录范围**：按 Claude Code、Codex、Antigravity、Cursor、OpenClaw、MCP 等适用 AI Agent 筛选，并可在“收录范围”切换是否包含科研相关工具与学习资料。
- **收藏、横向对比与同门分享**：点击卡片或抽屉图标收藏并最多选取 3 个项目横向对比；还可一键生成“课题组专属收藏清单（`#pack=...`）”或单项目推荐文案发给同门。
- **数据洞察与明暗双主题**：切换到“数据洞察”查看近 7 日增长 Top 5、各专业收录分布、专业 × 任务覆盖热力图与内容缺口；顶栏支持中英切换与极净瓷白 / 深色曜石双主题。
- **分享与订阅**：复制当前筛选链接，或使用 [RSS](feed.xml)、[月报](reports/)、[JSON](data/rankings.json) 和 [CSV](data/rankings.csv)。

## 今日新增 Skills

新增 Skills **5** · 按本次更新时间所在的北京时间自然日统计 · “新增”指本站首次收录，不是仓库刚创建。

- **[myzhao0114-del/automatic-word](https://github.com/myzhao0114-del/automatic-word)** — AI 识别 Word 文档结构，在修订模式下按规范分步排版（SCI / APA / 公文 / 毕业论文），支持 Codex、Claude Code 等
- **[CaoGongce02/insight-research-skills](https://github.com/CaoGongce02/insight-research-skills)** — 你有一个想法，接下来做哪个实验？｜ Seven skills for human-led research with Claude Code and Codex.
- **[muadzhdz/nyerast](https://github.com/muadzhdz/nyerast)** — Write in Markdown. Publish to Typst PDF & Word DOCX. Native MCP for AI agents.
- **[DEAlden/ai-gengtongxue](https://github.com/DEAlden/ai-gengtongxue)** — 🔍 ai-gengtongxue 是一款开源论文核查 Skill，借鉴了 ETH Zürich SRI Lab 核查 ICLR 2027 投稿的公开思路。它能复算表格、检查随机数…
- **[yichaoli921/xianzhu-skill](https://github.com/yichaoli921/xianzhu-skill)** — A Codex skill for systematic and auditable specification search in empirical economics.

[查看网站今日新增](https://riceai985.cc/#today=skill) · 本节最多展示 5 个，完整列表见网站。初始导入的基线项目不计为今日新增。

## Skills 榜单

Skills **687** · 科研相关项目 **411** · 类型待核验 **2**

更新时间：**2026-12-24 17:20 UTC+8**。以下为 Skills 前 20 名，按 Stars 降序排列；同 Stars 时依次按趋势分和仓库名排序，筛选项目类型后重新编号。Stars 与增长反映关注度，不代表科研质量、安装兼容性或推荐保证。

| # | 仓库 | Stars | 近 7 日 | 适用 AI Agent | 作者原文简介 |
|---:|---|---:|---:|---|---|
| 1 | [asgeirtj/system_prompts_leaks](https://github.com/asgeirtj/system_prompts_leaks) | 75,158 | +91 | Claude Code/Codex/Cursor/Gemini/Antigravity | Leaked system prompts of ChatGPT, Claude, Gemini and more. The hidden system prompt of ev… |
| 2 | [Imbad0202/academic-research-skills](https://github.com/Imbad0202/academic-research-skills) | 61,668 | +677 | Claude Code | Academic Research Skills for Claude Code: research → write → review → revise → finalize |
| 3 | [K-Dense-AI/scientific-agent-skills](https://github.com/K-Dense-AI/scientific-agent-skills) | 61,583 | +785 | Claude Code/Codex/Cursor/Antigravity | Turn any AI agent into an AI Scientist. The #1 Agent Skills library for science, used by… |
| 4 | [Yuan1z0825/nature-skills](https://github.com/Yuan1z0825/nature-skills) | 58,109 | +651 | Codex | 符合nature论文学术表达和科研绘图的Skill |
| 5 | [wanshuiyin/Auto-claude-code-research-in-sleep](https://github.com/wanshuiyin/Auto-claude-code-research-in-sleep) | 21,274 | +287 | Claude Code/Codex/MCP | ARIS ⚔️ (Auto-Research-In-Sleep) — Lightweight Markdown-only skills for autonomous ML res… |
| 6 | [Imbad0202/academic-research-skills-codex](https://github.com/Imbad0202/academic-research-skills-codex) | 16,078 | +180 | Codex | Codex-native Academic Research Skills suite for human-in-the-loop academic research workf… |
| 7 | [HKUSTDial/Supervisor-Skills](https://github.com/HKUSTDial/Supervisor-Skills) | 15,489 | +446 | Claude Code/Cursor/Codex | 将博导十年科研经验炼化为可直接调用的 AI 技能。从 Idea 构思到论文投稿，你的 AI 科研副导师。 |
| 8 | [Orchestra-Research/AI-Research-SKILLs](https://github.com/Orchestra-Research/AI-Research-SKILLs) | 15,421 | +139 | Claude Code/Codex/Gemini | Comprehensive open-source library of AI research and engineering skills for any AI model.… |
| 9 | [aiming-lab/AutoResearchClaw](https://github.com/aiming-lab/AutoResearchClaw) | 15,111 | +13 | Claude Code/Codex/OpenCode/Gemini | Fully autonomous & self-evolving research from idea to paper. Chat an Idea. Get a Paper. 🦞 |
| 10 | [ChenLiu-1996/figures4papers](https://github.com/ChenLiu-1996/figures4papers) | 13,330 | +174 | Cursor/Claude Code/Codex | My Python scripts to make high-quality figures for publications in top AI conferences and… |
| 11 | [Companion-Inc/feynman](https://github.com/Companion-Inc/feynman) | 10,268 | +29 | Codex/OpenCode/MCP | The open source AI research agent. |
| 12 | [LearningCircuit/local-deep-research](https://github.com/LearningCircuit/local-deep-research) | 9,876 | +6 | 平台见说明 | ~95% on SimpleQA (e.g. Qwen3.6-27B on a 3090). Supports all local and cloud LLMs (llama.c… |
| 13 | [Master-cai/Research-Paper-Writing-Skills](https://github.com/Master-cai/Research-Paper-Writing-Skills) | 9,208 | +132 | Claude Code/Codex/Gemini | Skill package for ML/CV/NLP paper writing, curated and adapted from Prof. Peng Sida's ope… |
| 14 | [isaac-sim/IsaacLab](https://github.com/isaac-sim/IsaacLab) | 8,952 | +69 | 平台见说明 | Unified framework for robot learning with multi-physics/renderer support |
| 15 | [ningzimu/codex-ppt-skill](https://github.com/ningzimu/codex-ppt-skill) | 8,670 | +98 | Claude Code/Codex | GPT-Image-2 PPT Generator Skill for Creating Image-Based PowerPoint Presentations in Code… |
| 16 | [Adkid-Zephyr/anti-defensive-writing-Skill](https://github.com/Adkid-Zephyr/anti-defensive-writing-Skill) | 8,428 | +224 | Claude Code/Cursor | 极致轻量｜阻止论文的防御性写作 \| Anti-defensive writing for academic papers — 学术写作原则 Skill + prompt pack… |
| 17 | [dwzhu-pku/PaperBanana](https://github.com/dwzhu-pku/PaperBanana) | 8,118 | +46 | Gemini | PaperBanana: Automating Academic Illustration For AI Scientists |
| 18 | [AIScientists-Dev/academic-humanizer](https://github.com/AIScientists-Dev/academic-humanizer) | 8,004 | +306 | Claude Code/Codex | Strip AI-writing tells from papers and grant proposals (NSF/NIH), while keeping scholarly… |
| 19 | [larashero3-dotcom/lieflat-charts](https://github.com/larashero3-dotcom/lieflat-charts) | 7,252 | +69 | Claude Code/Codex | Data visualization Skill for AI Agents, turning data into polished, interactive HTML char… |
| 20 | [zLanqing/codex-claude-academic-skills](https://github.com/zLanqing/codex-claude-academic-skills) | 6,886 | +130 | Claude Code/Codex | 本仓库包含三个面向学术科研人员的Skills，覆盖从文献阅读、论文写作到科学计算的完整研究工作流。office-academic-skill 负责论文阅读报告与学术 PPT/Wo… |

[浏览完整 Skills 榜单](https://riceai985.cc/) · 简介保留仓库作者原文，仅截短展示；“—”表示零增量或暂缺可比较的历史记录，计算方式见[排名方法](docs/methodology.md)。

## 科研相关项目

以下为科研工具、工作流和学习资料等相关项目的前 10 名，独立按 Stars 顺序展示，不混入上方 Skills 排名。

| # | 仓库 | Stars | 近 7 日 | 适用 AI Agent | 作者原文简介 |
|---:|---|---:|---:|---|---|
| 1 | [binary-husky/gpt_academic](https://github.com/binary-husky/gpt_academic) | 71,791 | +5 | 平台见说明 | 为GPT/GLM等LLM大语言模型提供实用化交互接口，特别优化论文阅读/润色/写作体验，模块化设计，支持自定义快捷按钮&函数插件，支持Python和C++等项目剖析&自译解功能，… |
| 2 | [scutan90/DeepLearning-500-questions](https://github.com/scutan90/DeepLearning-500-questions) | 57,745 | — | 平台见说明 | 深度学习500问，以问答形式对常用的概率知识、线性代数、机器学习、深度学习、计算机视觉等热点问题进行阐述，以帮助自己及有需要的读者。 全书分为18个章节，50余万字。由于水平有限… |
| 3 | [PDFMathTranslate/PDFMathTranslate](https://github.com/PDFMathTranslate/PDFMathTranslate) | 39,215 | +112 | MCP | [EMNLP 2025 Demo] PDF scientific paper translation with preserved formats - 基于 AI 完整保留排版的… |
| 4 | [Leey21/awesome-ai-research-writing](https://github.com/Leey21/awesome-ai-research-writing) | 36,921 | +121 | 平台见说明 | Elevate your AI research writing, no more tedious polishing ✨ |
| 5 | [mli/paper-reading](https://github.com/mli/paper-reading) | 34,216 | +9 | 平台见说明 | 深度学习经典、新论文逐段精读 |
| 6 | [AccumulateMore/CV](https://github.com/AccumulateMore/CV) | 24,458 | +17 | 平台见说明 | ✅（已完结）超级全面的 深度学习 笔记【土堆 Pytorch】【李沐 动手学深度学习】【吴恩达 深度学习】【大飞 大模型Agent】 |
| 7 | [amusi/CVPR2026-Papers-with-Code](https://github.com/amusi/CVPR2026-Papers-with-Code) | 22,989 | — | 平台见说明 | CVPR 2026 论文和开源项目合集 |
| 8 | [immersive-translate/immersive-translate](https://github.com/immersive-translate/immersive-translate) | 20,137 | +108 | 平台见说明 | 沉浸式双语网页翻译扩展 , 支持输入框翻译， 鼠标悬停翻译， PDF, Epub, 字幕文件, TXT 文件翻译 - Immersive Dual Web Page Transl… |
| 9 | [kaixindelele/ChatPaper](https://github.com/kaixindelele/ChatPaper) | 20,077 | +12 | 平台见说明 | Use ChatGPT to summarize the arXiv papers. 全流程加速科研，利用chatgpt进行论文全文总结+专业翻译+润色+审稿+审稿回复 |
| 10 | [ZJU-LLMs/Foundations-of-LLMs](https://github.com/ZJU-LLMs/Foundations-of-LLMs) | 18,805 | +11 | 平台见说明 | A book for Learning the Foundations of LLMs |

[浏览科研相关项目](https://riceai985.cc/#related=1)（打开后与 Skills 合并展示）。类型待核验项目不计入两张表，待文件证据确认后再归类；有 `SKILL.md` 也不等同于已通过安装测试。

## 收录与更新

**数据从哪里来？** 使用 GitHub API 获取仓库公开信息，通过热门搜索、最近更新搜索、Stars 区间搜索和维护者推荐发现候选；新候选读取 README 核验其自身科研用途，已有项目独立复查。搜索与核验有预算和覆盖限制，不保证收齐 GitHub 上所有科研 Skills。

**哪些项目会收录？** 当前 Stars 门槛为 **30**，排除 fork、归档、自动搬运镜像及与学术研究无关的通用开发／营销工具。Skills／科研工作流与科研相关工具／学习资料采用分轨准入，读取仓库文档核验学术研究证据，并检测默认分支的 `SKILL.md` 文件后标注类型。暂时请求失败时保留此前合格项目的缓存并标记待核验，不因跌出搜索结果就直接移除。

**怎样排名？** 主榜按 Stars 排序，增长来自历史快照；趋势分仅作辅助，也可在网站切换排序。完整规则、字段含义和历史数据说明见[排名方法](docs/methodology.md)，采集过程见[采集报告](data/collection-report.json)与[变更记录](data/collection-events.json)。

**什么时候更新？** [Update rankings](https://github.com/RiceAI88/shushu-research-skills/actions/workflows/update-rankings.yml) 计划每日 **北京时间 10:00（02:00 UTC）**运行。GitHub Actions 定时任务可能排队或延迟，计划时间不等于数据发布时间，也不保证每天都有新增。运行结果见 Actions；有仓库维护权限时，可在该工作流选择 **Run workflow** 手动触发。

README 会由采集脚本自动生成，静态介绍需修改 [`render_readme`](scripts/update_rankings.py)，再用已有数据重新生成；不要只改 README 后等待下一次采集覆盖。采集会同步维护榜单、首次收录记录、近 60 天历史快照和订阅资产。

## 推荐项目与参与维护

发现遗漏或分类错误，可[提交推荐 Issue](https://github.com/RiceAI88/shushu-research-skills/issues/new?template=recommend-repo.yml)，附仓库链接、具体科研用途和 Skill／安装文档入口。也欢迎修正文档、核对安装信息、改进搜索和页面体验，详见[贡献指南](CONTRIBUTING.md)。

开发者从[前端开发文档](docs/frontend-development.md)开始；安装记录与精选维护分别见[安装核验](docs/installation-audit.md)和[精选维护说明](docs/editorial-maintenance.md)。

## English

**[Read Full English README (README_EN.md) →](README_EN.md)** · **[Open English Dashboard →](https://riceai985.cc/en/)**

**Research Hamster · Skills Directory** (`shushu-research-skills`) helps undergraduate and postgraduate students find GitHub research Skills by discipline, task and supported AI Agent, from literature search and writing to figures, data analysis and scientific computing.

[Open the dashboard](https://riceai985.cc/en/) to choose a discipline and task, read the starter guide, follow 10 discipline research paths, use the 3-step quick-start with copyable prompt examples, inspect installation requirements, save favorites, compare repositories and explore data insights. Curated summaries are paired with the repository author's original description.

Discipline labels are based on official documentation; coverage is still being expanded. General research Skills and related projects can be included through the inline toggle or scope control. The default ranking contains repositories with detected `SKILL.md` files. Research-related tools, workflows and learning materials are separately labelled and can be included with a toggle; unverified types are excluded from both previews. File detection does not certify quality or successful installation.

Candidates are discovered through popular, recently updated and star-banded searches, then reviewed against README evidence while filtering out mirrors and non-academic noise. The main ranking uses Stars; daily arrivals mean first inclusion on this site, measured by the Beijing calendar day. The scheduled daily refresh runs at 10:00 UTC+8 (02:00 UTC), may be delayed, and does not guarantee new entries every day. Search coverage is bounded.

[English README](README_EN.md) · [Methodology](docs/methodology.md) · [Contributing](CONTRIBUTING.md) · [JSON](data/rankings.json) · [CSV](data/rankings.csv) · [RSS](feed.xml)

## 来源与致谢

本项目基于 [kael-odin/awesome-academic-research-skills](https://github.com/kael-odin/awesome-academic-research-skills) 导入并进行后续改版，感谢原作者 [kael-odin](https://github.com/kael-odin) 的开源贡献。

本仓库由 RiceAI88 独立维护，已将首页迁移至 React，并增加专业分类、科研任务筛选、3 步上手指引与 10 条专业路径、项目类型区分、今日新增、项目对比、数据洞察与分轨采集核验机制。保留原项目的 MIT 许可证和版权声明；不代表原作者或与原作者存在隶属关系。早期导入的历史快照不代表本站当时已运行。

## License

[MIT](LICENSE)
