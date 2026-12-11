"""Versão vertical 9:16 (TikTok / Reels) de um filme 16:9 da série: python3 vertical.py <pasta-do-filme>
Layout 1080×1920: fundo = o próprio filme ampliado e desfocado; meio = o filme recortado sem a faixa da legenda queimada;
topo = título; embaixo = legendas grandes (do .srt). O quadro 0 continua sendo a capa. Gera <slug>-vertical.mp4 e capa-vertical.jpg."""
import os, re, sys, subprocess, html
P = os.path.abspath(sys.argv[1]); slug = os.path.basename(P); HERE = os.path.dirname(os.path.abspath(__file__))
FF = os.environ.get('FFMPEG', '/home/user/bin/ffmpeg')
title = html.unescape(re.search(r'<title>(.*?)</title>', open(os.path.join(P, 'index.html'), encoding='utf-8').read()).group(1))
src, srt = os.path.join(P, slug + '.mp4'), os.path.join(P, slug + '.srt')
def ts(s): h, m, r = s.split(':'); sec, ms = r.split(','); return f"{int(h)}:{int(m):02d}:{int(sec):02d}.{int(ms) // 10:02d}"
cues = []
for b in open(srt, encoding='utf-8').read().strip().split('\n\n'):
    l = b.strip().split('\n'); a, z = l[1].split(' --> '); cues.append((ts(a.strip()), ts(z.strip()), ' '.join(l[2:])))
# título em duas linhas equilibradas
w = title.split(); best = min(range(1, len(w)), key=lambda k: abs(len(' '.join(w[:k])) - len(' '.join(w[k:])))) if len(w) > 2 else len(w)
t2 = ' '.join(w[:best]) + (r'\N' + ' '.join(w[best:]) if best < len(w) else '')
ass = os.path.join(P, 'out', 'vertical.ass'); os.makedirs(os.path.dirname(ass), exist_ok=True)
with open(ass, 'w', encoding='utf-8') as f:
    f.write(f"""[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 0
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Titulo,CormorantV,104,&H00D4EAF6,&H00D4EAF6,&H00200A06,&H80000000,0,0,0,0,100,100,1,0,1,3,4,8,70,70,250,1
Style: Serie,CormorantV,46,&H0090C8E8,&H0090C8E8,&H00200A06,&H80000000,0,0,0,0,100,100,4,0,1,2,2,8,70,70,505,1
Style: Leg,CormorantV,70,&H00F0F8FF,&H00F0F8FF,&H00140604,&H90000000,0,0,0,0,100,100,0,0,1,4,3,8,90,90,1360,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
Dialogue: 0,0:00:00.00,9:00:00.00,Titulo,,0,0,0,,{t2}
Dialogue: 0,0:00:00.00,9:00:00.00,Serie,,0,0,0,,um conto de papel e luz
""")
    for a, z, t in cues: f.write(f"Dialogue: 0,{a},{z},Leg,,0,0,0,,{t}\n")
# o filme: corta a faixa da legenda queimada (y > 930) e as bordas laterais
fc = ("[0:v]split[a][b];"
      "[a]scale=-2:1920,crop=1080:1920,gblur=sigma=38,eq=brightness=-0.13:saturation=1.15[bg];"
      "[b]crop=1500:930:210:0,scale=1080:-2[fg];"
      "[bg][fg]overlay=0:610,format=yuv420p,"
      f"ass={ass}:fontsdir={os.path.join(HERE, 'vfonts')}[v]")
out = os.path.join(P, slug + '-vertical.mp4')
subprocess.run([FF, '-loglevel', 'error', '-y', '-i', src, '-filter_complex', fc, '-map', '[v]', '-map', '0:a', '-c:v', 'libx264', '-preset', 'medium', '-crf', '19',
                '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-r', '24', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', out], check=True)
subprocess.run([FF, '-loglevel', 'error', '-y', '-i', out, '-frames:v', '1', '-q:v', '2', os.path.join(P, 'capa-vertical.jpg')], check=True)
print(out)
