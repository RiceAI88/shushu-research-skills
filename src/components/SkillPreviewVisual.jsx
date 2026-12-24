import React from "react";

// 瑞士精密微缩产出预览槽（Swiss Micro-Spec）：单色炭墨 + 唯一信号橙焦点，零玩具感，卡片与详情抽屉共用
export function SkillPreviewVisual({ type = "table", lang = "zh" }) {
  const zh = lang === "zh";

  if (type === "table") {
    return (
      <div className="micro-spec">
        <div className="spec-cap">
          <span>OUTPUT · literature_matrix.md</span>
          <span className="spec-accent">{zh ? "示例 · 12 篇 PDF" : "Sample · 12 PDFs"}</span>
        </div>
        <table className="spec-grid-table">
          <thead>
            <tr>
              <th>{zh ? "作者" : "Author"}</th>
              <th>{zh ? "方法" : "Method"}</th>
              <th>{zh ? "核心提升" : "Delta"}</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Zhang &apos;24</td>
              <td>Multi-task ViT</td>
              <td className="spec-accent">+6.4% F1</td>
            </tr>
            <tr>
              <td>Li et al. &apos;23</td>
              <td>Contrastive GNN</td>
              <td>Few-shot SOTA</td>
            </tr>
          </tbody>
        </table>
      </div>
    );
  }

  if (type === "chart") {
    return (
      <div className="micro-spec">
        <div className="spec-cap">
          <span>OUTPUT · fig2_convergence.pdf</span>
          <span>300 DPI Vector</span>
        </div>
        <svg viewBox="0 0 240 66" width="100%" className="spec-svg" aria-hidden="true">
          <line x1="12" y1="56" x2="140" y2="56" stroke="currentColor" strokeOpacity="0.18" strokeWidth="1" />
          <line x1="12" y1="10" x2="12" y2="56" stroke="currentColor" strokeOpacity="0.18" strokeWidth="1" />
          <path d="M16 49 C48 30, 86 18, 136 13" fill="none" stroke="var(--prs-brand, #E85518)" strokeWidth="1.9" strokeLinecap="round" />
          <path d="M16 52 C50 42, 88 33, 136 29" fill="none" stroke="currentColor" strokeOpacity="0.34" strokeWidth="1.2" strokeDasharray="3 2" />
          <rect x="160" y="24" width="9" height="32" rx="1.5" fill="var(--prs-brand, #E85518)" />
          <rect x="172" y="34" width="9" height="22" rx="1.5" fill="currentColor" fillOpacity="0.22" />
          <rect x="194" y="18" width="9" height="38" rx="1.5" fill="var(--prs-brand, #E85518)" />
          <rect x="206" y="31" width="9" height="25" rx="1.5" fill="currentColor" fillOpacity="0.22" />
        </svg>
      </div>
    );
  }

  if (type === "ppt") {
    return (
      <div className="micro-spec">
        <div className="spec-cap">
          <span>SLIDE 03 / 12 · Beamer / PPTX</span>
          <span className="spec-accent">16:9</span>
        </div>
        <div className="spec-ppt-split">
          <div className="spec-ppt-text">
            <strong>{zh ? "3. 实证识别策略" : "3. Empirical Identification"}</strong>
            <span>• {zh ? "多期 DID 基准设定" : "Staggered DID model"}</span>
            <span>• {zh ? "平行趋势与安慰剂检验" : "Parallel pre-trend passed"}</span>
          </div>
          <div className="spec-formula-box">
            Y_it = α + <span className="spec-accent">β·Treat</span>
            <br />+ γ·X_it + μ_i + λ_t
          </div>
        </div>
      </div>
    );
  }

  if (type === "diff") {
    return (
      <div className="micro-spec">
        <div className="spec-cap">
          <span>DIFF · manuscript_sec4.tex</span>
          <span className="spec-accent">{zh ? "0 引用篡改" : "0 citations altered"}</span>
        </div>
        <div className="spec-diff-lines">
          <div className="spec-line-del">
            {zh
              ? "− 总而言之，该方法不仅显著提升效率，而且注入强劲动力。"
              : "− In the evolving landscape, this study delves into the interplay..."}
          </div>
          <div className="spec-line-add">
            {zh ? (
              <>
                + 面板估计表明，接入使发明专利年均增长{" "}
                <span className="spec-accent">11.4% (p&lt;0.01)</span>。
              </>
            ) : (
              <>
                + Across 14 checkpoints, label noise raises loss by{" "}
                <span className="spec-accent">+11.4% (p&lt;0.01)</span>.
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (type === "threeline") {
    return (
      <div className="micro-spec">
        <div className="spec-cap">
          <span>TABLE 2 · Two-Way Fixed Effects</span>
          <span>N = 14,280</span>
        </div>
        <table className="spec-grid-table is-mono">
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
              <td>Treat×Post</td>
              <td className="spec-accent">0.142***</td>
              <td className="spec-accent">0.118***</td>
              <td className="spec-accent">0.109***</td>
            </tr>
            <tr className="is-muted-row">
              <td>Std. Err.</td>
              <td>(0.028)</td>
              <td>(0.024)</td>
              <td>(0.021)</td>
            </tr>
          </tbody>
        </table>
      </div>
    );
  }

  if (type === "bilingual") {
    return (
      <div className="micro-spec">
        <div className="spec-cap">
          <span>SYNC · attention_sparse.pdf</span>
          <span className="spec-accent">{zh ? "双语定位" : "Bilingual"}</span>
        </div>
        <div className="spec-bilingual-split">
          <div className="spec-bi-en">
            Sparse attention cuts latency by <b>38%</b> across 6 benchmarks with zero drop.
          </div>
          <div className="spec-bi-zh">
            {zh ? "6 个基准推理延迟降 " : "Latency cut "}
            <span className="spec-accent">38%</span>
            {zh ? " 且精度无损，核心为动态门控。" : " via dynamic sparse gate."}
          </div>
        </div>
      </div>
    );
  }

  if (type === "arch") {
    return (
      <div className="micro-spec">
        <div className="spec-cap">
          <span>FIGURE · architecture.svg</span>
          <span>{zh ? "可编辑矢量" : "Editable SVG"}</span>
        </div>
        <svg viewBox="0 0 264 62" width="100%" className="spec-svg" aria-hidden="true">
          <rect x="4" y="15" width="66" height="32" rx="6" fill="var(--prs-panel)" stroke="currentColor" strokeOpacity="0.18" strokeWidth="1" />
          <text x="37" y="34.5" textAnchor="middle" fill="currentColor" fontSize="9.5" fontWeight="500">
            {zh ? "多模态输入" : "Input"}
          </text>
          <path d="M70 31h18" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1.3" />
          <rect x="88" y="11" width="88" height="40" rx="7" fill="var(--prs-panel)" stroke="var(--prs-brand, #E85518)" strokeWidth="1.3" />
          <text x="132" y="29" textAnchor="middle" fill="var(--prs-brand, #E85518)" fontSize="9.5" fontWeight="600">
            {zh ? "稀疏注意力" : "Sparse Attn"}
          </text>
          <text x="132" y="42" textAnchor="middle" fill="currentColor" fillOpacity="0.5" fontSize="8">
            Dynamic Routing
          </text>
          <path d="M176 31h18" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1.3" />
          <rect x="194" y="15" width="66" height="32" rx="6" fill="var(--prs-text)" />
          <text x="227" y="34.5" textAnchor="middle" fill="var(--prs-panel)" fontSize="9.5" fontWeight="500">
            {zh ? "预测输出" : "Output"}
          </text>
        </svg>
      </div>
    );
  }

  if (type === "repro") {
    return (
      <div className="micro-spec is-terminal">
        <div className="spec-cap">
          <span>$ reproduce --seed 42 --ablation</span>
          <span className="spec-accent">PASS</span>
        </div>
        <div className="spec-term-lines">
          <div>[env] torch==2.4.1 deterministic=True</div>
          <div>[run] baseline_acc = 88.42% (paper: 88.20%)</div>
          <div>
            [abl] w/o_routing  = <span className="spec-accent">85.10% (-3.32%)</span>
          </div>
        </div>
      </div>
    );
  }

  if (type === "rebuttal") {
    return (
      <div className="micro-spec">
        <div className="spec-cap">
          <span>RESPONSE · rebuttal_r2.md</span>
          <span className="spec-accent">Point-by-Point</span>
        </div>
        <div className="spec-diff-lines">
          <div className="spec-line-del">
            {zh ? "Q2: 第 3.2 节缺少更大规模样本上的消融验证。" : "Q2: Sec 3.2 lacks larger-scale ablation."}
          </div>
          <div className="spec-line-add">
            {zh ? (
              <>
                A2: 已在附录表 R1 补充 7B 消融（<span className="spec-accent">正文 p.6 标红</span>）。
              </>
            ) : (
              <>
                A2: Added 7B ablation in Appendix R1 (<span className="spec-accent">p.6 revised</span>).
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (type === "cnki") {
    return (
      <div className="micro-spec">
        <div className="spec-cap">
          <span>INDEX · cnki_core_cites.csv</span>
          <span className="spec-accent">CSSCI</span>
        </div>
        <table className="spec-grid-table">
          <thead>
            <tr>
              <th>{zh ? "来源期刊" : "Journal"}</th>
              <th>{zh ? "篇名" : "Title"}</th>
              <th>{zh ? "被引" : "Cites"}</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>{zh ? "管理世界" : "Mgmt World"}</td>
              <td>{zh ? "数字经济与全要素生产率" : "Digital Economy & TFP"}</td>
              <td className="spec-accent">482</td>
            </tr>
            <tr>
              <td>{zh ? "经济研究" : "Econ Res"}</td>
              <td>{zh ? "人工智能与劳动力升级" : "AI & Skill Upgrading"}</td>
              <td className="spec-accent">319</td>
            </tr>
          </tbody>
        </table>
      </div>
    );
  }

  if (type === "docx") {
    return (
      <div className="micro-spec">
        <div className="spec-cap">
          <span>FORMAT · thesis_final.docx</span>
          <span className="spec-accent">GB/T 7714</span>
        </div>
        <div className="spec-term-lines">
          <div>✓ {zh ? "标题层级：黑体三号 / 四号自动多级编号" : "Multi-level heading styles synced"}</div>
          <div>✓ {zh ? "图表目录：图 1-1 ~ 图 4-3 交叉引用已更新" : "Figure & table captions linked"}</div>
          <div>✓ {zh ? "页眉页脚：奇偶页眉 + 罗马/阿拉伯页码分离" : "Odd/even headers & paging aligned"}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="micro-spec is-terminal">
      <div className="spec-cap">
        <span>CATALOG · scientific-skills</span>
        <span className="spec-accent">130+ modules</span>
      </div>
      <div className="spec-term-lines">
        <div>
          <span className="spec-accent">pubmed-search</span> · {zh ? "医学文献与摘要提取" : "Biomedical retrieval"}
        </div>
        <div>
          <span className="spec-accent">scanpy-sc</span> · {zh ? "单细胞 UMAP 聚类注释" : "Single-cell clustering"}
        </div>
        <div>
          <span className="spec-accent">prism-stats</span> · {zh ? "显著性检验与森林图" : "Stats & forest plots"}
        </div>
      </div>
    </div>
  );
}
