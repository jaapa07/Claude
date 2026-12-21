# Cena principal: monta a fase, cria o trio, inimigos e objetos, e cuida de câmera, música, ecos e checkpoints.
extends Node2D

const LEVEL := "res://levels/alvorada.json"
const CHASERS := [0, 24, 2]
const SHOOTERS := [1, 25]
const SHIELDS := [3]

var level: Level
var world: Node2D
var ground_fx: Node2D
var shadows: Node2D
var lights: Node2D
var trail: Node2D
var top_fx: Node2D
var player: Player
var cam: Camera2D
var hud: CanvasLayer
var realm := 0
var paused_game := true
var seals := []
var echoes := {}        # herói -> nó do eco
var statues := []       # [{node, id, pos}]
var chests := []        # [{node, id, open}]
var hint_spots := []    # [{pos, text}]
var npc: Node2D
var npc_line := 0
var npc_t := 0.0
var door_walls := {}    # id -> sprite
var boss: Enemy
var quake := 0.0
var play_time := 0.0
var echo_tip := false
var won := false

func _ready() -> void:
	randomize()
	level = Level.new()
	level.name = "Level"
	add_child(level)
	level.load_level(LEVEL)
	realm = int(level.data.get("realm", 0))
	ground_fx = Node2D.new()
	ground_fx.z_index = -5
	add_child(ground_fx)
	trail = Node2D.new()
	trail.set_script(load("res://scripts/pegadas.gd"))
	trail.z_index = -8
	add_child(trail)
	shadows = Node2D.new()
	shadows.z_index = -7
	add_child(shadows)
	world = Node2D.new()
	world.name = "World"
	world.y_sort_enabled = true
	add_child(world)
	top_fx = Node2D.new()
	top_fx.z_index = 20
	add_child(top_fx)
	lights = Node2D.new()
	lights.z_index = 12
	add_child(lights)
	_spawn_objects()
	cam = Camera2D.new()
	cam.position_smoothing_enabled = true
	cam.position_smoothing_speed = 7.0
	cam.limit_left = 0
	cam.limit_top = 0
	cam.limit_right = int(level.pixel_size().x)
	cam.limit_bottom = int(level.pixel_size().y)
	add_child(cam)
	cam.global_position = player.global_position
	cam.reset_smoothing()
	_add_snow()
	_add_mood()
	hud = CanvasLayer.new()
	hud.set_script(load("res://scripts/hud.gd"))
	hud.main = self
	hud.layer = 5
	add_child(hud)
	Sfx.play_music("muscamp")

func start_game(new_game: bool) -> void:
	if new_game:
		Game.reset_save()
		Game.set_meta("autostart", true)
		get_tree().reload_current_scene()
		return
	paused_game = false
	Sfx.play_music("mus%d" % realm)

func _spawn_objects() -> void:
	var start := Vector2.ZERO
	var house_i := 0
	for o in level.objects:
		var ch: String = o.ch
		var pos: Vector2 = o.pos
		var id := "%d_%d" % [o.cell.x, o.cell.y]
		match ch:
			"P":
				start = pos
			"N":
				npc = Node2D.new()
				npc.set_script(load("res://scripts/npc.gd"))
				npc.lines = level.data.npc.lines
				npc.label = level.data.npc.name
				npc.position = pos
				world.add_child(npc)
				_solid(pos, 16)
				_light(pos + Vector2(24, -58), 110, Color(1.0, 0.7, 0.32, 0.6))
			"I":
				hint_spots.append({"pos": pos, "text": level.hints.get(id.replace("_", ","), "")})
				_prop(["inverno", 12, 0.42, 12, null, 0.0], pos)
			"S":
				var s := _prop(Sheets.PROPS.S[0], pos)
				statues.append({"node": s, "id": id, "pos": pos})
			"K":
				var opened: bool = Game.save.chests.has(id)
				var k := _prop(["baus", 3 if opened else 2, 0.42, 20, [Vector2(0, -24), 80, Color(1.0, 0.82, 0.4, 0.4)], 0.0], pos)
				chests.append({"node": k, "id": id, "open": opened, "pos": pos})
			"H":
				_prop(Sheets.HOUSES[house_i % Sheets.HOUSES.size()], pos)
				house_i += 1
			"c", "s", "h":
				var kind := {"c": "chaser", "s": "shooter", "h": "shield"}[ch] as String
				var pool: Array = {"c": CHASERS, "s": SHOOTERS, "h": SHIELDS}[ch]
				_enemy(kind, pool[randi() % pool.size()], pos)
			"B":
				if not Game.save.boss:
					boss = _enemy("boss", 0, pos)
			"A", "F", "V":
				var s2 := Node2D.new()
				s2.set_script(load("res://scripts/seal.gd"))
				s2.hero = "AFV".find(ch)
				s2.position = pos
				s2.z_index = -3
				add_child(s2)
				seals.append(s2)
			_:
				# Enfeite: a célula decide a variação, o tamanho e o lado, então o cenário é sempre igual.
				var h := hash(o.cell)
				var opts: Array = Sheets.PROPS[ch]
				var free: bool = "TtRodkzej".contains(ch)
				var jitter := Vector2(h / 7 % 17 - 8, h / 131 % 13 - 6) if free else Vector2.ZERO
				_prop(opts[h % opts.size()], pos + jitter, 0.9 + (h / 13 % 25) / 100.0 if free else 1.0, free and h / 5 % 2 == 0)
	# Portas: cada selo liga-se à porta mais próxima.
	for d in level.doors:
		if Game.save.doors.has(d.id):
			level.open_door(d)
			continue
		var wall := Sprite2D.new()
		wall.texture = Sheets.atlas("magia", 8)
		var c := level.door_center(d)
		var w: float = d.cells.size() * level.cell
		wall.position = c + Vector2(0, 30)
		wall.offset = Vector2(0, -100)
		wall.scale = Vector2(w / 200.0, 0.9)
		world.add_child(wall)
		door_walls[d.id] = wall
	for s in seals:
		var best: Dictionary = {}
		var bd := 1e9
		for d in level.doors:
			var dd: float = s.position.distance_to(level.door_center(d))
			if dd < bd:
				bd = dd
				best = d
		s.door = best
	# Trio
	player = Player.new()
	player.main = self
	var cp: String = Game.save.checkpoint
	player.position = start
	for st in statues:
		if st.id == cp:
			player.position = st.pos + Vector2(0, 60)
	player.hero = int(Game.save.get("hero", 0))
	world.add_child(player)

# Cria um objeto do cenário: desenho, sombra no chão, luz e colisão (formato em Sheets.PROPS).
func _prop(d: Array, pos: Vector2, k := 1.0, flip := false) -> Sprite2D:
	var spr := Sprite2D.new()
	spr.texture = Sheets.atlas(d[0], d[1])
	spr.scale = Vector2.ONE * d[2] * k
	spr.offset = Sheets.base_offset(d[0])
	spr.flip_h = flip
	spr.position = pos + Vector2(0, 14)
	if d[5] > 0.0:
		spr.material = Fx.sway(d[5])
	world.add_child(spr)
	var sh := Sprite2D.new()
	sh.texture = spr.texture
	sh.offset = spr.offset
	sh.flip_h = flip
	sh.position = spr.position + Vector2(0, -3)
	cast_shadow(sh, spr.scale.x)
	shadows.add_child(sh)
	if d[4] != null:
		var lp: Vector2 = d[4][0]
		_light(spr.position + Vector2(-lp.x if flip else lp.x, lp.y), d[4][1], d[4][2])
	if d[3] is Vector2:
		var b := StaticBody2D.new()
		b.collision_layer = 1
		b.collision_mask = 0
		b.position = pos + Vector2(0, 14 - d[3].y / 2.0)
		var cs := CollisionShape2D.new()
		var rc := RectangleShape2D.new()
		rc.size = d[3]
		cs.shape = rc
		b.add_child(cs)
		add_child(b)
	elif d[3] > 0:
		_solid(pos + Vector2(0, 6), d[3])
	return spr

# Sombra projetada: o próprio desenho, escuro e deitado para a direita.
static func cast_shadow(sh: Sprite2D, s: float) -> void:
	sh.scale = Vector2(s, s * 0.42)
	sh.skew = 0.95
	sh.modulate = Color(0.10, 0.16, 0.38, 0.30)

func _light(pos: Vector2, r: float, col: Color) -> void:
	var l := Fx.light(col, r)
	l.set_script(load("res://scripts/luzinha.gd"))
	l.position = pos
	lights.add_child(l)

func _solid(pos: Vector2, r: float) -> void:
	var b := StaticBody2D.new()
	b.collision_layer = 1
	b.collision_mask = 0
	b.position = pos
	var cs := CollisionShape2D.new()
	var sh := CircleShape2D.new()
	sh.radius = r
	cs.shape = sh
	b.add_child(cs)
	add_child(b)

func _enemy(kind: String, sp: int, pos: Vector2) -> Enemy:
	var e := Enemy.new()
	e.main = self
	e.setup(kind, sp)
	e.position = pos
	world.add_child(e)
	return e

func _add_snow() -> void:
	var p := CPUParticles2D.new()
	p.amount = 110
	p.texture = load("res://assets/terreno/luz.webp")
	p.lifetime = 6.0
	p.preprocess = 6.0
	p.emission_shape = CPUParticles2D.EMISSION_SHAPE_RECTANGLE
	p.emission_rect_extents = Vector2(900, 20)
	p.position = Vector2(0, -620)
	p.direction = Vector2(0.2, 1)
	p.spread = 15
	p.gravity = Vector2(0, 30)
	p.initial_velocity_min = 40
	p.initial_velocity_max = 80
	p.scale_amount_min = 0.05
	p.scale_amount_max = 0.13
	p.color = Color(1, 1, 1, 0.75)
	p.z_index = 15
	cam.add_child(p)

# Clima da tela: sol quente entrando pelo alto à esquerda e cantos azulados.
func _add_mood() -> void:
	var cl := CanvasLayer.new()
	cl.layer = 2
	add_child(cl)
	for spec in [[Vector2(0.5, 0.48), 0.86, [Color(0.08, 0.14, 0.36, 0.0), Color(0.08, 0.14, 0.36, 0.0), Color(0.08, 0.14, 0.36, 0.34)], false], [Vector2(0.0, 0.0), 1.0, [Color(1.0, 0.72, 0.42, 0.20), Color(1.0, 0.72, 0.42, 0.06), Color(1.0, 0.72, 0.42, 0.0)], true]]:
		var g := Gradient.new()
		g.offsets = PackedFloat32Array([0.0, 0.55, 1.0])
		g.colors = PackedColorArray(spec[2])
		var t := GradientTexture2D.new()
		t.width = 256
		t.height = 256
		t.fill = GradientTexture2D.FILL_RADIAL
		t.fill_from = spec[0]
		t.fill_to = spec[0] + Vector2(spec[1] * 0.75, 0.0)
		t.gradient = g
		var r := TextureRect.new()
		r.texture = t
		r.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		r.set_anchors_preset(Control.PRESET_FULL_RECT)
		r.mouse_filter = Control.MOUSE_FILTER_IGNORE
		if spec[3]:
			r.material = Fx.add_material()
		cl.add_child(r)

# --- Laço ---
func _process(delta: float) -> void:
	var vp := get_viewport_rect().size
	var z: float = min(vp.x, vp.y) / 760.0
	cam.zoom = Vector2(z, z)
	cam.global_position = player.global_position + Vector2(0, -40)
	if quake > 0:
		quake = max(0.0, quake - delta * 30.0)
		cam.offset = Vector2(randf_range(-quake, quake), randf_range(-quake, quake))
	else:
		cam.offset = Vector2.ZERO
	if paused_game:
		return
	play_time += delta
	_seals_tick()
	_spots_tick(delta)
	_music_tick()

func _seals_tick() -> void:
	for s in seals:
		var on: bool = player.hero == s.hero and player.air.is_empty() and player.global_position.distance_to(s.position) < 48
		if echoes.has(s.hero) and echoes[s.hero].position.distance_to(s.position) < 10:
			on = true
		if on and not s.active:
			Sfx.play("fxseal", -6.0)
		s.active = on
	for d in level.doors:
		if d.open:
			continue
		var group := seals.filter(func(s): return s.door == d)
		if group.size() > 0 and group.all(func(s): return s.active):
			level.open_door(d)
			Game.save.doors.append(d.id)
			Game.write_save()
			var wall: Sprite2D = door_walls.get(d.id)
			if wall:
				var tw := create_tween()
				tw.tween_property(wall, "modulate:a", 0.0, 0.6)
				tw.tween_callback(wall.queue_free)
			ring(level.door_center(d), 160, Color("bfefff"))
			toast("A porta de gelo se abriu! Os ecos voltaram para o grupo.")
			Sfx.play("fxlevel", -4.0)
			for h in echoes.keys():
				echoes[h].queue_free()
			echoes.clear()

func _spots_tick(delta: float) -> void:
	var pp := player.global_position
	for st in statues:
		if pp.distance_to(st.pos) < 75:
			if Game.save.checkpoint != st.id or player.hp < Player.MAX_HP:
				Game.save.checkpoint = st.id
				Game.save.hero = player.hero
				Game.write_save()
				player.heal_full()
				ring(st.pos, 120, Color("ffe27a"))
				pop(st.pos + Vector2(0, -140), "Progresso salvo · vida cheia", Color("ffe27a"))
				Sfx.play("fxlevel", -8.0)
	for k in chests:
		if not k.open and pp.distance_to(k.pos) < 70:
			k.open = true
			k.node.texture = Sheets.atlas("baus", 3)
			burst(k.pos + Vector2(0, -40), Color("ffd76a"), Vector2.UP, 14, 0.9)
			var g := 25 + randi() % 20
			Game.save.gold += g
			Game.save.chests.append(k.id)
			Game.write_save()
			pop(k.pos + Vector2(0, -120), "+%d ouro" % g, Color("ffd76a"))
			Sfx.play("fxcoin", -4.0)
			hud.refresh()
	var hint := ""
	for h in hint_spots:
		if pp.distance_to(h.pos) < 130:
			hint = h.text
	if npc and pp.distance_to(npc.position) < 150:
		npc_t -= delta
		if npc_t <= 0:
			npc_t = 4.5
			npc_line = (npc_line + 1) % npc.lines.size() if npc.talked else 0
			npc.talked = true
		hint = npc.lines[npc_line]
	else:
		npc_t = 0
	hud.set_dialog(hint)

func _music_tick() -> void:
	if boss and is_instance_valid(boss) and boss.aggro and not boss.dead:
		Sfx.play_music("musboss")
		return
	var fight := false
	for e in get_tree().get_nodes_in_group("enemy"):
		if e.aggro and e.global_position.distance_to(player.global_position) < 520:
			fight = true
	Sfx.play_music("musfight" if fight else "mus%d" % realm)

# --- Serviços usados pelo trio e pelos inimigos ---
func spawn_power(pos: Vector2, hero: int, act: int, s: float, rot: float, dur: float) -> void:
	if top_fx.get_child_count() > 40:
		return
	var f := Sprite2D.new()
	f.set_script(load("res://scripts/fx_power.gd"))
	f.hero = hero
	f.act = act
	f.dur = dur
	f.position = pos
	f.rotation = rot if act != 4 and act != 2 else 0.0
	f.scale = Vector2(s, s)
	top_fx.add_child(f)

func ring(pos: Vector2, r: float, col: Color) -> void:
	var n := Node2D.new()
	n.set_script(load("res://scripts/fx_ring.gd"))
	n.r = r
	n.col = col
	n.position = pos
	ground_fx.add_child(n)

func pop(pos: Vector2, text: String, col: Color, size := 22) -> void:
	var n := Node2D.new()
	n.set_script(load("res://scripts/fx_pop.gd"))
	n.text = text
	n.col = col
	n.size = size
	n.position = pos
	top_fx.add_child(n)

func hit_fx(pos: Vector2, el: int, dirv := Vector2.ZERO, force := 1.0) -> void:
	if el >= 0:
		spawn_power(pos + Vector2(0, -50), el, 4, 0.55 * force, randf() * TAU, 0.3)
		burst(pos + Vector2(0, -50), Game.HERO_COLORS[el], dirv, int(9 * force), force)

func burst(pos: Vector2, col: Color, dirv := Vector2.ZERO, count := 10, force := 1.0, star := true) -> void:
	if top_fx.get_child_count() > 70:
		return
	var n := Node2D.new()
	n.set_script(load("res://scripts/fx_burst.gd"))
	n.col = col
	n.dirv = dirv
	n.count = count
	n.force = force
	n.star = star
	n.position = pos
	top_fx.add_child(n)

func slash_fx(pos: Vector2, col: Color, a: float, side: float) -> void:
	var n := Node2D.new()
	n.set_script(load("res://scripts/fx_slash.gd"))
	n.col = col
	n.a = a
	n.side = side
	n.position = pos
	top_fx.add_child(n)

# Pausa curtíssima no impacto: dá peso aos golpes fortes.
func hitstop(ms: int) -> void:
	if Engine.time_scale < 1.0 or DisplayServer.get_name() == "headless":
		return
	Engine.time_scale = 0.06
	await get_tree().create_timer(ms / 1000.0, true, false, true).timeout
	Engine.time_scale = 1.0

func shoot(pos: Vector2, dirv: Vector2, spd: float, dmg: int) -> void:
	var p := Node2D.new()
	p.set_script(load("res://scripts/projectile.gd"))
	p.main = self
	p.vel = dirv.normalized() * spd
	p.dmg = dmg
	p.position = pos
	p.add_to_group("shot")
	top_fx.add_child(p)

func clear_shots_near(o: Vector2, r: float) -> void:
	for s in get_tree().get_nodes_in_group("shot"):
		if (s.position + Vector2(0, 40)).distance_to(o) < r:
			s.queue_free()

func clear_shots_cone(o: Vector2, a: Vector2, r: float, half: float) -> void:
	for s in get_tree().get_nodes_in_group("shot"):
		var d: Vector2 = s.position + Vector2(0, 40) - o
		if d.length() < r and abs(a.angle_to(d)) < half:
			s.queue_free()

func add_ember(pos: Vector2, life: float) -> void:
	var e := Node2D.new()
	e.set_script(load("res://scripts/ember.gd"))
	e.main = self
	e.life = life
	e.position = pos
	ground_fx.add_child(e)

func shake(n: float) -> void:
	quake = max(quake, n)

func buzz(ms: int) -> void:
	if Game.touch_mode:
		Input.vibrate_handheld(ms)

func toast(text: String) -> void:
	hud.toast(text)

# Troca de herói: se o herói anterior estava num selo da sua cor, ele fica como eco.
func on_switch(old: int, new: int) -> void:
	if echoes.has(new):
		echoes[new].queue_free()
		echoes.erase(new)
	for s in seals:
		if s.hero == old and player.global_position.distance_to(s.position) < 48 and not s.door.get("open", true):
			var e := Node2D.new()
			e.set_script(load("res://scripts/echo.gd"))
			e.hero = old
			e.position = s.position
			world.add_child(e)
			echoes[old] = e
			if not echo_tip:
				echo_tip = true
				toast("%s ficou no selo como eco. Leve %s ao outro selo." % [Game.HERO_NAMES[old], Game.HERO_NAMES[new]])
			break

func on_player_dead() -> void:
	paused_game = true
	hud.toast("Os heróis desmaiaram… voltando à última estátua.")
	await get_tree().create_timer(1.6).timeout
	var cp: String = Game.save.checkpoint
	var pos: Vector2 = player.last_safe
	for st in statues:
		if st.id == cp:
			pos = st.pos + Vector2(0, 60)
	if cp == "":
		for o in level.objects:
			if o.ch == "P":
				pos = o.pos
	player.global_position = pos
	player.velocity = Vector2.ZERO
	player.last_safe = pos
	player.heal_full()
	for h in echoes.keys():
		echoes[h].queue_free()
	echoes.clear()
	for s in get_tree().get_nodes_in_group("shot"):
		s.queue_free()
	paused_game = false

func on_enemy_dead(e: Enemy, _fell: bool) -> void:
	Sfx.play("fxhit1", -6.0)
	burst(e.global_position + Vector2(0, -45), Color("e8f6ff"), Vector2.ZERO, 18, 1.25)
	ring(e.global_position, 80, Color("e8f6ff"))
	if e.kind == "boss":
		hitstop(220)
		Game.save.boss = true
		Game.write_save()
		shake(14)
		ring(e.global_position, 260, Color.WHITE)
		pop(e.global_position + Vector2(0, -200), "Lobo da Geada derrotado!", Color("ffe27a"), 30)
		Sfx.play_music("muscamp")
		won = true
		await get_tree().create_timer(2.0).timeout
		hud.victory()

func on_boss_awake(_e: Enemy) -> void:
	toast("O Lobo da Geada! Saia da faixa vermelha e contra-ataque quando ele cansar.")

func on_boss_phase2(e: Enemy) -> void:
	Sfx.play("fxroar", -2.0)
	shake(12)
	toast("Fase 2: o lobo chamou filhotes e se cobriu de gelo. Só Faísca racha a armadura!")
	for j in [-1, 1]:
		_enemy("chaser", 24, e.global_position + Vector2(j * 150, 60)).aggro = true
