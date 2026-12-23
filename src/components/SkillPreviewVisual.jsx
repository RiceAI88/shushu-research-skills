import React from "react";

// 精修版高清可视化产出预览：统一学术文档画布质感、精致留白与对齐，自动适配浅色瓷白 / 深色曜石双主题
export function SkillPreviewVisual({ type = "table", lang = "zh" }) {
  const zh = lang === "zh";

  if (type === "table") {
    return (
      <div className="spv-sheet">
        <div className="spv-sheet-bar">
          <span className="spv-dot" />
          <span className="spv-dot" />
          <span className="spv-sheet-title">{zh ? "文献综述对比矩阵.md" : "literature_matrix.md"}</span>
        </div>
        <table className="spv-table">
          <thead>
            <tr>
              <th style={{ width: "28%" }}>{zh ? "作者 / 年份" : "Author"}</th>
              <th style={{ width: "34%" }}>{zh ? "核心方法" : "Method"}</th>
              <th>{zh ? "关键发现" : "Finding"}</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="is-strong">Zhang (2024)</td>
              <td>{zh ? "Transformer 多任务" : "Multi-task Trans."}</td>
              <td><span className="spv-chip-accent">+6.4%</span> {zh ? "跨集提升" : "avg gain"}</td>
            </tr>
            <tr>
              <td className="is-strong">Li (2023)</td>
              <td>{zh ? "对比学习 (CL)" : "Contrastive"}</td>
              <td>{zh ? "小样本泛化显著" : "Strong few-shot"}</td>
            </tr>
            <tr>
              <td className="is-strong">Wang (2023)</td>
              <td>{zh ? "图神经网络 GNN" : "Graph Neural Net"}</td>
              <td>{zh ? "捕获高阶拓扑" : "Models topology"}</td>
            </tr>
          </tbody>
        </table>
      </div>
    );
  }

  if (type === "chart") {
    return (
      <div className="spv-sheet spv-paper-grid">
        <div className="spv-paper-col">
          <div className="spv-paper-kicker">Fig. 2 · Nature Style</div>
          <h5>{zh ? "4.1 收敛与消融对比" : "4.1 Ablation Study"}</h5>
          <p>
            {zh
              ? "在 3 项公开基准上，所提门控模块在同等算力下 F1 提升 3.8%（p<0.01）。"
              : "Across 3 benchmarks, our gating module improves F1 by 3.8% (p<0.01)."}
          </p>
          <div className="spv-legend-list">
            <span><i style={{ background: "var(--prs-brand, var(--prs-primary))" }} />Ours</span>
            <span><i style={{ background: "var(--prs-text)", opacity: 0.55 }} />Base</span>
          </div>
        </div>
        <div className="spv-chart-box">
          <svg viewBox="0 0 184 128" width="100%" height="100%" aria-hidden="true">
            {/* 柔和水平辅助网格 */}
            <line x1="18" y1="16" x2="174" y2="16" stroke="var(--prs-border)" strokeDasharray="2 3" />
            <line x1="18" y1="36" x2="174" y2="36" stroke="var(--prs-border)" strokeDasharray="2 3" />
            <line x1="18" y1="56" x2="174" y2="56" stroke="var(--prs-border)" strokeWidth="1" />
            <line x1="18" y1="10" x2="18" y2="56" stroke="var(--prs-border)" strokeWidth="1" />
            {/* 曲线与柔和面积 */}
            <path d="M22,49 L56,33 L94,23 L132,17 L168,13 L168,56 L22,56 Z" fill="var(--prs-brand, var(--prs-primary))" fillOpacity="0.09" />
            <polyline points="22,49 56,33 94,23 132,17 168,13" fill="none" stroke="var(--prs-brand, var(--prs-primary))" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
            <polyline points="22,52 56,42 94,35 132,31 168,28" fill="none" stroke="var(--prs-text)" strokeOpacity="0.52" strokeWidth="1.5" strokeDasharray="3 2" />
            <circle cx="168" cy="13" r="2.8" fill="var(--prs-brand, var(--prs-primary))" />
            {/* 下方分组柱状图 */}
            <line x1="18" y1="118" x2="174" y2="118" stroke="var(--prs-border)" strokeWidth="1" />
            <rect x="28" y="76" width="13" height="42" rx="3" fill="var(--prs-brand, var(--prs-primary))" />
            <rect x="44" y="88" width="13" height="30" rx="3" fill="var(--prs-text)" fillOpacity="0.52" />
            <rect x="60" y="96" width="13" height="22" rx="3" fill="var(--prs-muted)" fillOpacity="0.35" />
            <rect x="100" y="72" width="13" height="46" rx="3" fill="var(--prs-brand, var(--prs-primary))" />
            <rect x="116" y="85" width="13" height="33" rx="3" fill="var(--prs-text)" fillOpacity="0.52" />
            <rect x="132" y="93" width="13" height="25" rx="3" fill="var(--prs-muted)" fillOpacity="0.35" />
          </svg>
        </div>
      </div>
    );
  }

  if (type === "ppt") {
    return (
      <div className="spv-ppt-clean">
        <div className="spv-ppt-header">
          <span className="spv-ppt-badge">SLIDE 03 / 12</span>
          <span className="spv-ppt-sub">{zh ? "组会学术汇报" : "Lab Meeting"}</span>
        </div>
        <div className="spv-ppt-content">
          <div className="spv-ppt-left">
            <h5>Research Overview</h5>
            <ul>
              <li>{zh ? "研究背景与核心痛点" : "Background & Gap"}</li>
              <li>{zh ? "多阶段实验架构设计" : "Methodology"}</li>
              <li>{zh ? "三个公开基准消融结果" : "Benchmark Results"}</li>
            </ul>
          </div>
          <div className="spv-ppt-right">
            <div className="spv-ppt-node">{zh ? "数据输入" : "Input"}</div>
            <div className="spv-ppt-arrow">↓</div>
            <div className="spv-ppt-node is-accent">{zh ? "核心方法" : "Method"}</div>
            <div className="spv-ppt-arrow">↓</div>
            <div className="spv-ppt-node">{zh ? "结论与展望" : "Result"}</div>
          </div>
        </div>
      </div>
    );
  }

  if (type === "diff") {
    return (
      <div className="spv-diff">
        <div className="spv-diff-box is-before">
          <span className="spv-diff-tag">{zh ? "修改前 · 典型 AI 腔" : "Before · LLM cliché"}</span>
          <p>
            {zh
              ? "总而言之，数字化转型不仅显著提升了创新效率，而且为高质量发展注入强劲动力。"
              : "In the rapidly evolving landscape, this study delves into the intricate interplay..."}
          </p>
        </div>
        <div className="spv-diff-box is-after">
          <span className="spv-diff-tag">{zh ? "修改后 · 严谨学术表达" : "After · Academic prose"}</span>
          <p>
            {zh
              ? "2015–2023 年面板估计表明，工业互联网接入使发明专利年均增长 11.4%（p<0.01）。"
              : "Across 14 checkpoints (70M–7B), 10% label noise doubles tokens to target loss."}
          </p>
        </div>
      </div>
    );
  }

  if (type === "threeline") {
    return (
      <div className="spv-sheet spv-tl-pad">
        <div className="spv-tl-title">{zh ? "表 2 基准回归结果（双向固定效应）" : "Table 2 Baseline Regressions"}</div>
        <table className="spv-tl-table">
          <thead>
            <tr>
              <th>{zh ? "变量" : "Var"}</th>
              <th>(1) OLS</th>
              <th>(2) FE</th>
              <th>(3) DID</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Treat × Post</td>
              <td className="is-sig">0.142***</td>
              <td className="is-sig">0.118***</td>
              <td className="is-sig">0.109***</td>
            </tr>
            <tr>
              <td />
              <td className="is-se">(0.028)</td>
              <td className="is-se">(0.024)</td>
              <td className="is-se">(0.021)</td>
            </tr>
            <tr>
              <td>{zh ? "固定效应" : "Fixed Eff."}</td>
              <td>No</td>
              <td>Yes</td>
              <td>Yes</td>
            </tr>
            <tr>
              <td>{zh ? "样本量 N" : "N"}</td>
              <td>14,280</td>
              <td>14,280</td>
              <td>14,280</td>
            </tr>
          </tbody>
        </table>
      </div>
    );
  }

  if (type === "bilingual") {
    return (
      <div className="spv-sheet spv-bilingual">
        <div>
          <strong>Abstract</strong>
          <p>
            We evaluate sparse attention across 6 benchmarks, cutting latency by{" "}
            <mark>38%</mark> with zero accuracy drop.
          </p>
        </div>
        <div>
          <strong className="is-accent">{zh ? "中文精读批注" : "Key Notes"}</strong>
          <p>
            {zh ? "在 6 个基准上将推理延迟降低 " : "Cuts latency by "}
            <mark>38%</mark>
            {zh ? " 且精度无损。" : " with zero drop."}
          </p>
          <span className="spv-note-ok">{zh ? "★ 核心创新：动态稀疏门控" : "★ Dynamic sparse gate"}</span>
        </div>
      </div>
    );
  }

  if (type === "arch") {
    return (
      <div className="spv-sheet spv-arch-pad">
        <svg viewBox="0 0 288 106" width="100%" height="106" aria-hidden="true">
          <rect x="6" y="32" width="66" height="40" rx="9" fill="var(--prs-bg)" stroke="var(--prs-border)" strokeWidth="1.4" />
          <text x="39" y="56" textAnchor="middle" fill="var(--prs-text)" fontSize="10" fontWeight="600">
            {zh ? "多模态输入" : "Input"}
          </text>
          <path d="M72 52h22" stroke="var(--prs-brand, var(--prs-primary))" strokeWidth="1.8" strokeLinecap="round" />
          <rect x="94" y="14" width="96" height="76" rx="11" fill="color-mix(in srgb, var(--prs-brand, var(--prs-primary)) 10%, transparent)" stroke="var(--prs-brand, var(--prs-primary))" strokeWidth="1.5" />
          <text x="142" y="47" textAnchor="middle" fill="var(--prs-brand, var(--prs-primary))" fontSize="10.5" fontWeight="700">
            {zh ? "跨层稀疏注意力" : "Sparse Attention"}
          </text>
          <text x="142" y="64" textAnchor="middle" fill="var(--prs-muted)" fontSize="9">
            Dynamic Routing
          </text>
          <path d="M190 52h22" stroke="var(--prs-brand, var(--prs-primary))" strokeWidth="1.8" strokeLinecap="round" />
          <rect x="212" y="32" width="70" height="40" rx="9" fill="var(--prs-text)" />
          <text x="247" y="56" textAnchor="middle" fill="var(--prs-panel)" fontSize="10" fontWeight="600">
            {zh ? "预测输出" : "Output"}
          </text>
        </svg>
      </div>
    );
  }

  if (type === "repro") {
    return (
      <div className="spv-sheet spv-code-pad">
        <div className="spv-sheet-bar">
          <span className="spv-dot" />
          <span className="spv-dot" />
          <span className="spv-sheet-title">repro_check.log</span>
        </div>
        <div className="spv-code-lines">
          <div className="is-ok">✓ {zh ? "环境依赖与随机种子已锁定 (seed=42)" : "Dependencies & seed=42 locked"}</div>
          <div>• Baseline Acc: <b>88.4%</b> ({zh ? "原文" : "Paper"} 88.2%)</div>
          <div>• Ours w/o Gate: <b>85.1%</b> (-3.3%)</div>
          <div className="is-accent">✓ {zh ? "复现核查表已保存至 repro_check.md" : "Saved to repro_check.md"}</div>
        </div>
      </div>
    );
  }

  if (type === "rebuttal") {
    return (
      <div className="spv-diff">
        <div className="spv-diff-box is-before">
          <span className="spv-diff-tag">Reviewer #2</span>
          <p>{zh ? "第 3.2 节缺少更大规模样本上的消融验证。" : "Sec 3.2 lacks larger-scale ablation."}</p>
        </div>
        <div className="spv-diff-box is-after">
          <span className="spv-diff-tag">{zh ? "点对点录用级回复" : "Point-by-point response"}</span>
          <p>
            {zh
              ? "感谢指出！已在附录 B 表 R1 补充 7B 规模实验，趋势一致（正文第 6 页标红）。"
              : "Thank you. Added 7B ablation in Appendix B Table R1 (highlighted on p.6)."}
          </p>
        </div>
      </div>
    );
  }

  if (type === "cnki") {
    return (
      <div className="spv-sheet">
        <div className="spv-sheet-bar">
          <span className="spv-dot" />
          <span className="spv-dot" />
          <span className="spv-sheet-title">{zh ? "知网核心题录筛选" : "CNKI Core Results"}</span>
        </div>
        <table className="spv-table">
          <thead>
            <tr>
              <th>{zh ? "来源期刊" : "Journal"}</th>
              <th>{zh ? "核心篇名" : "Title"}</th>
              <th>{zh ? "被引" : "Cites"}</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="is-strong">{zh ? "管理世界" : "Mgmt World"}</td>
              <td>{zh ? "数字经济与企业全要素生产率" : "Digital Economy & TFP"}</td>
              <td><span className="spv-chip-accent">482</span></td>
            </tr>
            <tr>
              <td className="is-strong">{zh ? "经济研究" : "Econ Res"}</td>
              <td>{zh ? "人工智能应用与劳动力技能升级" : "AI & Skill Upgrading"}</td>
              <td><span className="spv-chip-accent">319</span></td>
            </tr>
            <tr>
              <td className="is-strong">{zh ? "中国工业经济" : "China Ind"}</td>
              <td>{zh ? "数据要素市场化配置机制研究" : "Data Factor Allocation"}</td>
              <td><span className="spv-chip-accent">264</span></td>
            </tr>
          </tbody>
        </table>
      </div>
    );
  }

  if (type === "docx") {
    return (
      <div className="spv-sheet spv-code-pad">
        <div className="spv-sheet-bar">
          <span className="spv-dot" />
          <span className="spv-dot" />
          <span className="spv-sheet-title">thesis_formatted.docx</span>
        </div>
        <div className="spv-code-lines">
          <div className="is-ok">✓ {zh ? "标题层级：黑体三号 / 四号自动编号" : "Headings auto-numbered"}</div>
          <div>• {zh ? "图表目录：图 1-1 ~ 图 4-3 交叉引用已更新" : "Figure & table captions synced"}</div>
          <div>• {zh ? "页眉页脚：奇偶页眉 + 罗马页码已对齐" : "Odd/even headers aligned"}</div>
          <div className="is-accent">✓ {zh ? "符合高校学位论文排版规范" : "Matches thesis template"}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="spv-sheet spv-code-pad">
      <div className="spv-sheet-bar">
        <span className="spv-dot" />
        <span className="spv-dot" />
        <span className="spv-sheet-title">{zh ? "130+ 专业子技能目录" : "130+ Sub-skills"}</span>
      </div>
      <div className="spv-code-lines">
        <div className="is-ok">✓ <b>pubmed-search</b> · {zh ? "医学文献检索与摘要提取" : "Biomedical retrieval"}</div>
        <div>• <b>scanpy-single-cell</b> · {zh ? "单细胞 UMAP 聚类与注释" : "Single-cell clustering"}</div>
        <div className="is-accent">• <b>prism-stats</b> · {zh ? "组间显著性检验与森林图" : "Stats & forest plots"}</div>
      </div>
    </div>
  );
}
