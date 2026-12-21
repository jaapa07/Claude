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

# Folhas de objetos: colunas, tamanho da célula e altura da base do desenho dentro da célula (0–1).
const ATLAS := {
	"inverno": [5, 320, 0.965], "pecas": [4, 256, 0.945], "biomes": [4, 320, 0.93], "natureza": [4, 256, 0.94],
	"vila": [4, 256, 0.94], "magia": [4, 256, 0.94], "baus": [4, 256, 0.94], "ilhas": [4, 362, 0.94],
}

# Objetos do cenário por letra do mapa (várias opções = sorteio fixo por célula).
# [folha, índice, escala, colisão, luz, balanço]
#   colisão: 0 = atravessa, número = raio, Vector2 = retângulo. luz: [deslocamento, raio, cor] ou null.
const WARM := Color(1.0, 0.66, 0.28, 0.55)
const PROPS := {
	"T": [["biomes", 0, 0.66, 20, null, 0.012], ["biomes", 0, 0.56, 20, null, 0.012], ["inverno", 15, 0.66, 20, null, 0.012]],
	"t": [["inverno", 15, 0.62, 20, null, 0.012], ["biomes", 0, 0.5, 18, null, 0.014], ["biomes", 0, 0.72, 20, null, 0.012]],
	"R": [["natureza", 7, 0.5, 26, null, 0.0], ["natureza", 7, 0.62, 32, null, 0.0]],
	"L": [["inverno", 11, 0.46, 10, [Vector2(18, -77), 120, Color(1.0, 0.70, 0.32, 0.62)], 0.0]],
	"S": [["magia", 4, 0.5, 26, [Vector2(0, -70), 130, Color(0.35, 0.75, 1.0, 0.45)], 0.0]],
	"Q": [["inverno", 6, 0.92, Vector2(80, 44), [Vector2(0, -125), 100, WARM], 0.0]],
	"O": [["inverno", 2, 1.0, Vector2(120, 56), [Vector2(0, -60), 150, WARM], 0.0]],
	"W": [["inverno", 18, 1.0, Vector2(90, 50), null, 0.0]],
	"w": [["inverno", 9, 0.52, 34, null, 0.0]],
	"m": [["inverno", 7, 0.62, Vector2(120, 44), null, 0.0]],
	"g": [["inverno", 10, 0.46, Vector2(90, 24), null, 0.0]],
	"q": [["inverno", 8, 0.56, Vector2(100, 34), null, 0.0]],
	"x": [["inverno", 13, 0.42, 34, null, 0.0]],
	"n": [["inverno", 14, 0.40, Vector2(80, 22), null, 0.0]],
	"y": [["pecas", 2, 0.50, 20, null, 0.0]],
	"f": [["pecas", 1, 0.52, 26, [Vector2(0, -22), 210, Color(1.0, 0.52, 0.16, 0.75)], 0.0]],
	"j": [["inverno", 19, 0.46, 30, null, 0.0], ["pecas", 6, 0.42, 22, null, 0.0]],
	"b": [["pecas", 7, 0.52, Vector2(110, 16), null, 0.0]],
	"u": [["pecas", 10, 0.62, 34, null, 0.0]],
	"p": [["pecas", 3, 0.66, 0, null, 0.0]],
	"U": [["pecas", 4, 0.74, 24, [Vector2(0, -78), 60, Color(0.4, 0.85, 1.0, 0.6)], 0.0]],
	"v": [["pecas", 5, 0.66, 28, null, 0.0]],
	"r": [["inverno", 17, 0.62, Vector2(130, 20), null, 0.0]],
	"e": [["pecas", 8, 0.62, 26, [Vector2(0, -40), 100, Color(0.35, 0.75, 1.0, 0.4)], 0.0], ["ilhas", 11, 0.40, 28, [Vector2(0, -50), 100, Color(0.35, 0.75, 1.0, 0.4)], 0.0]],
	"z": [["inverno", 16, 0.60, 20, null, 0.006]],
	"o": [["pecas", 14, 0.26, 0, null, 0.0], ["pecas", 9, 0.34, 0, null, 0.0], ["pecas", 15, 0.24, 0, null, 0.05], ["pecas", 9, 0.24, 0, null, 0.0]],
	"d": [["natureza", 8, 0.26, 0, null, 0.04], ["natureza", 9, 0.30, 0, null, 0.03], ["pecas", 15, 0.28, 0, null, 0.05]],
	"k": [["pecas", 6, 0.36, 16, null, 0.0], ["pecas", 14, 0.36, 18, null, 0.0], ["inverno", 19, 0.36, 24, null, 0.0]],
}
# Casas, na ordem em que aparecem no mapa: [folha, índice, escala, colisão, luz, balanço]
const HOUSES := [
	["inverno", 0, 0.80, Vector2(170, 56), [Vector2(20, -60), 170, WARM], 0.0],
	["inverno", 3, 0.95, Vector2(170, 56), [Vector2(0, -60), 170, WARM], 0.0],
	["inverno", 1, 0.84, Vector2(180, 56), [Vector2(0, -50), 180, WARM], 0.0],
	["inverno", 5, 0.92, Vector2(180, 56), [Vector2(0, -45), 160, WARM], 0.0],
	["inverno", 4, 0.95, Vector2(160, 56), [Vector2(-10, -50), 160, WARM], 0.0],
	["inverno", 0, 0.76, Vector2(160, 56), [Vector2(20, -60), 160, WARM], 0.0],
]

static func atlas(sheet: String, index: int) -> AtlasTexture:
	var d: Array = ATLAS[sheet]
	var cs: int = d[1]
	var a := AtlasTexture.new()
	a.atlas = tex(sheet)
	a.filter_clip = true
	# A folha das ilhas vaza uns 20 px da célula vizinha: corta as laterais.
	var inset := 20 if sheet == "ilhas" else 0
	a.region = Rect2(index % int(d[0]) * cs + inset, index / int(d[0]) * cs, cs - inset * 2, cs)
	return a

# Quanto subir o desenho para a base dele ficar em y = 0.
static func base_offset(sheet: String) -> Vector2:
	var d: Array = ATLAS[sheet]
	return Vector2(0, -(d[2] - 0.5) * d[1])
