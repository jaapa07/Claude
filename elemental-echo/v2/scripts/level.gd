# Carrega um nível a partir de levels/<nome>.json: terreno pintado, colisões e lista de objetos.
# O mapa é texto (veja tools/make_alvorada.py): cada caractere é uma célula de CELL px.
class_name Level
extends Node2D

enum T { SNOW, GRASS, PATH, ICE, WATER, CHASM, ROCK }
const OBJECTS := "PNISTtRHLKcshBAFVDQOWwmgqxnyfjbupUvrezodk"

var data := {}
var cell := 48
var size := Vector2i.ZERO
var grid := PackedByteArray()
var objects := []   # [{ch, cell: Vector2i, pos: Vector2}]
var hints := {}
var doors := []     # [{cells: [Vector2i], body: StaticBody2D, open: bool, id: String}]

func load_level(path: String) -> void:
	data = JSON.parse_string(FileAccess.get_file_as_string(path))
	cell = int(data.get("cell", 48))
	hints = data.get("hints", {})
	var rows: Array = data["map"]
	var w := 0
	for r in rows:
		w = max(w, r.length())
	size = Vector2i(w, rows.size())
	grid.resize(w * rows.size())
	var door_cells := []
	for y in size.y:
		var r: String = rows[y]
		for x in size.x:
			var ch := r[x] if x < r.length() else "#"
			grid[y * w + x] = _terrain(ch)
			if ch == "D":
				door_cells.append(Vector2i(x, y))
			elif OBJECTS.contains(ch):
				objects.append({"ch": ch, "cell": Vector2i(x, y), "pos": center(Vector2i(x, y))})
	# O chão debaixo de um objeto copia o piso mais comum entre os vizinhos.
	for o in objects:
		var c: Vector2i = o.cell
		var votes := {}
		for d in [Vector2i(1, 0), Vector2i(-1, 0), Vector2i(0, 1), Vector2i(0, -1)]:
			var t := type_at_cell(c + d)
			if t == T.GRASS or t == T.PATH or t == T.ICE:
				votes[t] = votes.get(t, 0) + 1
		for t in votes:
			if votes[t] >= 2:
				grid[c.y * w + c.x] = t
	_build_terrain()
	_build_collisions()
	_build_doors(door_cells)

func _terrain(ch: String) -> int:
	match ch:
		"#": return T.ROCK
		"~": return T.WATER
		"X": return T.CHASM
		"=": return T.PATH
		"i": return T.ICE
		",": return T.GRASS
	return T.SNOW

func center(c: Vector2i) -> Vector2:
	return Vector2((c.x + 0.5) * cell, (c.y + 0.5) * cell)

func cell_of(p: Vector2) -> Vector2i:
	return Vector2i(floori(p.x / cell), floori(p.y / cell))

func type_at_cell(c: Vector2i) -> int:
	if c.x < 0 or c.y < 0 or c.x >= size.x or c.y >= size.y:
		return T.ROCK
	return grid[c.y * size.x + c.x]

func type_at(p: Vector2) -> int:
	return type_at_cell(cell_of(p))

func pixel_size() -> Vector2:
	return Vector2(size) * cell

# Pode ficar parado aqui? Água só para Aqua; abismo e rocha nunca.
func standable(p: Vector2, hero: int) -> bool:
	var t := type_at(p)
	if t == T.CHASM or t == T.ROCK:
		return false
	if t == T.WATER and hero != 0:
		return false
	for d in doors:
		if not d.open and d.cells.has(cell_of(p)):
			return false
	return true

func _build_terrain() -> void:
	var a := Image.create(size.x, size.y, false, Image.FORMAT_RGBA8)
	var b := Image.create(size.x, size.y, false, Image.FORMAT_RGBA8)
	for y in size.y:
		for x in size.x:
			var t := grid[y * size.x + x]
			a.set_pixel(x, y, Color(1.0 if t == T.WATER else 0.0, 1.0 if t == T.CHASM else 0.0, 1.0 if t == T.ROCK else 0.0, 1.0 if t == T.PATH else 0.0))
			b.set_pixel(x, y, Color(1.0 if t == T.ICE else 0.0, 1.0 if t == T.GRASS else 0.0, 0.0, 1.0))
	# Máscaras ampliadas com filtro cúbico: cantos arredondados em vez de degraus.
	a.resize(size.x * 4, size.y * 4, Image.INTERPOLATE_CUBIC)
	b.resize(size.x * 4, size.y * 4, Image.INTERPOLATE_CUBIC)
	var mat := ShaderMaterial.new()
	for n in ["neve", "calcada", "relva", "gelo", "paredao", "caustica", "ruido"]:
		mat.set_shader_parameter("t_" + n, load("res://assets/terreno/%s.webp" % n))
	mat.shader = load("res://shaders/terrain.gdshader")
	mat.set_shader_parameter("mask_a", ImageTexture.create_from_image(a))
	mat.set_shader_parameter("mask_b", ImageTexture.create_from_image(b))
	mat.set_shader_parameter("cells", Vector2(size))
	var img := Image.create(4, 4, false, Image.FORMAT_RGBA8)
	img.fill(Color.WHITE)
	var spr := Sprite2D.new()
	spr.name = "Terrain"
	spr.texture = ImageTexture.create_from_image(img)
	spr.centered = false
	spr.scale = pixel_size() / 4.0
	spr.material = mat
	spr.z_index = -10
	add_child(spr)

# Retângulos agrupados por linha: rocha (camada 1), água (2) e abismo (3).
func _build_collisions() -> void:
	for spec in [[T.ROCK, 1], [T.WATER, 2], [T.CHASM, 3]]:
		var body := StaticBody2D.new()
		body.name = "Col%d" % spec[1]
		body.collision_layer = 1 << (spec[1] - 1)
		body.collision_mask = 0
		add_child(body)
		for y in size.y:
			var x := 0
			while x < size.x:
				if grid[y * size.x + x] == spec[0]:
					var x0 := x
					while x < size.x and grid[y * size.x + x] == spec[0]:
						x += 1
					_rect(body, Rect2(x0 * cell, y * cell, (x - x0) * cell, cell))
				else:
					x += 1
		# Borda externa do mapa
		if spec[0] == T.ROCK:
			var s := pixel_size()
			for r in [Rect2(-cell, -cell, s.x + 2 * cell, cell), Rect2(-cell, s.y, s.x + 2 * cell, cell), Rect2(-cell, 0, cell, s.y), Rect2(s.x, 0, cell, s.y)]:
				_rect(body, r)

func _rect(body: StaticBody2D, r: Rect2) -> void:
	var cs := CollisionShape2D.new()
	var sh := RectangleShape2D.new()
	sh.size = r.size
	cs.shape = sh
	cs.position = r.position + r.size / 2.0
	body.add_child(cs)

# Portas de gelo: grupos de células 'D' vizinhas.
func _build_doors(door_cells: Array) -> void:
	var left := door_cells.duplicate()
	while left.size() > 0:
		var group := [left.pop_back()]
		var i := 0
		while i < group.size():
			for d in [Vector2i(1, 0), Vector2i(-1, 0), Vector2i(0, 1), Vector2i(0, -1)]:
				var n: Vector2i = group[i] + d
				if left.has(n):
					left.erase(n)
					group.append(n)
			i += 1
		var body := StaticBody2D.new()
		body.collision_layer = 1
		body.collision_mask = 0
		add_child(body)
		var minc: Vector2i = group[0]
		for c in group:
			_rect(body, Rect2(c.x * cell, c.y * cell, cell, cell))
			minc = Vector2i(min(minc.x, c.x), min(minc.y, c.y))
		doors.append({"cells": group, "body": body, "open": false, "id": "%d_%d" % [minc.x, minc.y]})

func door_center(d: Dictionary) -> Vector2:
	var s := Vector2.ZERO
	for c in d.cells:
		s += center(c)
	return s / d.cells.size()

func open_door(d: Dictionary) -> void:
	if d.open:
		return
	d.open = true
	d.body.queue_free()
