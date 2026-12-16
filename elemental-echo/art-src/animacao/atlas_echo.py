# Monta os atlas de execução a partir dos PNGs dos pacotes Movimentos 0.9, Despertar 1.0 e Poderes 0.9.
# Uso (na raiz do projeto, com as pastas poses/, formas/ e FX/ extraídas ao lado): python3 art-src/animacao/atlas_echo.py
# strikes.webp: 24 colunas (herói × 8 + direção) × 20 linhas (quadro), células de 128 px.
# formas.webp:  24 colunas × 25 linhas, células de 128 px.
# poderes.webp: 12 colunas (quadro) × 15 linhas (herói × 5 + ação: corte, retorno, especial, esquiva, impacto), células de 160 px.
from pathlib import Path
from PIL import Image
import sys
root=Path(sys.argv[1]) if len(sys.argv)>1 else Path('.')
out=root/'echo'
def grid(folder,frames,name,cell=128):
    src=root/folder
    if not src.exists():print('sem',src);return
    sheet=Image.new('RGBA',(24*cell,frames*cell))
    for h in range(3):
        for d in range(8):
            for f in range(frames):
                im=Image.open(src/f'{h}{d}_{f:02d}.png').convert('RGBA').resize((cell,cell),Image.LANCZOS)
                sheet.paste(im,((h*8+d)*cell,f*cell))
    sheet.save(out/name,'WEBP',quality=80,method=6);print(name,sheet.size)
grid('poses',20,'strikes.webp')
grid('formas',25,'formas.webp')
fx=root/'FX'
if fx.exists():
    cell=160;sheet=Image.new('RGBA',(12*cell,15*cell))
    for h,n in enumerate(['Aqua','Faisca','Vento']):
        for k,m in enumerate(['corte','retorno','especial','esquiva','impacto']):
            for f in range(12):
                sheet.paste(Image.open(fx/n/m/f'{f:02d}.png').convert('RGBA').resize((cell,cell),Image.LANCZOS),(f*cell,(h*5+k)*cell))
    sheet.save(out/'poderes.webp','WEBP',quality=80,method=6);print('poderes.webp',sheet.size)
