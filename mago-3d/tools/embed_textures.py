"""Gera src/assets/paintedTextures.js a partir de assets/textures/pisos/pedras_pintadas.jpg.
Uso (na pasta mago-3d):  python3 tools/embed_textures.py   (requer Pillow)"""
import base64,io
from PIL import Image
s=Image.open('assets/textures/pisos/pedras_pintadas.jpg').convert('RGB').resize((1024,1024),Image.LANCZOS)
b=io.BytesIO();s.save(b,'JPEG',quality=84,optimize=True,progressive=True)
open('src/assets/paintedTextures.js','w').write("// GERADO por tools/embed_textures.py a partir de assets/textures/pisos/*.jpg. Não editar à mão.\n// Textura pintada à mão do piso de pedras (1024 px), embutida para funcionar no arquivo .html único.\nexport const PAINTED={\n  cobble:'data:image/jpeg;base64,"+base64.b64encode(b.getvalue()).decode()+"'\n};\n")
print('ok')
