"""Gera assets/texturas.js a partir dos PNG de assets/texturas.
Assim o jogo abre por file://, sem servidor. Uso: python3 ferramentas/embutir-texturas.py (precisa do Pillow)."""
import base64, io, json, pathlib
from PIL import Image
raiz = pathlib.Path(__file__).resolve().parent.parent
saida = {}
for nome in ("metal", "rocha", "coral"):
    saida[nome] = {}
    for tipo in ("basecolor", "roughness"):
        im = Image.open(raiz / f"assets/texturas/{nome}-{tipo}.png").resize((512, 512), Image.LANCZOS)
        b = io.BytesIO(); im.save(b, "JPEG", quality=86)
        saida[nome][tipo] = "data:image/jpeg;base64," + base64.b64encode(b.getvalue()).decode()
(raiz / "assets/texturas.js").write_text("/* gerado por ferramentas/embutir-texturas.py */\nwindow.TEXTURAS=" + json.dumps(saida, indent=0) + ";\n")
