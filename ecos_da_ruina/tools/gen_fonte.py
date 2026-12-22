#!/usr/bin/env python3
"""Gera assets/fonts/EcosPixel.ttf a partir da Press Start 2P (SIL OFL 1.1).

A fonte original espreme as maiúsculas acentuadas (Á, É, Ú...) na altura das minúsculas, então "Última" parece "última".
Aqui cada maiúscula acentuada tem 6 linhas de letra (a minúscula tem 5), 1 linha de respiro e o acento nas 2 linhas acima, e entram
quatro sinais que a original não tem e o jogo usa (▸ ◂ ● ⚠). Larguras e altura de linha não mudam: nada se desloca na tela.
A OFL exige outro nome na versão modificada: "Press Start 2P" é nome reservado, por isso a família se chama "Ecos Pixel".

Uso: python3 tools/gen_fonte.py   (precisa de fontTools)
"""
import os
from fontTools.ttLib import TTFont
from fontTools.pens.ttGlyphPen import TTGlyphPen

RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
ORIG = os.path.join(RAIZ, "tools", "fonte", "PressStart2P.ttf")
DEST = os.path.join(RAIZ, "assets", "fonts", "EcosPixel.ttf")
PX = 125            # 1 pixel = 125 unidades (corpo 8 = 1000)

# letras de 6 linhas (as comuns têm 7): a linha que falta separa o acento da letra
LETRAS = {
    "A": ["..###...", ".##.##..", "##...##.", "#######.", "##...##.", "##...##."],
    "E": ["#######.", "##......", "######..", "##......", "##......", "#######."],
    "I": [".######.", "...##...", "...##...", "...##...", "...##...", ".######."],
    "O": [".#####..", "##...##.", "##...##.", "##...##.", "##...##.", ".#####.."],
    "U": ["##...##.", "##...##.", "##...##.", "##...##.", "##...##.", ".#####.."],
    "N": ["##...##.", "###..##.", "####.##.", "##.####.", "##..###.", "##...##."],
}
# acentos em 8 colunas, nas 2 linhas acima da célula (y = 1000 a 1250)
ACENTOS = {
    "agudo": ["...##...", "..##...."],
    "grave": ["..##....", "...##..."],
    "circunflexo": ["..###...", ".##.##.."],
    "til": [".###.##.", "##.###.."],
    "trema": [".##.##..", ".##.##.."],
}
COMPOSTAS = {
    "Á": ("A", "agudo"), "À": ("A", "grave"), "Â": ("A", "circunflexo"), "Ã": ("A", "til"), "Ä": ("A", "trema"),
    "É": ("E", "agudo"), "È": ("E", "grave"), "Ê": ("E", "circunflexo"), "Ë": ("E", "trema"),
    "Í": ("I", "agudo"), "Ì": ("I", "grave"), "Î": ("I", "circunflexo"), "Ï": ("I", "trema"),
    "Ó": ("O", "agudo"), "Ò": ("O", "grave"), "Ô": ("O", "circunflexo"), "Õ": ("O", "til"), "Ö": ("O", "trema"),
    "Ú": ("U", "agudo"), "Ù": ("U", "grave"), "Û": ("U", "circunflexo"), "Ü": ("U", "trema"),
    "Ñ": ("N", "til"),
}
# desenhos inteiros: 8 colunas, a primeira linha fica no topo da célula (y = 1000); a 9ª desce abaixo da linha de base
INTEIROS = {
    "Ç": ["..####..", ".##..##.", "##......", "##......", "##......", ".##..##.", "..####..", "....#...", "..##...."],
    "▸": ["........", ".##.....", ".####...", ".######.", ".####...", ".##.....", "........"],
    "◂": ["........", ".....##.", "...####.", ".######.", "...####.", ".....##.", "........"],
    "●": ["........", "..###...", ".#####..", ".#####..", ".#####..", "..###...", "........"],
    "⚠": ["...#....", "..###...", "..#.#...", ".##.##..", ".##.##..", "#######.", "###.###.", "#######."],
}


def desenha(linhas, topo):
    """Cada trecho horizontal de pixels vira um retângulo; trechos iguais em linhas seguidas se juntam."""
    pen = TTGlyphPen(None)
    abertos = {}
    rets = []
    for i, ln in enumerate(linhas + ["." * 8]):
        trechos = set()
        x = 0
        while x < len(ln):
            if ln[x] == "#":
                x0 = x
                while x < len(ln) and ln[x] == "#":
                    x += 1
                trechos.add((x0, x))
            x += 1
        for t in [t for t in abertos if t not in trechos]:
            rets.append((t, abertos.pop(t), i))
        for t in trechos:
            abertos.setdefault(t, i)
    for (x0, x1), y0, y1 in sorted(rets):
        a, b, c, d = x0 * PX, x1 * PX, topo - y0 * PX, topo - y1 * PX
        pen.moveTo((a, d)); pen.lineTo((a, c)); pen.lineTo((b, c)); pen.lineTo((b, d)); pen.closePath()
    return pen.glyph()


def main():
    f = TTFont(ORIG)
    glyf, hmtx, cmap = f["glyf"], f["hmtx"], f.getBestCmap()

    def poe(nome, glifo):
        novo = nome not in glyf.keys()
        glyf[nome] = glifo
        glifo.recalcBounds(glyf)
        hmtx[nome] = (1000, getattr(glifo, "xMin", 0) or 0)
        if novo and nome not in f.getGlyphOrder():
            f.setGlyphOrder(f.getGlyphOrder() + [nome])

    for ch, (base, ac) in COMPOSTAS.items():
        poe(cmap[ord(ch)], desenha(ACENTOS[ac] + ["." * 8] + LETRAS[base], 1000 + 2 * PX))
    for ch, linhas in INTEIROS.items():
        nome = cmap.get(ord(ch), "uni%04X" % ord(ch))
        poe(nome, desenha(linhas, 1000))
        for t in f["cmap"].tables:
            if t.isUnicode():
                t.cmap[ord(ch)] = nome

    for tab in ("DSIG", "GSUB", "GDEF", "fpgm", "prep", "cvt "):
        if tab in f:
            del f[tab]      # assinatura inválida depois da mudança; o jogo não usa instruções nem trocas de glifo
    for g in glyf.keys():
        if hasattr(glyf[g], "removeHinting"):
            glyf[g].expand(glyf)
            glyf[g].removeHinting()
    nomes = {1: "Ecos Pixel", 3: "1.000;EcosPixel-Regular", 4: "Ecos Pixel Regular", 5: "Version 1.000", 6: "EcosPixel-Regular",
             10: "Modified version of a font by CodeMan38 (see copyright): full-height accented capitals and extra symbols, for the game Ecos da Ruina."}
    for n in list(f["name"].names):
        if n.nameID in nomes and n.nameID != 10:
            f["name"].setName(nomes[n.nameID], n.nameID, n.platformID, n.platEncID, n.langID)
        elif n.nameID in (8, 11, 12):
            f["name"].removeNames(nameID=n.nameID)
    f["name"].setName(nomes[10], 10, 3, 1, 0x409)
    f["head"].yMax = max(f["head"].yMax, 1000 + 2 * PX)
    f.save(DEST)
    print("fonte", os.path.relpath(DEST, RAIZ), len(f.getGlyphOrder()), "glifos")


if __name__ == "__main__":
    main()
