# Inimigos: caçador (investida), atirador (projéteis), escudeiro (bloqueia de frente) e o guardião (Lobo da Geada).
# Elementos: fraqueza ×1,5 e resistência ×0,6 por espécie. Dois elementos no mesmo alvo em 3 s causam reação:
# Aqua+Faísca = Vapor (dano em área), Aqua+Vento = Nevasca (congela), Faísca+Vento = Tornado de fogo (queima em área).
class_name Enemy
extends CharacterBody2D

var main: Node
var kind := "chaser"
var sp := 0
var hp := 14.0
var max_hp := 14.0
var radius := 30.0
var speed := 92.0
var state := "idle"
var st := 0.0           # tempo no estado
var cd := 1.0
var aggro := false
var slow_t := 0.0
var burn_t := 0.0
var freeze_t := 0.0
var tag := -1
var tag_t := -9.0
var flash := 0.0
var facing := Vector2.DOWN
var lunge_dir := Vector2.ZERO
var guard_down := 0.0
var clock := 0.0
var dead := false
var sprite: Sprite2D
var ground: Node2D
var shadow: Sprite2D
var flash_mat: ShaderMaterial
var base_scale := 1.0
var punch := 0.0
# Guardião
var phase := 1
var armor := 0
var tired := 0.0
var stun := 0.0
var pattern := 0

func setup(k: String, species: int) -> void:
	kind = k
	sp = species
	match kind:
		"chaser": hp = 16; speed = 105
		"shooter": hp = 11; speed = 80
		"shield": hp = 26; speed = 62; radius = 34
		"boss": hp = 170; speed = 70; radius = 58
	max_hp = hp

func _ready() -> void:
	add_to_group("enemy")
	collision_layer = 1 << 4
	collision_mask = 1 | 2 | 4 | 16
	var cs := CollisionShape2D.new()
	var sh := CircleShape2D.new()
	sh.radius = radius * 0.7
	cs.shape = sh
	add_child(cs)
	ground = Node2D.new()
	ground.z_index = -1
	ground.draw.connect(_draw_ground)
	add_child(ground)
	sprite = Sprite2D.new()
	sprite.region_enabled = true
	sprite.show_behind_parent = true
	if kind == "boss":
		sprite.texture = Sheets.tex("beasts")
		sprite.region_rect = Sheets.guardian_region(main.realm)
		sprite.scale = Vector2(0.72, 0.72)
		sprite.offset = Vector2(0, -118)
	else:
		var b := Sheets.beast_region(sp)
		sprite.texture = b[0]
		sprite.region_rect = b[1]
		var s := 0.5 if kind == "shield" else 0.42
		sprite.scale = Vector2(s, s)
		sprite.offset = Vector2(0, -112)
	base_scale = sprite.scale.x
	flash_mat = ShaderMaterial.new()
	flash_mat.shader = load("res://shaders/impacto.gdshader")
	sprite.material = flash_mat
	add_child(sprite)
	shadow = Sprite2D.new()
	shadow.texture = sprite.texture
	shadow.region_enabled = true
	shadow.region_rect = sprite.region_rect
	shadow.offset = sprite.offset
	shadow.z_index = -6
	main.cast_shadow(shadow, base_scale)
	add_child(shadow)

func weak() -> int:
	return Game.SPECIES[sp][1] if kind != "boss" else 1

func resist() -> int:
	return Game.SPECIES[sp][2] if kind != "boss" else 0

func _physics_process(delta: float) -> void:
	if dead or main.paused_game:
		return
	clock += delta
	st += delta
	cd -= delta
	flash = max(0.0, flash - delta)
	slow_t = max(0.0, slow_t - delta)
	guard_down = max(0.0, guard_down - delta)
	if burn_t > 0:
		burn_t -= delta
		_damage(delta * 1.3, false)
		if dead:
			return
	var p: Player = main.player
	var to_p := p.global_position - global_position
	var d := to_p.length()
	if not aggro and d < (560.0 if kind == "boss" else 430.0):
		aggro = true
		if kind == "boss":
			main.on_boss_awake(self)
	if freeze_t > 0:
		freeze_t -= delta
		velocity = Vector2.ZERO
	elif aggro:
		if kind == "boss":
			_boss(delta, p, to_p, d)
		else:
			_ai(delta, p, to_p, d)
	_visual(to_p)
	queue_redraw()
	ground.queue_redraw()

func pace() -> float:
	return 0.45 if slow_t > 0 else 1.0

func _go(v: Vector2) -> void:
	velocity = v * pace()
	move_and_slide()

func _ai(_delta: float, p: Player, to_p: Vector2, d: float) -> void:
	var dirv := to_p.normalized() if d > 1 else Vector2.DOWN
	facing = facing.slerp(dirv, 0.08 if kind == "shield" else 0.3)
	match state:
		"idle":
			if kind == "chaser":
				_go(dirv * speed if d > 100 else Vector2.ZERO)
				if d < 130 and cd <= 0:
					_enter("windup")
					lunge_dir = dirv
			elif kind == "shooter":
				var want := 0.0
				if d < 210: want = -1.0
				elif d > 330: want = 1.0
				_go(dirv * speed * want)
				if cd <= 0 and d < 480:
					_enter("windup")
			elif kind == "shield":
				_go(dirv * speed if d > 90 else Vector2.ZERO)
				if d < 120 and cd <= 0:
					_enter("windup")
		"windup":
			velocity = Vector2.ZERO
			if kind == "chaser" and st > 0.55 / pace():
				_enter("lunge")
				Sfx.play("fxhit3", -12.0)
			elif kind == "shooter" and st > 0.45:
				main.shoot(global_position + Vector2(0, -40), dirv, 235.0, 1)
				cd = 2.3
				_enter("idle")
			elif kind == "shield" and st > 0.65 / pace():
				main.ring(global_position, 105, Color("ff6249"))
				main.shake(4)
				if d < 105 + 14:
					p.hurt(1, global_position)
				cd = 1.6
				_enter("idle")
		"lunge":
			_go(lunge_dir * 540.0)
			if d < radius + 22:
				p.hurt(1, global_position)
			if st > 0.32:
				cd = 1.1
				_enter("idle")
	if state == "idle" and d < radius + 10 and kind != "shooter":
		p.hurt(1, global_position)

func _enter(s: String) -> void:
	state = s
	st = 0.0

# --- Guardião: investida com janela de contra-ataque, chuva de gelo; fase 2 com filhotes e armadura de gelo.
func _boss(delta: float, p: Player, to_p: Vector2, d: float) -> void:
	var dirv := to_p.normalized() if d > 1 else Vector2.DOWN
	if phase == 1 and hp <= max_hp / 2.0:
		phase = 2
		armor = 3
		_enter("roar")
		main.on_boss_phase2(self)
		return
	if stun > 0:
		stun -= delta
		velocity = Vector2.ZERO
		if stun <= 0:
			armor = 2
			main.toast("A armadura de gelo voltou. Quebre com Faísca!")
		return
	if tired > 0:
		tired -= delta
		velocity = Vector2.ZERO
		return
	match state:
		"roar":
			velocity = Vector2.ZERO
			if st > 1.2:
				_enter("idle")
		"idle":
			facing = dirv
			_go(dirv * speed if d > 160 else Vector2.ZERO)
			if cd <= 0:
				pattern += 1
				if pattern % 3 == 0:
					_enter("shards_wind")
				else:
					lunge_dir = dirv
					_enter("windup")
		"windup":
			velocity = Vector2.ZERO
			if st > (0.85 if phase == 1 else 0.62):
				_enter("lunge")
				Sfx.play("fxroar", -8.0)
		"lunge":
			_go(lunge_dir * 760.0)
			if d < radius + 26:
				p.hurt(2, global_position)
			if st > 0.55 or get_slide_collision_count() > 0:
				tired = 1.4
				cd = 1.2
				_enter("idle")
				main.pop(global_position + Vector2(0, -210), "Contra-ataque!", Color("9effa8"))
		"shards_wind":
			velocity = Vector2.ZERO
			if st > 0.6:
				var n := 10 if phase == 1 else 14
				for i in n:
					main.shoot(global_position + Vector2(0, -50), Vector2.RIGHT.rotated(TAU * i / n + clock), 210.0, 1)
				cd = 1.4
				_enter("idle")

# --- Dano ---
func take_hit(amount: float, el: int, from: Vector2, status: Dictionary) -> void:
	if dead:
		return
	var react := tag >= 0 and tag != el and clock - tag_t < 3.0 and el >= 0
	# Escudeiro bloqueia golpes de frente, a não ser que a guarda esteja quebrada.
	if kind == "shield" and guard_down <= 0 and not react:
		var from_dir := (from - global_position).normalized()
		if facing.dot(from_dir) > 0.45 and not status.has("freeze"):
			if el == 2 or status.has("pull"):
				guard_down = 2.2
				main.pop(global_position + Vector2(0, -150), "Guarda quebrada!", Game.HERO_COLORS[2])
			else:
				main.pop(global_position + Vector2(0, -150), "Bloqueou!", Color("c8d6ff"))
				Sfx.play("fxseal", -14.0)
				_knock(global_position - from, 25.0)
				return
	if kind == "boss" and armor > 0:
		if el == 1:
			armor -= 1
			main.pop(global_position + Vector2(0, -220), "Gelo rachando… %d" % armor, Game.HERO_COLORS[1])
			if armor <= 0:
				stun = 3.6
				main.pop(global_position + Vector2(0, -240), "Armadura quebrada!", Color.WHITE)
				main.shake(10)
		else:
			main.pop(global_position + Vector2(0, -220), "Gelo! Use Faísca", Color("c8e8ff"))
		return
	var mult := 1.0
	if el == weak(): mult = 1.5
	elif el == resist(): mult = 0.6
	if kind == "boss":
		if tired > 0: mult *= 1.3
		if stun > 0: mult *= 1.5
	if react:
		_reaction(tag, el)
	_damage(amount * mult, true)
	var strong := mult > 1.2
	main.pop(global_position + Vector2(randf_range(-26, 26), -118 if kind != "boss" else -190), ("%d!" if strong else "%d") % ceili(amount * mult), Color("ffe27a") if strong else Color.WHITE, 28 if strong else 19)
	flash = 0.15
	punch = 1.0
	if status.has("slow"): slow_t = max(slow_t, status.slow)
	if status.has("burn"): burn_t = max(burn_t, status.burn)
	if status.has("freeze") and kind != "boss": freeze_t = max(freeze_t, status.freeze)
	if kind != "boss":
		if status.has("push"): _knock(global_position - from, status.push)
		if status.has("pull"):
			var v := from - global_position
			_knock(v, max(0.0, v.length() - status.pull))
	tag = el
	tag_t = clock
	main.hit_fx(global_position, el, global_position - from, 1.3 if strong else 1.0)
	if strong:
		main.hitstop(35)

func _reaction(a: int, b: int) -> void:
	var pair := [min(a, b), max(a, b)]
	tag = -1
	if pair == [0, 1]:
		main.pop(global_position + Vector2(0, -170), "Vapor!", Color("e8f6ff"))
		main.ring(global_position, 95, Color("e8f6ff"))
		for e in main.player.enemies_near(global_position, 95):
			if e != self: e._damage(5, true)
		_damage(5, true)
	elif pair == [0, 2]:
		main.pop(global_position + Vector2(0, -170), "Nevasca!", Color("bfefff"))
		for e in main.player.enemies_near(global_position, 85):
			if e.kind != "boss": e.freeze_t = max(e.freeze_t, 1.6)
	else:
		main.pop(global_position + Vector2(0, -170), "Tornado de fogo!", Color("ffb36b"))
		main.ring(global_position, 115, Color("ffb36b"))
		for e in main.player.enemies_near(global_position, 115):
			e.burn_t = max(e.burn_t, 3.0)
			e._damage(3, true)
	Sfx.play("fxcombo", -6.0)

func _damage(n: float, sound: bool) -> void:
	hp -= n
	if sound and Time.get_ticks_msec() % 3 == 0:
		Sfx.play("fxhit%d" % (1 + randi() % 3), -10.0)
	if hp <= 0 and not dead:
		_die(false)

# Empurrão: se cair em abismo ou água, a criatura cai.
func _knock(v: Vector2, n: float) -> void:
	if v.length() < 1 or n <= 0:
		return
	# Durante o empurrão só a rocha segura a criatura: água e abismo derrubam.
	var old := collision_mask
	collision_mask = 1
	var steps := 6
	var fell := false
	for i in steps:
		var c := move_and_collide(v.normalized() * n / steps)
		var t: int = main.level.type_at(global_position)
		if t == Level.T.CHASM or t == Level.T.WATER:
			fell = true
			break
		if c:
			break
	collision_mask = old
	if fell:
		main.pop(global_position + Vector2(0, -120), "Caiu!", Color.WHITE)
		_die(true)

func _die(fell: bool) -> void:
	dead = true
	remove_from_group("enemy")
	main.on_enemy_dead(self, fell)
	var tw := create_tween()
	tw.tween_property(self, "scale", Vector2(0.2, 0.2) if fell else Vector2(1.3, 0.1), 0.35)
	tw.parallel().tween_property(self, "modulate:a", 0.0, 0.35)
	tw.tween_callback(queue_free)

# --- Visual ---
func _visual(to_p: Vector2) -> void:
	# Achata no golpe, encolhe antes de investir e estica na investida.
	punch = max(0.0, punch - get_physics_process_delta_time() * 6.0)
	var sq: float = punch * 0.22 + (0.12 * min(1.0, st / 0.4) if state == "windup" else 0.0) - (0.10 if state == "lunge" else 0.0)
	var face := -1.0 if to_p.x < 0 else 1.0
	if kind == "boss":
		face = -face
	sprite.scale = Vector2(base_scale * (1.0 + sq) * face, base_scale * (1.0 - sq))
	shadow.scale.x = base_scale * face
	var bob := sin(clock * 6.0 + sp) * 3.0
	sprite.position = Vector2(sin(clock * 70.0) * punch * 5.0, bob)
	var col := Color.WHITE
	if freeze_t > 0: col = Color(0.65, 0.85, 1.2)
	elif burn_t > 0 and int(clock * 8) % 2 == 0: col = Color(1.25, 0.85, 0.7)
	flash_mat.set_shader_parameter("flash", clampf(flash / 0.15, 0.0, 1.0) * 0.85)
	if state == "windup" and int(clock * 14) % 2 == 0: col = Color(1.5, 0.7, 0.7)
	sprite.modulate = col

func _draw_ground() -> void:
	ground.draw_set_transform(Vector2.ZERO, 0.0, Vector2(1.0, 0.4))
	ground.draw_circle(Vector2.ZERO, radius * 0.95, Color(0, 0, 0, 0.26))
	ground.draw_set_transform(Vector2.ZERO)
	# Telegrafia dos ataques
	if state == "windup":
		var k: float = min(1.0, st / 0.6)
		if kind == "chaser" or kind == "boss":
			var L := 260.0 if kind == "chaser" else 430.0
			var w := 30.0 if kind == "chaser" else 70.0
			var a := lunge_dir.angle()
			var pts := PackedVector2Array([Vector2(0, -w), Vector2(L, -w), Vector2(L, w), Vector2(0, w)])
			var tr := Transform2D(a, Vector2.ZERO)
			ground.draw_colored_polygon(tr * pts, Color(1, 0.3, 0.25, 0.14 + 0.10 * k))
			if k > 0.05:
				ground.draw_colored_polygon(tr * PackedVector2Array([Vector2(0, -w), Vector2(L * k, -w), Vector2(L * k, w), Vector2(0, w)]), Color(1, 0.25, 0.2, 0.22))
			ground.draw_polyline(tr * PackedVector2Array([Vector2(0, -w), Vector2(L, -w), Vector2(L, w), Vector2(0, w)]), Color(1, 0.35, 0.28, 0.9), 2.5, true)
			for i in 4:
				var x := fmod(clock * 300.0 + i * L / 4.0, L)
				ground.draw_colored_polygon(tr * PackedVector2Array([Vector2(x + 18, 0), Vector2(x, -14), Vector2(x + 5, 0), Vector2(x, 14)]), Color(1, 0.95, 0.8, 0.8))
		elif kind == "shield":
			ground.draw_set_transform(Vector2.ZERO, 0.0, Vector2(1.0, 0.62))
			ground.draw_circle(Vector2.ZERO, 105 * k, Color(1, 0.3, 0.25, 0.25))
			ground.draw_arc(Vector2.ZERO, 105, 0, TAU, 40, Color(1, 0.4, 0.3, 0.8), 3)
			ground.draw_set_transform(Vector2.ZERO)
	if kind == "shield" and guard_down <= 0 and freeze_t <= 0:
		var a2 := facing.angle()
		ground.draw_set_transform(Vector2.ZERO, 0.0, Vector2(1.0, 0.6))
		ground.draw_arc(Vector2.ZERO, radius + 14, a2 - 1.0, a2 + 1.0, 16, Color(0.8, 0.9, 1.0, 0.9), 6)
		ground.draw_set_transform(Vector2.ZERO)

func _draw() -> void:
	# Barra de vida, ponto do elemento fraco e rótulos
	var top := -230.0 if kind == "boss" else (-130.0 if kind == "shield" else -118.0)
	var bw := 120.0 if kind == "boss" else 64.0
	draw_rect(Rect2(-bw / 2, top, bw, 8), Color("182238"))
	draw_rect(Rect2(-bw / 2, top, bw * max(0.0, hp) / max_hp, 7), Color("7fe7ff") if slow_t > 0 else Color("ff6868"))
	draw_circle(Vector2(bw / 2 + 10, top + 4), 6, Color("102038"))
	draw_circle(Vector2(bw / 2 + 10, top + 4), 4.5, Game.HERO_COLORS[weak()])
	if kind == "boss":
		var f := ThemeDB.fallback_font
		var label := "Lobo da Geada · Fase %d" % phase
		draw_string_outline(f, Vector2(-bw, top - 10), label, HORIZONTAL_ALIGNMENT_CENTER, bw * 2, 18, 6, Color("102038"))
		draw_string(f, Vector2(-bw, top - 10), label, HORIZONTAL_ALIGNMENT_CENTER, bw * 2, 18, Color("ffebae"))
		if armor > 0:
			draw_string_outline(f, Vector2(-bw, top + 30), "Armadura de gelo ×%d" % armor, HORIZONTAL_ALIGNMENT_CENTER, bw * 2, 15, 5, Color("102038"))
			draw_string(f, Vector2(-bw, top + 30), "Armadura de gelo ×%d" % armor, HORIZONTAL_ALIGNMENT_CENTER, bw * 2, 15, Color("bfefff"))
		if tired > 0 or stun > 0:
			draw_string_outline(f, Vector2(-bw, top - 34), "Contra-ataque!", HORIZONTAL_ALIGNMENT_CENTER, bw * 2, 18, 6, Color("102038"))
			draw_string(f, Vector2(-bw, top - 34), "Contra-ataque!", HORIZONTAL_ALIGNMENT_CENTER, bw * 2, 18, Color("9effa8"))
		if state == "windup":
			draw_string(f, Vector2(-20, top - 40), "!", HORIZONTAL_ALIGNMENT_CENTER, 40, 40, Color("ff4a3a"))
