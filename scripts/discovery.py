"""Bounded discovery and auditable README evidence; no generated descriptions."""
import re
from datetime import datetime, timedelta, timezone
from urllib.error import HTTPError, URLError

QUERIES = [
    '"academic" "skill"', '"paper writing"', '"literature review"',
    '"research workflow"', '"科研"', '"论文"',
]
ACADEMIC = [
    'academic', 'research paper', 'research papers', 'paper writing', 'paper review',
    'literature review', 'literature survey', 'literature search', 'literature discovery', 'peer review',
    'scientific research', 'scientific writing', 'research workflow', 'research guide',
    'research starter', 'research library', 'phd', 'thesis', 'manuscript', 'reference manager',
    'zotero', 'overleaf', 'pubmed',
    'conference paper', 'journal paper', 'ccf a', 'sci paper',
    'scientific plotting', 'publication figures', 'bibliometric', 'scientometric', 'science mapping', 'academic poster', 'paper reading', 'paper management', 'citation management',
    '科研', '学术', '论文', '文献检索', '文献阅读', '文献综述', '实验复现', '学术论文', '期刊论文', '参考文献', '顶刊', '顶会',
]
TASK_PURPOSE = re.compile(
    r'\b(?:paper|academic|thesis|scientific) (?:writing|reading|review|management|search|discovery|analysis|draft|translation|plotting|poster|figure|workflow|template|literature|documents?)'
    r'|\bresearch (?:writing|poster|figure|papers?|workflow|template|library)'
    r'|literature (?:review|surveys?|search|discovery|management|retrieval)|reference manager|citation (?:management|check|verif)|manuscript|dissertation|latex|overleaf|zotero'
    r'|\b(?:pubmed|arxiv).{0,25}(?:mcp|skill|agent|literature search|paper search)'
    r'|\b(?:search|read|cite|annotate).{0,25}(?:your )?(?:papers?|research library)'
    r'|\b(?:best paper writing|write your draft like a best paper|humanize.{0,20}paper|ccf ?a.{0,20}skills?)'
    r'|research workflow|scientific agent|ai scientist|ai research agent|autonomous research|from idea to paper|poster generation from papers|editable research figures|scientific experiment|laboratory workflow|experiment automation|bibliometric|scientometric|science mapping|academic conference poster|publication figures|学术翻译|科研组图|科研插图|学术插图|科研可视化|(?:agent skills?|skill[.]md).{0,100}(?:academic|scientific|科研|学术)'
    r'|\b(?:academic|scientific).{0,50}skills?'
    r'|\b(?:write|read|review|search|manage|draft|translat)[a-z]*.{0,25}(?:research papers?|academic papers?|literature)'
    r'|做科研|写论文|读论文|论文写作|学术写作|论文阅读|论文润色|论文翻译|论文管理|论文检索|论文配图|科研绘图|科学绘图|科研入门|科研工作流|文献|实验复现|毕业论文|学位论文', re.I)

# Specific research tasks can be relevant without saying "paper writing".
DISCIPLINE_PURPOSE = re.compile(
    r'single[ -]cell|rna[ -]?seq|genomic|bioinformatic|molecular (?:docking|simulation|dynamics)|'
    r'computational (?:chemistry|physics)|theoretical[ -]physics|econometric|causal inference|'
    r'clinical (?:trial|research)|systematic review|meta[ -]analysis|materials? (?:science|simulation)|'
    r'legal (?:research|case analysis)|historical (?:research|source analysis)|'
    r'linguistic (?:research|corpus analysis)|educational (?:research|technology)|agricultural research|'
    r'veterinary research|archaeolog(?:y|ical) research|cultural heritage research|remote sensing|earth observation|'
    r'genealog(?:y|ical) research|archival research|'
    r'humanities (?:research|scholars|writing)|(?:philosophical|literary) research|'
    r'单细胞|转录组|生物信息|分子对接|计算化学|理论物理|计量经济|因果推断|临床研究|'
    r'材料研究|法律研究|法学研究|案例研究|历史文献研究|语料分析|教育研究|农业研究|'
    r'兽医|考古|文物|遥感|地球科学|教育技术|谱系|档案考证', re.I)

NONRESEARCH_PURPOSE = re.compile(
    r'gameplay|mobile game|手游|碧蓝航线|AI资讯|资讯日报|daily ai safety news|信息源|信息茧房|高性价比人生|海外留学|'
    r'phd admission|phd(?:,?\s*mres)?(?:,?\s*mphil)?\s+applications?|graduate school applications?|留学申请|scholarships?|'
    r'youtube research\.\s*outlier videos|social media research[\s.,:-]*outlier posts|outlier posts,\s*comment mining|competitor teardowns?|'
    r'图文轮播\s*skill|小红书(?:爆款|起号|运营)|短视频(?:起号|带货)|破甲制作|jailbreak[- ]workflow|'
    r'firecrawl\s+is\s+the\s+knowledge\s+infrastructure|firecrawl\s+plugin\s+for\s+claude\s+code|drop-in\s+pandoc\b[^.\n]*replacement|中文简历模板|导入简历|'
    r'水论文\s*skill\s*一句话出论文|恋爱军师|\bmirror of\b|\(auto[ -]generated\)',
    re.I,
)

CAPABILITY = ['skill', 'agent skill', 'skill.md', 'claude code', 'codex', 'opencode', 'mcp', 'workflow', 'skills', '技能']
RELATED = ['tool', 'guide', 'handbook', 'starter', 'workflow', 'assistant', 'agent',
           'reference manager', 'resource', '指南', '教程', '工具', '工作流', '助手', '资料']


def search_plan(config, now):
    minimum = int(config.get('min_stars', 100))
    plan = [{'query': f'{q} stars:>={minimum}', 'sort': 'stars', 'max_pages': 2, 'strategy':'popular'}
            for q in config.get('search_queries', [])]
    cutoff = (now - timedelta(days=30)).date().isoformat()
    queries = list(config.get('discovery', {}).get('queries', QUERIES)) + list(config.get('discovery', {}).get('discipline_queries', []))
    for q in queries:
        q += ' in:name,description,readme'
        plan.append({'query': f'{q} stars:>={minimum} pushed:>={cutoff}', 'sort':'updated', 'max_pages':1, 'strategy':'recent'})
        for low, high in [(30,99),(100,499),(500,1999),(2000,9999),(10000,None)]:
            low = max(low, minimum)
            if high is not None and low > high:
                continue
            band = f'{low}..{high}' if high is not None else f'>={low}'
            plan.append({'query':f'{q} stars:{band}', 'sort':'updated', 'max_pages':1, 'strategy':'star_band'})
    # 定向 Topic 召回（如 topic:agent-skills / topic:claude-skills / topic:mcp-server）
    for tq in config.get('discovery', {}).get('topic_queries', []):
        plan.append({'query': f'{tq} stars:>={minimum}', 'sort': 'stars', 'max_pages': 2, 'strategy': 'topic'})
        plan.append({'query': f'{tq} stars:>={minimum} pushed:>={cutoff}', 'sort': 'updated', 'max_pages': 1, 'strategy': 'topic_recent'})
    return list({p['query']:p for p in plan}.values())


def readme_scope(text):
    # Evidence must describe this project, not projects linked in its bibliography.
    text = re.split(r'^#{1,6}\s+(?:references|bibliography|acknowledg\w*|credits|related projects|参考文献|致谢|相关项目)\b', text, maxsplit=1, flags=re.I|re.M)[0]
    text = re.sub(r'```[\s\S]*?```', '', text)
    text = re.sub(r'<!--[^>]*?-->', '', text, flags=re.S)
    return text[:8000].lower()


def _clean_intro_section(section, *, strip_bullets=False):
    # Linked tools are references, not a declaration of this project's purpose.
    section = re.sub(r'!?\[[^\]]*\]\([^)]*\)', '', section)
    section = re.sub(r'<a\b[^>]*>.*?</a>', '', section, flags=re.S)
    section = re.sub(r'<(?:img|source|picture|br|hr)\b[^>]*>', ' ', section, flags=re.I)
    section = re.sub(r'</?(?:p|div|span|center|picture|sub|sup|b|strong|em|h[1-6])\b[^>]*>', ' ', section, flags=re.I)
    section = re.sub(r'^\s*(?:[-*+] |\d+[.)] ).*https?://.*$', '', section, flags=re.M)
    if strip_bullets:
        section = re.sub(r'^\s*(?:[-*+] |\d+[.)] |\||#).*$', '', section, flags=re.M)
    return section


def readme_admission(repo):
    evidence = repo.get('_readme_evidence', {})
    if evidence.get('status') != 'verified':
        if evidence.get('previous_eligible') and evidence.get('status') in ('pending','deferred','missing'):
            return True, ['admission:retained', 'readme_recheck_pending']
        return False, ['readme_'+evidence.get('status','unverified')]
    text = readme_scope(evidence.get('text', ''))
    text_norm = text.replace('-', ' ')
    academic = [word for word in ACADEMIC if word in text or word in text_norm]
    # 剥离顶部徽章墙 HTML 后再截断，避免长徽章 URL 挤掉真正正文
    sections = re.split(r'^#{2,6}\s+', text, maxsplit=3, flags=re.M)
    intro = _clean_intro_section(sections[0])[:2500]
    # When the block before the first ## is just a badge wall or a short 1-line
    # slogan (<60 chars of prose), include non-bullet prose from the first section.
    prose_only = " ".join(re.sub(r'<[^>]+>', ' ', re.sub(r'^\s*#[^\n]*', '', intro, flags=re.M)).split())
    if len(prose_only) < 60 and len(sections) > 1:
        for extra in sections[1:3]:
            cleaned_extra = _clean_intro_section(extra, strip_bullets=True)
            intro = (intro + '\n' + cleaned_extra[:1500])[:2500]
            prose_only = " ".join(re.sub(r'<[^>]+>', ' ', re.sub(r'^\s*#[^\n]*', '', intro, flags=re.M)).split())
            if len(prose_only) >= 60:
                break
    topics = repo.get('repositoryTopics', {}).get('nodes', [])
    declared = ' '.join([(repo.get('description') or '')[:500], *(n.get('topic', {}).get('name', '') for n in topics)]).lower()
    purpose = (intro + ' ' + (repo.get('description') or '')[:500]).replace('-', ' ')
    if NONRESEARCH_PURPOSE.search(purpose):
        return False, ['nonresearch_primary_purpose']
    focused = bool(TASK_PURPOSE.search(purpose) or re.search(r'academic papers?|research papers?|学术论文|论文|文献', purpose))
    domain_skill = bool(DISCIPLINE_PURPOSE.search(purpose) and
                        re.search(r'agent skills?|skill[.]md|claude code|codex|技能', text, re.I) and
                        re.search(r'workflow|scripts?|inputs?|outputs?|instructions?|工作流|安装|使用|输入|输出', text, re.I))
    if domain_skill:
        academic = academic or ['discipline_research']
        focused = True
    if not academic or not focused:
        return False, ['missing_readme_academic_scope']
    if any(word in text or word in text_norm for word in CAPABILITY):
        return True, ['admission:skill_candidate', 'readme_scope', *academic[:3]]
    if any(word in text or word in text_norm for word in RELATED):
        return True, ['admission:related', 'readme_scope', *academic[:3]]
    return False, ['missing_readme_project_purpose']


class ReadmeVerifier:
    def __init__(self, cache, fetch, *, now, budget=120):
        self.cache, self.fetch, self.now, self.budget = dict(cache), fetch, now, budget
        self.records = []
        self.used = 0

    def review(self, repo):
        name = repo['nameWithOwner']
        key = name.lower()
        old = self.cache.get(key, {})
        pushed = repo.get('pushedAt')
        try:
            checked = datetime.fromisoformat(old.get('checked_at', '').replace('Z','+00:00'))
            age = self.now - checked
        except (ValueError, TypeError):
            age = timedelta(days=999)
        ttl = timedelta(days=14 if old.get('status')=='verified' else 1)
        cached = old.get('status') in ('verified','missing','pending') and old.get('pushed_at')==pushed and timedelta(0)<=age<ttl
        if cached:
            result = old
        elif self.used >= self.budget:
            result = {'status':'deferred', 'pushed_at':pushed}
        else:
            self.used += 1
            try:
                source = self.fetch(name)
                result = {**source, 'status':'verified' if source.get('text') else 'missing',
                          'checked_at':self.now.isoformat().replace('+00:00','Z'), 'pushed_at':pushed}
                self.cache[key] = result
            except HTTPError as error:
                result = {'status':'missing' if error.code==404 else 'pending', 'pushed_at':pushed,
                          'checked_at':self.now.isoformat().replace('+00:00','Z')}
                self.cache[key] = result
            except (URLError, TimeoutError, OSError, ValueError):
                result = {'status':'pending', 'pushed_at':pushed,
                          'checked_at':self.now.isoformat().replace('+00:00','Z')}
                self.cache[key] = result
        self.records.append({'repo':name, 'status':result['status'], 'cached':cached,
                             'path':result.get('path'), 'sha':result.get('sha')})
        return dict(result)
