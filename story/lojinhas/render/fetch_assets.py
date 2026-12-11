"""fetch_assets.py — download everything the engine needs that is not in git, once:
  vendor/three   three.js 0.160.0 (MIT)             vendor/gsap   GSAP 3.12.5 (eases; standard GSAP license)
  vendor/fonts   ZCOOL KuaiLe, Ma Shan Zheng, Fredoka via @fontsource (SIL Open Font License)
  assets/tex     Poly Haven PBR textures, 1k (CC0)  assets/hdri   Poly Haven "chinese_garden" HDRI, 1k (CC0)
Run: python3 render/fetch_assets.py"""
import io, json, os, shutil, tarfile, urllib.request
ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
op = urllib.request.build_opener(); op.addheaders = [("User-Agent", "asset-fetch/1.0")]; urllib.request.install_opener(op)
NPM = {"three": "three/-/three-0.160.0.tgz", "gsap": "gsap/-/gsap-3.12.5.tgz",
       "fonts/zcool-kuaile": "@fontsource/zcool-kuaile/-/zcool-kuaile-5.3.1.tgz",
       "fonts/ma-shan-zheng": "@fontsource/ma-shan-zheng/-/ma-shan-zheng-5.3.2.tgz",
       "fonts/fredoka": "@fontsource/fredoka/-/fredoka-5.3.1.tgz"}
for dst, url in NPM.items():
    d = os.path.join(ROOT, "vendor", dst)
    if os.path.exists(os.path.join(d, "package.json")): continue
    tf = tarfile.open(fileobj=io.BytesIO(urllib.request.urlopen("https://registry.npmjs.org/" + url, timeout=300).read()))
    for m in tf.getmembers():
        if not m.isfile() or not m.name.startswith("package/") or ".." in m.name: continue
        rel = m.name[len("package/"):]
        if rel.endswith(".woff") or (dst == "three" and not (rel.startswith(("build/", "examples/jsm/")) or rel == "package.json")): continue
        p = os.path.join(d, rel); os.makedirs(os.path.dirname(p), exist_ok=True); open(p, "wb").write(tf.extractfile(m).read())
    print("vendor", dst)
TEX = ["rectangular_paving", "grey_roof_tiles", "bamboo_wall", "old_wood_floor", "dark_wooden_planks", "clay_plaster", "fabric_pattern_07"]
os.makedirs(os.path.join(ROOT, "assets", "tex"), exist_ok=True); os.makedirs(os.path.join(ROOT, "assets", "hdri"), exist_ok=True)
for t in TEX:
    f = None
    for m, k in [("Diffuse", "diff"), ("nor_gl", "nor"), ("Rough", "rough")]:
        p = os.path.join(ROOT, "assets", "tex", f"{t}_{k}.jpg")
        if os.path.exists(p): continue
        f = f or json.load(urllib.request.urlopen(f"https://api.polyhaven.com/files/{t}"))
        if m in f: urllib.request.urlretrieve(f[m]["1k"]["jpg"]["url"], p); print("texture", t, k)
h = os.path.join(ROOT, "assets", "hdri", "chinese_garden_1k.hdr")
if not os.path.exists(h):
    urllib.request.urlretrieve(json.load(urllib.request.urlopen("https://api.polyhaven.com/files/chinese_garden"))["hdri"]["1k"]["hdr"]["url"], h); print("hdri")
print("assets ready")
