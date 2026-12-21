# O trio: um corpo, três heróis. Movimento, golpes com mira, esquiva e o dom de cada herói.
# Golpe: toque = corte; 3 seguidos = finalizador; segurar 0,7 s e soltar = golpe carregado.
# Dom (E / botão da estrela): Aqua desliza (Maré), Faísca salta abismos curtos, Vento plana sobre abismos longos.
# Passivo: Aqua anda sobre a água.
class_name Player
extends CharacterBody2D

signal hp_changed
signal hero_changed

const SPEED := 235.0
const MAX_HP := 10
const CHARGE_T := 0.7
const SKILL_CD := [1.1, 0.9, 1.3]
const SKILL_NAMES := ["Maré", "Salto", "Planar"]
const FINISHERS := ["Lança de gelo", "Explosão", "Tornado"]
const CHARGED := ["Prisão de gelo", "Rastro de fogo", "Vórtice"]

var main: Node
var hero := 0
var dir := 0
var hp := MAX_HP
var walk_t := 0.0
var aim := Vector2.DOWN
var move_input := Vector2.ZERO
var touch_joy := Vector2.ZERO
var touch_aim := Vector2.ZERO
var last_mouse := -9.0
var invuln := 0.0
var dodge_t := 0.0
var dodge_cd := 0.0
var skill_cd := [0.0, 0.0, 0.0]
var air := {}          # salto/planar/maré em andamento: {kind, t, d, from, to, h}
var swing := {}        # animação de golpe: {act, t, d}
var attack_cd := 0.0
var chain_n := 0
var last_attack := -9.0
var holding := false
var hold_start := 0.0
var last_safe := Vector2.ZERO
var clock := 0.0
var frozen_input := false
var body: Sprite2D
var shadow: Sprite2D
var used := {"finisher": false, "charged": false, "skill": false}

func _ready() -> void:
	collision_layer = 1 << 3
	_set_mask()
	var cs := CollisionShape2D.new()
	var sh := CircleShape2D.new()
	sh.radius = 16
	cs.shape = sh
	add_child(cs)
	shadow = Sprite2D.new()
	shadow.region_enabled = true
	shadow.z_index = -6
	add_child(shadow)
	body = Sprite2D.new()
	body.texture = Sheets.tex("heroes")
	body.region_enabled = true
	body.scale = Vector2(0.78, 0.78)
	body.offset = Vector2(0, -62)
	add_child(body)
	_update_sprite()  # já mostra o herói atrás do menu de título (jogo pausado)
	last_safe = position

func _set_mask() -> void:
	# 1 rocha, 2 água, 3 abismo, 5 inimigos
	var m := 1 | 4 | 16
	if hero != 0:
		m |= 2
	if not air.is_empty() and air.kind != "slide":
		m = 1
	if dodge_t > 0:
		m &= ~16
	collision_mask = m

func _unhandled_input(e: InputEvent) -> void:
	if e is InputEventMouseMotion and not Game.touch_mode:
		last_mouse = clock

func _physics_process(delta: float) -> void:
	clock += delta
	invuln = max(0.0, invuln - delta)
	dodge_cd = max(0.0, dodge_cd - delta)
	attack_cd = max(0.0, attack_cd - delta)
	for i in 3:
		skill_cd[i] = max(0.0, skill_cd[i] - delta)
	if not swing.is_empty():
		swing.t += delta
		if swing.t >= swing.d:
			swing = {}
	if main.paused_game:
		return
	_read_input()
	if not air.is_empty():
		_air_step(delta)
	elif dodge_t > 0:
		dodge_t -= delta
		velocity = aim_move() * 820.0
		move_and_slide()
		if dodge_t <= 0:
			_set_mask()
	else:
		var target := move_input * SPEED * (0.55 if holding and held() > 0.2 else 1.0)
		var slip: bool = main.level.type_at(position) == Level.T.ICE
		velocity = velocity.lerp(target, 1.0 - exp(-delta * (4.0 if slip else 18.0)))
		move_and_slide()
		if main.level.standable(position, hero) and main.level.type_at(position) != Level.T.WATER:
			last_safe = position
		elif main.level.standable(position, hero):
			pass
	# Direção do sprite
	if not swing.is_empty() or holding:
		dir = Sheets.dir_of(aim)
	elif velocity.length() > 30:
		dir = Sheets.dir_of(velocity)
	if velocity.length() > 60 and air.is_empty() and main.level.type_at(position) == Level.T.SNOW:
		main.trail.step(global_position, velocity)
	walk_t = walk_t + delta * 12.0 if velocity.length() > 30 and air.is_empty() else 0.0
	_update_sprite()
	queue_redraw()

func _read_input() -> void:
	if frozen_input:
		move_input = Vector2.ZERO
		return
	var v := Input.get_vector("left", "right", "up", "down")
	if touch_joy.length() > 0.15:
		v = touch_joy
	move_input = v.limit_length(1.0)
	# Mira: analógico direito > mouse > toque > movimento
	var rs := Vector2(Input.get_joy_axis(0, JOY_AXIS_RIGHT_X), Input.get_joy_axis(0, JOY_AXIS_RIGHT_Y))
	if rs.length() > 0.35:
		aim = rs.normalized()
	elif clock - last_mouse < 2.0 and not Game.touch_mode:
		var m := get_global_mouse_position() - global_position
		if m.length() > 8:
			aim = m.normalized()
	elif move_input.length() > 0.2:
		aim = move_input.normalized()
	if Input.is_action_just_pressed("attack"):
		attack_press()
	if Input.is_action_just_released("attack"):
		attack_release()
	if Input.is_action_just_pressed("dodge"):
		dodge()
	if Input.is_action_just_pressed("skill"):
		use_skill()
	for i in 3:
		if Input.is_action_just_pressed("hero%d" % (i + 1)):
			switch_to(i)
	if Input.is_action_just_pressed("next_hero"):
		switch_to((hero + 1) % 3)
	if Input.is_action_just_pressed("prev_hero"):
		switch_to((hero + 2) % 3)

func aim_move() -> Vector2:
	return move_input.normalized() if move_input.length() > 0.2 else aim

# Ajuda de mira: puxa para o inimigo mais próximo dentro de um cone (bem mais larga no toque).
func assisted_aim() -> Vector2:
	var best: Node2D = null
	var bd := 1e9
	var cone := 1.2 if Game.touch_mode else 0.6
	for e in get_tree().get_nodes_in_group("enemy"):
		var d: Vector2 = e.global_position - global_position
		if d.length() < 300 and abs(aim.angle_to(d)) < cone and d.length() < bd:
			bd = d.length()
			best = e
	if best:
		return (best.global_position - global_position).normalized()
	return aim

func held() -> float:
	return (Time.get_ticks_msec() / 1000.0 - hold_start) if holding else 0.0

# --- Golpes ---
func attack_press() -> void:
	if main.paused_game or not air.is_empty():
		return
	holding = true
	hold_start = Time.get_ticks_msec() / 1000.0
	if attack_cd > 0:
		return
	aim = assisted_aim()
	chain_n = chain_n + 1 if clock - last_attack < 0.85 else 0
	last_attack = clock
	if chain_n % 3 == 2:
		finisher()
	else:
		slash(chain_n % 2)

func attack_release() -> void:
	if not holding:
		return
	var t := held()
	holding = false
	if t >= CHARGE_T and not main.paused_game and air.is_empty():
		charged()

func slash(k: int) -> void:
	attack_cd = 0.3
	swing = {"act": k, "t": 0.0, "d": 0.26}
	var a := aim
	main.spawn_power(global_position + a * 60 + Vector2(0, -36), hero, k, 0.85, a.angle(), 0.3)
	main.slash_fx(global_position + Vector2(0, -34), Game.HERO_COLORS[hero], a.angle(), 1.0 if k == 0 else -1.0)
	velocity += a * 130.0
	Sfx.play(["fxaqua", "fxfaisca", "fxvento"][hero], -8.0)
	for e in enemies_in_arc(a, 130.0, 1.15):
		e.take_hit(dmg(1.0), hero, global_position, _status())

func _status() -> Dictionary:
	match hero:
		0: return {"slow": 2.5}
		1: return {"burn": 2.5}
	return {"push": 75.0}

func dmg(mult: float) -> float:
	return Game.HERO_DAMAGE[hero] * mult

func finisher() -> void:
	attack_cd = 0.48
	chain_n = 0
	used.finisher = true
	swing = {"act": 2, "t": 0.0, "d": 0.4}
	var a := aim
	match hero:
		0:
			for k in range(1, 5):
				main.spawn_power(global_position + a * (k * 78), 0, 4, 0.9, 0.0, 0.25 + k * 0.05)
			for e in enemies_in_line(a, 340.0, 46.0):
				e.take_hit(dmg(1.7), 0, global_position, {"slow": 3.5})
		1:
			var o := global_position + a * 115
			main.spawn_power(o + Vector2(0, -30), 1, 2, 1.25, 0.0, 0.5)
			main.ring(o, 120, Game.HERO_COLORS[1])
			main.shake(7)
			for e in enemies_near(o, 125):
				e.take_hit(dmg(1.9), 1, o, {"burn": 3.5})
		2:
			main.spawn_power(global_position + a * 120 + Vector2(0, -30), 2, 2, 1.15, a.angle(), 0.45)
			main.clear_shots_cone(global_position, a, 300, 0.65)
			for e in enemies_in_arc(a, 300.0, 0.65):
				e.take_hit(dmg(1.6), 2, global_position, {"push": 150.0})
	main.hitstop(70)
	main.pop(global_position + Vector2(0, -150), FINISHERS[hero] + "!", Game.HERO_COLORS[hero])
	Sfx.play("fxcombo", -5.0)

func charged() -> void:
	attack_cd = 0.75
	used.charged = true
	swing = {"act": 2, "t": 0.0, "d": 0.42}
	var a := aim
	match hero:
		0:
			main.ring(global_position, 190, Game.HERO_COLORS[0])
			main.spawn_power(global_position + Vector2(0, -40), 0, 2, 1.45, 0.0, 0.6)
			for e in enemies_near(global_position, 195):
				e.take_hit(dmg(2.0), 0, global_position, {"freeze": 2.2, "slow": 3.0})
		1:
			for k in range(1, 4):
				var o := global_position + a * (k * 100)
				main.ring(o, 92, Game.HERO_COLORS[1])
				main.spawn_power(o + Vector2(0, -30), 1, 2, 0.95, 0.0, 0.45 + k * 0.08)
				main.add_ember(o, 3.0)
				for e in enemies_near(o, 96):
					e.take_hit(dmg(1.6), 1, o, {"burn": 3.0})
			main.shake(8)
		2:
			main.ring(global_position, 260, Game.HERO_COLORS[2])
			main.spawn_power(global_position + Vector2(0, -40), 2, 2, 1.55, 0.0, 0.6)
			main.clear_shots_near(global_position, 260)
			for e in enemies_near(global_position, 265):
				e.take_hit(dmg(1.8), 2, global_position, {"pull": 70.0})
	main.hitstop(90)
	main.burst(global_position + a * 40 + Vector2(0, -40), Game.HERO_COLORS[hero], Vector2.ZERO, 18, 1.4)
	main.pop(global_position + Vector2(0, -150), CHARGED[hero] + "!", Game.HERO_COLORS[hero])
	Sfx.play("fxtrinity", -4.0)
	main.buzz(60)

func enemies_near(o: Vector2, r: float) -> Array:
	return get_tree().get_nodes_in_group("enemy").filter(func(e): return e.global_position.distance_to(o) < r + e.radius)

func enemies_in_arc(a: Vector2, r: float, half: float) -> Array:
	return get_tree().get_nodes_in_group("enemy").filter(func(e):
		var d: Vector2 = e.global_position - global_position
		return d.length() < r + e.radius and (d.length() < e.radius + 20 or abs(a.angle_to(d)) < half))

func enemies_in_line(a: Vector2, length: float, half_w: float) -> Array:
	return get_tree().get_nodes_in_group("enemy").filter(func(e):
		var d: Vector2 = e.global_position - global_position
		var along := d.dot(a)
		var side: float = abs(d.cross(a))
		return along > -20 and along < length and side < half_w + e.radius * 0.6)

# --- Esquiva e dons ---
func dodge() -> void:
	if main.paused_game or dodge_cd > 0 or not air.is_empty():
		return
	dodge_t = 0.22
	dodge_cd = 0.55
	invuln = max(invuln, 0.32)
	swing = {"act": 3, "t": 0.0, "d": 0.3}
	main.spawn_power(global_position + Vector2(0, -40), hero, 3, 1.0, aim_move().angle(), 0.32)
	Sfx.play("fxdodge", -8.0)
	_set_mask()

func use_skill() -> void:
	if main.paused_game or skill_cd[hero] > 0 or not air.is_empty():
		return
	used.skill = true
	skill_cd[hero] = SKILL_CD[hero]
	var a := aim_move()
	aim = a
	match hero:
		0:
			air = {"kind": "slide", "t": 0.0, "d": 0.3, "from": global_position, "to": global_position + a * 230, "h": 0.0}
			invuln = max(invuln, 0.4)
			Sfx.play("fxaqua", -4.0)
		1:
			air = {"kind": "leap", "t": 0.0, "d": 0.46, "from": global_position, "to": global_position + a * 205, "h": 70.0}
			Sfx.play("fxfaisca", -5.0)
		2:
			air = {"kind": "glide", "t": 0.0, "d": 0.78, "from": global_position, "to": global_position + a * 410, "h": 34.0}
			Sfx.play("fxvento", -4.0)
	swing = {"act": 2 if hero != 0 else 3, "t": 0.0, "d": air.d}
	_set_mask()

func _air_step(delta: float) -> void:
	air.t += delta
	var k: float = min(1.0, air.t / air.d)
	var want: Vector2 = air.from.lerp(air.to, k)
	var col := move_and_collide(want - global_position)
	if col and air.kind != "slide":
		air.to = global_position
	if air.kind == "slide":
		for e in enemies_near(global_position, 40):
			e.take_hit(dmg(0.8), 0, global_position, {"slow": 2.5, "push": 60.0})
	if air.kind == "glide" and randf() < 0.5:
		main.spawn_power(global_position + Vector2(0, -20), 2, 3, 0.6, aim.angle(), 0.3)
	body.position.y = -sin(k * PI) * air.h
	if k >= 1.0:
		var kind: String = air.kind
		air = {}
		body.position.y = 0
		_set_mask()
		if kind == "leap":
			main.ring(global_position, 90, Game.HERO_COLORS[1])
			main.spawn_power(global_position + Vector2(0, -20), 1, 4, 1.0, 0.0, 0.35)
			main.shake(4)
			for e in enemies_near(global_position, 92):
				e.take_hit(dmg(1.2), 1, global_position, {"burn": 2.0})
		if not main.level.standable(global_position, hero):
			fall()

func fall() -> void:
	main.pop(global_position + Vector2(0, -120), "Caiu!", Color("ff8a7a"))
	global_position = last_safe
	velocity = Vector2.ZERO
	hurt(1, global_position, true)

# --- Troca de herói e ecos ---
func switch_to(i: int) -> void:
	if i == hero or main.paused_game or not air.is_empty():
		return
	if main.level.type_at(global_position) == Level.T.WATER and i != 0:
		main.toast("Só a Aqua fica sobre a água. Saia do rio antes de trocar.")
		return
	main.on_switch(hero, i)
	hero = i
	holding = false
	chain_n = 0
	Sfx.play("fxui", -6.0)
	_set_mask()
	hero_changed.emit()

func hurt(n: int, from: Vector2, ignore_invuln := false) -> void:
	if (invuln > 0 or dodge_t > 0 or (not air.is_empty() and air.kind != "slide")) and not ignore_invuln:
		return
	hp -= n
	invuln = 0.9
	var push := (global_position - from)
	if push.length() > 1:
		velocity = push.normalized() * 380
	main.shake(5)
	main.buzz(80)
	Sfx.play("fxhurt", -6.0)
	hp_changed.emit()
	if hp <= 0:
		main.on_player_dead()

func heal_full() -> void:
	hp = MAX_HP
	hp_changed.emit()

# --- Desenho ---
func _update_sprite() -> void:
	modulate.a = 0.5 if invuln > 0 and int(clock * 20) % 2 == 0 else 1.0
	if not swing.is_empty():
		var f := int(swing.t / swing.d * 5.0)
		body.texture = Sheets.tex("strikes")
		body.region_rect = Sheets.strike_region(hero, dir, swing.act, f)
		body.scale = Vector2(1.07, 1.07)
		body.offset = Vector2(0, -60)
	else:
		var poses := [0, 1, 2, 1, 0, 3, 4, 3]
		body.texture = Sheets.tex("heroes")
		body.region_rect = Sheets.hero_region(hero, dir, poses[int(walk_t) % 8] if walk_t > 0 else 0)
		body.scale = Vector2(0.78, 0.78)
		body.offset = Vector2(0, -62)
	shadow.texture = body.texture
	shadow.region_rect = body.region_rect
	shadow.offset = body.offset
	main.cast_shadow(shadow, body.scale.x)
	shadow.position = Vector2(-body.position.y * 0.6, 0)

func _draw() -> void:
	var lift: float = -body.position.y
	draw_set_transform(Vector2.ZERO, 0.0, Vector2(1.0, 0.42))
	draw_circle(Vector2.ZERO, 26.0 - lift * 0.12, Color(0, 0, 0, 0.28))
	draw_set_transform(Vector2.ZERO)
	var h := held()
	if holding and h > 0.15:
		var k: float = min(1.0, (h - 0.15) / (CHARGE_T - 0.15))
		var full := k >= 1.0
		var c: Color = Color.WHITE if full else Game.HERO_COLORS[hero]
		c.a = 0.9 if not full or int(clock * 16) % 2 == 0 else 0.5
		draw_set_transform(Vector2.ZERO, 0.0, Vector2(1.0, 0.62))
		draw_arc(Vector2.ZERO, 58, -PI / 2, -PI / 2 + k * TAU, 48, c, 6.0 if full else 4.0)
		draw_set_transform(Vector2.ZERO)
	# Mira (seta discreta no chão)
	if Game.touch_mode or holding:
		var tip := aim * 70
		draw_line(aim * 40, tip, Color(1, 1, 1, 0.35), 4)
