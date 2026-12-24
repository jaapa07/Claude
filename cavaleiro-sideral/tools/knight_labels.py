"""Regras de rotulagem do cavaleiro: diz a qual osso cada vértice pertence.

Um personagem novo ganha um arquivo como este: JOINTS (posição das articulações,
com o modelo em pé, altura 1.0, olhando para +Z) e label(P, col) -> nome do osso.
"""
import numpy as np

# nome: (pai, posição da articulação)
JOINTS = {
    "hips":   (None,     (-.015, .545, .015)),
    "spine":  ("hips",   (-.012, .620, .020)),
    "chest":  ("spine",  (-.008, .715, .015)),
    "head":   ("chest",  (.000, .845, .030)),
    "uarmR":  ("chest",  (-.108, .790, -.010)),
    "farmR":  ("uarmR",  (-.137, .665, -.012)),
    "handR":  ("farmR",  (-.166, .530, .010)),
    "sword":  ("handR",  (-.156, .470, .030)),
    "uarmL":  ("chest",  (.090, .785, .010)),
    "farmL":  ("uarmL",  (.128, .665, .025)),
    "handL":  ("farmL",  (.165, .540, .050)),
    "shield": ("farmL",  (.170, .580, .070)),
    "thighR": ("hips",   (-.062, .520, .020)),
    "shinR":  ("thighR", (-.080, .300, .030)),
    "footR":  ("shinR",  (-.078, .095, .000)),
    "thighL": ("hips",   (.040, .520, .020)),
    "shinL":  ("thighL", (.115, .300, .040)),
    "footL":  ("shinL",  (.176, .095, .000)),
}
# capa: 3 colunas (direita, meio, esquerda) x 4 linhas, simuladas em tempo real
CAPE_Y = [.640, .510, .380, .260]
CAPE_X = [-.085, .020, .115]
CAPE_Z = [-.045, -.075, -.100, -.115]
for c, x in enumerate(CAPE_X):
    for r, y in enumerate(CAPE_Y):
        JOINTS[f"cape{c}{r}"] = ("chest" if r == 0 else f"cape{c}{r-1}", (x, y, CAPE_Z[r]))

RIGID = {"sword", "shield", "head"}
DETACH = {"shield"}


def seg(P, a, b):
    a, b = np.array(a), np.array(b)
    t = np.clip(((P - a) @ (b - a)) / ((b - a) @ (b - a)), 0, 1)
    return np.linalg.norm(P - (a + t[:, None] * (b - a)), axis=1), t


def label(P, col):
    x, y, z = P.T
    r, g, b = col.astype(float).T
    red = (r > 95) & (g < .42 * r) & (b < .45 * r)
    grey = (abs(r - g) < 34) & (abs(g - b) < 30) & (r > 105)
    L = np.full(len(P), "hips", object)

    # tronco
    L[y > .600] = "spine"
    L[y > .680] = "chest"
    # pernas: divisão pelo plano entre as duas
    mid = np.interp(y, [0, .1, .3, .45, .52], [.045, .045, .012, -.006, -.010])
    leg = y < .47
    for s, m in (("R", x < mid), ("L", x >= mid)):
        k = leg & m
        L[k] = "thigh" + s
        L[k & (y < .305)] = "shin" + s
        L[k & (y < .105)] = "foot" + s
    # barra da túnica fica no quadril
    trim = ((r > 130) & (g > 105) & (b > 95)) | red
    L[(y > .43) & (y < .60) & trim & (z > -.03)] = "hips"
    # braços: fora da silhueta do tronco
    bR = np.interp(y, [.44, .50, .54, .58, .64, .70, .78, .85], [-.140, -.137, -.130, -.112, -.094, -.090, -.080, -.075])
    bL = np.interp(y, [.44, .50, .54, .60, .66, .72, .80, .85], [.115, .115, .105, .085, .074, .070, .070, .078])
    zL = np.interp(y, [.50, .58, .64, .70, .76], [.018, .018, .006, -.02, -.07])
    for s, m in (("R", x < bR), ("L", (x > bL) & (z > zL))):
        k = m & (y > .45) & (y < .845)
        L[k] = "uarm" + s
        L[k & (y < .668)] = "farm" + s
        L[k & (y < .535)] = "hand" + s
    # cabeça e gola
    d = np.linalg.norm((P - np.array([.0, .925, .035])) / np.array([.095, .092, .095]), axis=1)
    L[(y > .835) & (d < 1.15)] = "head"
    fur = grey & (y > .77) & (y < .885)
    L[fur] = "chest"
    # capa: vermelha, atrás do corpo
    back = np.interp(y, [.1, .3, .44, .52, .57, .64, .70], [.035, .03, -.005, -.026, -.020, -.030, -.050])
    L[red & (y < .665) & (z < back)] = "cape"
    L[red & (y > .40) & (y < .655) & (x > np.interp(y, [.5, .57, .65], [.10, .062, .058])) & (z < .016)] = "cape"
    L[(y < .50) & (y > .10) & red & (z < .052) & (x < -.105)] = "cape"
    L[(y < .30) & (y > .10) & (z < .045) & (r > 120) & (g < .75 * r) & (x < -.125)] = "cape"
    # escudo: casca em arco à volta do antebraço esquerdo
    rho = np.hypot(x - .10, z - .03)
    L[(x > .07) & (y > .43) & (y < .715) & (z > -.03) & ~red & (rho > np.interp(y, [.62, .68], [.091, .076]))] = "shield"
    # espada
    ds, t = seg(P, (-.158, .475, .030), (-.150, .015, .155))
    L[(ds < .034) & (y < .47)] = "sword"
    L[(ds < .058) & (y > .385) & (y < .462) & (x < -.108) & (z > .020)] = "sword"
    # sobras do gerador: placa, bloco e lasca no chão
    L[(x < -.143) & (z < -.034) & (y > .42) & (y < .55)] = "junk"
    L[(x < -.162) & (z < -.012) & (y > .28) & (y <= .43)] = "junk"
    L[(x > .185) & (z < -.027) & (y > .53) & (y < .63) & (x < .206) & ~red] = "junk"
    L[(x < -.170) & (y < .04) & (z < .07)] = "junk"
    return L


def tidy(L, nbr):
    """Vota com os vizinhos para tirar rótulos isolados."""
    for _ in range(3):
        M = L.copy()
        for i, n in enumerate(nbr):
            if L[i] == "junk" or not len(n):
                continue
            u, c = np.unique(L[n].astype(str), return_counts=True)
            if c.max() >= .75 * len(n) and u[c.argmax()] not in ("junk", L[i]):
                M[i] = u[c.argmax()]
        L = M
    return L
