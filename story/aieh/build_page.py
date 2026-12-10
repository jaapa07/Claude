"""build_page.py REPO_DIR OUT_DIR : renders the repository's README.md into a GitHub-like dark repo page (OUT_DIR/index.html),
since github.com's own stylesheets are not reachable from here. The text is the README as it is; only the page chrome is drawn."""
import os, re, shutil, sys, markdown
repo, out = sys.argv[1], sys.argv[2]; os.makedirs(out, exist_ok=True)
shutil.copytree(os.path.join(repo, "assets"), os.path.join(out, "assets"), dirs_exist_ok=True)
md = open(os.path.join(repo, "README.md"), encoding="utf-8").read()
md = re.sub(r"\[!\[Daily Dose.*?\n", "", md)                       # remote image, not reachable
L, prev = [], ""
for ln in md.split("\n"):                                           # GitHub-flavoured list quirks python-markdown does not take
    if ln.startswith("  - "): ln = "    " + ln[2:]
    if re.match(r"\s*([-*]|\d+\.) ", ln) and prev.strip() and not re.match(r"\s*([-*]|\d+\.) ", prev): L.append("")
    L.append(ln); prev = ln
md = "\n".join(L)
body = markdown.markdown(md, extensions=["extra", "sane_lists"])
body = re.sub(r'<h(\d)>(.*?)</h\1>', lambda m: f'<h{m[1]} id="{re.sub(r"[^a-z]+", "-", m[2].lower()).strip("-")}">{m[2]}</h{m[1]}>', body)
dirs = sorted(d for d in os.listdir(repo) if os.path.isdir(os.path.join(repo, d)) and not d.startswith("."))
files = "".join(f'<div class="row"><span class="ic">📁</span><a>{d}</a></div>' for d in dirs[:7])
html = f"""<!doctype html><html><head><meta charset="utf-8"><title>ai-engineering-hub</title><style>
:root{{--bg:#0d1117;--fg:#e6edf3;--mut:#9198a1;--bd:#3d444d;--acc:#4493f8;--box:#151b23}}
*{{box-sizing:border-box}} body{{margin:0;background:var(--bg);color:var(--fg);font:16px/1.5 -apple-system,"Segoe UI","Noto Sans",Helvetica,Arial,sans-serif,"Noto Color Emoji"}}
.top{{height:64px;background:#010409;border-bottom:1px solid var(--bd);display:flex;align-items:center;padding:0 24px;gap:14px}}
.logo{{width:32px;height:32px;border-radius:50%;background:#e6edf3;mask:radial-gradient(circle,#000 60%,transparent 61%)}} .crumb{{font-size:16px}} .crumb b{{font-weight:600}}
.hdr{{padding:20px 24px 0;border-bottom:1px solid var(--bd)}} .hdr .name{{display:flex;align-items:center;gap:10px;font-size:20px}}
.pub{{border:1px solid var(--bd);border-radius:999px;font-size:12px;padding:0 8px;color:var(--mut)}}
.btns{{display:flex;gap:8px;margin-left:auto}} .btn{{border:1px solid var(--bd);background:#212830;border-radius:6px;padding:3px 12px;font-size:13px}}
.btn.star{{transition:background .2s}} .btn.star.on{{background:#bb8009;color:#fff;border-color:#bb8009}}
.tabs{{display:flex;gap:22px;margin-top:16px;font-size:14px}} .tabs span{{padding:8px 0 10px}} .tabs .on{{border-bottom:2px solid #f78166;font-weight:600}}
.wrap{{padding:20px 24px}} .box{{border:1px solid var(--bd);border-radius:6px;margin-bottom:20px;overflow:hidden}}
.row{{display:flex;gap:10px;padding:7px 16px;border-top:1px solid var(--bd);font-size:14px}} .row:first-child{{border-top:0}} .row a{{color:var(--fg)}}
.bar{{background:var(--box);padding:10px 16px;font-size:14px;font-weight:600;border-bottom:1px solid var(--bd)}}
article{{padding:24px 32px}} article a{{color:var(--acc);text-decoration:none}} article img{{max-width:100%}}
article h1,article h2{{border-bottom:1px solid var(--bd);padding-bottom:.3em}} article h1{{font-size:2em}} article h2{{font-size:1.5em;margin-top:28px}}
article h3{{font-size:1.25em;margin-top:24px}} article h4{{font-size:1em;margin-top:18px;color:#d1d7e0}}
article hr{{border:0;height:4px;background:var(--bd);margin:24px 0}} article li{{margin:4px 0}} article ul{{padding-left:2em}}
.hl{{background:rgba(68,147,248,.18);outline:2px solid rgba(68,147,248,.7);border-radius:6px;transition:all .3s}}
</style></head><body>
<div class="top"><div class="logo"></div><div class="crumb">patchy631 / <b>ai-engineering-hub</b></div></div>
<div class="hdr"><div class="name"><span>📘</span><b>ai-engineering-hub</b><span class="pub">Public</span>
<div class="btns"><span class="btn">👁 Watch</span><span class="btn">⑂ Fork</span><span class="btn star" id="star">☆ Star</span></div></div>
<div class="tabs"><span class="on">&lt;&gt; Code</span><span>Issues</span><span>Pull requests</span><span>Actions</span><span>Insights</span></div></div>
<div class="wrap"><div class="box"><div class="bar">main · {len(dirs)} pastas</div>{files}</div>
<div class="box"><div class="bar">📖 README</div><article>{body}</article></div></div></body></html>"""
open(os.path.join(out, "index.html"), "w", encoding="utf-8").write(html)
print("ok", len(dirs), "dirs")
