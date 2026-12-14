"""build_page.py REPO_DIR OUT_HTML : a GitHub-like dark page for xai-org/x-algorithm built from the repository itself: its folder
list, the README title, overview and Request Path diagram, and the action weights in home-mixer/params/param.rs with their real
line numbers. github.com's own stylesheets are not reachable from here, so only the page chrome is drawn."""
import html, os, re, sys
repo, out = sys.argv[1], sys.argv[2]
rd = open(os.path.join(repo, "README.md"), encoding="utf-8").read()
title = re.search(r"^# (.+)$", rd, re.M)[1]
intro = re.search(r"^# .+\n\n(.+?)\n", rd, re.M)[1]
pre = re.search(r"### Request Path\n\n<pre>\n(.*?)</pre>", rd, re.S)[1]
pre = re.sub(r'<a href="[^"]*">(.*?)</a>', r'<b class="lk">\1</b>', pre)
dirs = sorted(d for d in os.listdir(repo) if os.path.isdir(os.path.join(repo, d)) and not d.startswith("."))
desc = {"home-mixer": "monta o feed For You", "phoenix": "modelo que prevê cada ação", "thunder": "posts de quem você segue",
        "simclusters": "posts de fora da sua rede", "visibility-filtering": "decide se o post aparece", "grox": "classificadores de conteúdo"}
order = [d for d in desc if d in dirs] + [d for d in dirs if d not in desc]
files = "".join(f'<div class="row" data-d="{d}"><span class="ic">📁</span><span class="fn">{d}</span><span class="ds">{desc.get(d, "")}</span></div>' for d in order[:9])
src = open(os.path.join(repo, "home-mixer/params/param.rs"), encoding="utf-8").read().split("\n")
a = next(i for i, l in enumerate(src) if "These weights reflect" in l); b = next(i for i, l in enumerate(src) if "ReportWeight" in l)
def hl(l):
    e = html.escape(l)
    if l.strip().startswith("//"): return f'<span class="cm">{e}</span>'
    e = re.sub(r"(&quot;[^&]*&quot;)", r'<span class="st">\1</span>', e)
    e = re.sub(r"\b(param!|f64)", r'<span class="kw">\1</span>', e)
    e = re.sub(r"(?<![\w.])(-?\d+\.?\d*)(?=\)|\s*$)", r'<span class="nu">\1</span>', e)
    return e
keep = [i for i in range(a, b + 1) if not src[i].strip().startswith("//") or i < a + 3]
code = "".join(f'<div class="cl" data-l="{i + 1}"><span class="ln">{i + 1}</span>{hl(src[i]) or " "}</div>' for i in range(a, b + 1))
page = f"""<!doctype html><html><head><meta charset="utf-8"><title>x-algorithm</title><style>
:root{{--bg:#0d1117;--fg:#e6edf3;--mut:#9198a1;--bd:#3d444d;--box:#151b23;--acc:#4493f8}}
*{{box-sizing:border-box}} body{{margin:0;background:var(--bg);color:var(--fg);font:16px/1.5 "Noto Sans","DejaVu Sans",sans-serif}}
.top{{height:64px;background:#010409;border-bottom:1px solid var(--bd);display:flex;align-items:center;padding:0 24px;gap:14px;font-size:17px}}
.logo{{width:32px;height:32px;border-radius:50%;background:#e6edf3}}
.hdr{{padding:20px 24px 0;border-bottom:1px solid var(--bd)}} .name{{display:flex;align-items:center;gap:10px;font-size:21px}}
.pub{{border:1px solid var(--bd);border-radius:999px;font-size:12px;padding:0 8px;color:var(--mut)}}
.btns{{display:flex;gap:8px;margin-left:auto}} .btn{{border:1px solid var(--bd);background:#212830;border-radius:6px;padding:3px 12px;font-size:13px}}
.btn.on{{background:#bb8009;border-color:#bb8009;color:#fff}}
.tabs{{display:flex;gap:22px;margin-top:16px;font-size:14px}} .tabs span{{padding:8px 0 10px}} .tabs .on{{border-bottom:2px solid #f78166;font-weight:600}}
.wrap{{padding:20px 24px}} .box{{border:1px solid var(--bd);border-radius:6px;margin-bottom:22px;overflow:hidden}}
.bar{{background:var(--box);padding:10px 16px;font-size:14px;font-weight:600;border-bottom:1px solid var(--bd)}}
.row{{display:grid;grid-template-columns:26px 230px 1fr;padding:8px 16px;border-top:1px solid var(--bd);font-size:15px;transition:background .3s}} .row:first-of-type{{border-top:0}}
.ds{{color:var(--mut)}} .row.hl{{background:rgba(68,147,248,.16)}} .row.hl .ds{{color:#9ecbff}}
article{{padding:20px 26px}} h1{{font-size:30px;margin:0 0 10px;border-bottom:1px solid var(--bd);padding-bottom:8px}} article p{{color:#d1d7e0}}
pre{{font:12.6px/1.38 "DejaVu Sans Mono",monospace;color:#c9d1d9;margin:0;padding:14px 0;overflow:hidden}} .lk{{color:var(--acc);font-weight:400}}
.code{{font:15px/1.55 "DejaVu Sans Mono",monospace}} .cl{{white-space:pre;padding:0 12px;transition:background .3s}} .ln{{display:inline-block;width:46px;color:#6e7681;text-align:right;margin-right:16px}}
.cm{{color:#8b949e}} .st{{color:#a5d6ff}} .kw{{color:#ff7b72}} .nu{{color:#79c0ff;font-weight:700}}
.cl.hl{{background:rgba(210,153,34,.22)}} .cl.hl .nu{{color:#ffd84d}} .cl.neg .nu{{color:#ff7b72}} .cl.neg{{background:rgba(248,81,73,.18)}}
.prehl{{background:rgba(68,147,248,.18);border-radius:4px}}
</style></head><body>
<div class="top"><div class="logo"></div><div>xai-org / <b>x-algorithm</b></div></div>
<div class="hdr"><div class="name"><span>📘</span><b>x-algorithm</b><span class="pub">Public</span>
<div class="btns"><span class="btn">👁 Watch</span><span class="btn">⑂ Fork</span><span class="btn" id="star">☆ Star</span></div></div>
<div class="tabs"><span class="on">&lt;&gt; Code</span><span>Issues</span><span>Pull requests</span><span>Actions</span></div></div>
<div class="wrap">
<div class="box" id="files"><div class="bar">main · {len(dirs)} pastas</div>{files}</div>
<div class="box" id="readme"><div class="bar">📖 README</div><article><h1>{html.escape(title)}</h1><p>{html.escape(re.sub(r"[*`]|\[([^]]*)\]\([^)]*\)", lambda m: m[1] or "", intro))}</p>
<h3>Request Path</h3><pre id="diag">{pre}</pre></article></div>
<div class="box" id="code"><div class="bar">home-mixer/params/param.rs</div><div class="code">{code}</div></div>
</div></body></html>"""
open(out, "w", encoding="utf-8").write(page); print("ok", len(dirs), a + 1, b + 1)
