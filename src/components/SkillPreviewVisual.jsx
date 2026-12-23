import React from "react";

// 高清矢量/排版可视化产出预览：自动复用原站 --prs-* 双主题变量，卡片与详情抽屉共用
export function SkillPreviewVisual({ type = "table", lang = "zh" }) {
  const zh = lang === "zh";

  if (type === "table") {
    return (
      <div className="spv-table-wrap">
        <table className="spv-table">
          <thead>
            <tr>
              <th>{zh ? "作者 (年份)" : "Author"}</th>
              <th>{zh ? "核心方法" : "Method"}</th>
              <th>{zh ? "主要结论" : "Finding"}</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Zhang (2024)</td>
              <td>{zh ? "Transformer + 多任务" : "Multi-task Trans."}</td>
              <td>{zh ? "多数据集平均提升 6.4%" : "+6.4% avg gain"}</td>
            </tr>
            <tr>
              <td>Li (2023)</td>
              <td>{zh ? "对比学习 (CL)" : "Contrastive"}</td>
              <td>{zh ? "小样本泛化能力显著增强" : "Strong few-shot"}</td>
            </tr>
            <tr>
              <td>Wang (2023)</td>
              <td>{zh ? "图神经网络 (GNN)" : "GNN"}</td>
              <td>{zh ? "有效建模复杂结构关系" : "Models structure"}</td>
            </tr>
            <tr>
              <td>Chen (2022)</td>
              <td>{zh ? "领域预训练模型" : "Domain Pretrain"}</td>
              <td>{zh ? "医疗评测集达到 SOTA" : "SOTA on medical"}</td>
            </tr>
          </tbody>
        </table>
      </div>
    );
  }

  if (type === "chart") {
    return (
      <div className="spv-paper">
        <div className="spv-paper-text">
          <h5>{zh ? "4. 实验结果与分析" : "4. Results & Analysis"}</h5>
          <p>
            <b>{zh ? "4.1 方法性能对比" : "4.1 Comparison"}</b>
            <br />
            {zh
              ? "在三个公开基准上对比主流基线，收敛曲线如图 2 所示。"
              : "Evaluated on 3 benchmarks against strong baselines (Fig. 2)."}
          </p>
          <p>
            <b>{zh ? "4.2 消融实验" : "4.2 Ablation"}</b>
            <br />
            {zh ? "移除门控模块后 F1 下降 3.8%。" : "Removing gating drops F1 by 3.8%."}
          </p>
        </div>
        <svg viewBox="0 0 180 132" width="100%" height="100%" aria-hidden="true">
          <line x1="20" y1="60" x2="172" y2="60" stroke="var(--prs-border)" strokeWidth="1.2" />
          <line x1="20" y1="10" x2="20" y2="60" stroke="var(--prs-border)" strokeWidth="1.2" />
          <polyline
            points="24,52 54,35 88,24 126,18 164,14"
            fill="none"
            stroke="var(--prs-brand, var(--prs-primary))"
            strokeWidth="2.2"
          />
          <polyline
            points="24,54 54,43 88,35 126,31 164,28"
            fill="none"
            stroke="var(--prs-text)"
            strokeOpacity="0.6"
            strokeWidth="1.5"
          />
          <polyline
            points="24,56 54,49 88,45 126,43 164,41"
            fill="none"
            stroke="var(--prs-muted)"
            strokeWidth="1.3"
          />
          <circle cx="164" cy="14" r="2.6" fill="var(--prs-brand, var(--prs-primary))" />
          <rect x="28" y="82" width="12" height="40" rx="2" fill="var(--prs-brand, var(--prs-primary))" />
          <rect x="43" y="94" width="12" height="28" rx="2" fill="var(--prs-text)" fillOpacity="0.65" />
          <rect x="58" y="100" width="12" height="22" rx="2" fill="var(--prs-muted)" fillOpacity="0.55" />
          <rect x="92" y="78" width="12" height="44" rx="2" fill="var(--prs-brand, var(--prs-primary))" />
          <rect x="107" y="90" width="12" height="32" rx="2" fill="var(--prs-text)" fillOpacity="0.65" />
          <rect x="122" y="96" width="12" height="26" rx="2" fill="var(--prs-muted)" fillOpacity="0.55" />
          <line x1="20" y1="122" x2="172" y2="122" stroke="var(--prs-border)" strokeWidth="1.2" />
        </svg>
      </div>
    );
  }

  if (type === "ppt") {
    return (
      <div className="spv-ppt-stage">
        <div className="spv-slide-back">
          <div className="spv-slide-kicker">{zh ? "研究方法" : "Method"}</div>
          <div className="spv-slide-bar" />
          <div className="spv-slide-arrow">↓</div>
          <div className="spv-slide-bar is-accent" />
        </div>
        <div className="spv-slide-front">
          <h5>Research Overview</h5>
          <ul>
            <li>{zh ? "研究背景与核心痛点" : "Background & Research Gap"}</li>
            <li>{zh ? "提出的多阶段实验方法" : "Proposed Methodology"}</li>
            <li>{zh ? "三个公开基准上的消融结果" : "Benchmark & Ablations"}</li>
            <li>{zh ? "主要结论与下周推进计划" : "Conclusions & Next Steps"}</li>
          </ul>
        </div>
      </div>
    );
  }

  if (type === "diff") {
    return (
      <div className="spv-diff">
        <div className="spv-diff-box is-before">
          <span className="spv-diff-tag">{zh ? "修改前 · AI 套话" : "Before · LLM cliché"}</span>
          <p>
            {zh
              ? "总而言之，数字化转型不仅显著提升了创新效率，而且为高质量发展注入了强劲动力。"
              : "In the rapidly evolving landscape, this method delves into the intricate interplay..."}
          </p>
        </div>
        <div className="spv-diff-box is-after">
          <span className="spv-diff-tag">{zh ? "修改后 · 严谨学术表达" : "After · Academic prose"}</span>
          <p>
            {zh
              ? "2015–2023 年面板估计显示，工业互联网接入使发明专利年均增长 11.4%（p<0.01）。"
              : "Across 14 checkpoints (70M–7B), 10% label noise doubles tokens to target loss."}
          </p>
        </div>
      </div>
    );
  }

  if (type === "threeline") {
    return (
      <div className="spv-threeline">
        <div className="spv-tl-title">{zh ? "表 2 基准回归结果（双向固定效应）" : "Table 2 Baseline Regressions"}</div>
        <table>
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
              <td>(0.028)</td>
              <td>(0.024)</td>
              <td>(0.021)</td>
            </tr>
            <tr>
              <td>{zh ? "控制变量" : "Controls"}</td>
              <td>{zh ? "未控制" : "No"}</td>
              <td>{zh ? "已控制" : "Yes"}</td>
              <td>{zh ? "已控制" : "Yes"}</td>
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
      <div className="spv-bilingual">
        <div>
          <strong>Abstract</strong>
          <p>
            We evaluate sparse attention across 6 benchmarks, cutting latency by{" "}
            <mark>38%</mark> while preserving accuracy.
          </p>
        </div>
        <div>
          <strong className="is-accent">{zh ? "中文精读批注" : "Key Notes"}</strong>
          <p>
            {zh ? "在 6 个基准上将推理延迟降低 " : "Cuts latency by "}
            <mark>38%</mark>
            {zh ? " 且精度无损。" : " with zero accuracy drop."}
          </p>
          <span className="spv-note-ok">{zh ? "★ 创新点：动态稀疏门控" : "★ Dynamic sparse gate"}</span>
        </div>
      </div>
    );
  }

  if (type === "arch") {
    return (
      <div className="spv-table-wrap spv-arch-pad">
        <svg viewBox="0 0 280 108" width="100%" height="108" aria-hidden="true">
          <rect x="6" y="34" width="64" height="38" rx="8" fill="var(--prs-bg)" stroke="var(--prs-text)" strokeWidth="1.3" />
          <text x="38" y="57" textAnchor="middle" fill="var(--prs-text)" fontSize="10" fontWeight="600">
            {zh ? "多模态输入" : "Input"}
          </text>
          <path d="M70 53h22" stroke="var(--prs-brand, var(--prs-primary))" strokeWidth="1.8" />
          <rect x="92" y="14" width="88" height="78" rx="10" fill="color-mix(in srgb, var(--prs-brand, var(--prs-primary)) 11%, transparent)" stroke="var(--prs-brand, var(--prs-primary))" strokeWidth="1.5" />
          <text x="136" y="47" textAnchor="middle" fill="var(--prs-brand, var(--prs-primary))" fontSize="10.5" fontWeight="700">
            {zh ? "跨层稀疏注意力" : "Sparse Attention"}
          </text>
          <text x="136" y="64" textAnchor="middle" fill="var(--prs-muted)" fontSize="9">
            Dynamic Routing
          </text>
          <path d="M180 53h22" stroke="var(--prs-brand, var(--prs-primary))" strokeWidth="1.8" />
          <rect x="202" y="34" width="72" height="38" rx="8" fill="var(--prs-text)" />
          <text x="238" y="57" textAnchor="middle" fill="var(--prs-panel)" fontSize="10" fontWeight="600">
            {zh ? "预测与输出" : "Output"}
          </text>
        </svg>
      </div>
    );
  }

  if (type === "repro") {
    return (
      <div className="spv-code-card">
        <div className="is-ok">✓ {zh ? "环境依赖与随机种子已锁定 (seed=42)" : "Dependencies & seed=42 locked"}</div>
        <div>• Baseline Acc: <b>88.4%</b> ({zh ? "论文报告" : "Paper"} 88.2%)</div>
        <div>• Ours w/o Gate: <b>85.1%</b> (-3.3%)</div>
        <div className="is-accent">✓ {zh ? "复现核查报告已导出至 repro_check.md" : "Report saved to repro_check.md"}</div>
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
              ? "感谢指出！已在附录 B 表 R1 补充 7B 规模实验，趋势一致（详见正文第 6 页标红段）。"
              : "Thank you. Added 7B ablation in Appendix B Table R1 (highlighted on p.6)."}
          </p>
        </div>
      </div>
    );
  }

  if (type === "cnki") {
    return (
      <div className="spv-table-wrap">
        <table className="spv-table">
          <thead>
            <tr>
              <th>{zh ? "来源期刊" : "Journal"}</th>
              <th>{zh ? "篇名关键词" : "Title"}</th>
              <th>{zh ? "被引" : "Cites"}</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>{zh ? "管理世界" : "Mgmt World"}</td>
              <td>{zh ? "数字经济与企业全要素生产率" : "Digital Economy & TFP"}</td>
              <td>482</td>
            </tr>
            <tr>
              <td>{zh ? "经济研究" : "Econ Res"}</td>
              <td>{zh ? "人工智能应用与劳动力技能升级" : "AI & Skill Upgrading"}</td>
              <td>319</td>
            </tr>
            <tr>
              <td>{zh ? "中国工业经济" : "China Ind"}</td>
              <td>{zh ? "数据要素市场化配置机制研究" : "Data Factor Allocation"}</td>
              <td>264</td>
            </tr>
          </tbody>
        </table>
      </div>
    );
  }

  if (type === "docx") {
    return (
      <div className="spv-code-card">
        <div className="is-ok">✓ {zh ? "标题层级：黑体三号 / 四号自动编号" : "Headings auto-numbered"}</div>
        <div>• {zh ? "图表目录：图 1-1 ~ 图 4-3 交叉引用已更新" : "Figure & table captions synced"}</div>
        <div>• {zh ? "页眉页脚：奇偶页眉 + 摘要罗马页码已对齐" : "Odd/even headers & page numbers"}</div>
        <div className="is-accent">✓ {zh ? "已生成 thesis_formatted.docx" : "Exported thesis_formatted.docx"}</div>
      </div>
    );
  }

  return (
    <div className="spv-code-card">
      <div className="is-ok">✓ {zh ? "已挂载 130+ 专业科研子技能" : "130+ scientific sub-skills ready"}</div>
      <div>• <b>pubmed-search</b> · {zh ? "医学文献检索与摘要提取" : "Biomedical retrieval"}</div>
      <div>• <b>scanpy-single-cell</b> · {zh ? "单细胞 UMAP 聚类与注释" : "Single-cell clustering"}</div>
      <div className="is-accent">• <b>prism-stats</b> · {zh ? "组间显著性检验与森林图" : "Stats & forest plots"}</div>
    </div>
  );
}
