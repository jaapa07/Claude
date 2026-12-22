extends Node2D
class_name World
## Mundo jogável: carrega mapas escritos à mão, constrói colisão, entidades, enigmas, encontros e transições.

const TILE := 16
const TILE_ORDER := ".,fpT~rRhHwcxFbSDPoCgGvkeBy"
const SOLID := "T~RhHcxFbDPoCvMLuJZXOAaI56nWUY^&*!i"
const TILESET_PATH := "res://assets/sprites/tiles2.png"
## Região 2 (Minas da Brasa): segunda fonte do TileSet (source id 1), ordem do contrato docs/REGIAO2_CONTRATO.md
const TILESET_MINAS_PATH := "res://assets/sprites/tiles_minas.png"
const MINAS_NAMES := ["mfloor0", "mfloor1", "mwall_front", "mwall_top", "rail_h", "rail_v", "lava0", "lava1", "hot_floor", "cool_floor",
	"support", "qfloor", "qwall_front", "qwall_top", "brick_front", "brick_top", "forge_floor", "metal_door", "metal_open", "cracked",
	"ore_rock", "coal", "grate", "stairs", "mfloor_edge_n", "copper_roof_l", "copper_roof_m", "copper_roof_r", "forge_wall",
	"forge_window", "forge_door", "chimney"]
const MINE_WALLS := "MJZuOXAa"
const RAILS := "=|"
const HEAT_TICK := 0.7
const HEAT_DMG_HERO := 5.0
const HEAT_DMG_CREATURE := 4.0
const TILESET_INT_PATH := "res://assets/sprites/tiles_interior.png"
## Região 3 (Pântano dos Sussurros): quarta fonte do TileSet (source id 3), ordem do contrato docs/REGIAO3_CONTRATO.md
const TILESET_PANTANO_PATH := "res://assets/sprites/tiles_pantano.png"
const PANTANO_NAMES := ["lodo0", "lodo1", "capim0", "capim1", "juncos", "agua_funda0", "agua_funda1", "agua_rasa", "passarela_h", "passarela_v",
	"lodo_instavel", "lodo_firme", "templo_parede_frente", "templo_parede_topo", "templo_piso", "templo_alagado", "margem_n", "margem_s",
	"margem_w", "margem_e", "ponte_espiritual", "telhado_l", "telhado_m", "telhado_r", "palafita_parede", "palafita_janela", "palafita_porta",
	"poste_lanterna", "porta_templo", "agua_clara0", "agua_clara1", "pilar_submerso", "degraus"]
## terra firme do pântano (margens desenhadas na água funda vizinha)
const SWAMP_LAND := "lsn8U^&*"
## onde um reflexo aparece (água rasa, funda ou piso alagado)
const WATERY := "Wt0"
const INT_NAMES := ["wood_floor0", "wood_floor1", "wood_floor_dark", "stone_floor", "rug_center", "rug_edge_n", "rug_edge_s", "rug_edge_w", "rug_edge_e",
	"iwall_top", "iwall_front", "iwall_window", "iwall_shelf", "iwall_painting", "door_mat", "iwall_front_dark"]
const TILE_NAMES := ["grass0", "grass1", "grass2", "grassd0", "flowers0", "lush0", "bloom0", "path0", "path1", "pedge_n", "pedge_s", "pedge_w", "pedge_e",
	"water0", "water1", "shore_n", "shore_s", "shore_w", "shore_e", "tree_bot0", "tree_top0", "tree_bot1", "tree_top1", "bush", "rock", "fence", "roots",
	"rfloor0", "rfloor1", "rmoss", "rwall_front", "rwall_top", "pillar", "pillar_top", "door_closed", "door_open", "sap", "roof_l", "roof_m", "roof_r",
	"hwall", "hwindow", "hdoor", "wood", "chasm", "chasm_lip", "bridge", "cliff_front", "cliff_top", "cave", "void"]
const GRASSY := ".,fgGFbox"

var map_id := ""
var map: Dictionary = {}
var W := 0
var H := 0
var base_tiles: Array = []
var cur_tiles: Array = []
var tilemap: TileMapLayer
var detail: TileMapLayer
var detail2: TileMapLayer
var cover: TileMapLayer
var col_body: StaticBody2D
var ysort: Node2D
var fx_layer: Node2D
var player: Player
var companion: Companion
var camera: Camera2D
var ui: Node
var frozen := false
var hero_target: Node = null
var hero_target_t := 0.0
var ent_nodes := {}
var lever_states := {}
var lever_counts := {}
var combat_t := 0.0
var shake_amp := 0.0
var shake_t := 0.0
var darkness: ColorRect
var dark_mat: ShaderMaterial
var dark_on := false
var dark_radius := 90.0
var light_boost_t := 0.0
var current_prompt := ""
var current_prompt_ent: Node = null
var transition_busy := false
var arrival_t := 0.0
var boss_nodes := {}
var active_boss: Node = null
var encounter_active := {}
var test_mode := false
var historia: Historia
var _tileset: TileSet
var _hit_token := 0
var _death_pending := false
var ent_defs: Array = []
var rail_switch := {}        # id da alavanca de desvio -> "a" | "b"
var heat_t := 0.0
var heat_warned := false
var furnace_fails := {}
var beam_layer: Node2D
var statue_fails := {}
var mirror_turns := {}
var boss_scripts := {"lenhador": "res://scripts/boss_lenhador.gd", "cervo": "res://scripts/boss_cervo.gd",
	"vigia": "res://scripts/boss_vigia.gd", "ferreiro": "res://scripts/boss_ferreiro.gd",
	"barqueiro": "res://scripts/boss_barqueiro.gd", "bruxa": "res://scripts/boss_bruxa.gd"}

signal map_loaded(id: String)
var ambient: Node2D          # partículas de ambiente por região (scripts/ambient.gd)

# =============================================================== CONSTRUÇÃO
func _ready() -> void:
	tilemap = TileMapLayer.new()
	tilemap.tile_set = _make_tileset()
	add_child(tilemap)
	detail = TileMapLayer.new()
	detail.tile_set = tilemap.tile_set
	add_child(detail)
	detail2 = TileMapLayer.new()
	detail2.tile_set = tilemap.tile_set
	add_child(detail2)
	beam_layer = Node2D.new()
	beam_layer.z_index = 1
	add_child(beam_layer)
	col_body = StaticBody2D.new()
	col_body.collision_layer = 1
	col_body.collision_mask = 0
	add_child(col_body)
	ysort = Node2D.new()
	ysort.y_sort_enabled = true
	add_child(ysort)
	cover = TileMapLayer.new()
	cover.tile_set = tilemap.tile_set
	cover.z_index = 25
	add_child(cover)
	fx_layer = Node2D.new()
	fx_layer.z_index = 50
	add_child(fx_layer)
	player = Player.new()
	player.world = self
	ysort.add_child(player)
	camera = Camera2D.new()
	camera.position_smoothing_enabled = false
	camera.limit_smoothed = false
	player.add_child(camera)
	camera.make_current()
	# escuridão da fase 3 do Cervo (camada acima do mundo, abaixo da interface)
	var cl := CanvasLayer.new()
	cl.layer = 5
	add_child(cl)
	darkness = ColorRect.new()
	darkness.size = Vector2(480, 270)
	darkness.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var sh := Shader.new()
	sh.code = "shader_type canvas_item;\nuniform vec2 center = vec2(240.0,135.0);\nuniform float radius = 90.0;\nuniform float strength = 0.0;\nvoid fragment(){\n vec2 p = UV * vec2(480.0,270.0);\n float d = distance(p, center);\n float a = smoothstep(radius*0.55, radius*1.5, d) * strength;\n COLOR = vec4(0.02,0.03,0.12,a);\n}\n"
	dark_mat = ShaderMaterial.new()
	dark_mat.shader = sh
	darkness.material = dark_mat
	darkness.visible = false
	cl.add_child(darkness)
	Game.flag_changed.connect(_on_flag_changed)
	Game.team_changed.connect(_on_team_changed)
	Game.party_changed.connect(_on_party_changed)
	Game.level_up.connect(_on_level_up_fx)
	ambient = Ambient.new()
	ambient.world = self
	add_child(ambient)
	Weather.attach(self)
	Fortaleza.attach(self)   # Região 4: chefes, feixes de luz, retorno ao Refúgio
	Catedral.attach(self)    # Região 5: chefes, resgate de Ione, epílogo
	historia = Historia.attach(self)   # artefatos, lembranças, cenas e o Arauto (scripts/historia.gd)

func _make_tileset() -> TileSet:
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
	_tileset = ts
	return ts

## Flores que balançam ao vento: quadros desenhados à mão nas linhas 4, 8 e 12 da mesma coluna de tiles2.png
## (base, direita, base, esquerda). Cada célula começa num instante sorteado para o campo não balançar em uníssono.
func _sway_tiles(src: TileSetAtlasSource, names: Array) -> void:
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

func _tc(name: String) -> Vector2i:
	if Fortaleza.is_name(name): return Fortaleza.coords(name)
	if Catedral.is_name(name): return Catedral.coords(name)
	var i := TILE_NAMES.find(name)
	if i < 0:
		i = MINAS_NAMES.find(name)
	if i < 0:
		i = INT_NAMES.find(name)
	if i < 0:
		i = PANTANO_NAMES.find(name)
	return Vector2i(i % 16, i / 16)

## Fonte do atlas: 0 = floresta (tiles2.png), 1 = minas (tiles_minas.png)
func _src(name: String) -> int:
	if Fortaleza.is_name(name): return Fortaleza.SOURCE_ID
	if Catedral.is_name(name): return Catedral.SOURCE_ID
	if INT_NAMES.has(name):
		return 2
	if PANTANO_NAMES.has(name):
		return 3
	return 1 if MINAS_NAMES.has(name) else 0

func _ch(x: int, y: int) -> String:
	if x < 0 or y < 0 or x >= W or y >= H:
		return "#"
	return cur_tiles[y][x]

func _hash(x: int, y: int) -> int:
	return ((x * 73856093) ^ (y * 19349663)) & 0xffff

## Escolhe o desenho de cada célula pela vizinhança (autotile). Retorna [chão, detalhe, detalhe2, copa acima].
func _cell_tiles(x: int, y: int) -> Array:
	var c := _ch(x, y)
	var hv := _hash(x, y)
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
		"p":
			out[0] = "path0" if hv % 3 else "path1"
			var e: Array = []
			if GRASSY.contains(_ch(x, y - 1)): e.append("pedge_n")
			if GRASSY.contains(_ch(x, y + 1)): e.append("pedge_s")
			if GRASSY.contains(_ch(x - 1, y)): e.append("pedge_w")
			if GRASSY.contains(_ch(x + 1, y)): e.append("pedge_e")
			if e.size() > 0: out[1] = e[0]
			if e.size() > 1: out[2] = e[1]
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
			out[0] = "grassd0"
			var v := hv % 3
			out[1] = "tree_bot1" if v == 0 else "tree_bot0"
			out[3] = "tree_top1" if v == 0 else "tree_top0"
		"b": out[0] = "bush"
		"o": out[0] = "rock"
		"F": out[0] = "fence"
		"x":
			out[0] = "grassd0"
			out[1] = "roots"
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
		"n": out[0] = "juncos"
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
	if Fortaleza.CHARS.contains(c): out = Fortaleza.cell_tiles(self, x, y, c, hv)   # Região 4
	if Catedral.CHARS.contains(c): out = Catedral.cell_tiles(self, x, y, c, hv)     # Região 5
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
	return str(map.get("region", "")) == "pantano" and Game.has_flag("pantano_livre")

func _paint_cell(i: int, j: int) -> void:
	var t := _cell_tiles(i, j)
	var p := Vector2i(i, j)
	tilemap.set_cell(p, _src(t[0]), _tc(t[0]))
	if t[1] != "": detail.set_cell(p, _src(t[1]), _tc(t[1]))
	else: detail.erase_cell(p)
	if t[2] != "": detail2.set_cell(p, _src(t[2]), _tc(t[2]))
	else: detail2.erase_cell(p)
	if t[3] != "" and j > 0:
		cover.set_cell(Vector2i(i, j - 1), _src(t[3]), _tc(t[3]))

func is_solid_char(c: String) -> bool:
	return SOLID.contains(c) or Fortaleza.SOLID.contains(c) or Catedral.SOLID.contains(c)

# =============================================================== CARREGAR MAPA
## spawn: nome do ponto de entrada; pos: posição em pixels (sobrepõe o spawn, usada por continue/checkpoint).
func load_map(id: String, spawn: String = "default", pos: Variant = null) -> void:
	Game.save_block += 1
	map_id = id
	map = Revanche.map_for(id)      # arena em modo de prova (pós-jogo) ou o mapa original
	W = int(map["w"]); H = int(map["h"])
	Game.clear_tmp_flags()
	for n in ysort.get_children():
		if n != player:
			n.queue_free()
	for n in fx_layer.get_children():
		n.queue_free()
	for n in beam_layer.get_children():
		n.queue_free()
	statue_fails.clear()
	mirror_turns.clear()
	companion = null
	party_nodes = []
	ent_nodes.clear()
	boss_nodes.clear()
	encounter_active.clear()
	active_boss = null
	hero_target = null
	dark_on = false
	darkness.visible = false
	base_tiles = []
	for row in map["tiles"]:
		base_tiles.append(Array(row.split("")))
	ent_defs = map["entities"]
	lever_states.clear(); lever_counts.clear()
	rail_switch.clear()
	furnace_fails.clear()
	heat_t = 0.0
	for d0 in ent_defs:
		if d0["type"] == "rail_lever":
			rail_switch[d0["id"]] = str(d0.get("start", "a"))
	for g in map.get("puzzles", {}):
		var pz: Dictionary = map["puzzles"][g]
		if pz["type"] == "levers":
			lever_states[g] = (pz["start"] as Array).duplicate()
			lever_counts[g] = 0
	_compute_tiles()
	_rebuild_tilemap(true)
	_rebuild_collision()
	Weather.enter_map(id)
	var sp: Vector2
	if pos != null and pos is Vector2:
		sp = pos
	else:
		var s: Array = map["spawns"].get(spawn, map["spawns"].get("default", [2, 2]))
		sp = Vector2(float(s[0]) * TILE + 8.0, float(s[1]) * TILE + 8.0)
	player.revive_at(sp)
	player.facing = Vector2.DOWN
	camera.limit_left = 0; camera.limit_top = 0
	camera.limit_right = W * TILE; camera.limit_bottom = H * TILE
	_spawn_all(sp)
	refresh_companion(false)
	Audio.enter_map(id, map)
	refresh_party()
	_spawn_contract()
	Game.location = {"map": id, "spawn": spawn, "pos": [sp.x, sp.y]}
	if ui:
		ui.banner(map.get("name", id))
	arrival_t = 0.6
	Game.save_block = max(0, Game.save_block - 1)
	if Game.in_game:
		Game.set_flag("visitou_" + id)
	map_loaded.emit(id)
	if ambient != null:
		ambient.rebuild(id)
	if Game.in_game and map_id == "vila_lumen" and Game.has_flag("cervo_morto") and not Game.has_flag("voltou_vila"):
		_vila_return_scene()
	if Game.in_game and map_id == "forja_cobre" and Game.has_flag("ferreiro_morto") and not Game.has_flag("voltou_forja"):
		_forja_return_scene()
	if Game.in_game and map_id == "porto_lanternas" and Game.has_flag("bruxa_morta") and not Game.has_flag("voltou_porto"):
		_porto_return_scene()
	if not beam_sources().is_empty():
		call_deferred("recompute_beams")

func _compute_tiles() -> void:
	cur_tiles = []
	for row in base_tiles:
		cur_tiles.append((row as Array).duplicate())
	for c in map.get("conditional", []):
		if c.has("if") and not Game.has_flag(c["if"]):
			continue
		if c.has("unless") and Game.has_flag(c["unless"]):
			continue
		if c.has("eco") and not (Game.has_eco(c["eco"]) or Game.has_flag("eco_" + str(c["eco"]))):
			continue   # ex.: a ponte espiritual só existe para quem tem o Olhar Velado
		for r in c.get("rects", []):
			for j in range(int(r[3])):
				for i in range(int(r[2])):
					_set_cur(int(r[0]) + i, int(r[1]) + j, str(r[4]))
		var chars: Dictionary = c.get("chars", {})
		if not chars.is_empty():
			# "area" [x, y, w, h] limita a troca de caracteres (ex.: válvula resfria Q -> q só naquela ala)
			var ar: Array = c.get("area", [0, 0, W, H])
			for j in range(max(0, int(ar[1])), min(H, int(ar[1]) + int(ar[3]))):
				for i in range(max(0, int(ar[0])), min(W, int(ar[0]) + int(ar[2]))):
					var ch: String = cur_tiles[j][i]
					if chars.has(ch):
						cur_tiles[j][i] = chars[ch]
	# pedras erguidas com as Luvas de Pedra
	var pref := "rocha_%s_" % map_id
	for f in Game.flags:
		if str(f).begins_with(pref):
			var xy: PackedStringArray = str(f).substr(pref.length()).split("_")
			if xy.size() == 2:
				_set_cur(int(xy[0]), int(xy[1]), ".")
	for d in ent_defs:
		if d["type"] == "door":
			var open := door_open(d)
			for t in d["tiles"]:
				_set_cur(int(t[0]), int(t[1]), _door_open_char(d) if open else str(d["closed_char"]))

func _door_open_char(d: Dictionary) -> String:
	if d.has("open_char"):
		return str(d["open_char"])
	match str(d["closed_char"]):
		"D": return "e"
		"I": return "z"
		"!": return "9"
	return "p"

func door_open(d: Dictionary) -> bool:
	for f in d.get("open_flags", []):
		if not Game.has_flag(f):
			return false
	for f in d.get("close_flags", []):
		if Game.has_flag(f):
			return false
	return true

func _set_cur(x: int, y: int, c: String) -> void:
	if x >= 0 and y >= 0 and x < W and y < H:
		cur_tiles[y][x] = c

func _rebuild_tilemap(_full: bool) -> void:
	tilemap.clear(); detail.clear(); detail2.clear(); cover.clear()
	for j in H:
		for i in W:
			_paint_cell(i, j)

func _rebuild_collision() -> void:
	for c in col_body.get_children():
		c.queue_free()
	for j in H:
		var i := 0
		while i < W:
			if is_solid_char(cur_tiles[j][i]):
				var k := i
				while k < W and is_solid_char(cur_tiles[j][k]):
					k += 1
				var cs := CollisionShape2D.new()
				var r := RectangleShape2D.new()
				r.size = Vector2((k - i) * TILE, TILE)
				cs.shape = r
				cs.position = Vector2((i + k) * TILE / 2.0, j * TILE + TILE / 2.0)
				col_body.add_child(cs)
				i = k
			else:
				i += 1

func refresh_tiles() -> void:
	if base_tiles.size() != H or cur_tiles.size() != H:
		return     # mapa em troca (load_map limpa flags temporárias antes de ler os tiles novos)
	var before := cur_tiles.duplicate(true)
	_compute_tiles()
	var changed := false
	var changed_solid := false
	for j in H:
		for i in W:
			if before[j][i] != cur_tiles[j][i]:
				changed = true
				if is_solid_char(before[j][i]) != is_solid_char(cur_tiles[j][i]):
					changed_solid = true
	if changed:
		_rebuild_tilemap(true)
	if changed_solid:
		_rebuild_collision()

func tile_char_at(p: Vector2) -> String:
	var x := int(floor(p.x / TILE)); var y := int(floor(p.y / TILE))
	if x < 0 or y < 0 or x >= W or y >= H:
		return "v"
	return cur_tiles[y][x]

func tile_solid_at(p: Vector2) -> bool:
	return is_solid_char(tile_char_at(p))

## Projéteis do pântano (sementes, orbes) voam sobre água, lodo e juncos; param em paredes.
func blocks_projectile(p: Vector2) -> bool:
	var c := tile_char_at(p)
	return is_solid_char(c) and not c in ["W", "i", "U", "n"] and not Catedral.LIGHT_PASS.contains(c)

# =============================================================== ENTIDADES
func _spawn_all(player_pos: Vector2) -> void:
	for i in ent_defs.size():
		_spawn_def(i, player_pos)

func _def_visible(d: Dictionary) -> bool:
	if d.has("party_id") and d["party_id"] in Game.party:
		return false
	if d.has("if_flag") and not Game.has_flag(d["if_flag"]):
		return false
	if d.has("unless_flag") and Game.has_flag(d["unless_flag"]):
		return false
	if d.has("clima") and not Weather.allows(d["clima"]):
		return false
	return true

func _spawn_def(i: int, player_pos: Vector2 = Vector2(-9999, -9999)) -> void:
	var d: Dictionary = ent_defs[i]
	var t: String = d["type"]
	if t in ["exit", "door", "encounter", "chapter_end"]:
		return
	if not _def_visible(d):
		return
	if ent_nodes.has(i) and is_instance_valid(ent_nodes[i]):
		return
	var node: Node = null
	match t:
		"npc", "sign", "chest", "shrine", "flower", "lever", "plate", "crate", "vine", "bridge_spot", "bond_stone", \
				"valve", "furnace", "brazier", "cart", "rail_lever", "rail_marked", "draft", "crack", "ore", "anvil", "spirit_mark", "rite_reset", "altar", "prop", "pickup", \
				"lantern", "sluice", "wheel", "stakes", "mud_mark", "mirror", "beam_source", "beam_target", "statue", "ripple", "spirit_bridge", "decor":
			var e := Ent.new()
			e.init(self, d)
			node = e
		"dummy":
			var en := Enemy.new()
			en.init(self, "dummy", d)
			node = en
		"enemy":
			if d.has("enc") and Game.has_flag(_enc_done_flag(d["enc"])):
				return
			var en2: Enemy = Fortaleza.new_enemy(d["kind"])
			en2.init(self, d["kind"], d)
			if player_pos.distance_to(en2.position) < 80.0:
				return
			node = en2
		"wild":
			if d.get("unique", false) and Game.has_flag("captured_" + str(d["id"])):
				return
			var w := Enemy.new()
			w.init(self, "wild", d)
			node = w
		"miniboss":
			if Game.has_flag(d["flag_done"]):
				return
			var mk: String = d.get("boss", "lenhador")
			var mb = load(boss_scripts[mk]).new()
			mb.init(self, mk, d)
			node = mb
			boss_nodes[i] = mb
		"boss":
			if Game.has_flag(d["flag_done"]):
				return
			var bk: String = d.get("boss", "cervo")
			var bb = load(boss_scripts[bk]).new()
			bb.init(self, bk, d)
			node = bb
			boss_nodes[i] = bb
		_:
			if Fortaleza.ENT_KINDS.has(t):   # mecanismos da Região 4 (scripts/fort_ent.gd)
				var fe := FortEnt.new()
				fe.init(self, d)
				node = fe
			elif Catedral.ENT_KINDS.has(t):   # mecanismos da Região 5 (scripts/cat_ent.gd)
				var ce := CatEnt.new()
				ce.init(self, d)
				node = ce
			elif Floresta.ENT_KINDS.has(t):  # extras da Floresta (scripts/floresta_ent.gd)
				var fl := FlorestaEnt.new()
				fl.init(self, d)
				node = fl
	if node != null:
		ysort.add_child(node)
		ent_nodes[i] = node

func _enc_done_flag(enc: String) -> String:
	for d in ent_defs:
		if d["type"] == "encounter" and d["id"] == enc:
			return d["flag_done"]
	return "_"

func refresh_entities() -> void:
	for i in ent_defs.size():
		var d: Dictionary = ent_defs[i]
		if not (d.has("if_flag") or d.has("unless_flag")):
			continue
		var vis := _def_visible(d)
		var has := ent_nodes.has(i) and is_instance_valid(ent_nodes[i])
		if vis and not has:
			_spawn_def(i)
		elif not vis and has:
			ent_nodes[i].queue_free()
			ent_nodes.erase(i)

## Inimigos comuns reaparecem ao descansar (nunca ao lado do jogador).
func respawn_commons() -> void:
	for i in ent_defs.size():
		var d: Dictionary = ent_defs[i]
		if d["type"] in ["enemy", "wild"]:
			var n = ent_nodes.get(i)
			if n == null or not is_instance_valid(n) or not n.alive_flag:
				ent_nodes.erase(i)
				_spawn_def(i, player.global_position)

func _on_flag_changed(name: String, _v: bool) -> void:
	if _v and Data.story.get("memorias", {}).has(name) and not Game.has_flag("mem_" + name):
		_memory_queue.append(name)
	if _v:
		for g in Data.story.get("jornada", {}).get("guardioes", []):
			if g["flag"] == name:
				say("Ecos dos guardiões: %d/5 — Jornada %d%% (Menu > Jornada)" % [Game.guardians_done(), Game.conquest_pct()])
	if map.is_empty():
		return
	refresh_tiles()
	refresh_entities()
	if name == "tmp_enc_galeria_ativo" or name.begins_with("tmp_"):
		pass

func _on_team_changed() -> void:
	if not map.is_empty() and player != null and Game.in_game:
		refresh_companion(false)

# =============================================================== COMPANHEIRO
func refresh_companion(fx: bool) -> void:
	var ac := Game.active_ind()
	if companion != null and is_instance_valid(companion):
		if not ac.is_empty() and companion.ind["uuid"] == ac["uuid"] and companion.species["sprite"] == Game.sp_of(ac)["sprite"]:
			return
		companion.queue_free()
		companion = null
	if ac.is_empty():
		return
	var c := Companion.new()
	c.init(self, ac)
	c.position = safe_pos_near(player.global_position)
	ysort.add_child(c)
	companion = c
	if fx:
		spark(c.global_position + Vector2(0, -8), 8)

# =============================================================== ALIADOS (contratos em dupla / trio)
var party_nodes: Array = []

func _on_party_changed() -> void:
	if not map.is_empty() and player != null and Game.in_game:
		refresh_party()
		# moradores que entram/saem do grupo aparecem/somem do mapa
		for i in ent_defs.size():
			var d: Dictionary = ent_defs[i]
			if not d.has("party_id"):
				continue
			if _def_visible(d):
				_spawn_def(i)
			elif ent_nodes.has(i) and is_instance_valid(ent_nodes[i]):
				ent_nodes[i].queue_free()
				ent_nodes.erase(i)

func refresh_party() -> void:
	var want: Array = Game.party.duplicate()
	var keep: Array = []
	for a in party_nodes:
		if is_instance_valid(a) and a is Ally and a.aid in want:
			keep.append(a)
		elif is_instance_valid(a):
			a.queue_free()
	party_nodes = []
	for a in keep:
		party_nodes.append(a)
		party_nodes.append(a.beast)
	var i := 0
	for aid in want:
		var have := false
		for a in keep:
			if a.aid == aid:
				have = true
				a.slot = i
		if not have and Data.allies.has(aid):
			var al := Ally.new()
			al.init(self, aid, i)
			al.position = safe_pos_near(player.global_position + Vector2(-14 if i == 0 else 14, 14))
			ysort.add_child(al)
			var cr: Dictionary = Data.allies[aid]["criatura"]
			var bst := AllyBeast.new()
			bst.init(self, al, cr["species"], cr["nome"])
			bst.position = safe_pos_near(al.position + Vector2(0, 12))
			ysort.add_child(bst)
			al.beast = bst
			party_nodes.append(al)
			party_nodes.append(bst)
		i += 1

func allies() -> Array:
	var out: Array = []
	for a in party_nodes:
		if is_instance_valid(a) and a is Ally:
			out.append(a)
	return out

func _spawn_contract() -> void:
	var cid: String = Game.contract
	if cid == "" or not Data.contracts.has(cid):
		return
	var c: Dictionary = Data.contracts[cid]
	if c.get("mapa", "") != map_id:
		return
	var boss_node: Node = null
	for e in c["inimigos"]:
		var d: Dictionary = (e as Dictionary).duplicate()
		d["contrato"] = cid
		if not d.has("id"):
			d["id"] = "%s_f%d_%d" % [cid, int(d["x"]), int(d["y"])]
		var en: Enemy = Fortaleza.new_enemy(d["kind"])
		en.init(self, d["kind"], d)
		ysort.add_child(en)
		if d["kind"] == "vesna":
			boss_node = en
	say("Contrato: " + c["objetivo"])
	# contrato pessoal: a conversa de abertura toca uma vez, ao chegar ao local
	if boss_node == null and c.has("abertura") and not Game.has_flag("abertura_" + cid):
		Game.set_flag("abertura_" + cid)
		if not test_mode:
			player.set_busy(true)
			ui.dialog(c["abertura"], func(): player.set_busy(false))
	if boss_node != null:
		ui.boss_bar(boss_node)
		Audio.set_mood("chefe", true, "chefao")
		if not test_mode:
			player.set_busy(true)
			ui.dialog(["Vesna: O aprendiz da vinculadora de capa azul. Ela também tentou me convencer a largar o chicote.",
				"Vesna: Minhas feras não vão para as correntes da Catedral. Se para isso eu tiver de te derrubar... que seja."], func(): player.set_busy(false))

## Um domador do contrato caiu: as feras dele ficam livres (e podem ser capturadas); se não sobrou nenhum, o contrato termina.
func contract_enemy_down(e: Node) -> void:
	var cid: String = e.contrato
	for f in enemies():
		if f.kind == "fera" and f.dono == e.uid and f.alive_flag:
			f.liberate()
	if e.kind == "vesna":
		ui.boss_bar(null)
		Audio.set_mood("chefe", false)
	var left := 0
	for o in enemies():
		if o != e and o.alive_flag and o.contrato == cid and o.kind != "fera":
			left += 1
	if left > 0 or not Data.contracts.has(cid):
		return
	Game.complete_contract(cid)
	Audio.play("puzzle_ok")
	Audio.stinger("vitoria")
	var lines: Array = ["Contrato concluído: " + Data.contracts[cid]["nome"] + "!"]
	lines.append_array(Data.contracts[cid].get("desfecho", []))   # contrato pessoal: desfecho do aliado
	for a in allies():
		lines.append(Data.allies[a.aid]["falas"]["fim"])
		a.heal_full()
	var r: Dictionary = Data.contracts[cid].get("recompensa", {})
	var its: Array = []
	for it in r.get("itens", {}):
		its.append("%s x%d" % [Data.items.get(it, {}).get("nome", it), int(r["itens"][it])])
	lines.append("Recompensa: %d fragmentos, %d XP%s." % [int(r.get("fragmentos", 0)), int(r.get("xp", 0)), (", " + ", ".join(its)) if its.size() > 0 else ""])
	await get_tree().create_timer(0.8).timeout
	ui.dialog(lines, func():
		Game.party = []
		Game.party_changed.emit())

func on_companion_exhausted() -> void:
	refresh_companion(true)

## Antes de fechar portas de um encontro, garante que o companheiro esteja dentro da sala (a porta ainda está aberta).
func gather_companion(room: Rect2) -> void:
	for a in party_nodes:
		if is_instance_valid(a) and not room.has_point(a.global_position):
			a.global_position = safe_pos_near(player.global_position)
			a.velocity = Vector2.ZERO
	if companion != null and is_instance_valid(companion) and not room.has_point(companion.global_position):
		companion.global_position = safe_pos_near(player.global_position)
		companion.velocity = Vector2.ZERO
		spark(companion.global_position + Vector2(0, -8), 6)

func companion_command() -> void:
	if companion == null or not is_instance_valid(companion):
		say("Nenhuma criatura ativa.")
		return
	var dir: Vector2 = player.aim_dir
	companion.command_skill(dir)

func cycle_behavior() -> void:
	var order := ["acompanhar", "atacar", "proteger", "preservar"]
	var i := order.find(Game.behavior)
	Game.behavior = order[(i + 1) % order.size()]
	var names := {"acompanhar": "Acompanhar", "atacar": "Atacar alvo", "proteger": "Proteger", "preservar": "Preservar (poupa criaturas com ≤20% de vida)"}
	say("Comportamento: " + names[Game.behavior])
	Audio.play("ui_move")

func safe_pos_near(p: Vector2) -> Vector2:
	var tx := int(floor(p.x / TILE)); var ty := int(floor(p.y / TILE))
	for r in range(1, 6):
		for j in range(-r, r + 1):
			for i in range(-r, r + 1):
				if max(abs(i), abs(j)) != r:
					continue
				var c := tile_char_at(Vector2((tx + i) * TILE + 8.0, (ty + j) * TILE + 8.0))
				if not is_solid_char(c):
					var q := Vector2((tx + i) * TILE + 8.0, (ty + j) * TILE + 8.0)
					if _solid_ent_near(q, 9.0):
						continue
					return q
	return p

func _solid_ent_near(q: Vector2, r: float) -> bool:
	for e in get_tree().get_nodes_in_group("ents"):
		if e.solid and e.global_position.distance_to(q) < r:
			return true
	return false

# =============================================================== CONSULTAS
func enemies() -> Array:
	return get_tree().get_nodes_in_group("enemies")

func targets() -> Array:
	var out: Array = []
	if player != null and player.state != Player.S.DEAD:
		out.append(player)
	if companion != null and is_instance_valid(companion) and companion.is_alive():
		out.append(companion)
	for a in party_nodes:
		if is_instance_valid(a) and a.is_alive():
			out.append(a)
	return out

func in_combat() -> bool:
	return combat_t > 0.0

func mouse_aiming() -> bool:
	if TouchControls.active:
		return false
	return Input.is_mouse_button_pressed(MOUSE_BUTTON_LEFT) or Input.is_mouse_button_pressed(MOUSE_BUTTON_RIGHT)

func set_hero_target(e: Node) -> void:
	hero_target = e
	hero_target_t = 3.0

func say(text: String) -> void:
	if ui:
		ui.toast(text)

# =============================================================== FRAME
func _physics_process(delta: float) -> void:
	if map.is_empty() or get_tree().paused:
		return
	_memory_tick(delta)
	arrival_t = max(0.0, arrival_t - delta)
	combat_t = max(0.0, combat_t - delta)
	Game.swap_cd = max(0.0, Game.swap_cd - delta)
	hero_target_t -= delta
	if hero_target != null and (not is_instance_valid(hero_target) or not hero_target.alive_flag or hero_target_t <= 0.0):
		hero_target = null
	for e in enemies():
		if e.kind == "dummy":
			continue
		if (e.target != null and e.st != Enemy.St.IDLE) or (e.capturable and e.angry_t > 0.0):
			if e.global_position.distance_to(player.global_position) < 240.0:
				combat_t = 3.0
				break
	_update_hero_target()
	_update_prompt()
	_update_exits()
	_update_encounters()
	_update_camera(delta)
	_update_darkness(delta)
	Audio.world_tick(self, delta)
	_update_heat(delta)
	_update_chapter_end()
	if light_boost_t > 0.0:
		light_boost_t -= delta

func _update_hero_target() -> void:
	if hero_target == null and player.state != Player.S.DEAD:
		var best: Node = null
		var bd := 90.0
		for e in enemies():
			if e.kind == "dummy" or not e.hittable():
				continue
			var to: Vector2 = e.global_position - player.global_position
			if to.length() < bd and abs(rad_to_deg(player.aim_dir.angle_to(to))) < 75.0:
				bd = to.length()
				best = e
		if best != null:
			hero_target = best
			hero_target_t = 1.0

func _update_prompt() -> void:
	current_prompt = ""
	current_prompt_ent = null
	if player.state != Player.S.FREE or get_tree().paused:
		return
	var best: Ent = null
	var bd := 1e9
	var origin := player.global_position + player.aim_dir * 6.0
	for e in get_tree().get_nodes_in_group("ents"):
		var p: String = e.prompt()
		if p == "":
			continue
		var d: float = origin.distance_to(e.global_position)
		var reach: float = e.reach + (4.0 if e.kind in ["npc", "shrine", "chest", "crate", "sign"] else 0.0)
		if d <= reach and d < bd:
			bd = d
			best = e
	if best != null:
		current_prompt = best.prompt()
		current_prompt_ent = best

## Toque direto num objeto/NPC: o herói vai até ele e interage (tela de toque).
func tap_world(screen_pos: Vector2) -> bool:
	if player == null or player.state != Player.S.FREE or get_tree().paused or transition_busy:
		return false
	var wp: Vector2 = get_canvas_transform().affine_inverse() * screen_pos
	var best: Node = null
	var bd := 22.0
	for e in get_tree().get_nodes_in_group("ents"):
		if e.prompt() == "":
			continue
		var d: float = min(wp.distance_to(e.global_position), wp.distance_to(e.global_position + Vector2(0, -10)))
		if e.kind in ["shrine", "npc", "chest", "sign", "prop", "pickup"]:
			d -= 8.0     # objetos principais ganham do que está colado neles (marcas, inscrições)
		if d < bd:
			bd = d
			best = e
	if best == null:
		return false
	player.go_interact(best)
	return true

func try_interact() -> void:
	if current_prompt_ent != null and is_instance_valid(current_prompt_ent):
		current_prompt_ent.interact(player)
	elif Game.item_count("luvas_pedra") > 0:
		try_lift()

# =============================================================== ITENS-CHAVE
## Luvas de Pedra: ergue a pedra solta ('o') à frente e a arremessa. A pedra fica removida (salvo por mapa).
func try_lift() -> bool:
	var p: Vector2 = player.global_position + player.facing * 14.0
	var tx := int(floor(p.x / TILE)); var ty := int(floor(p.y / TILE))
	if tx < 0 or ty < 0 or tx >= W or ty >= H or cur_tiles[ty][tx] != "o":
		return false
	Game.set_flag("rocha_%s_%d_%d" % [map_id, tx, ty])
	Audio.play("thud")
	var pr: Node2D = spawn_projectile(Vector2(tx * TILE + 8.0, ty * TILE + 4.0), player.facing, Game.hero_atk() * 1.5, player, "pedra")
	pr.speed = 200.0
	pr.max_dist = 110.0
	Game.stats["pedras"] = int(Game.stats.get("pedras", 0)) + 1
	return true

## Corrente de Vínculo: puxa os inimigos num cone à frente até o herói e os atordoa.
func chain_pull(from: Vector2, dir: Vector2) -> void:
	var n := 0
	for e in enemies():
		if not e.hittable() or e.boss or e.kind == "dummy":
			continue
		var to: Vector2 = e.global_position - from
		if to.length() > 110.0 or to.length() < 14.0 or to.normalized().dot(dir) < 0.75:
			continue
		if Combat.ray_blocked(self, from, e.global_position):
			continue
		e.knock_v = -to.normalized() * min(260.0, to.length() * 3.2)
		e.interrupt()
		if e.kind == "wild":
			e.angry_t = max(e.angry_t, 3.0)
		n += 1
		fx_at("bolt", from + Vector2(0, -10), 0.18, 0.0, 1.0).to = e.global_position + Vector2(0, -8)
	if n > 0:
		Audio.play("lever", -2.0)
		spawn_text(from + Vector2(0, -34), "Corrente!", Color(1.0, 0.8, 0.45))

func _update_exits() -> void:
	if transition_busy or arrival_t > 0.0 or player.state == Player.S.DEAD:
		return
	var p := player.global_position
	for d in ent_defs:
		if d["type"] != "exit" or not _def_visible(d):
			continue
		var r := Rect2(float(d["x"]) * TILE, float(d["y"]) * TILE, float(d["w"]) * TILE, float(d["h"]) * TILE)
		if r.has_point(p):
			if d.has("set_flag"):
				Game.set_flag(d["set_flag"])
			travel(d["to"], d["spawn"])
			return

func travel(to_map: String, spawn: String) -> void:
	if transition_busy:
		return
	transition_busy = true
	Game.save_block += 1
	player.set_busy(true)
	await ui.fade(1.0, 0.25)
	Game.save_block = max(0, Game.save_block - 1)
	load_map(to_map, spawn)
	player.set_busy(false)
	await ui.fade(0.0, 0.25)
	transition_busy = false
	autosave()

func autosave() -> void:
	save_now(0)

## Salva em estado estável. Se a posição não for segura, usa o checkpoint associado.
func save_now(slot: int) -> bool:
	if not Game.can_save():
		return false
	var loc := {"map": map_id, "spawn": "", "pos": [player.global_position.x, player.global_position.y]}
	var unsafe := in_combat() or player.state in [Player.S.DEAD, Player.S.CAPTURE] or is_solid_char(tile_char_at(player.global_position)) or active_boss != null
	if Revanche.on():
		loc = Revanche.retorno()
	elif unsafe:
		loc = _checkpoint_location()
	Game.location = loc
	return SaveSys.save_game(slot, loc)

func _checkpoint_location() -> Dictionary:
	var cp: Dictionary = Game.checkpoint
	var pos: Array = cp.get("pos", [])
	if pos.is_empty():
		var s: Array = Data.maps[cp["map"]]["spawns"].get(cp.get("spawn", "default"), [2, 2])
		pos = [float(s[0]) * TILE + 8.0, float(s[1]) * TILE + 8.0]
	return {"map": cp["map"], "spawn": cp.get("spawn", "default"), "pos": pos}

func _update_camera(delta: float) -> void:
	shake_t = max(0.0, shake_t - delta)
	if shake_t > 0.0 and not Game.prefs.get("reduz_tremor", false):
		camera.offset = Vector2(Game.fx_rng.randf_range(-1, 1), Game.fx_rng.randf_range(-1, 1)).round() * shake_amp
	else:
		camera.offset = Vector2.ZERO
	# mapas menores que a tela ficam centralizados
	var vw := 480.0; var vh := 270.0
	camera.limit_right = max(W * TILE, int(vw)); camera.limit_bottom = max(H * TILE, int(vh))

func shake(amp: float, dur: float) -> void:
	shake_amp = amp
	shake_t = dur
	if amp >= 2.5:
		Game.vibrate(int(clamp(dur * 150.0, 30.0, 150.0)))

func hitstop(sec: float) -> void:
	if test_mode or Game.prefs.get("reduz_flash", false):
		return
	_hit_token += 1
	var tok := _hit_token
	Engine.time_scale = 0.06
	await get_tree().create_timer(sec * 0.06 + 0.001, true, false, true).timeout
	if tok == _hit_token:
		Engine.time_scale = 1.0

# =============================================================== EFEITOS
func spawn_text(pos: Vector2, text: String, col: Color) -> void:
	var f := Fx.new()
	f.mode = "text"; f.text = text; f.color = col; f.life = 0.7
	f.position = pos
	fx_layer.add_child(f)

func fx_at(mode: String, pos: Vector2, life: float, rot := 0.0, sc := 1.0) -> Fx:
	var f := Fx.new()
	f.mode = mode; f.life = life
	f.position = pos
	f.rotation = rot
	f.scale = Vector2.ONE * sc
	fx_layer.add_child(f)
	return f

func spark(pos: Vector2, n: int = 5) -> void:
	fx_at("spark", pos, 0.2)

func dust(pos: Vector2) -> void:
	fx_at("dust", pos, 0.3)

func add_fx(n: Node2D) -> void:
	fx_layer.add_child(n)

## Partículas decorativas (CPUParticles2D) ficam desligadas nos testes automáticos: elas sorteiam números
## e mudariam a sequência aleatória com semente fixa que os testes usam. A vitrine de animação liga de volta.
var show_deco := false
func deco_ok() -> bool:
	return show_deco or not test_mode

## Golpe que acerta: estrela de impacto tingida pela afinidade do atacante + lascas na direção do golpe.
func impact(pos: Vector2, aff: String, dir := Vector2.ZERO, big := false, col := Color(0, 0, 0, 0)) -> void:
	var c: Color = col if col.a > 0.0 else Juice.color_of(aff)
	var f := fx_at("impacto", pos, 0.24, 0.0, 1.3 if big else 1.0)
	f.modulate = Color.WHITE.lerp(c, 0.5)
	if Game.prefs.get("reduz_flash", false):
		f.modulate.a = 0.55       # opção "Flashes de impacto" desligada
	if deco_ok():
		var d := dir.normalized() if dir.length() > 0.1 else Vector2.UP
		burst(pos, "fx_lasca", 4, 9 if big else 6, 0.35, d, 55.0, 50.0, 120.0, Vector2(0, 220), c)

## Rajada curta de partículas autorais (folha horizontal de quadros) no mundo.
func burst(pos: Vector2, sheet: String, frames: int, n: int, life: float, dir: Vector2, spread: float, vmin: float, vmax: float,
		grav: Vector2, col: Color, ext := Vector2(2, 2)) -> CPUParticles2D:
	var p := CPUParticles2D.new()
	p.texture = Art.sprite_tex(sheet)
	p.amount = n
	p.lifetime = life
	p.one_shot = true
	p.explosiveness = 0.9
	p.randomness = 0.4
	p.local_coords = false
	p.emission_shape = CPUParticles2D.EMISSION_SHAPE_RECTANGLE
	p.emission_rect_extents = ext
	p.direction = dir
	p.spread = spread
	p.gravity = grav
	p.initial_velocity_min = vmin
	p.initial_velocity_max = vmax
	var m := CanvasItemMaterial.new()
	m.particles_animation = true
	m.particles_anim_h_frames = frames
	m.particles_anim_v_frames = 1
	m.particles_anim_loop = false
	p.material = m
	p.anim_speed_min = 1.0
	p.anim_speed_max = 1.0
	var g := Gradient.new()
	g.set_color(0, Color(col.r, col.g, col.b, 1.0))
	g.set_color(1, Color(col.r, col.g, col.b, 0.0))
	g.add_point(0.7, Color(col.r, col.g, col.b, 0.85))
	p.color_ramp = g
	p.position = pos
	fx_layer.add_child(p)
	p.emitting = true
	get_tree().create_timer(life + 0.3, false).timeout.connect(p.queue_free)
	return p

## Passo do herói: poeira no chão seco (tingida de verde na grama) ou ondinha na água rasa.
func step_fx(pos: Vector2, _dir: Vector2) -> void:
	if is_watery(pos) or is_puddle_at(pos):
		var o := fx_at("ondinha", pos, 0.45)
		o.modulate = Color(1, 1, 1, 0.75)
		o.z_index = 0
		return
	var c := tile_char_at(pos)
	var f := fx_at("passo", pos, 0.3)
	f.z_index = 0
	f.modulate = Color(0.75, 1.0, 0.65, 0.6) if GRASSY.contains(c) else Color(1, 1, 1, 0.7)

## Cura: cruzes verdes subindo e um clarão verde no corpo.
func heal_fx(n: Node2D) -> void:
	if n == null or not is_instance_valid(n):
		return
	var j = n.get("juice")
	if j != null:
		j.flash_for(0.18, 0.55, Color(0.55, 1.0, 0.6))
	if deco_ok():
		burst(n.global_position + Vector2(0, -12), "fx_cura", 2, 7, 0.9, Vector2.UP, 25.0, 14.0, 30.0, Vector2(0, -12), Color(0.7, 1.0, 0.7), Vector2(9, 6))
	else:
		fx_at("sparkle", n.global_position + Vector2(0, -16), 0.5)

## Subida de nível: divisas douradas subindo, pulso e clarão dourado.
func levelup_fx(n: Node2D) -> void:
	if n == null or not is_instance_valid(n):
		return
	var j = n.get("juice")
	if j != null:
		j.flash_for(0.25, 0.6, Color(1.0, 0.92, 0.5))
		j.kick(Vector2(-0.12, 0.2))
	fx_at("pulse", n.global_position + Vector2(0, -10), 0.45, 0.0, 0.9).modulate = Color(1.0, 0.9, 0.5, 0.8)
	if deco_ok():
		burst(n.global_position + Vector2(0, -6), "fx_nivel", 2, 9, 1.0, Vector2.UP, 10.0, 22.0, 40.0, Vector2(0, -6), Color(1.0, 0.92, 0.55), Vector2(10, 4))

## Evolução: clarão branco longo, dois pulsos de luz e fragmentos de Eco.
func evolve_fx(n: Node2D) -> void:
	if n == null or not is_instance_valid(n):
		return
	var j = n.get("juice")
	if j != null:
		j.flash_for(0.5, 1.0)
		j.kick(Vector2(-0.2, 0.3))
	fx_at("pulse", n.global_position + Vector2(0, -10), 0.5, 0.0, 1.2).modulate = Color(0.8, 1.0, 1.0, 0.9)
	fx_at("burst", n.global_position + Vector2(0, -10), 0.45, 0.0, 0.8).modulate = Color(1.0, 1.0, 0.85, 0.8)
	if deco_ok():
		Juice.fragments(self, n.global_position + Vector2(0, -10), 20, Color(1.0, 0.95, 0.7), 8.0, 6.0, 1.1, 60.0)

func _on_level_up_fx(who: String, _lvl: int) -> void:
	if who == "heroi":
		levelup_fx(player)
	elif companion != null and is_instance_valid(companion) and str(companion.ind.get("uuid", "")) == who:
		levelup_fx(companion)

func bolt(from: Vector2, to: Vector2, col: Color, cb: Callable) -> void:
	var f := Fx.new()
	f.mode = "bolt"; f.color = col; f.life = 0.18
	f.position = from; f.to = to
	f.on_end = cb
	fx_layer.add_child(f)

func fx_roots(center: Vector2, rad: float) -> void:
	var f := Fx.new()
	f.mode = "roots"; f.life = 3.0; f.radius = rad
	f.position = center
	ysort.add_child(f)

func fx_pulse(center: Vector2, rad: float) -> void:
	var f := Fx.new()
	f.mode = "pulse"; f.life = 0.3; f.radius = rad
	f.position = center
	fx_layer.add_child(f)

func eco_raiz_viva(center: Vector2) -> void:
	var sk: Dictionary = Data.skills["raiz_viva"]
	fx_roots(center, float(sk["raio"]))
	Audio.play("roots")
	for e in enemies():
		if e.hittable() and e.global_position.distance_to(center) <= float(sk["raio"]) + e.radius and e.kind != "dummy":
			e.root(float(sk["duracao"]))
			e.take_damage(float(sk["dano"]) + Game.hero_atk() * 0.3, center, {"src": "heroi", "knock": 0.0, "aff": "flora"})
	Catedral.on_eco(self, "raiz_viva", center, float(sk["raio"]))   # Região 5: suportes de raiz e elos

func light_pulse(center: Vector2, rad: float) -> void:
	light_boost_t = 4.0
	for e in get_tree().get_nodes_in_group("ents"):
		if e.kind == "flower" and not e.lit and e.global_position.distance_to(center) <= rad + 8.0:
			e.light(false)
	Floresta.on_light(self, center, rad)

func _update_darkness(delta: float) -> void:
	if not dark_on:
		return
	var sp: Vector2 = get_viewport().get_canvas_transform() * player.global_position
	dark_mat.set_shader_parameter("center", sp)
	var bonus := 0.0
	if companion != null and is_instance_valid(companion):
		bonus = 45.0 * companion.light_bonus()
	if light_boost_t > 0.0:
		bonus += 40.0
	dark_mat.set_shader_parameter("radius", dark_radius + bonus)
	dark_mat.set_shader_parameter("strength", 0.62)

func set_darkness(on: bool) -> void:
	dark_on = on
	darkness.visible = on

# =============================================================== DIÁLOGO / NPC / SANTUÁRIO
func pick_variant(did: String) -> Dictionary:
	for v in Data.dialogs.get(did, []):
		if v.has("if") and not Game.has_flag(v["if"]):
			continue
		if v.has("unless") and Game.has_flag(v["unless"]):
			continue
		if v.has("if_item") and Game.item_count(v["if_item"]) <= 0:
			continue
		return v
	return {"lines": ["..."]}

func talk_to(npc: Ent) -> void:
	if npc.juice != null:
		npc.juice.kick(Vector2(-0.1, 0.14))   # pequeno sobressalto de atenção ao ser chamado
	start_dialog(npc.def["dialog"], npc)

func start_dialog(did: String, speaker: Node = null) -> void:
	var v := pick_variant(did)
	player.set_busy(true)
	Audio.dialog_mood(did, true)
	ui.dialog(v["lines"], func():
		Audio.dialog_mood(did, false)
		for f in v.get("set", []):
			Game.set_flag(f)
		for k in v.get("take", {}):
			Game.take_item(k, int(v["take"][k]))
		if v.has("give"):
			Game.give_loot(v["give"])
		if v.has("bond"):
			# missão de vínculo: conta uma vez para cada criatura da equipe
			for u in Game.team:
				Game.bond_activity(u, str(v["bond"]))
		player.set_busy(false)
		var shop = v.get("shop", false)
		if shop is String:
			ui.open_shop(shop)
		elif shop:
			ui.open_shop("ysa")
		elif v.get("forge", false):
			ui.open_forge()
		elif v.get("contratos", false):
			ui.open_contracts())

func open_shrine(shrine: Ent) -> void:
	var first := not Game.has_flag("shrine_" + shrine.eid)
	Game.set_flag("shrine_" + shrine.eid)
	Game.checkpoint = {"map": map_id, "spawn": "", "pos": [shrine.global_position.x, shrine.global_position.y + 20.0], "shrine": shrine.eid}
	if map_id.begins_with("santuario"):
		Game.set_flag("viu_santuario_seiva")
	if first:
		say("Ponto de retorno gravado.")
		Audio.play("puzzle_ok")
	player.set_busy(true)
	ui.open_shrine_menu()

## Reação visível ao descanso: a tela escurece e clareia, brilhos de cura no herói e na criatura.
func rest_feedback() -> void:
	if not test_mode:
		player.set_busy(true)
		await ui.fade(0.85, 0.35)
		await get_tree().create_timer(0.25).timeout
		await ui.fade(0.0, 0.45)
		player.set_busy(false)
	fx_at("sparkle", player.global_position + Vector2(0, -22), 1.0, 0.0, 1.6)
	spawn_text(player.global_position + Vector2(0, -32), "Vida cheia!", Color(0.6, 1.0, 0.7))
	if companion != null and is_instance_valid(companion):
		fx_at("sparkle", companion.global_position + Vector2(0, -14), 1.0, 0.0, 1.2)
	ui.banner("Descansou — equipe recuperada")

func rest_at_shrine() -> void:
	Game.heal_team()
	Game.refill_flasks()
	for a in allies():
		a.heal_full()
	player.reset_resources()
	player.state = Player.S.INTERACT
	Weather.on_rest()
	respawn_commons()
	refresh_companion(true)
	Game.tutorial_event("rest")
	Audio.play("heal")
	say("Equipe e herói recuperados.")

# =============================================================== ENIGMAS
func puzzle_flag(group: String) -> String:
	return map.get("puzzles", {}).get(group, {}).get("flag", "_")

func lever_state(group: String, idx: int) -> bool:
	var pz: Dictionary = map["puzzles"][group]
	if Game.has_flag(pz["flag"]):
		return int(pz["goal"][idx]) == 1
	return bool(lever_states[group][idx])

func lever_pull(group: String, idx: int) -> void:
	var pz: Dictionary = map["puzzles"][group]
	if Game.has_flag(pz["flag"]):
		say("A seiva já flui.")
		return
	for t in pz["toggles"][idx]:
		lever_states[group][t] = 1 - int(lever_states[group][t])
	lever_counts[group] += 1
	Audio.play("lever")
	for e in get_tree().get_nodes_in_group("ents"):
		if e.kind == "lever" and e.def["group"] == group:
			e.refresh_lever()
	var ok := true
	for i in lever_states[group].size():
		if int(lever_states[group][i]) != int(pz["goal"][i]):
			ok = false
	if ok:
		Audio.play("puzzle_ok")
		Game.set_flag(pz["flag"])
		say("A seiva sobe pelos canais!")
		for e in get_tree().get_nodes_in_group("ents"):
			if e.kind == "lever" and e.def["group"] == group:
				e.refresh_lever()
	elif lever_counts[group] >= int(pz.get("dica_apos", 3)):
		say(pz.get("dica", ""))

func puzzle_changed(group: String) -> void:
	var groups: Array = [group]
	if group == "*":
		groups = map.get("puzzles", {}).keys()
	for g in groups:
		var pz: Dictionary = map.get("puzzles", {}).get(g, {})
		if pz.is_empty() or Game.has_flag(pz["flag"]):
			continue
		if pz["type"] == "flowers":
			var all := true; var n := 0
			for e in get_tree().get_nodes_in_group("ents"):
				if e.kind == "flower" and e.def["group"] == g:
					n += 1
					if not e.lit:
						all = false
			if all and n > 0:
				Audio.play("puzzle_ok")
				Game.set_flag(pz["flag"])
				say("As flores-lanterna revelam o caminho!")
		elif pz["type"] == "furnaces":
			var allf := true; var nf := 0
			for e in get_tree().get_nodes_in_group("ents"):
				if e.kind == "furnace" and e.def.get("group", "") == g:
					nf += 1
					if not e.lit:
						allf = false
			if allf and nf > 0:
				Audio.play("puzzle_ok")
				Game.set_flag(pz["flag"])
				say(pz.get("msg", "As fornalhas rugem juntas! Algo se abriu."))
		elif pz["type"] == "lanterns":
			var alll := true; var nl := 0
			for e in get_tree().get_nodes_in_group("ents"):
				if e.kind == "lantern" and e.def.get("group", "") == g:
					nl += 1
					if not e.lit:
						alll = false
			if alll and nl > 0:
				Audio.play("puzzle_ok")
				Game.set_flag(pz["flag"])
				say(pz.get("msg", "As lanternas acesas respondem umas às outras!"))
		elif pz["type"] == "beam":
			var bl := beam_lit_count(g)
			if int(bl[1]) > 0 and int(bl[0]) == int(bl[1]):
				Audio.play("puzzle_ok")
				Game.set_flag(pz["flag"])
				say(pz.get("msg", "O feixe acende o cristal! Algo se abriu."))
		elif pz["type"] == "plates":
			var allp := true; var np := 0
			for e in get_tree().get_nodes_in_group("ents"):
				if e.kind == "plate" and e.def["group"] == g:
					np += 1
					if not (e.pressed_by_crate or e.held):
						allp = false
			if allp and np > 0:
				Audio.play("puzzle_ok")
				Game.set_flag(pz["flag"])
				say("As placas cedem. Algo se abriu.")

func crate_on(pos: Vector2) -> bool:
	for e in get_tree().get_nodes_in_group("ents"):
		if (e.kind == "crate" or e.kind == "cart") and not e.moving and e.global_position.distance_to(pos) < 6.0:
			return true
	return false

func cell_free_for_crate(pos: Vector2, me: Node) -> bool:
	if tile_solid_at(pos):
		return false
	for e in get_tree().get_nodes_in_group("ents"):
		if e != me and e.solid and e.global_position.distance_to(pos) < 10.0:
			return false
	for e in enemies():
		if e.global_position.distance_to(pos) < 11.0:
			return false
	if player.global_position.distance_to(pos) < 9.0:
		return false
	return true

func reset_room_puzzles() -> void:
	## Reinicia caixas e alavancas ainda não resolvidas (evita travar por caixa encurralada).
	var RESET: Array = ["crate", "lever", "flower", "plate", "cart", "furnace", "rail_lever", "brazier"] + Fortaleza.RESET_KINDS
	for i in ent_defs.size():
		var d: Dictionary = ent_defs[i]
		if d["type"] in RESET:
			var n = ent_nodes.get(i)
			if n != null and is_instance_valid(n):
				n.queue_free()
			ent_nodes.erase(i)
		elif d["type"] == "valve" and (d.has("dura") or str(d.get("flag", "")).begins_with("tmp_")):
			Game.set_flag(d["flag"], false)      # válvulas temporizadas do rito voltam a fechar
		elif d["type"] == "eclipse" and str(d.get("flag", "")).begins_with("tmp_"):
			Game.set_flag(d["flag"], false)      # Região 4: o eclipse do rito volta ao sol
		if d["type"] == "rail_lever":
			rail_switch[d["id"]] = str(d.get("start", "a"))
	for g in map.get("puzzles", {}):
		var pz: Dictionary = map["puzzles"][g]
		if pz["type"] == "levers":
			lever_states[g] = (pz["start"] as Array).duplicate()
			lever_counts[g] = 0
	furnace_fails.clear()
	player.carry_fire_t = 0.0
	await get_tree().process_frame
	for i in ent_defs.size():
		if ent_defs[i]["type"] in RESET:
			_spawn_def(i)
	FortEnt.retrace(self)

# =============================================================== ENCONTROS
func _update_encounters() -> void:
	for d in ent_defs:
		if d["type"] == "encounter":
			var done: bool = Game.has_flag(d["flag_done"])
			if done:
				continue
			var r := Rect2(float(d["x"]) * TILE, float(d["y"]) * TILE, float(d["w"]) * TILE, float(d["h"]) * TILE).grow(-8.0)
			var alive := 0
			for e in enemies():
				if e.enc_id == d["id"] and e.alive_flag:
					alive += 1
			if not Game.has_flag(d["flag_active"]):
				if r.has_point(player.global_position) and alive > 0 and arrival_t <= 0.0:
					gather_companion(r.grow(8.0))
					Game.set_flag(d["flag_active"])
					Audio.play("door")
					say("As portas se fecharam!")
			elif alive == 0:
				Game.set_flag(d["flag_done"])
				Game.set_flag(d["flag_active"], false)
				Audio.play("puzzle_ok")
				say("As portas se abriram.")
	for i in boss_nodes.keys():
		var b = boss_nodes[i]
		if not is_instance_valid(b):
			continue
		if not b.activated and b.alive_flag:
			var d2: Dictionary = ent_defs[i]
			var r2 := Rect2(float(d2["x0"]) * TILE, float(d2["y0"]) * TILE, float(d2["w"]) * TILE, float(d2["h"]) * TILE).grow(-16.0)
			if r2.has_point(player.global_position) and arrival_t <= 0.0:
				b.activate()

func enemy_died(e: Node) -> void:
	if e == hero_target:
		hero_target = null

func boss_started(b: Node) -> void:
	active_boss = b
	ui.boss_bar(b)
	Audio.boss_music(str(b.kind), true)

func boss_finished(b: Node) -> void:
	active_boss = null
	ui.boss_bar(null)
	Audio.boss_music(str(b.kind), false, not b.alive_flag)

# =============================================================== MORTE E RETOMADA
func on_player_died() -> void:
	if _death_pending:
		return
	_death_pending = true
	Game.stats["mortes"] = int(Game.stats["mortes"]) + 1
	var prova := Revanche.on()
	frozen = true
	await get_tree().create_timer(1.3).timeout
	# morte junto com uma fala/menu aberto (ex.: golpe final simultâneo com a queda do chefe): o retorno ao
	# santuário espera a fala fechar, para o callback dela não rodar já no mapa do santuário
	var guard := 0
	while ui and ui.is_modal() and guard < 36000:
		await get_tree().process_frame
		guard += 1
	await ui.fade(1.0, 0.5)
	if prova:
		Revanche.derrota(self)
		return
	var lost := int(floor(Game.fragments * 0.10))
	Game.last_death = {"antes": Game.fragments, "perdidos": lost, "mapa": map_id}
	Game.fragments -= lost
	Game.inventory_changed.emit()
	Game.heal_team()
	frozen = false
	Game.save_block = 0
	var cp := _checkpoint_location()
	Game.clear_tmp_flags()
	if ui:
		ui.boss_bar(null)
	load_map(cp["map"], cp.get("spawn", "default"), Vector2(float(cp["pos"][0]), float(cp["pos"][1])))
	player.reset_resources()
	player.state = Player.S.FREE
	await ui.fade(0.0, 0.5)
	_death_pending = false
	say("Você retornou ao santuário. Perdeu %d fragmentos." % lost)

# =============================================================== CENAS
func _vila_return_scene() -> void:
	Game.set_flag("voltou_vila")
	await get_tree().create_timer(0.8).timeout
	player.set_busy(true)
	ui.dialog(["As raízes recuaram da vila e as flores abriram por toda parte. Pela primeira vez em três luas, ninguém ouviu vozes à noite.", "A família Corvelo voltou para casa. Pipo corre para mostrar a todos o que você fez — e a passagem ao norte, para o Desfiladeiro do Eco, está aberta.",
		"Só a Raiz Viva pode construir uma ponte sobre a ravina: vá até lá e aperte {interagir} no suporte marcado."], func():
		player.set_busy(false)
		autosave())

func _update_chapter_end() -> void:
	for d in ent_defs:
		if d["type"] == "chapter_end" and d.has("lines"):
			if Game.has_flag(str(d["flag"])) or not _def_visible(d):
				continue
			var r0 := Rect2(float(d["x"]) * TILE, float(d["y"]) * TILE, float(d["w"]) * TILE, float(d["h"]) * TILE)
			if r0.has_point(player.global_position) and player.state == Player.S.FREE:
				Game.set_flag(str(d["flag"]))
				var mins0 := int(Game.play_time / 60.0)
				var ls: Array = (d["lines"] as Array).duplicate()
				ls.insert(1, "Herói nível %d • %d capturas • %d mortes • %d min de jogo." % [Game.hero_level(), int(Game.stats["capturas"]), int(Game.stats["mortes"]), mins0])
				player.set_busy(true)
				ui.dialog(ls, func():
					player.set_busy(false)
					autosave())
			continue
		if d["type"] == "chapter_end" and not Game.has_flag("fim_cap1"):
			var r := Rect2(float(d["x"]) * TILE, float(d["y"]) * TILE, float(d["w"]) * TILE, float(d["h"]) * TILE)
			if r.has_point(player.global_position) and player.state == Player.S.FREE:
				Game.set_flag("fim_cap1")
				var mins := int(Game.play_time / 60.0)
				player.set_busy(true)
				ui.dialog(["FIM DO CAPÍTULO 1 — Floresta dos Esquecidos.",
					"Herói nível %d • %d capturas • %d mortes • %d min de jogo." % [Game.hero_level(), int(Game.stats["capturas"]), int(Game.stats["mortes"]), mins],
					"CAPÍTULO 2 — Minas da Brasa. A boca da mina leva à Forja de Cobre, ao norte.",
					"(Pântano dos Sussurros, Fortaleza do Eclipse e Catedral do Vazio ainda estão em desenvolvimento.)"], func():
					player.set_busy(false)
					autosave())

func _forja_return_scene() -> void:
	Game.set_flag("voltou_forja")
	await get_tree().create_timer(0.8).timeout
	player.set_busy(true)
	ui.dialog(["O calor bom voltou às pedras: as forjas da Forja de Cobre se acenderam outra vez. Os mineiros cantam enquanto trabalham.",
		"No bolso, o elo partido da corrente de Ione vibra fraquinho, apontando para o sul — para os pântanos.",
		"A família Ruivo, presa na Fundição, está de volta, e o vapor da grande forja moveu o elevador da praça leste.",
		"Com a Ruptura Ígnea você pode quebrar rochas fissuradas — há uma no muro leste da vila — e o Rito da Forja guarda uma prova avançada."], func():
		player.set_busy(false)
		autosave())

# =============================================================== CALOR (Região 2)
## Piso quente `Q` e poças de escória ferem herói e criaturas a cada HEAT_TICK; `q` (resfriado) não.
func is_hot_at(p: Vector2) -> bool:
	if tile_char_at(p) == "Q":
		return true
	for h in get_tree().get_nodes_in_group("hazards"):
		if h.hot and h.global_position.distance_to(p) <= h.radius:
			return true
	return false

func _update_heat(delta: float) -> void:
	heat_t += delta
	if heat_t < HEAT_TICK:
		return
	heat_t = 0.0
	if transition_busy or frozen or arrival_t > 0.0:
		return
	if player.state != Player.S.DEAD and player.state != Player.S.INTERACT and is_hot_at(player.global_position):
		player.env_damage(HEAT_DMG_HERO * Game.heat_mult() * _water_companion_mult(), "Quente!")
		if not heat_warned:
			heat_warned = true
			say("Piso em brasa! Gire uma válvula azul ({interagir}) para resfriá-lo ou atravesse depressa.")
	if companion != null and is_instance_valid(companion) and companion.is_alive() and is_hot_at(companion.global_position):
		companion.env_damage(HEAT_DMG_CREATURE)
	if player.state != Player.S.DEAD and player.state != Player.S.INTERACT and is_puddle_at(player.global_position):
		player.env_damage(5.0, "Poça!")
	for e in enemies():
		if e.kind == "dummy" or e.boss or e.heat_immune() or not e.hittable():
			continue
		if is_hot_at(e.global_position):
			e.heat_damage(HEAT_DMG_CREATURE)

## Goturim/Marulume por perto molham o piso: o calor fere o herói pela metade (alternativa na revisita das Minas).
func _water_companion_mult() -> float:
	if companion != null and is_instance_valid(companion) and companion.is_alive() and companion.species_id() in ["goturim", "marulume"] \
			and companion.global_position.distance_to(player.global_position) <= 64.0:
		return 0.5
	return 1.0

func add_hazard(pos: Vector2, rad: float, life: float) -> Node2D:
	var h: Node2D = preload("res://scripts/hazard.gd").new()
	h.world = self
	h.radius = rad
	h.life = life
	h.position = pos
	ysort.add_child(h)
	return h

func smoke_cloud(pos: Vector2, rad: float, life: float) -> Node2D:
	var h: Node2D = preload("res://scripts/hazard.gd").new()
	h.world = self
	h.mode = "smoke"
	h.hot = false
	h.radius = rad
	h.life = life
	h.position = pos
	fx_layer.add_child(h)
	return h

func steam_at(pos: Vector2, life := 1.2) -> void:
	fx_at("steam", pos, life)

func spawn_projectile(from: Vector2, dir: Vector2, dmg: float, owner: Node, mode := "tool") -> Node2D:
	var pr: Node2D = preload("res://scripts/projectile.gd").new()
	pr.world = self
	pr.mode = mode
	pr.dir = dir.normalized()
	pr.damage = dmg
	pr.owner_ref = owner
	pr.position = from
	fx_layer.add_child(pr)
	return pr

# =============================================================== VÁLVULAS
func valve_use(v: Ent) -> void:
	if v.def.get("boss", false):
		if active_boss != null and is_instance_valid(active_boss) and active_boss.has_method("on_valve"):
			active_boss.on_valve(v)
		else:
			say("A válvula de água está emperrada: só gira quando o mecanismo da arena desperta.")
		return
	var flag: String = v.def["flag"]
	if v.def.has("dura"):
		# válvula de vapor temporizada (rito): abre por alguns segundos e fecha sozinha
		if Game.has_flag(flag):
			say("A válvula já está aberta.")
			return
		Game.set_flag(flag)
		v.timer = float(v.def["dura"])
	else:
		Game.set_flag(flag, not Game.has_flag(flag))
	Audio.play("lever")
	Audio.play("bridge", -10.0)
	steam_at(v.global_position + Vector2(0, -10))
	for c in map.get("conditional", []):
		var area: Array = c.get("area", [])
		if area.size() == 4 and (c.get("if", "") == flag or c.get("unless", "") == flag):
			for k in 4:
				steam_at(Vector2((float(area[0]) + Game.fx_rng.randf() * float(area[2])) * TILE, (float(area[1]) + Game.fx_rng.randf() * float(area[3])) * TILE), 1.0)
	say("Vapor frio sibila pelas grades." if Game.has_flag(flag) else "A válvula fecha: o piso volta a esquentar.")
	if companion != null and is_instance_valid(companion):
		pass

# =============================================================== FORNALHAS / FOGO
## Acende uma fornalha: pelo herói com chama do braseiro, por um Faisquito ativo por perto (mais rápido) ou pela Ruptura Ígnea.
func furnace_try(f: Ent) -> void:
	if f.lit:
		return
	if f.def.get("so_ruptura", false):
		say("Mecanismo térmico marcado: só uma explosão de calor o desperta (Ruptura Ígnea, tecla do Eco).")
		_furnace_fail(f)
		return
	var ac := Game.active_ind()
	if not ac.is_empty() and Game.sp_of(ac).get("acao_id", "") == "fogo" and companion != null and is_instance_valid(companion) \
			and companion.global_position.distance_to(f.global_position) < 140.0:
		companion.env_action_fx(f.global_position)
		Game.bond_activity(ac["uuid"], "acao:" + f.eid)
		f.light_furnace()
		say("%s soprou brasa na fornalha!" % Game.creature_name(ac))
		return
	if player.carry_fire_t > 0.0:
		player.carry_fire_t = 0.0
		f.light_furnace()
		say("A chama pegou na fornalha.")
		return
	say("A fornalha está fria. Pegue chama num braseiro ({interagir}) e traga até aqui — ou peça a um Faisquito.")
	_furnace_fail(f)

func _furnace_fail(f: Ent) -> void:
	var g: String = f.def.get("group", "")
	if g == "":
		return
	furnace_fails[g] = int(furnace_fails.get(g, 0)) + 1
	var pz: Dictionary = map.get("puzzles", {}).get(g, {})
	if int(furnace_fails[g]) >= int(pz.get("dica_apos", 3)) and pz.get("dica", "") != "":
		say(pz["dica"])

func furnace_went_out(f: Ent) -> void:
	say("Uma fornalha esfriou antes das outras acenderem.")
	_furnace_fail(f)

func take_fire(b: Ent) -> void:
	player.carry_fire_t = float(b.def.get("chama", 9.0))
	Audio.play("skill", -6.0)
	say("Você pegou uma chama (%.0f s). Leve-a até uma fornalha fria." % player.carry_fire_t)

## Fogo em cone (Faisquito) ou explosão (Ruptura) acende fornalhas atingidas.
func fire_area(origin: Vector2, dir: Vector2, rad: float, arc: float, src: String) -> int:
	var n := 0
	for e in get_tree().get_nodes_in_group("ents"):
		if e.kind != "furnace" or e.lit:
			continue
		if e.def.get("so_ruptura", false) and src != "ruptura":
			continue
		if Combat.in_arc(origin, dir, rad, arc, e.global_position, 8.0):
			e.light_furnace()
			n += 1
			if src == "companion":
				var ac := Game.active_ind()
				if not ac.is_empty():
					Game.bond_activity(ac["uuid"], "acao:" + e.eid)
	n += FortEnt.heat_area(self, origin, dir, rad, arc)   # Região 4: mecanismos antigos
	return n

# =============================================================== ECO: RUPTURA ÍGNEA
func eco_ruptura(center: Vector2, dir: Vector2) -> void:
	var sk: Dictionary = Data.skills["ruptura_ignea"]
	var rad := float(sk["raio"])
	for k in 5:
		fx_at("fire", center + Vector2.from_angle(TAU * k / 5.0) * rad * 0.5, 0.5, 0.0, 1.4)
	fx_at("hit", center, 0.3, 0.0, 2.2)
	Audio.play("thud")
	shake(2.5, 0.25)
	for e in enemies():
		if e.hittable() and e.kind != "dummy" and e.global_position.distance_to(center) <= rad + e.radius:
			e.take_damage(float(sk["dano"]) + Game.hero_atk() * 0.5, center, {"src": "heroi", "knock": 90.0, "aff": "brasa"})
	for e in get_tree().get_nodes_in_group("ents"):
		if e.kind == "crack" and e.global_position.distance_to(center) <= rad + 20.0:
			e.break_rock()
	fire_area(center - dir * 30.0, dir, rad + 30.0, 70.0, "ruptura")
	Catedral.on_eco(self, "ruptura_ignea", center, rad + 20.0)   # Região 5: cristais rachados e elos

# =============================================================== CARRINHOS SOBRE TRILHOS
func is_rail(c: Vector2i) -> bool:
	return RAILS.contains(_ch(c.x, c.y))

func switch_at(c: Vector2i) -> Dictionary:
	for d in ent_defs:
		if d["type"] == "rail_lever" and int(d["at"][0]) == c.x and int(d["at"][1]) == c.y:
			return d
	return {}

func rail_lever_toggle(l: Ent) -> void:
	var id: String = l.def["id"]
	rail_switch[id] = "b" if rail_switch.get(id, "a") == "a" else "a"
	Audio.play("lever")
	l.refresh_rail_lever()
	var dv: Array = l.def[rail_switch[id]]
	say("Desvio: o trilho agora segue para %s." % _dir_name(Vector2(float(dv[0]), float(dv[1]))))

func _dir_name(v: Vector2) -> String:
	if abs(v.x) > abs(v.y):
		return "o leste" if v.x > 0 else "o oeste"
	return "o sul" if v.y > 0 else "o norte"

## Próxima direção do carrinho ao chegar à célula `c` vindo na direção `d` (Vector2i.ZERO = parar).
func cart_next_dir(c: Vector2i, d: Vector2i) -> Vector2i:
	var sw := switch_at(c)
	if not sw.is_empty():
		var dv: Array = sw[rail_switch.get(sw["id"], "a")]
		var sd := Vector2i(int(dv[0]), int(dv[1]))
		if sd != -d and is_rail(c + sd):
			return sd
	if is_rail(c + d):
		return d
	var turns: Array = []
	for t in [Vector2i(d.y, d.x), Vector2i(-d.y, -d.x)]:
		if is_rail(c + t):
			turns.append(t)
	if turns.size() == 1:
		return turns[0]
	return Vector2i.ZERO

func cart_cell_free(p: Vector2, me: Node) -> bool:
	for e in get_tree().get_nodes_in_group("ents"):
		if e != me and e.solid and e.global_position.distance_to(p) < 10.0:
			return false
	for e in enemies():
		if e.global_position.distance_to(p) < 10.0:
			return false
	if player.global_position.distance_to(p) < 9.0:
		return false
	return true

# =============================================================== INTERAÇÕES DE CRIATURA (marcadores)
func creature_action(e: Ent, acao: String, ok_msg: String, no_msg: String) -> bool:
	var ac := Game.active_ind()
	if ac.is_empty() or Game.sp_of(ac).get("acao_id", "") != acao or companion == null or not is_instance_valid(companion):
		say(no_msg)
		return false
	companion.env_action_fx(e.global_position)
	Game.bond_activity(ac["uuid"], "acao:" + e.eid)
	say(ok_msg % Game.creature_name(ac))
	return true

# =============================================================== RITO DA FORJA
func rite_reset(_e: Ent) -> void:
	if in_combat():
		say("Não é possível durante o combate.")
		return
	reset_room_puzzles()
	Floresta.note_reset(self)
	Audio.play("puzzle_no")
	say("O rito recomeça: fornalhas apagadas e válvulas do rito fechadas. Nada do que você carrega foi perdido.")

func rite_altar(a: Ent) -> void:
	var flag: String = a.def["flag"]
	if Game.has_flag(flag):
		return
	var req: String = a.def.get("requires", "")
	if req != "" and not Game.has_flag(req):
		say(a.def.get("msg_falta", "Os mecanismos do rito ainda não estão acesos."))
		return
	Game.set_flag(flag)
	if a.sprite:
		a.sprite.region_rect = Rect2(16, 0, 16, 16)      # rite_altar_on
	Audio.play("levelup")
	shake(1.5, 0.3)
	if a.def.get("fx", "fire") == "roots":
		fx_roots(a.global_position, 26.0)
	else:
		for k in 6:
			fx_at("fire", a.global_position + Vector2.from_angle(TAU * k / 6.0) * 26.0, 0.8)
	if a.def.has("loot"):
		Game.give_loot(a.def["loot"])
	var bond: String = a.def.get("bond", "")
	if bond != "":
		var ac := Game.active_ind()
		if not ac.is_empty() and Game.bond_activity(ac["uuid"], bond):
			say("%s sentiu o rito com você: vínculo fortalecido!" % Game.creature_name(ac))
	player.set_busy(true)
	ui.dialog(a.def.get("lines", ["O rito está completo."]), func():
		player.set_busy(false)
		autosave())

func _porto_return_scene() -> void:
	Game.set_flag("voltou_porto")
	await get_tree().create_timer(0.8).timeout
	player.set_busy(true)
	ui.dialog(["A água do pântano clareou: dá para ver o fundo de pedra e os peixes voltando às margens.",
		"Os barqueiros retomaram a travessia, as lanternas do Porto ficaram acesas de dia e o lago recuou, abrindo margens novas.",
		"Com o Olhar Velado você enxerga plataformas, inscrições e espectros que antes eram só sussurros. Ao nordeste do Porto, uma ponte espiritual espera."], func():
		player.set_busy(false)
		autosave())

# =============================================================== REGIÃO 3 — PÂNTANO DOS SUSSURROS
## Lanterna: acesa pelo herói (E). Guias e anel ficam acesas para sempre (flag por lanterna); as da arena do Barqueiro são temporárias.
func lantern_use(l: Ent) -> void:
	if l.def.get("boss", false):
		if active_boss != null and is_instance_valid(active_boss) and active_boss.has_method("on_lantern"):
			active_boss.on_lantern(l)
		else:
			say("O pavio está encharcado: só acende quando a arena desperta.")
		return
	if l.lit:
		return
	l.set_lit(true)
	Audio.play("skill", -6.0)
	spark(l.global_position + Vector2(0, -12), 6)
	var g: String = l.def.get("group", "")
	if g != "":
		puzzle_changed(g)
	if g == "" or not Game.has_flag(puzzle_flag(g)):
		say(l.def.get("msg", "A lanterna acendeu."))

## Comporta: muda o nível da água de uma ou mais áreas (condicionais do mapa ligadas à flag).
func sluice_use(c: Ent) -> void:
	var flag: String = c.def["flag"]
	Game.set_flag(flag, not Game.has_flag(flag))
	Audio.play("lever")
	Audio.play("bridge", -8.0)
	c.refresh_sluice()
	for cd in map.get("conditional", []):
		var area: Array = cd.get("area", [])
		if area.size() == 4 and (cd.get("if", "") == flag or cd.get("unless", "") == flag):
			for k in 5:
				fx_at("splash", Vector2((float(area[0]) + Game.fx_rng.randf() * float(area[2])) * TILE, (float(area[1]) + Game.fx_rng.randf() * float(area[3])) * TILE), 0.5)
	_relocate_from_solid()
	say(c.def.get("msg_on", "A comporta range: a água muda de lugar.") if Game.has_flag(flag) else c.def.get("msg_off", "A comporta volta: a água retorna ao leito de antes."))

## Se a água subiu sob alguém, leva-o ao piso seguro mais próximo (nunca prende o herói).
func _relocate_from_solid() -> void:
	for t in targets():
		if tile_solid_at(t.global_position):
			t.global_position = safe_pos_near(t.global_position)

## Roda d'água: só um Goturim (ou Marulume) a gira.
func wheel_use(w: Ent) -> void:
	var flag: String = w.def["flag"]
	if Game.has_flag(flag):
		say("A roda gira sozinha agora, empurrando a água.")
		return
	if creature_action(w, "roda", "%s girou a roda d'água! A água do canal escoa.",
			"A roda d'água está emperrada no lodo. Uma criatura de água conseguiria girá-la. (Goturim — caminho opcional)"):
		Audio.play("bridge")
		Game.set_flag(flag)
		w.refresh_wheel()
		_relocate_from_solid()

## Estacas: mecanismo local — o herói crava as estacas e o lodo instável firma.
func stakes_use(s0: Ent) -> void:
	var flag: String = s0.def["flag"]
	if Game.has_flag(flag):
		return
	Audio.play("thud")
	shake(1.0, 0.15)
	Game.set_flag(flag)
	s0.refresh_stakes()
	say(s0.def.get("msg", "Você crava as estacas no lodo instável: agora dá para pisar."))

## Marca de lodo: um Brejugo firma o lodo com o próprio corpo.
func mud_mark_use(m0: Ent) -> void:
	var flag: String = m0.def["flag"]
	if Game.has_flag(flag):
		return
	if creature_action(m0, "lodo", "%s se espalhou pelo lodo e o firmou! Um caminho se abriu.",
			"Lodo marcado por folhas: um Brejugo saberia firmá-lo." + (" (atalho opcional)" if m0.def.get("opcional", true) else " Há estacas por perto.")):
		Audio.play("roots")
		Game.set_flag(flag)
		m0.refresh_mark()

## Sussurro (segredo por observação): anéis na água ou juncos que murmuram.
func ripple_use(r0: Ent) -> void:
	var flag: String = r0.def["flag"]
	if Game.has_flag(flag):
		return
	Audio.play("dodge")
	fx_at("splash", r0.global_position, 0.5)
	Game.set_flag(flag)
	r0.refresh_ripple()
	say(r0.def.get("msg", "Você afasta a água onde os anéis nasciam... algo escondido!"))

## Ponte espiritual: só o Olhar Velado a revela.
func spirit_bridge_use(b: Ent) -> void:
	var flag: String = b.def["flag"]
	if Game.has_flag(flag):
		return
	if not Game.has_eco("olhar_velado"):
		Game.set_flag("viu_oculto_" + b.eid)
		say(b.def.get("msg", "Tábuas de luz tremulam sobre a água e somem quando você as encara. (Olhar Velado — volte depois)"))
		return
	_open_spirit_bridge(b)

func _open_spirit_bridge(b: Ent) -> void:
	var flag: String = b.def["flag"]
	if Game.has_flag(flag):
		return
	Game.set_flag(flag)
	Audio.play("bridge")
	fx_pulse(b.global_position, 40.0)
	b.refresh_spirit()
	say(b.def.get("msg_ok", "O Olhar Velado revela uma ponte espiritual!"))

## Eco Olhar Velado: revela inimigos espirituais, plataformas e inscrições ao redor.
func eco_olhar(center: Vector2) -> void:
	var sk: Dictionary = Data.skills["olhar_velado"]
	var rad := float(sk["raio"])
	var f := Fx.new()
	f.mode = "pulse"; f.life = 0.5; f.radius = rad
	f.position = center
	f.modulate = Color(0.8, 0.7, 1.0)
	fx_layer.add_child(f)
	Audio.play("skill")
	reveal_spirits(center, rad, float(sk["duracao"]))
	for e in get_tree().get_nodes_in_group("ents"):
		if e.global_position.distance_to(center) > rad + 16.0:
			continue
		if e.kind == "spirit_bridge":
			_open_spirit_bridge(e)
		elif e.kind == "spirit_mark":
			e.reveal_mark()
	Catedral.on_eco(self, "olhar_velado", center, rad)   # Região 5: marcas, anéis e elos ocultos

## Espectros dentro do raio ficam visíveis (e vulneráveis) por `dur` segundos.
func reveal_spirits(center: Vector2, rad: float, dur: float) -> int:
	var n := 0
	for e in enemies():
		if e.def.get("espiritual", false) and e.alive_flag and e.global_position.distance_to(center) <= rad:
			if e.revealed_t <= 0.0 and dur >= 1.0:
				spawn_text(e.global_position + Vector2(0, -30), "Revelado!", Color(0.85, 0.75, 1.0))
			e.revealed_t = max(e.revealed_t, dur)
			n += 1
	return n

# ---------------------------------------------------------------- espelhos e feixe de luz
func beam_sources() -> Array:
	var out: Array = []
	for d in ent_defs:
		if d["type"] == "beam_source":
			out.append(d)
	return out

## Espelho "a" (/): (dx,dy) -> (-dy,-dx); espelho "b" (\): (dx,dy) -> (dy,dx).
func mirror_turn(m: Ent) -> void:
	var g: String = m.def.get("group", "")
	var pz: Dictionary = map.get("puzzles", {}).get(g, {})
	if Game.has_flag(pz.get("flag", "_")):
		say("O feixe já alcança o cristal.")
		return
	m.mirror_state = "b" if m.mirror_state == "a" else "a"
	m.refresh_mirror()
	Audio.play("lever", -4.0)
	mirror_turns[g] = int(mirror_turns.get(g, 0)) + 1
	recompute_beams()
	if not Game.has_flag(pz.get("flag", "_")) and int(mirror_turns[g]) >= int(pz.get("dica_apos", 99)) and int(mirror_turns[g]) % 3 == 0:
		say(pz.get("dica", ""))

func recompute_beams() -> void:
	if beam_layer == null:
		return
	for n in beam_layer.get_children():
		n.queue_free()
	var mirrors := {}
	var tgts := {}
	for e in get_tree().get_nodes_in_group("ents"):
		if e.is_queued_for_deletion():
			continue
		var c := Vector2i(int(floor(e.global_position.x / TILE)), int(floor(e.global_position.y / TILE)))
		if e.kind == "mirror":
			mirrors[c] = e
		elif e.kind == "beam_target":
			tgts[c] = e
	var hit := {}
	for d in beam_sources():
		var cell := Vector2i(int(d["x"]), int(d["y"]))
		var dv: Array = d.get("dir", [1, 0])
		var dir := Vector2i(int(dv[0]), int(dv[1]))
		for k in 90:
			cell += dir
			if cell.x < 0 or cell.y < 0 or cell.x >= W or cell.y >= H:
				break
			if tgts.has(cell):
				hit[tgts[cell]] = true
				break
			if mirrors.has(cell):
				var m: Ent = mirrors[cell]
				_beam_piece(cell, dir)
				dir = Vector2i(-dir.y, -dir.x) if m.mirror_state == "a" else Vector2i(dir.y, dir.x)
				_beam_piece(cell, dir)
				continue
			if is_solid_char(cur_tiles[cell.y][cell.x]):
				break
			_beam_piece(cell, dir)
	for t in tgts.values():
		t.set_lit(hit.has(t))
		if hit.has(t) and t.def.has("group"):
			puzzle_changed(t.def["group"])

func _beam_piece(cell: Vector2i, dir: Vector2i) -> void:
	var sp := Sprite2D.new()
	sp.texture = Art.sprite_tex("pantano_props")
	sp.region_enabled = true
	sp.region_rect = Rect2((13 if dir.x == 0 else 12) * 16, 0, 16, 16)
	sp.position = Vector2(cell.x * TILE + 8.0, cell.y * TILE + 8.0 - 6.0)
	sp.modulate = Color(1, 1, 1, 0.85)
	beam_layer.add_child(sp)

## Alvo do feixe aceso (o enigma "beam" verifica isso).
func beam_lit_count(g: String) -> Array:
	var n := 0; var lit := 0
	for e in get_tree().get_nodes_in_group("ents"):
		if e.kind == "beam_target" and e.def.get("group", "") == g:
			n += 1
			if e.lit:
				lit += 1
	return [lit, n]

# ---------------------------------------------------------------- estátuas e reflexos (Rito dos Reflexos)
func is_watery(p: Vector2) -> bool:
	return WATERY.contains(tile_char_at(p))

func statue_touch(st: Ent) -> void:
	var g: String = st.def.get("group", "")
	var pz: Dictionary = map.get("puzzles", {}).get(g, {})
	if not st.reflection_visible():
		say(st.def.get("msg_seca", "Sem água aos pés da estátua não há reflexo para comparar."))
		return
	if st.def.get("demo", false):
		Game.set_flag(st.def["flag"])
		say(st.def.get("msg", ""))
		Audio.play("lever", -6.0)
		return
	if not pz.is_empty() and Game.has_flag(pz["flag"]):
		return
	if st.def.get("verdadeira", false):
		Audio.play("puzzle_ok")
		if not pz.is_empty():
			Game.set_flag(pz["flag"])
		fx_pulse(st.global_position, 36.0)
		say(pz.get("msg", "A estátua verdadeira brilha: o reflexo dela não mente."))
		return
	# reflexo falso: a ilusão se desfaz num espectro
	statue_fails[g] = int(statue_fails.get(g, 0)) + 1
	Audio.play("puzzle_no")
	fx_at("splash", st.global_position + Vector2(0, 10), 0.5)
	say(st.def.get("msg_falsa", "O reflexo mentia! A ilusão se desfaz num espectro."))
	if st.def.get("espectro", true):
		var e := Enemy.new()
		e.init(self, "espectro", {"id": "%s_eco%d" % [st.eid, int(statue_fails[g])], "x": int(st.def["x"]), "y": int(st.def["y"]) + 2})
		ysort.add_child(e)
		e.global_position = safe_pos_near(st.global_position + Vector2(0, 26))
		e.revealed_t = 6.0
	if int(statue_fails[g]) >= int(pz.get("dica_apos", 3)) and pz.get("dica", "") != "":
		say(pz["dica"])

# ---------------------------------------------------------------- poças da Bruxa
## Poças amaldiçoadas (hazard mode "poca") ferem quem pisa; não são calor (as Luvas Térmicas não ajudam).
func is_puddle_at(p: Vector2) -> bool:
	for h in get_tree().get_nodes_in_group("hazards"):
		if h.mode == "poca" and h.global_position.distance_to(p) <= h.radius:
			return true
	return false

func add_puddle(pos: Vector2, rad: float, life: float) -> Node2D:
	var h: Node2D = preload("res://scripts/hazard.gd").new()
	h.world = self
	h.mode = "poca"
	h.hot = false
	h.radius = rad
	h.life = life
	h.position = pos
	ysort.add_child(h)
	return h

## Campo de lodo do Brejugo: inimigos dentro ficam lentos.
func mud_field(pos: Vector2, rad: float, life: float) -> Node2D:
	var h: Node2D = preload("res://scripts/hazard.gd").new()
	h.world = self
	h.mode = "lodo"
	h.hot = false
	h.radius = rad
	h.life = life
	h.position = pos
	ysort.add_child(h)
	return h


# =============================================================== MEMÓRIAS DOS GUARDIÕES (fio da história)
## Quando um guardião cai, uma visão do passado conta um pedaço da história e entrega uma página do Diário.
var _memory_queue: Array = []
var _memory_wait := 0.0

func _memory_tick(delta: float) -> void:
	if _memory_queue.is_empty():
		_memory_wait = 0.0
		return
	if test_mode and not memory_in_tests:
		for f in _memory_queue:
			_memory_reward(f)
		_memory_queue.clear()
		return
	if ui.is_modal() or ui.has_screen() or transition_busy or in_combat() or player.state == Player.S.DEAD or active_boss != null:
		_memory_wait = 0.0
		return
	_memory_wait += delta
	if _memory_wait < 1.6:
		return
	var f: String = _memory_queue.pop_front()
	_memory_wait = 0.0
	if Game.has_flag("mem_" + f):
		return
	var m: Dictionary = Data.story["memorias"][f]
	Audio.mood_for("memoria", 25.0)
	player.set_busy(true)
	ui.banner(m["titulo"])
	ui.dialog(Historia.with_reaction(m["linhas"], "memoria", f, (m["linhas"] as Array).size() - 1), func():
		player.set_busy(false)
		_memory_reward(f))

var memory_in_tests := false

func _memory_reward(f: String) -> void:
	if Game.has_flag("mem_" + f):
		return
	Game.set_flag("mem_" + f)
	var it: String = str(Data.story["memorias"][f].get("item", ""))
	if it != "" and Data.items.has(it):
		Game.give_item(it, 1)
		say("Diário: %s" % Data.items[it]["nome"])
