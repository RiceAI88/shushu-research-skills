import unittest
import re
from datetime import datetime, timedelta, timezone
from email.utils import parsedate_to_datetime

from scripts.update_rankings import (
    attach_curated_uses,
    classify_repo,
    compute_trend_score,
    count_skill_files_in_tree,
    dedupe_unforked_clones,
    detect_agents,
    agents_to_label,
    find_window_snapshot,
    is_academic_skill_repo,
    is_paper_collection_repo,
    is_stale,
    rank_repositories,
    render_data_js,
    render_feed,
    render_history_series,
    render_month_report,
    render_sitemap,
    render_og_cover,
    synthesize_chinese_use_fallback,
    verifies_citations,
)


class RankingRulesTest(unittest.TestCase):
    def test_accepts_academic_skill_repository(self):
        repo = {
            "nameWithOwner": "example/academic-paper-skills",
            "description": "Claude Code skill for literature review, paper writing, and peer review",
            "repositoryTopics": {
                "nodes": [
                    {"topic": {"name": "academic-writing"}},
                    {"topic": {"name": "paper-review"}},
                ]
            },
            "stargazerCount": 240,
        }

        accepted, reasons = is_academic_skill_repo(repo, min_stars=100)

        self.assertTrue(accepted)
        self.assertIn("skill", reasons)
        self.assertIn("paper", reasons)

    def test_rejects_low_star_and_non_academic_repository(self):
        repo = {
            "nameWithOwner": "example/todo-agent-skill",
            "description": "Agent skill for todo lists and daily notes",
            "repositoryTopics": {"nodes": [{"topic": {"name": "productivity"}}]},
            "stargazerCount": 12,
        }

        accepted, reasons = is_academic_skill_repo(repo, min_stars=100)

        self.assertFalse(accepted)
        self.assertIn("below_min_stars", reasons)

    def test_rejects_generic_research_first_developer_tool(self):
        repo = {
            "nameWithOwner": "example/agent-harness",
            "description": "Skills, memory, security, and research-first development for Claude Code and Codex",
            "repositoryTopics": {"nodes": [{"topic": {"name": "developer-tools"}}]},
            "stargazerCount": 200000,
        }

        accepted, reasons = is_academic_skill_repo(repo, min_stars=100)

        self.assertFalse(accepted)
        self.assertIn("missing_strong_academic_signal", reasons)

    def test_rejects_prompt_paper_resource_list_without_skill_signal(self):
        repo = {
            "nameWithOwner": "example/prompt-engineering-guide",
            "description": "Guides, papers, lessons, notebooks and resources for prompt engineering and AI agents",
            "repositoryTopics": {"nodes": [{"topic": {"name": "papers"}}]},
            "stargazerCount": 70000,
        }

        accepted, reasons = is_academic_skill_repo(repo, min_stars=100)

        self.assertFalse(accepted)
        self.assertIn("missing_skill_signal", reasons)

    def test_rejects_research_library_without_skill_signal(self):
        repo = {
            "nameWithOwner": "example/py-research-library",
            "description": "A Python library for experiments, benchmarks, and research datasets",
            "repositoryTopics": {"nodes": [{"topic": {"name": "research"}}]},
            "stargazerCount": 9000,
        }

        accepted, reasons = is_academic_skill_repo(repo, min_stars=100)

        self.assertFalse(accepted)
        self.assertIn("missing_skill_signal", reasons)

    def test_rejects_coding_knowledge_graph_that_only_mentions_papers(self):
        repo = {
            "nameWithOwner": "example/graphify",
            "description": "AI coding assistant skill for Claude Code. Turn code, docs, papers, images, or videos into a knowledge graph.",
            "repositoryTopics": {"nodes": [{"topic": {"name": "skills"}}]},
            "stargazerCount": 70000,
        }

        accepted, reasons = is_academic_skill_repo(repo, min_stars=100)

        self.assertFalse(accepted)
        self.assertIn("missing_high_confidence_academic_signal", reasons)

    def test_accepts_chinese_academic_skill_repository(self):
        repo = {
            "nameWithOwner": "example/supervisor-skills",
            "description": "将博导十年科研经验炼化为可直接调用的 AI 技能。从 Idea 构思到论文投稿。",
            "repositoryTopics": {"nodes": [{"topic": {"name": "skills"}}]},
            "stargazerCount": 3000,
        }

        accepted, reasons = is_academic_skill_repo(repo, min_stars=100)

        self.assertTrue(accepted)
        self.assertIn("科研", reasons)

    def test_accepts_trusted_seed_with_general_science_scope(self):
        repo = {
            "nameWithOwner": "example/scientific-agent-skills",
            "description": "Ready-to-use Agent Skills for research, science, engineering, analysis, finance and writing",
            "repositoryTopics": {"nodes": []},
            "stargazerCount": 240,
        }

        accepted, reasons = is_academic_skill_repo(
            repo,
            min_stars=100,
            trusted_repositories={"example/scientific-agent-skills"},
        )

        self.assertTrue(accepted)
        self.assertIn("trusted_seed", reasons)

    def test_classifies_by_dominant_research_signal(self):
        repo = {
            "nameWithOwner": "example/deep-research-skill",
            "description": "Deep research skill for source validation and literature survey",
            "repositoryTopics": {"nodes": []},
        }

        category = classify_repo(repo)

        self.assertEqual(category["id"], "deep-research")

    def test_trend_score_rewards_recent_growth_and_recency(self):
        repo = {
            "stargazerCount": 500,
            "pushedAt": "2026-06-29T00:00:00Z",
            "createdAt": "2026-06-01T00:00:00Z",
        }
        previous = {"stars": 450}
        now = datetime(2026, 6, 30, tzinfo=timezone.utc)

        score = compute_trend_score(repo, previous, now=now)

        self.assertGreater(score, 50)

    def test_ranking_filters_and_orders_repositories(self):
        repos = [
            {
                "nameWithOwner": "example/a-paper-skill",
                "description": "Academic paper writing skill",
                "repositoryTopics": {"nodes": []},
                "stargazerCount": 110,
                "pushedAt": "2026-06-29T00:00:00Z",
                "createdAt": "2026-01-01T00:00:00Z",
                "url": "https://github.com/example/a-paper-skill",
            },
            {
                "nameWithOwner": "example/b-paper-skill",
                "description": "Academic paper writing skill",
                "repositoryTopics": {"nodes": []},
                "stargazerCount": 220,
                "pushedAt": "2026-06-29T00:00:00Z",
                "createdAt": "2026-01-01T00:00:00Z",
                "url": "https://github.com/example/b-paper-skill",
            },
            {
                "nameWithOwner": "example/random-agent",
                "description": "General coding helper",
                "repositoryTopics": {"nodes": []},
                "stargazerCount": 900,
                "pushedAt": "2026-06-29T00:00:00Z",
                "createdAt": "2026-01-01T00:00:00Z",
                "url": "https://github.com/example/random-agent",
            },
        ]

        ranked = rank_repositories(repos, min_stars=100, previous_snapshot={})

        self.assertEqual([item["repo"] for item in ranked], ["example/b-paper-skill", "example/a-paper-skill"])
        self.assertEqual([item["rank"] for item in ranked], [1, 2])

    def test_seven_day_delta_uses_window_snapshot(self):
        """star_delta_7d should reflect growth since the 7-day-ago snapshot."""
        repos = [
            {
                "nameWithOwner": "example/growing-skill",
                "description": "Academic research skill",
                "repositoryTopics": {"nodes": []},
                "stargazerCount": 500,
                "pushedAt": "2026-06-29T00:00:00Z",
                "createdAt": "2026-01-01T00:00:00Z",
                "url": "https://github.com/example/growing-skill",
            },
        ]
        # 7 days ago the repo had 420 stars; previous run saw 498.
        window_snapshot = {"example/growing-skill": {"stars": 420}}
        previous_snapshot = {"example/growing-skill": {"stars": 498}}

        ranked = rank_repositories(
            repos,
            min_stars=100,
            previous_snapshot=previous_snapshot,
            window_snapshot=window_snapshot,
        )

        self.assertEqual(ranked[0]["star_delta_7d"], 80)
        self.assertEqual(ranked[0]["star_delta_1d"], 2)
        # 80 stars in a week should mark it as rising at minimum.
        self.assertIn(ranked[0]["trend"]["id"], ("rising", "hot"))

    def test_seven_day_delta_falls_back_to_one_day_when_no_history(self):
        repos = [
            {
                "nameWithOwner": "example/skill",
                "description": "Academic research skill",
                "repositoryTopics": {"nodes": []},
                "stargazerCount": 150,
                "pushedAt": "2026-06-29T00:00:00Z",
                "createdAt": "2026-01-01T00:00:00Z",
                "url": "https://github.com/example/skill",
            },
        ]
        previous_snapshot = {"example/skill": {"stars": 140}}

        ranked = rank_repositories(
            repos,
            min_stars=100,
            previous_snapshot=previous_snapshot,
            window_snapshot=None,
        )

        # No window snapshot → fall back to the 1-day delta.
        self.assertEqual(ranked[0]["star_delta_7d"], 10)

    def test_find_window_snapshot_tolerates_missing_days(self):
        today = datetime(2026, 6, 30, tzinfo=timezone.utc)
        # History has a snapshot from 9 days ago but nothing at exactly 7.
        history = {
            (today - timedelta(days=9)).date().isoformat(): {"example/skill": {"stars": 100}},
        }

        snapshot = find_window_snapshot(history, today, window_days=7)

        self.assertIsNotNone(snapshot)
        self.assertIn("example/skill", snapshot)

    def test_extracts_enrichment_fields(self):
        """rank_repositories must surface the enrichment fields (license,
        forks, open_issues, ...) added to rest_to_repo, alongside the new
        star_delta_30d."""
        repo = {
            "nameWithOwner": "example/enriched-skill",
            "description": "Academic paper writing skill",
            "repositoryTopics": {"nodes": []},
            "stargazerCount": 110,
            "pushedAt": "2026-06-29T00:00:00Z",
            "createdAt": "2026-01-01T00:00:00Z",
            "url": "https://github.com/example/enriched-skill",
            "forksCount": 7,
            "openIssuesCount": 3,
            "sizeKb": 42,
            "defaultBranch": "main",
            "hasIssues": True,
            "hasWiki": False,
            "hasDiscussions": True,
            "watchersCount": 9,
            "license": {"key": "mit", "name": "MIT License", "spdx_id": "MIT"},
        }

        ranked = rank_repositories([repo], min_stars=100, previous_snapshot={})

        item = ranked[0]
        for key in ("forks", "open_issues", "watchers", "size_kb", "default_branch",
                    "has_issues", "has_wiki", "has_discussions", "license", "star_delta_30d"):
            self.assertIn(key, item, f"missing enrichment field {key!r}")
        self.assertEqual(item["forks"], 7)
        self.assertEqual(item["open_issues"], 3)
        self.assertEqual(item["license"]["spdx_id"], "MIT")
        self.assertEqual(item["default_branch"], "main")
        self.assertTrue(item["has_discussions"])

    def test_thirty_day_delta_uses_long_window_snapshot(self):
        """star_delta_30d should reflect growth since the 30-day-ago snapshot
        and fall back to the 7-day value when no older snapshot exists."""
        repos = [
            {
                "nameWithOwner": "example/growing-skill",
                "description": "Academic research skill",
                "repositoryTopics": {"nodes": []},
                "stargazerCount": 500,
                "pushedAt": "2026-06-29T00:00:00Z",
                "createdAt": "2026-01-01T00:00:00Z",
                "url": "https://github.com/example/growing-skill",
            },
        ]
        # 30 days ago: 300 stars; 7 days ago: 420; previous run: 498.
        long_window = {"example/growing-skill": {"stars": 300}}
        window = {"example/growing-skill": {"stars": 420}}
        previous = {"example/growing-skill": {"stars": 498}}

        ranked = rank_repositories(
            repos,
            min_stars=100,
            previous_snapshot=previous,
            window_snapshot=window,
            long_window_snapshot=long_window,
        )

        self.assertEqual(ranked[0]["star_delta_30d"], 200)
        self.assertEqual(ranked[0]["star_delta_7d"], 80)

        # No long-window snapshot → fall back to the 7-day delta.
        ranked_fallback = rank_repositories(
            repos,
            min_stars=100,
            previous_snapshot=previous,
            window_snapshot=window,
            long_window_snapshot=None,
        )
        self.assertEqual(ranked_fallback[0]["star_delta_30d"], 80)

    def test_accepts_cursor_academic_skill(self):
        """A repo naming a non-Claude agent (cursor) plus an academic signal
        should be accepted under the expanded skill terms."""
        repo = {
            "nameWithOwner": "example/cursor-paper-skill",
            "description": "Cursor rules + academic paper writing skill with bibtex citation",
            "repositoryTopics": {"nodes": [{"topic": {"name": "cursor-rules"}}]},
            "stargazerCount": 250,
        }

        accepted, reasons = is_academic_skill_repo(repo, min_stars=100)

        self.assertTrue(accepted)
        self.assertIn("cursor", reasons)

    def test_rejects_cheatsheet_repositry(self):
        """The expanded negative list should keep cheatsheets out even if they
        happen to mention 'skill' and 'paper'."""
        repo = {
            "nameWithOwner": "example/cs-cheatsheet",
            "description": "A cheatsheet skill summarizing machine learning papers",
            "repositoryTopics": {"nodes": [{"topic": {"name": "skill"}}]},
            "stargazerCount": 500,
        }

        accepted, reasons = is_academic_skill_repo(repo, min_stars=100)

        self.assertFalse(accepted)
        self.assertTrue(any(r.startswith("negative:") for r in reasons))

    def test_history_series_built_from_snapshots(self):
        """render_history_series must turn the {date: {repo: {stars}}} map into
        a per-repo list of {date, stars} points sorted by date."""
        history = {
            "2026-06-28": {"example/a": {"stars": 100}, "example/b": {"stars": 50}},
            "2026-06-29": {"example/a": {"stars": 110}},
        }

        payload = render_history_series(history)

        self.assertEqual(payload["series"]["example/a"], [
            {"date": "2026-06-28", "stars": 100},
            {"date": "2026-06-29", "stars": 110},
        ])
        self.assertEqual(payload["series"]["example/b"], [{"date": "2026-06-28", "stars": 50}])
        self.assertEqual(payload["metadata"]["repos"], 2)
        self.assertEqual(payload["metadata"]["series_points"], 3)

    def test_detect_agents_from_corpus(self):
        """detect_agents should surface every matching platform id from the
        repo's text corpus, in the canonical catalog order."""
        repo = {
            "nameWithOwner": "example/claude-codex-skill",
            "description": "A Claude Code + Codex skill for academic paper writing, with MCP",
            "repositoryTopics": {"nodes": [{"topic": {"name": "mcp"}}]},
        }
        self.assertEqual(detect_agents(repo), ["claude-code", "codex", "mcp"])

    def test_detect_agents_empty_for_general_repo(self):
        repo = {
            "nameWithOwner": "example/general",
            "description": "A generic research skill",
            "repositoryTopics": {"nodes": []},
        }
        self.assertEqual(detect_agents(repo), [])

    def test_detect_agents_from_readme_evidence_with_word_boundaries(self):
        repo = {
            "nameWithOwner": "example/science-skills",
            "description": "Skills for scientific workflows",
            "repositoryTopics": {"nodes": []},
            "_readme_evidence": {
                "status": "verified",
                "text": "Works with Claude Code, Antigravity and Windsurf. Avoids decline in quality.\n## References\nMCP paper\n",
            },
        }
        self.assertEqual(detect_agents(repo), ["claude-code", "windsurf", "antigravity"])

    def test_agents_field_in_ranked_output(self):
        """rank_repositories must include the structured `agents` list on each
        item so the frontend can filter without re-inferring from text."""
        repos = [
            {
                "nameWithOwner": "example/claude-paper-skill",
                "description": "Academic paper writing skill for Claude Code",
                "repositoryTopics": {"nodes": []},
                "stargazerCount": 150,
                "pushedAt": "2026-06-29T00:00:00Z",
                "createdAt": "2026-01-01T00:00:00Z",
                "url": "https://github.com/example/claude-paper-skill",
            },
        ]
        ranked = rank_repositories(repos, min_stars=100, previous_snapshot={})
        self.assertEqual(ranked[0]["agents"], ["claude-code"])

    def test_agents_to_label_renders_human_labels(self):
        self.assertEqual(agents_to_label(["claude-code", "mcp"]), "Claude Code/MCP")
        self.assertEqual(agents_to_label([]), "平台见说明")

    def test_excluded_repositories_are_never_ranked(self):
        """Excluded repos (e.g. the meta-repository itself) must be dropped
        even when they would otherwise pass every acceptance filter."""
        repo = {
            "nameWithOwner": "kael-odin/awesome-academic-research-skills",
            "description": "Academic research skill ranking with paper writing and literature review skills",
            "repositoryTopics": {"nodes": [{"topic": {"name": "academic-research"}}]},
            "stargazerCount": 500,
            "pushedAt": "2026-06-29T00:00:00Z",
            "createdAt": "2026-01-01T00:00:00Z",
            "url": "https://github.com/kael-odin/awesome-academic-research-skills",
        }

        kept = rank_repositories([repo], min_stars=100, previous_snapshot={})
        dropped = rank_repositories(
            [repo],
            min_stars=100,
            previous_snapshot={},
            excluded_repositories={"kael-odin/awesome-academic-research-skills"},
        )

        self.assertEqual([item["repo"] for item in kept], [repo["nameWithOwner"]])
        self.assertEqual(dropped, [])

    def _feed_fixture(self):
        ranked = rank_repositories(
            [
                {
                    "nameWithOwner": "example/feed-skill",
                    "description": "Academic paper writing skill",
                    "repositoryTopics": {"nodes": []},
                    "stargazerCount": 150,
                    "pushedAt": "2026-06-29T00:00:00Z",
                    "createdAt": "2026-01-01T00:00:00Z",
                    "url": "https://github.com/example/feed-skill",
                }
            ],
            min_stars=100,
            previous_snapshot={},
        )
        return {
            "metadata": {"generated_at": "2026-09-26T07:43:42Z", "min_stars": 100, "total": 1},
            "items": ranked,
        }

    def test_feed_pubdate_is_rfc822(self):
        """RSS 2.0 requires RFC-822 dates (ISO 8601 fails strict validators);
        every emitted timestamp must round-trip through a real parser."""
        feed = render_feed(self._feed_fixture(), window_snapshot={"example/other": {"stars": 1}})

        pubdates = re.findall(r"<pubDate>([^<]+)</pubDate>", feed)
        last_build = re.findall(r"<lastBuildDate>([^<]+)</lastBuildDate>", feed)
        self.assertTrue(pubdates)
        for raw in pubdates + last_build:
            parsed = parsedate_to_datetime(raw)
            self.assertEqual(parsed.strftime("%Y-%m-%d"), "2026-09-26")

    def test_sitemap_contains_no_url_fragments(self):
        """Sitemap URLs must be canonical: fragments like '#english' are not
        allowed by the sitemap protocol and are stripped by crawlers."""
        sitemap = render_sitemap(self._feed_fixture())
        locs = re.findall(r"<loc>([^<]+)</loc>", sitemap)

        for loc in locs:
            self.assertNotIn("#", loc)
        self.assertIn("https://riceai985.cc/disciplines/medicine/", locs)
        self.assertIn("https://riceai985.cc/disciplines/economics/", locs)
        self.assertIn("https://riceai985.cc/topics/figures/", locs)
        self.assertIn("https://riceai985.cc/topics/write/", locs)

    def test_data_js_is_minified(self):
        """The machine-consumed .js payloads must use compact separators;
        indentation tripled the transfer size of history.js."""
        payload = render_data_js(self._feed_fixture())

        self.assertTrue(payload.startswith("window.ACADEMIC_SKILLS_RANKINGS={"))
        self.assertNotIn(": ", payload)

    def test_counts_skill_files_in_tree(self):
        tree = [
            {"path": "SKILL.md"},
            {"path": "skills/writing/SKILL.md"},
            {"path": "skills/review/Skill.MD"},
            {"path": "README.md"},
            {"path": "skills/writing/SKILL.md.bak"},
            "not-a-dict",
        ]
        self.assertEqual(count_skill_files_in_tree(tree), 3)

    def test_stale_requires_old_push_and_zero_growth(self):
        now = datetime(2026, 9, 27, tzinfo=timezone.utc)
        old_push = {"pushedAt": "2026-08-01T00:00:00Z"}
        fresh_push = {"pushedAt": "2026-09-25T00:00:00Z"}

        self.assertTrue(is_stale(old_push, star_delta_7d=0, now=now))
        self.assertFalse(is_stale(fresh_push, star_delta_7d=0, now=now))
        # Old push but still growing → not stale.
        self.assertFalse(is_stale(old_push, star_delta_7d=5, now=now))

    def test_stale_and_citation_fields_in_ranked_output(self):
        ranked = rank_repositories(
            [
                {
                    "nameWithOwner": "example/old-unverified",
                    "description": "Academic paper writing skill",
                    "repositoryTopics": {"nodes": []},
                    "stargazerCount": 150,
                    "pushedAt": "2026-05-01T00:00:00Z",
                    "createdAt": "2026-01-01T00:00:00Z",
                    "url": "https://github.com/example/old-unverified",
                },
                {
                    "nameWithOwner": "example/verified",
                    "description": "Literature review skill with verified citations, zero hallucinated references",
                    "repositoryTopics": {"nodes": []},
                    "stargazerCount": 160,
                    "pushedAt": "2026-06-29T00:00:00Z",
                    "createdAt": "2026-01-01T00:00:00Z",
                    "url": "https://github.com/example/verified",
                },
            ],
            min_stars=100,
            previous_snapshot={},
            now=datetime(2026, 7, 1, tzinfo=timezone.utc),
        )
        by_repo = {item["repo"]: item for item in ranked}
        self.assertTrue(by_repo["example/old-unverified"]["stale"])
        self.assertFalse(by_repo["example/old-unverified"]["verifies_citations"])
        self.assertFalse(by_repo["example/verified"]["stale"])
        self.assertTrue(by_repo["example/verified"]["verifies_citations"])

    def test_verifies_citations_detects_chinese_terms(self):
        repo = {
            "nameWithOwner": "example/zh-skill",
            "description": "文献综述 skill，所有引用逐条核验，零幻觉参考文献",
            "repositoryTopics": {"nodes": []},
        }
        self.assertTrue(verifies_citations(repo))

    def test_month_report_renders_sections(self):
        history = {
            "2026-09-01": {"example/a": {"stars": 100}},
            "2026-09-30": {"example/a": {"stars": 130}, "example/b": {"stars": 60}},
            "2026-08-31": {"example/gone": {"stars": 200}},
        }
        first_seen = {"example/a": "2026-08-01", "example/b": "2026-09-30", "example/gone": "2026-08-01"}

        report = render_month_report("2026-09", history, first_seen, {"example/gone"}, ["2026-09"])

        self.assertIn("本月新收录", report)
        self.assertIn("example/b", report)  # newcomer
        self.assertIn("example/a", report)  # riser +30
        self.assertIn("example/gone", report)  # dropped
        self.assertIn("report-sidebar", report)
        self.assertIn("推荐服务", report)

    def test_dedupe_unforked_clones_drops_copycats_and_keeps_independent_same_name_repos(self):
        items = [
            {
                "repo": "K-Dense-AI/scientific-agent-skills",
                "stars": 58000,
                "description": "Turn any AI agent into an AI Scientist. The #1 Agent Skills library for science, used by 250,000+ scientists worldwide.",
            },
            {
                "repo": "Tyche-MKR/scientific-agent-skills",
                "stars": 89,
                "description": "Turn any AI agent into an AI Scientist. The #1 Agent Skills library for science, used by 190,000+ scientists worldwide.",
            },
            {
                "repo": "franklee16/scientific-agent-skills",
                "stars": 120,
                "description": "Empirical economics workflow skills for Stata panel regressions and causal inference.",
            },
        ]
        deduped = dedupe_unforked_clones(items)
        self.assertEqual(
            [i["repo"] for i in deduped],
            ["K-Dense-AI/scientific-agent-skills", "franklee16/scientific-agent-skills"],
        )

    def test_paper_collection_repo_reclassified_without_touching_real_skills(self):
        self.assertTrue(
            is_paper_collection_repo(
                {
                    "repo": "Awesome3DGS/3D-Gaussian-Splatting-Papers",
                    "description": "3D高斯论文，持续更新，欢迎交流讨论。",
                }
            )
        )
        self.assertFalse(
            is_paper_collection_repo(
                {
                    "repo": "Yila-AI/awesome-research-skills",
                    "description": "Open-source Agent Skills for planning, drafting, and polishing SCI/SSCI papers.",
                }
            )
        )

    def test_attach_curated_uses_synthesizes_chinese_fallback_for_uncurated_english_items(self):
        unseen_skill = {
            "repo": "new-lab/zotero-scRNA-skill",
            "repository_kind": "skill",
            "description": "Agent skill for single-cell RNA-seq data analysis, Zotero reference management, and publication figures.",
            "topics": ["single-cell", "zotero"],
        }
        curated_skill = {
            "repo": "K-Dense-AI/scientific-agent-skills",
            "repository_kind": "skill",
            "description": "Turn any AI agent into an AI Scientist.",
            "topics": [],
        }
        zh_native = {
            "repo": "demo/cn-skill",
            "repository_kind": "skill",
            "description": "面向中文毕业论文排版的开源技能",
            "topics": [],
        }
        batch = [unseen_skill, curated_skill, zh_native]
        attach_curated_uses(batch)
        self.assertIn("单细胞转录组", unseen_skill["curated_use_zh"])
        self.assertIn("Zotero", unseen_skill["curated_use_zh"])
        self.assertEqual(
            curated_skill["curated_use_zh"],
            "科学数据分析、专业数据库与科研流程",
        )
        self.assertNotIn("curated_use_zh", zh_native)
        self.assertIn(
            "工具与资料",
            synthesize_chinese_use_fallback(
                {"repo": "demo/en-guide", "repository_kind": "related", "description": "Systematic review guide"}
            ),
        )


class SharingAssetsTest(unittest.TestCase):
    def test_sitemap_directory_urls_match_canonicals(self):
        sitemap = render_sitemap({"metadata": {"generated_at": "2026-10-25"}})
        self.assertIn("/en/</loc>", sitemap)
        self.assertIn("/reports/</loc>", sitemap)
        self.assertIn("/guides/</loc>", sitemap)
        self.assertIn("/guides/antigravity-setup/</loc>", sitemap)
        self.assertIn("/guides/claude-code-setup/</loc>", sitemap)

    def test_covers_are_localized_indigo_and_escape_repository_names(self):
        import xml.etree.ElementTree as ET
        data = {"items": [{"repo": "sample/a&b<tool>", "stars": 1234,"repository_kind":"skill"}], "metadata": {"generated_at": "2026-10-25"}}
        zh = render_og_cover(data)
        self.assertIn("#FAF9F8", zh)
        self.assertIn("#E85518", zh)
        self.assertNotIn("#0D9F6E", zh)
        self.assertNotIn("#4A3FBF", zh)
        self.assertNotIn("#691eff", zh)
        en = render_og_cover(data, lang="en")
        self.assertIn("For your discipline", en)
        self.assertIn("科研鼠鼠 · Skills 导航站", zh)
        self.assertIn("面向大学生和研究生", zh)
        self.assertIn("Research Hamster · Skills Directory", en)
        self.assertIn("For undergraduate and postgraduate students", en)
        self.assertNotIn("论文科研", en)
        for svg in (zh, en, render_og_cover({"items": []})):
            ET.fromstring(svg)
        self.assertIn("a&amp;b&lt;tool&gt;", en)

    def test_share_cover_counts_only_default_skills_not_related_or_pending(self):
        data={"metadata":{"total":3},"items":[
          {"repo":"related/leader","stars":9000,"repository_kind":"related"},
          {"repo":"skill/valid","stars":1000,"repository_kind":"skill"},
          {"repo":"pending/entry","stars":2000,"repository_kind":"unknown"}]}
        svg=render_og_cover(data,lang="en")
        self.assertIn("1 Skill",svg)
        self.assertIn("skill/valid",svg)
        self.assertNotIn("related/leader",svg)
        self.assertNotIn("pending/entry",svg)

    def test_republish_from_local_purges_excluded_and_nonresearch_entries(self):
        import json
        from pathlib import Path
        import tempfile
        from unittest import mock
        import scripts.update_rankings as ur

        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            (root / "data" / "history").mkdir(parents=True)
            (root / "config").mkdir(parents=True)
            (root / "reports").mkdir(parents=True)
            (root / "assets").mkdir(parents=True)
            base = {
                "star_delta_1d": 1,
                "star_delta_7d": 10,
                "star_delta_30d": 20,
                "trend_score": 15.0,
                "trend": {"id": "rising", "zh": "持续增长", "en": "Rising"},
                "category": {"id": "general-research", "zh": "综合研究", "en": "General Research"},
                "last_push_date": "2026-12-20",
                "url": "https://github.com/Imbad0202/academic-research-skills",
            }
            sample = {
                "metadata": {"generated_at": "2026-12-20T15:31:09Z", "total": 3},
                "items": [
                    {**base, "rank": 1, "repo": "firecrawl/firecrawl", "stars": 222201, "repository_kind": "skill", "description": "Web scraper"},
                    {**base, "rank": 2, "repo": "Imbad0202/academic-research-skills", "stars": 61276, "repository_kind": "skill", "description": "Academic Research Skills"},
                    {**base, "rank": 3, "repo": "flamingoTOM/Auto-CV", "stars": 195, "repository_kind": "skill", "description": "一个基于 LaTeX 的中文简历模板，支持导入简历"},
                ],
            }
            (root / "data" / "rankings.json").write_text(json.dumps(sample), encoding="utf-8")
            (root / "data" / "history" / "2026-12-20.json").write_text(json.dumps(sample), encoding="utf-8")
            (root / "config" / "disciplines.json").write_text(
                json.dumps({"disciplines": [], "profiles": {"firecrawl/firecrawl": {"common": True}, "imbad0202/academic-research-skills": {"common": True}}}),
                encoding="utf-8",
            )
            with mock.patch.multiple(
                ur,
                ROOT=root,
                DATA_PATH=root / "data" / "rankings.json",
                DATA_JS_PATH=root / "data" / "rankings.js",
                HISTORY_JS_PATH=root / "data" / "history.js",
                CSV_PATH=root / "data" / "rankings.csv",
                README_PATH=root / "README.md",
                README_EN_PATH=root / "README_EN.md",
                HISTORY_DIR=root / "data" / "history",
                FIRST_SEEN_PATH=root / "data" / "first-seen.json",
                CATALOG_PATH=root / "data" / "repository-catalog.json",
                REPORTS_DIR=root / "reports",
                SITEMAP_PATH=root / "sitemap.xml",
                FEED_PATH=root / "feed.xml",
                OG_COVER_PATH=root / "assets" / "og-cover.svg",
                OG_COVER_PNG_PATH=root / "assets" / "og-cover.png",
            ):
                rc = ur.republish_from_local({"exclude_repositories": ["firecrawl/firecrawl"]})
                self.assertEqual(rc, 0)
                cleaned = json.loads((root / "data" / "rankings.json").read_text(encoding="utf-8"))
                self.assertEqual([it["repo"] for it in cleaned["items"]], ["Imbad0202/academic-research-skills"])
                self.assertEqual(cleaned["items"][0]["rank"], 1)
                self.assertEqual(cleaned["metadata"]["total"], 1)
                snap = json.loads((root / "data" / "history" / "2026-12-20.json").read_text(encoding="utf-8"))
                self.assertEqual([it["repo"] for it in snap["items"]], ["Imbad0202/academic-research-skills"])
                disc = json.loads((root / "config" / "disciplines.json").read_text(encoding="utf-8"))
                self.assertNotIn("firecrawl/firecrawl", disc["profiles"])
                self.assertIn("#E85518", (root / "assets" / "og-cover.svg").read_text(encoding="utf-8"))


if __name__ == "__main__":
    unittest.main()
