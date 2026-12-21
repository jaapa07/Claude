"""Gera src/assets/fx/vfxSprites.js a partir de assets/textures/vfx/*.png.
Uso (na pasta mago-3d):  python3 tools/embed_vfx.py   (requer Pillow)"""
import base64,io
from PIL import Image
out=[]
for src,dst in[('arcano','orb'),('fogo','fire'),('gelo','ice'),('escudo','shield')]:
    s=Image.open(f'assets/textures/vfx/{src}_vfx.png').convert('RGBA').resize((256,256),Image.LANCZOS)
    b=io.BytesIO();s.save(b,'PNG',optimize=True)
    out.append(f"  {dst}:'data:image/png;base64,{base64.b64encode(b.getvalue()).decode()}'")
open('src/assets/fx/vfxSprites.js','w').write("// GERADO por tools/embed_vfx.py a partir de assets/textures/vfx/*.png (kit RPG Arcano). Não editar à mão.\n// Embutido como data URI (256 px) para funcionar sem servidor de arquivos e dentro do artefato.\nexport const VFX_SPRITES={\n"+",\n".join(out)+"\n};\n")
print('ok')
