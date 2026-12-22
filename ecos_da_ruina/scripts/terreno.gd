class_name Terreno
extends RefCounted
## Desenho do chão: escolhe o tile de cada célula pela vizinhança e empilha as camadas do mapa.
## Extraído de world.gd; o World só pergunta ao mapa (cur_tiles) e chama rebuild().
##
## Camadas, de baixo para cima:
##   base    chão, paredes e telhados
##   franja  encaixe entre dois chãos (grama sobre terra, capim sobre lodo…) e borda do topo das muralhas
##   detail / detail2  objetos sobre o chão, margens, enfeites soltos
##   sombra  sombra de contato de muralhas, casas e telhados (luz vem do alto, à esquerda)
##   cover   copas de árvore e topos de pilar, acima dos personagens

const TILE := 16
const TILESET_PATH := "res://assets/sprites/tiles2.png"
## Região 2 (Minas da Brasa): segunda fonte do TileSet (source id 1), ordem do contrato docs/REGIAO2_CONTRATO.md
const TILESET_MINAS_PATH := "res://assets/sprites/tiles_minas.png"
const MINAS_NAMES := ["mfloor0", "mfloor1", "mwall_front", "mwall_top", "rail_h", "rail_v", "lava0", "lava1", "hot_floor", "cool_floor",
	"support", "qfloor", "qwall_front", "qwall_top", "brick_front", "brick_top", "forge_floor", "metal_door", "metal_open", "cracked",
	"ore_rock", "coal", "grate", "stairs", "mfloor_edge_n", "copper_roof_l", "copper_roof_m", "copper_roof_r", "forge_wall",
	"forge_window", "forge_door", "chimney"]
const MINE_WALLS := "MJZuOXAa"
const TILESET_INT_PATH := "res://assets/sprites/tiles_interior.png"
## Região 3 (Pântano dos Sussurros): quarta fonte do TileSet (source id 3), ordem do contrato docs/REGIAO3_CONTRATO.md
const TILESET_PANTANO_PATH := "res://assets/sprites/tiles_pantano.png"
const PANTANO_NAMES := ["lodo0", "lodo1", "capim0", "capim1", "juncos", "agua_funda0", "agua_funda1", "agua_rasa", "passarela_h", "passarela_v",
	"lodo_instavel", "lodo_firme", "templo_parede_frente", "templo_parede_topo", "templo_piso", "templo_alagado", "margem_n", "margem_s",
	"margem_w", "margem_e", "ponte_espiritual", "telhado_l", "telhado_m", "telhado_r", "palafita_parede", "palafita_janela", "palafita_porta",
	"poste_lanterna", "porta_templo", "agua_clara0", "agua_clara1", "pilar_submerso", "degraus"]
## terra firme do pântano (margens desenhadas na água funda vizinha)
const SWAMP_LAND := "lsn8U^&*"
const INT_NAMES := ["wood_floor0", "wood_floor1", "wood_floor_dark", "stone_floor", "rug_center", "rug_edge_n", "rug_edge_s", "rug_edge_w", "rug_edge_e",
	"iwall_top", "iwall_front", "iwall_window", "iwall_shelf", "iwall_painting", "door_mat", "iwall_front_dark"]
const TILE_NAMES := ["grass0", "grass1", "grass2", "grassd0", "flowers0", "lush0", "bloom0", "path0", "path1", "pedge_n", "pedge_s", "pedge_w", "pedge_e",
	"water0", "water1", "shore_n", "shore_s", "shore_w", "shore_e", "tree_bot0", "tree_top0", "tree_bot1", "tree_top1", "bush", "rock", "fence", "roots",
	"rfloor0", "rfloor1", "rmoss", "rwall_front", "rwall_top", "pillar", "pillar_top", "door_closed", "door_open", "sap", "roof_l", "roof_m", "roof_r",
	"hwall", "hwindow", "hdoor", "wood", "chasm", "chasm_lip", "bridge", "cliff_front", "cliff_top", "cave", "void"]
const GRASSY := ".,fgGFbox"
const TILESET_RELEVO_PATH := "res://assets/sprites/tiles_relevo.png"
const TILESET_FRANJA_PATH := "res://assets/sprites/tiles_franja.png"
const SRC_RELEVO := 6
const SRC_FRANJA := 7
const RELEVO_NAMES := ["so_n", "so_w", "so_nw", "so_c", "de_tufo0", "de_tufo1", "de_tufo2", "de_trevo", "de_flor", "de_folha",
	"de_cogu", "de_galho", "de_pedra0", "de_pedra1", "de_racha0", "de_racha1", "de_musgo", "de_poeira", "de_brejo0", "de_brejo1",
	"roof_l_a", "roof_l_b", "roof_m_a", "roof_m_b", "roof_r_a", "roof_r_b", "copper_roof_l_a", "copper_roof_l_b", "copper_roof_m_a", "copper_roof_m_b",
	"copper_roof_r_a", "copper_roof_r_b", "telhado_l_a", "telhado_l_b", "telhado_m_a", "telhado_m_b", "telhado_r_a", "telhado_r_b", "f_roof_l_a", "f_roof_l_b",
	"f_roof_m_a", "f_roof_m_b", "f_roof_r_a", "f_roof_r_b", "c5_tent_l_a", "c5_tent_l_b", "c5_tent_m_a", "c5_tent_m_b", "c5_tent_r_a", "c5_tent_r_b"]
## Faixas de 47 encaixes em tiles_franja.png (mesma ordem da diretiva `blob` em 96_terreno.pxl)
enum Franja { GRAMA, MATA, CAPIM, JARDIM, JARDIM5, AREIA, VICO, LODO, RASO, BORDA }
const ENCAIXES := 47

## Topos de muralha (recebem a borda) e tudo que é alto o bastante para fazer sombra no chão.
const TOPOS := ["rwall_top", "cliff_top", "mwall_top", "qwall_top", "brick_top", "templo_parede_topo", "f_wall_top", "f_rock_top",
	"c5_wall_top", "c5_rock_top", "iwall_top"]
const ALTOS := ["rwall_front", "cliff_front", "cave", "mwall_front", "qwall_front", "brick_front", "templo_parede_frente", "f_wall_front",
	"f_banner", "f_rock_front", "f_crenel", "f_hedge", "f_planter", "f_gate_closed", "f_fissure", "c5_wall_front", "c5_wall_glass", "c5_rock_front",
	"c5_gate", "c5_crystal_rock", "iwall_front", "iwall_window", "iwall_shelf", "iwall_painting", "iwall_front_dark", "door_closed", "metal_door",
	"porta_templo", "ore_rock", "cracked", "hwall", "hwindow", "hdoor", "forge_wall", "forge_window", "forge_door", "chimney",
	"palafita_parede", "palafita_janela", "palafita_porta", "f_house_wall", "f_house_window", "f_house_door", "c5_tent_front", "c5_tent_door"]
const TELHADOS := ["roof_", "copper_roof_", "telhado_", "f_roof_", "c5_tent_"]
## Pisos de pedra que ganham rachaduras e pedriscos esparsos
const PEDRA := ["rfloor0", "rfloor1", "mfloor0", "mfloor1", "qfloor", "forge_floor", "templo_piso", "f_floor0", "c5_floor0"]

static var _tileset: TileSet
static var _atlas := {}          # nome do tile -> [fonte, coordenada]
static var _blob := {}           # máscara de vizinhança -> posição 0..46

var w: Node
var base: TileMapLayer
var franja: TileMapLayer
var detail: TileMapLayer
var detail2: TileMapLayer
var sombra: TileMapLayer
var cover: TileMapLayer
var _chao: Array = []            # nomes do tile de base por linha (preenchido no 1º passe do rebuild)
var _objeto: Array = []          # nomes do tile de detalhe por linha

func _init(world: Node) -> void:
	w = world
	base = _camada()
	franja = _camada()
	detail = _camada()
	detail2 = _camada()
	sombra = _camada()

func _camada() -> TileMapLayer:
	var l := TileMapLayer.new()
	l.tile_set = tileset()
	w.add_child(l)
	return l

## Copas: criada depois das entidades para ficar por cima delas.
func criar_copas() -> void:
	cover = _camada()
	cover.z_index = 25

# =============================================================== TILESET
static func tileset() -> TileSet:
	if _tileset:
		return _tileset
	var ts := TileSet.new()
	ts.tile_size = Vector2i(TILE, TILE)
	var src := TileSetAtlasSource.new()
	src.texture = Art.tex(TILESET_PATH)
	src.texture_region_size = Vector2i(TILE, TILE)
	for i in TILE_NAMES.size():
		if TILE_NAMES[i] == "water1":
			continue
		var c := Vector2i(i % 16, i / 16)
		src.create_tile(c)
		if TILE_NAMES[i] == "water0":
			src.set_tile_animation_frames_count(c, 2)
			src.set_tile_animation_frame_duration(c, 0, 0.7)
			src.set_tile_animation_frame_duration(c, 1, 0.7)
	_sway_tiles(src, ["flowers0", "bloom0"])
	ts.add_source(src, 0)
	if ResourceLoader.exists(TILESET_MINAS_PATH):
		var src2 := TileSetAtlasSource.new()
		src2.texture = Art.tex(TILESET_MINAS_PATH)
		src2.texture_region_size = Vector2i(TILE, TILE)
		for i in MINAS_NAMES.size():
			if MINAS_NAMES[i] == "lava1":
				continue
			var c2 := Vector2i(i % 16, i / 16)
			src2.create_tile(c2)
			if MINAS_NAMES[i] == "lava0":
				src2.set_tile_animation_frames_count(c2, 2)
				src2.set_tile_animation_frame_duration(c2, 0, 0.55)
				src2.set_tile_animation_frame_duration(c2, 1, 0.55)
		ts.add_source(src2, 1)
	if ResourceLoader.exists(TILESET_INT_PATH):
		var src3 := TileSetAtlasSource.new()
		src3.texture = Art.tex(TILESET_INT_PATH)
		src3.texture_region_size = Vector2i(TILE, TILE)
		for i in INT_NAMES.size():
			src3.create_tile(Vector2i(i % 16, i / 16))
		ts.add_source(src3, 2)
	if ResourceLoader.exists(TILESET_PANTANO_PATH):
		var src4 := TileSetAtlasSource.new()
		src4.texture = Art.tex(TILESET_PANTANO_PATH)
		src4.texture_region_size = Vector2i(TILE, TILE)
		for i in PANTANO_NAMES.size():
			if PANTANO_NAMES[i] in ["agua_funda1", "agua_clara1"]:
				continue
			var c4 := Vector2i(i % 16, i / 16)
			src4.create_tile(c4)
			if PANTANO_NAMES[i] in ["agua_funda0", "agua_clara0"]:
				src4.set_tile_animation_frames_count(c4, 2)
				src4.set_tile_animation_frame_duration(c4, 0, 0.9)
				src4.set_tile_animation_frame_duration(c4, 1, 0.9)
		ts.add_source(src4, 3)
	Fortaleza.add_source(ts)   # Região 4 (fonte 4 do TileSet)
	Catedral.add_source(ts)    # Região 5 (fonte 5 do TileSet)
	_add_plain(ts, TILESET_RELEVO_PATH, RELEVO_NAMES.size(), SRC_RELEVO)
	_add_plain(ts, TILESET_FRANJA_PATH, 0, SRC_FRANJA)
	_tileset = ts
	return ts

## Folha simples: cria todas as células (ou só as `n` primeiras).
static func _add_plain(ts: TileSet, path: String, n: int, id: int) -> void:
	var src := TileSetAtlasSource.new()
	src.texture = Art.tex(path)
	src.texture_region_size = Vector2i(TILE, TILE)
	var cols := src.texture.get_width() / TILE
	var total := n if n > 0 else cols * (src.texture.get_height() / TILE)
	for i in total:
		src.create_tile(Vector2i(i % cols, i / cols))
	ts.add_source(src, id)

## Flores que balançam ao vento: quadros desenhados à mão nas linhas 4, 8 e 12 da mesma coluna de tiles2.png
## (base, direita, base, esquerda). Cada célula começa num instante sorteado para o campo não balançar em uníssono.
static func _sway_tiles(src: TileSetAtlasSource, names: Array) -> void:
	if src.texture == null or src.texture.get_height() < TILE * 13:
		return
	for n in names:
		var i := TILE_NAMES.find(n)
		if i < 0:
			continue
		var c := Vector2i(i % 16, i / 16)
		src.set_tile_animation_separation(c, Vector2i(0, 3))   # em células do atlas
		src.set_tile_animation_columns(c, 1)
		src.set_tile_animation_frames_count(c, 4)
		for k in 4:
			src.set_tile_animation_frame_duration(c, k, 0.55 if k % 2 == 0 else 0.4)
		src.set_tile_animation_mode(c, TileSetAtlasSource.TILE_ANIMATION_MODE_RANDOM_START_TIMES)

static func _index() -> void:
	var fontes := [TILE_NAMES, MINAS_NAMES, INT_NAMES, PANTANO_NAMES, Fortaleza.NAMES, Catedral.NAMES, RELEVO_NAMES]
	for s in fontes.size():
		for i in fontes[s].size():
			if not _atlas.has(fontes[s][i]):
				_atlas[fontes[s][i]] = [s, Vector2i(i % 16, i / 16)]
	var k := 0
	for m in 256:
		if (m & 16 and m & 3) or (m & 32 and m & 6) or (m & 64 and m & 12) or (m & 128 and m & 9):
			continue
		_blob[m] = k
		k += 1

static func source(name: String) -> int:
	if _atlas.is_empty(): _index()
	return _atlas[name][0]

static func coords(name: String) -> Vector2i:
	if _atlas.is_empty(): _index()
	return _atlas[name][1]

## Ruído estável por célula (não consome o sorteio do jogo).
static func ruido(x: int, y: int) -> int:
	var h := (x * 374761393 + y * 668265263) & 0x7fffffff
	h = ((h ^ (h >> 13)) * 1274126177) & 0x7fffffff
	return (h ^ (h >> 16)) & 0xffff

# =============================================================== MONTAGEM
func _ch(x: int, y: int) -> String:
	return w._ch(x, y)

func rebuild() -> void:
	for l in [base, franja, detail, detail2, sombra, cover]:
		l.clear()
	_chao.clear()
	_objeto.clear()
	for j in w.H:
		var lin: Array = []
		var obj: Array = []
		for i in w.W:
			var t := cell_tiles(i, j)
			_telhado(t, i, j)
			lin.append(t[0])
			obj.append(t[1])
			var p := Vector2i(i, j)
			_por(base, p, t[0])
			_por(detail, p, t[1])
			_por(detail2, p, t[2])
			if j > 0:
				_por(cover, Vector2i(i, j - 1), t[3])
		_chao.append(lin)
		_objeto.append(obj)
	for j in w.H:
		for i in w.W:
			_acabamento(i, j)

func _por(l: TileMapLayer, p: Vector2i, name: String) -> void:
	if name != "":
		l.set_cell(p, source(name), coords(name))

## Telhado de duas fileiras lido como uma peça só: a de cima perde o beiral, a de baixo perde a cumeeira.
func _telhado(t: Array, x: int, y: int) -> void:
	var k := 0 if t[1] == "" else 1
	for pre: String in TELHADOS:
		if not t[k].begins_with(pre) or not t[k].trim_prefix(pre) in ["l", "m", "r"]:
			continue
		var c: String = _ch(x, y)
		if _ch(x, y - 1) == c: t[k] += "_b"
		elif _ch(x, y + 1) == c: t[k] += "_a"
		if k == 0:          # a quina arredondada mostra o chão em volta, não o fundo preto
			t[1] = t[0]
			t[0] = _chao_perto(x, y, {"A": "forge_floor", "^": "capim0"}.get(c, "grass0"))
		return

func _nome(x: int, y: int) -> String:
	return _chao[y][x] if x >= 0 and y >= 0 and x < w.W and y < w.H else ""

func _alto(x: int, y: int) -> bool:
	if x < 0 or y < 0 or x >= w.W or y >= w.H:
		return false
	var n: String = _chao[y][x]
	var o: String = _objeto[y][x]
	if n in TOPOS or n in ALTOS or o in ALTOS:
		return true
	for pre: String in TELHADOS:
		if n.begins_with(pre) or o.begins_with(pre):
			return true
	return false

const _LADOS := [[0, -1, 1], [1, 0, 2], [0, 1, 4], [-1, 0, 8]]
const _CANTOS := [[1, -1, 16, 3], [1, 1, 32, 6], [-1, 1, 64, 12], [-1, -1, 128, 9]]

## Máscara dos vizinhos que satisfazem `f` (cantos só valem quando os dois lados deles estão livres).
func _mascara(x: int, y: int, f: Callable) -> int:
	var m := 0
	for d in _LADOS:
		if f.call(x + d[0], y + d[1]): m |= d[2]
	for d in _CANTOS:
		if not (m & d[3]) and f.call(x + d[0], y + d[1]): m |= d[2]
	return m

func _encaixe(x: int, y: int, tipo: int, m: int) -> void:
	var i: int = tipo * ENCAIXES + int(_blob[m])
	franja.set_cell(Vector2i(x, y), SRC_FRANJA, Vector2i(i % 16, i / 16))

const _GRAMAS := ["grass0", "grass1", "grass2", "grassd0", "flowers0"]
const _VICO := ["lush0", "bloom0"]          # grama viçosa depois do Cervo
const _CAPIM := ["capim0", "capim1"]
const _JARDIM := ["f_garden", "f_garden_flowers"]
const _JARDIM5 := ["c5_garden0", "c5_garden1"]
const _AREIA := ["c5_camp0", "c5_camp1"]
## Pisos que recebem a franja da grama vizinha (paredes, água e abismos têm margem própria).
const _LODO := ["lodo0", "lodo1"]
const _RASO := ["agua_rasa"]
const _RECEBE := ["agua_rasa", "agua_funda0", "agua_clara0", "f_abyss", "f_abyss_lip", "c5_void0", "c5_void_lip", "path0", "path1", "rfloor0", "rfloor1", "lodo0", "lodo1", "mfloor0", "mfloor1", "qfloor", "forge_floor", "stairs",
	"f_floor0", "f_floor1", "f_gold_floor", "f_gold_plain", "f_mountain", "c5_floor0", "c5_floor1", "c5_mosaic", "c5_rune_floor", "c5_stairs", "f_stairs"]

func _acabamento(x: int, y: int) -> void:
	var n: String = _chao[y][x]
	if n in TOPOS:
		var b := _mascara(x, y, func(i, j): var v := _nome(i, j); return v != "" and not v in TOPOS)
		if b: _encaixe(x, y, Franja.BORDA, b)
		return
	var m := 0
	if n in _RECEBE:
		var agua: bool = n in ["agua_funda0", "agua_clara0"]     # na funda a terra já tem margem própria; só a rasa avança
		for par in [[_VICO, Franja.VICO], [_GRAMAS, Franja.GRAMA], [_CAPIM, Franja.CAPIM], [_LODO, Franja.LODO], [_RASO, Franja.RASO], [_JARDIM, Franja.JARDIM], [_JARDIM5, Franja.JARDIM5], [_AREIA, Franja.AREIA]]:
			var lista: Array = par[0]
			if n in lista or (agua and lista != _RASO):
				continue
			m = _mascara(x, y, func(i, j): return _nome(i, j) in lista)
			if m:
				_encaixe(x, y, par[1], m)
				break
	elif (n in _GRAMAS or n in _VICO) and n != "grassd0":
		m = _mascara(x, y, func(i, j): return _nome(i, j) == "grassd0")
		if m: _encaixe(x, y, Franja.MATA, m)
	var solido: bool = w.is_solid_char(_ch(x, y))
	if not solido or n.begins_with("water") or n.begins_with("agua"):
		_sombrear(x, y)
	if not solido and m == 0 and _objeto[y][x] == "" and detail2.get_cell_source_id(Vector2i(x, y)) == -1:
		_enfeitar(x, y, n)

func _sombrear(x: int, y: int) -> void:
	if _alto(x, y):
		return
	var cima := _alto(x, y - 1)
	var lado := _alto(x - 1, y)
	var nome := ""
	if cima and lado: nome = "so_nw"
	elif cima: nome = "so_n"
	elif lado: nome = "so_w"
	elif _alto(x - 1, y - 1): nome = "so_c"
	_por(sombra, Vector2i(x, y), nome)

## Enfeites soltos e raros: quebram a repetição do chão sem parecer algo para interagir.
func _enfeitar(x: int, y: int, n: String) -> void:
	var h := ruido(x + 911, y + 357)
	var lista: Array
	var chance := 10          # por cento
	if n in ["grass0", "grass1", "grass2", "lush0"]:
		lista = ["de_tufo0", "de_tufo1", "de_tufo2", "de_tufo0", "de_trevo", "de_flor", "de_tufo1", "de_folha"]
		chance = 17
	elif n == "grassd0":
		lista = ["de_tufo2", "de_cogu", "de_galho", "de_folha", "de_tufo0"]
		chance = 14
	elif n.begins_with("path"):
		lista = ["de_pedra0", "de_pedra1", "de_folha", "de_poeira"]
	elif n in _CAPIM:
		lista = ["de_brejo0", "de_brejo0", "de_brejo1"]
	elif n.begins_with("lodo") and n in ["lodo0", "lodo1"]:
		lista = ["de_brejo0", "de_poeira", "de_galho"]
	elif n in _JARDIM:
		lista = ["de_tufo2", "de_folha"]
		chance = 7
	elif n in _AREIA:
		lista = ["de_pedra0", "de_pedra1", "de_poeira"]
		chance = 6
	elif n in PEDRA:
		lista = ["de_racha0", "de_racha1", "de_poeira", "de_pedra1"]
		if n in ["rfloor0", "rfloor1", "templo_piso"]:
			lista += ["de_musgo", "de_musgo"]
		chance = 8
	else:
		return
	if h % 100 < chance:
		_por(detail2, Vector2i(x, y), lista[(h / 100) % lista.size()])

## Chão embaixo de um objeto (pedra, arbusto, cerca): o do primeiro vizinho livre, para não sobrar um quadrado de grama na mina.
func _chao_perto(x: int, y: int, padrao: String) -> String:
	for d in [Vector2i(0, 1), Vector2i(-1, 0), Vector2i(1, 0), Vector2i(0, -1), Vector2i(-1, 1), Vector2i(1, 1), Vector2i(-1, -1), Vector2i(1, -1)]:
		match _ch(x + d.x, y + d.y):
			".", "f": return padrao
			"g", "G": return "lush0"
			",": return "grassd0"
			"p": return "path0"
			"m": return "mfloor0"
			"j": return "qfloor"
			"r": return "rfloor0"
			"z": return "forge_floor"
			"s": return "capim0"
			"l": return "lodo0"
	return padrao

## Mata fechada (fundo escuro) só onde há árvores dos quatro lados ou quase; árvore isolada fica na grama clara.
func _mata(x: int, y: int) -> bool:
	var n := 0
	for d in [Vector2i(0, 1), Vector2i(-1, 0), Vector2i(1, 0), Vector2i(0, -1), Vector2i(1, 1), Vector2i(-1, -1), Vector2i(1, -1), Vector2i(-1, 1)]:
		if _ch(x + d.x, y + d.y) in ["T", "#", ","]: n += 1
	return n >= 5

# =============================================================== TILE DE CADA CÉLULA
## Escolhe o desenho de cada célula pela vizinhança (autotile). Retorna [chão, detalhe, detalhe2, copa acima].
func cell_tiles(x: int, y: int) -> Array:
	var c := _ch(x, y)
	var hv := ruido(x, y)
	var g: String = ["grass0", "grass1", "grass2", "grass0"][hv % 4]
	var out := [g, "", "", ""]
	match c:
		".": out[0] = g
		",": out[0] = "grassd0"
		"d": out[0] = "hdoor"
		"1": out[0] = "wood_floor0" if hv % 3 else "wood_floor1"
		"2": out[0] = "wood_floor_dark"
		"3": out[0] = "stone_floor"
		"7": out[0] = "door_mat"
		"4":
			out[0] = "rug_center"
			if _ch(x, y - 1) != "4": out[0] = "rug_edge_n"
			elif _ch(x, y + 1) != "4": out[0] = "rug_edge_s"
			elif _ch(x - 1, y) != "4": out[0] = "rug_edge_w"
			elif _ch(x + 1, y) != "4": out[0] = "rug_edge_e"
		"5", "6":
			var below := _ch(x, y + 1)
			if below in ["5", "6", "v", "#"]:
				out[0] = "iwall_top"
			elif c == "6":
				out[0] = "iwall_front_dark"
			else:
				out[0] = ["iwall_front", "iwall_front", "iwall_window", "iwall_front", "iwall_shelf", "iwall_painting"][hv % 6]
		"f": out[0] = "flowers0"
		"g": out[0] = "lush0"
		"G": out[0] = "bloom0"
		"p": out[0] = "path0" if hv % 3 else "path1"
		"~":
			out[0] = "water0"
			var e2: Array = []
			if _ch(x, y - 1) != "~": e2.append("shore_n")
			if _ch(x, y + 1) != "~": e2.append("shore_s")
			if _ch(x - 1, y) != "~": e2.append("shore_w")
			if _ch(x + 1, y) != "~": e2.append("shore_e")
			if e2.size() > 0: out[1] = e2[0]
			if e2.size() > 1: out[2] = e2[1]
		"T":
			out[0] = "grassd0" if _mata(x, y) else _chao_perto(x, y, g)
			var v := hv % 3
			out[1] = "tree_bot1" if v == 0 else "tree_bot0"
			out[3] = "tree_top1" if v == 0 else "tree_top0"
		"b", "o", "F", "x":
			out[0] = _chao_perto(x, y, g)
			out[1] = {"b": "bush", "o": "rock", "F": "fence", "x": "roots"}[c]
		"r": out[0] = "rfloor0" if hv % 4 else "rfloor1"
		"y": out[0] = "rmoss"
		"e": out[0] = "door_open"
		"D": out[0] = "door_closed"
		"S": out[0] = "sap"
		"R": out[0] = "rwall_top" if _ch(x, y + 1) in ["R", "v", "#"] else "rwall_front"
		"P":
			out[0] = "rfloor0"
			out[1] = "pillar"
			out[3] = "pillar_top"
		"H":
			var l := _ch(x - 1, y) == "H"
			var r := _ch(x + 1, y) == "H"
			out[0] = "roof_m" if (l and r) else ("roof_l" if r else "roof_r")
		"h":
			var a := x
			while _ch(a - 1, y) == "h": a -= 1
			var b := x
			while _ch(b + 1, y) == "h": b += 1
			var mid := (a + b) / 2
			out[0] = "hdoor" if x == mid else ("hwindow" if (x - a) % 2 == 1 else "hwall")
		"w": out[0] = "wood"
		"c": out[0] = "chasm" if _ch(x, y - 1) in ["c", "B"] else "chasm_lip"
		"B": out[0] = "bridge"
		"C": out[0] = "cliff_top" if _ch(x, y + 1) in ["C", "#"] else "cliff_front"
		"k": out[0] = "cave"
		"v": out[0] = "void"
		# ---- Região 2 (Minas da Brasa)
		"m":
			out[0] = "mfloor_edge_n" if MINE_WALLS.contains(_ch(x, y - 1)) else ("mfloor1" if hv % 5 == 0 else "mfloor0")
		"M": out[0] = "mwall_top" if _ch(x, y + 1) in ["M", "#"] else "mwall_front"
		"L": out[0] = "lava0"
		"Q": out[0] = "hot_floor"
		"q": out[0] = "cool_floor"
		"=": out[0] = "rail_h"
		"|": out[0] = "rail_v"
		"u": out[0] = "support"
		"j": out[0] = "qfloor"
		"J": out[0] = "qwall_top" if _ch(x, y + 1) in ["J", "#"] else "qwall_front"
		"Z": out[0] = "brick_top" if _ch(x, y + 1) in ["Z", "#", "v"] else "brick_front"
		"z": out[0] = "forge_floor"
		"X": out[0] = "cracked"
		"O": out[0] = "ore_rock"
		"%": out[0] = "grate"
		"<": out[0] = "stairs"
		"I": out[0] = "metal_door"
		"A":
			var la := _ch(x - 1, y) == "A"
			var ra := _ch(x + 1, y) == "A"
			out[0] = "copper_roof_m" if (la and ra) else ("copper_roof_l" if ra else "copper_roof_r")
		"a":
			var a2 := x
			while _ch(a2 - 1, y) == "a": a2 -= 1
			var b2 := x
			while _ch(b2 + 1, y) == "a": b2 += 1
			var mid2 := (a2 + b2) / 2
			if x == b2 and b2 - a2 >= 8:
				out[0] = "chimney"
			else:
				out[0] = "forge_door" if x == mid2 else ("forge_window" if (x - a2) % 2 == 1 else "forge_wall")
		# ---- Região 3 (Pântano dos Sussurros)
		"l": out[0] = "lodo1" if hv % 4 == 0 else "lodo0"
		"s": out[0] = "capim1" if hv % 3 == 0 else "capim0"
		"n":
			out[0] = "lodo0"
			out[1] = "juncos"
		"W":
			out[0] = "agua_clara0" if _water_clear() else "agua_funda0"
			var e3: Array = []
			if SWAMP_LAND.contains(_ch(x, y - 1)): e3.append("margem_n")
			if SWAMP_LAND.contains(_ch(x, y + 1)): e3.append("margem_s")
			if SWAMP_LAND.contains(_ch(x - 1, y)): e3.append("margem_w")
			if SWAMP_LAND.contains(_ch(x + 1, y)): e3.append("margem_e")
			if e3.size() > 0: out[1] = e3[0]
			if e3.size() > 1: out[2] = e3[1]
		"t": out[0] = "agua_rasa"
		"+":
			out[0] = "passarela_v" if _run_len(x, y, Vector2i(0, 1), "+") > _run_len(x, y, Vector2i(1, 0), "+") else "passarela_h"
		"U": out[0] = "lodo_instavel"
		"8": out[0] = "lodo_firme"
		"Y": out[0] = "templo_parede_topo" if _ch(x, y + 1) in ["Y", "#", "v"] else "templo_parede_frente"
		"9": out[0] = "templo_piso"
		"0": out[0] = "templo_alagado"
		"E": out[0] = "ponte_espiritual"
		"^":
			var l3 := _ch(x - 1, y) == "^"
			var r3 := _ch(x + 1, y) == "^"
			out[0] = "telhado_m" if (l3 and r3) else ("telhado_l" if r3 else "telhado_r")
		"&":
			var a3 := x
			while _ch(a3 - 1, y) == "&": a3 -= 1
			var b3 := x
			while _ch(b3 + 1, y) == "&": b3 += 1
			var mid3 := (a3 + b3) / 2
			out[0] = "palafita_porta" if x == mid3 else ("palafita_janela" if (x - a3) % 2 == 1 else "palafita_parede")
		"*":
			out[0] = "capim0"
			out[1] = "poste_lanterna"
		"!": out[0] = "porta_templo"
		"i":
			out[0] = "agua_clara0" if _water_clear() else "agua_funda0"
			out[1] = "pilar_submerso"
		";": out[0] = "degraus"
	if Fortaleza.CHARS.contains(c): out = Fortaleza.cell_tiles(w, x, y, c, hv)   # Região 4
	if Catedral.CHARS.contains(c): out = Catedral.cell_tiles(w, x, y, c, hv)     # Região 5
	return out

## Comprimento da sequência do mesmo caractere passando por (x, y) na direção d (orienta as tábuas da passarela).
func _run_len(x: int, y: int, d: Vector2i, c: String) -> int:
	var n := 1
	var k := 1
	while _ch(x + d.x * k, y + d.y * k) == c and k < 12:
		n += 1; k += 1
	k = 1
	while _ch(x - d.x * k, y - d.y * k) == c and k < 12:
		n += 1; k += 1
	return n

## Depois da Bruxa Afogada a água do pântano clareia.
func _water_clear() -> bool:
	return str(w.map.get("region", "")) == "pantano" and Game.has_flag("pantano_livre")
