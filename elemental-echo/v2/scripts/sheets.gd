# Recortes das folhas de sprites herdadas da v1.
# heroes.webp: 5 poses × 24 linhas de 176 px (herói × 8 + direção; direções S, SO, O, NO, N, NE, L, SE).
# strikes.webp: coluna herói × 8 + direção, linha golpe × 5 + quadro (0 corte, 1 retorno, 2 especial, 3 esquiva), 128 px.
# poderes.webp: coluna quadro 0–11, linha herói × 5 + ação (corte, retorno, especial, esquiva, impacto), 160 px.
class_name Sheets
extends RefCounted

static var cache := {}

static func tex(name: String) -> Texture2D:
	if not cache.has(name):
		cache[name] = load("res://assets/%s.webp" % name)
	return cache[name]

# Direção 0–7 a partir de um vetor (mesma fórmula da v1).
static func dir_of(v: Vector2) -> int:
	return int(posmod(roundi(atan2(-v.x, v.y) * 8.0 / TAU), 8))

static func hero_region(hero: int, dir: int, pose: int) -> Rect2:
	return Rect2(176 * pose, (hero * 8 + dir) * 176, 176, 176)

static func strike_region(hero: int, dir: int, act: int, frame: int) -> Rect2:
	return Rect2((hero * 8 + dir) * 128, (act * 5 + clampi(frame, 0, 4)) * 128, 128, 128)

static func power_region(hero: int, act: int, frame: int) -> Rect2:
	return Rect2(clampi(frame, 0, 11) * 160, (hero * 5 + act) * 160, 160, 160)

# Criatura do bestiário (0–23) ou da fauna (24+), células de 256 px.
static func beast_region(sp: int) -> Array:
	if sp >= 24:
		var i := sp - 24
		return [tex("fauna"), Rect2(i % 4 * 256, i / 4 * 256, 256, 256)]
	return [tex("bestiario"), Rect2(sp % 4 * 256, sp / 4 * 256, 256, 256)]

static func guardian_region(realm: int) -> Rect2:
	return Rect2(realm % 4 * 288, realm / 4 * 288, 288, 288)

# Objetos do cenário: [folha, índice, colunas, tamanho da célula, escala, raio de colisão]
const PROPS := {
	"T": ["biomes", 0, 4, 320, 0.62, 20],
	"t": ["ilhas", 10, 4, 362, 0.52, 20],
	"R": ["natureza", 7, 4, 256, 0.5, 26],
	"L": ["vila", 8, 4, 256, 0.42, 10],
	"S": ["magia", 4, 4, 256, 0.5, 26],
	"K": ["baus", 2, 4, 256, 0.42, 22],
}
const HOUSES := [["ilhas", 0, 4, 362, 0.72], ["vila", 0, 4, 256, 0.95], ["ilhas", 4, 4, 362, 0.72], ["vila", 2, 4, 256, 0.9], ["vila", 1, 4, 256, 0.9]]

static func atlas(sheet: String, index: int, cols: int, cs: int) -> AtlasTexture:
	var a := AtlasTexture.new()
	a.atlas = tex(sheet)
	# A folha das ilhas vaza uns 20 px da célula vizinha à esquerda: corta as bordas.
	var inset := 22 if sheet == "ilhas" else 0
	a.region = Rect2(index % cols * cs + inset, index / cols * cs, cs - inset * 2, cs)
	return a
