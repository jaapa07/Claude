"""Medidas de cada um no desenho (832 x 1216, y para baixo): recortes para o volume, juntas do esqueleto e rosto."""
import numpy as np
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))

def _quadro(alt):
    """Do metro do manequim ao ponto do desenho."""
    k = 1216 / (alt * 1.06); return (lambda x, y: (416 + x * k, 608 - (y - alt / 2) * k)), k

def _gente(alt, ombro, coto, punho, dedo, quadril, joelho, tornoz, ponta, peito, cabeca, topo, coluna):
    """Esqueleto de quem foi pintado sobre o manequim, em metros."""
    P, k = _quadro(alt); j = [('hips', 'root', P(0, quadril[1] + .04)), ('spine', 'hips', P(0, coluna)), ('chest', 'spine', P(0, peito)), ('head', 'chest', P(0, cabeca))]; p = dict(head=P(0, topo))
    for l, s in (('R', -1), ('L', 1)):
        m = lambda a: P(a[0] * s, a[1]); j += [('arm_' + l, 'chest', m(ombro)), ('fore_' + l, 'arm_' + l, m(coto)), ('hand_' + l, 'fore_' + l, m(punho)), ('leg_' + l, 'hips', m(quadril)), ('shin_' + l, 'leg_' + l, m(joelho)), ('foot_' + l, 'shin_' + l, m(tornoz))]; p['hand_' + l] = m(dedo); p['foot_' + l] = (*m(ponta), .13 * k)
    return dict(j=j, p=p, pe={l: P(tornoz[0] * s, tornoz[1]) for l, s in (('R', -1), ('L', 1))}, extra=dict(chest=[(P(-ombro[0] * .75, ombro[1]), P(ombro[0] * .75, ombro[1]))], hips=[(P(-quadril[0], quadril[1] + .02), P(quadril[0], quadril[1] + .02))]))

FICHA, JUNTAS = {}, {}
# ================================================================ o Capitão
def _pele_cap(W, p, q, k, v):
    from mundo2_gente import passa
    lan = (q[:, 0] < np.interp(q[:, 1], [0, 330, 360, 460, 1216], [185, 185, 160, 150, 150])) & (q[:, 1] < 470); W = passa(W, lan.astype(float), 'hand_R'); perna = [b for b in W if b[:3] in ('leg', 'shi', 'foo')]
    x, y = q.T; bl, br_ = ['arm_L', 'fore_L', 'hand_L'], ['arm_R', 'fore_R', 'hand_R']; cor = lambda pts, e: np.interp(y, *pts); fL = ss(8, -8, x - cor(([300, 416, 500, 555, 640], [540, 570, 584, 600, 608]), 1)) * ss(320, 370, y); fR = ss(-8, 8, x - cor(([300, 374, 460, 590], [322, 300, 280, 252]), 1)) * ss(320, 370, y); al = ss(470, 540, y)
    for f_, o in ((fL, bl), (fR, br_)): W = passa(W, f_ * al, 'hips', o); W = passa(W, f_ * (1 - al), 'spine', o)
    saia = ss(600, 680, q[:, 1]) * ss(1090, 1070, q[:, 1]); fora = np.where(q[:, 0] < 416, ss(np.interp(q[:, 1], [600, 720, 960, 1060], [330, 300, 285, 290]) + 10, np.interp(q[:, 1], [600, 720, 960, 1060], [330, 300, 285, 290]) - 10, q[:, 0]), ss(np.interp(q[:, 1], [600, 720, 960, 1060], [505, 520, 530, 530]) - 10, np.interp(q[:, 1], [600, 720, 960, 1060], [505, 520, 530, 530]) + 10, q[:, 0])); tras = ss(-20, -50, v[:, 2] - np.median(v[:, 2])) * ss(1010, 990, q[:, 1]); w = saia * np.maximum(fora, tras); br = [b for b in W if b[:3] in ('arm', 'for', 'han')]; w = w * (1 - np.clip(sum(W[b] for b in br) * ss(760, 700, q[:, 1]) * 2, 0, 1)); s = sum(W[b] for b in W) * w; W = {b: x * (1 - w) for b, x in W.items()}; t = ss(620, 1060, q[:, 1]); ld = ss(-60, 60, q[:, 0] - 416)
    for n, l in (('casaco_R', 1 - ld), ('casaco_L', ld)): W[n + '1'] = W.get(n + '1', 0) + s * l * (1 - ss(.35, .70, t)); W[n + '2'] = W.get(n + '2', 0) + s * l * ss(.35, .70, t)
    return W
FICHA['cap'] = dict(alt=2.40, vistas=(416, 880, dict(cima=-420, baixo=-800)), diz=dict(cima='an old sea captain with a big teal tricorn hat with gold trim, long white hair, long teal coat with gold trim, holding a brass lantern staff', baixo='an old sea captain from the waist down, long teal coat tails, grey trousers, brown leather boots'),
    pecas=[dict(n='m2cap', z=2, o=(0, 0), tri=10300, fecha=(2.4, 2), sai=[(100, 462), (150, 446), (192, 440), (178, 640), (176, 1000), (190, 1216), (120, 1216)], costas=[([(290, 90), (550, 90), (540, 130), (300, 130)], (420, 110)), ([(330, 125), (520, 125), (500, 215), (340, 215)], (505, 165)), ([(300, 215), (560, 215), (600, 1050), (250, 1050)], (560, 330))])])
JUNTAS['cap'] = dict(alt=2.40, uma_so=True, pele=_pele_cap, j=[('hips', 'root', (412, 583)), ('spine', 'hips', (412, 480)), ('chest', 'spine', (416, 350)), ('head', 'chest', (423, 212)), ('arm_R', 'chest', (300, 285)), ('fore_R', 'arm_R', (242, 420)), ('hand_R', 'fore_R', (150, 405)), ('arm_L', 'chest', (566, 285)), ('fore_L', 'arm_L', (640, 445)), ('hand_L', 'fore_L', (655, 618)), ('leg_R', 'hips', (367, 620)), ('shin_R', 'leg_R', (342, 846)), ('foot_R', 'shin_R', (350, 1128)), ('leg_L', 'hips', (468, 620)), ('shin_L', 'leg_L', (488, 846)), ('foot_L', 'shin_L', (512, 1128))],
    p=dict(head=(423, 20), hand_R=(110, 385), hand_L=(655, 720), foot_R=(268, 1196), foot_L=(552, 1204)), pe=dict(R=(350, 1128), L=(512, 1128)), extra=dict(chest=[((310, 285), (555, 285))], hips=[((370, 600), (465, 600))]), pano=[('casaco_R', 'hips', (310, 620), (240, 1050), .10, 'R'), ('casaco_L', 'hips', (540, 620), (650, 1040), .10, 'L')])
# ================================================================ o Guardião Rasgado
def _pele_gig(W, p, q, k, v):
    from mundo2_gente import passa
    x, y = q.T; bl, br = ['arm_L', 'fore_L', 'hand_L'], ['arm_R', 'fore_R', 'hand_R']; perna = [b for b in W if b[:3] in ('leg', 'shi', 'foo')] + ['hips']; baixo = ss(540, 575, y); dir_ = np.interp(y, [560, 640, 700, 790], [592, 584, 584, 592]); esq = np.interp(y, [560, 800], [285, 285]); mao = (x > dir_) & (y < 775) | (x < esq) & (y < 790)
    W = passa(W, baixo * (~mao) * (y < 660), 'leg_L', bl); W = passa(W, baixo * (~mao) * (y >= 660), 'leg_L', bl); W = passa(W, baixo * (~mao), 'leg_R', br); W = passa(W, (baixo * mao * (x > 416)), 'hand_L', perna); return passa(W, (baixo * mao * (x < 416)), 'hand_R', perna)
FICHA['gig'] = dict(alt=4.60, vistas=(440, 880, dict(cima=-420, baixo=-800)), diz=dict(cima='a hulking giant golem made of torn cracked old paper plates over dark purple ink muscle, bald skull head', baixo='a hulking giant golem legs made of torn cracked old paper plates over dark purple ink muscle, clawed feet'),
    pecas=[dict(n='m2gig', z=2, o=(0, 0), tri=11000, fecha=(2.4, 1), costas=[([(360, 90), (470, 90), (460, 180), (365, 180)], (420, 110)), ([(300, 190), (600, 190), (560, 400), (330, 400)], (520, 300))])])
JUNTAS['gig'] = dict(alt=4.60, uma_so=True, pele=_pele_gig, descola=[(('fore_L', 'hand_L'), ('leg_L', 'shin_L', 'hips'))], j=[('hips', 'root', (448, 585)), ('spine', 'hips', (450, 480)), ('chest', 'spine', (430, 370)), ('head', 'chest', (416, 262)), ('arm_R', 'chest', (268, 325)), ('fore_R', 'arm_R', (236, 470)), ('hand_R', 'fore_R', (192, 640)), ('arm_L', 'chest', (612, 325)), ('fore_L', 'arm_L', (662, 465)), ('hand_L', 'fore_L', (668, 640)), ('leg_R', 'hips', (362, 625)), ('shin_R', 'leg_R', (346, 830)), ('foot_R', 'shin_R', (360, 1040)), ('leg_L', 'hips', (528, 625)), ('shin_L', 'leg_L', (550, 830)), ('foot_L', 'shin_L', (586, 1045))],
    p=dict(head=(416, 92), hand_R=(205, 760), hand_L=(655, 755), foot_R=(268, 1086), foot_L=(594, 1112)), pe=dict(R=(360, 1040), L=(586, 1045)), extra=dict(chest=[((290, 320), (590, 320)), ((340, 400), (540, 400))], hips=[((370, 600), (520, 600))]))
