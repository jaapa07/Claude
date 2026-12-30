"""Os rostos de quem se livra da máscara (capítulo 9): olhos, sobrancelhas, nariz e boca de quatro pessoas num quadro só, com fundo transparente.
Saída: assets/characters/festa/rostos.webp (1024 x 1024; 2 x 2: pai, mulher, homem, menina)."""
import os
import numpy as np
from PIL import Image
from rosto_desenhado import Folha, olho, sobrancelha, nariz, boca, corado, elipse, curva
L = 512; C = (44, 22, 34); ROSA = (226, 110, 96)

def pai(F, d):
    I = ((40, 26, 20), (104, 70, 44), (190, 146, 92))
    for l, x in ((-1, 178), (1, 334)): olho(F, x, 246, 96, 74, l, I, C, abre=.62, cheio=.95, pontas=False); sobrancelha(F, x + l * 2, 176, 100, l, (70, 50, 46), sobe=1.5, grossa=.13); F.traco([(x - l * 34, 296), (x, 306), (x + l * 36, 296)], [1., 4., 1.], (176, 116, 96), .8)
    nariz(F, 256, 322, 1.5); boca(F, 256, 384, 92, .10); F.traco([(196, 356), (180, 384), (184, 408)], [1., 3.5, 1.], (176, 116, 96), .7); F.traco([(316, 356), (332, 384), (328, 408)], [1., 3.5, 1.], (176, 116, 96), .7)
    g = np.random.default_rng(3); [F.traco([(x, y), (x + g.uniform(-2, 2), y + 7)], [1.5, 1.], (90, 66, 60), .45) for x, y in zip(g.uniform(200, 312, 46), g.uniform(410, 452, 46))]
def mulher(F, d):
    I = ((24, 40, 60), (46, 110, 130), (150, 224, 220))
    for l, x in ((-1, 176), (1, 336)): corado(F, x + l * 14, 336, 34, d, f=.5); olho(F, x, 256, 104, 104, l, I, C, cheio=1.3); sobrancelha(F, x + l * 2, 168, 92, l, (60, 34, 40), sobe=.6, grossa=.09)
    nariz(F, 256, 336, 1.2); boca(F, 256, 384, 84, .20, cor=(176, 52, 60))
def homem(F, d):
    for l, x in ((-1, 176), (1, 336)): corado(F, x + l * 12, 330, 36, d, f=.5); F.traco([(x - 46, 268), (x - 22, 236), (x, 228), (x + 22, 236), (x + 46, 268)], [2., 10., 12., 10., 2.], C); sobrancelha(F, x + l * 2, 176, 104, l, (58, 36, 32), sobe=.8, grossa=.16); F.pinta(F.mascara(elipse(x + l * 44, 300, 7, 11)), (150, 214, 250), .95)
    nariz(F, 256, 324, 1.6); m = F.mascara(np.vstack([curva([(196, 366), (256, 380), (316, 366)]), curva([(316, 366), (292, 414), (256, 426), (220, 414), (196, 366)])])); F.pinta(m, (120, 40, 44)); F.pinta(m * (np.mgrid[0:F.h, 0:F.w][0] < 386), (255, 250, 246)); F.traco([(190, 362), (256, 379), (322, 362)], [2., 6., 2.], C)
def menina(F, d):
    I = ((58, 20, 18), (158, 72, 28), (255, 184, 84))
    for l, x in ((-1, 170), (1, 342)): corado(F, x + l * 10, 350, 42, d, f=.6); olho(F, x, 262, 116, 130, l, I, C, cheio=1.3); sobrancelha(F, x + l * 2, 160, 92, l, (70, 40, 40), sobe=.9, grossa=.11)
    nariz(F, 256, 344, 1.0); m = F.mascara(np.vstack([curva([(204, 380), (256, 392), (308, 380)]), curva([(308, 380), (286, 424), (256, 434), (226, 424), (204, 380)])])); yy, xx = np.mgrid[0:F.h, 0:F.w]; F.pinta(m, (130, 40, 44)); F.pinta(m * (yy < 400) * ((xx < 262) | (xx > 280)), (255, 250, 246)); F.traco([(198, 376), (256, 391), (314, 376)], [2., 6., 2.], C)

o = Image.new('RGBA', (2 * L, 2 * L))
for i, f in enumerate((pai, mulher, homem, menina)):
    q = []
    for v in (0., 1.): F = Folha(np.full((L, L, 3), v, np.float32)); f(F, np.ones((L, L), np.float32)); q.append(F.o.clip(0, 1))
    a = 1 - (q[1] - q[0]).mean(-1).clip(0, 1); c = np.where(a[..., None] > .004, q[0] / np.maximum(a[..., None], .004), 0).clip(0, 1); o.paste(Image.fromarray((np.dstack([c, a]) * 255).round().astype('u1'), 'RGBA'), ((i % 2) * L, (i // 2) * L))
o.save(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../assets/characters/festa/rostos.webp'), quality=92, method=6)
