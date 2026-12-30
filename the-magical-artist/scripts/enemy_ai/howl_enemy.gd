class_name HowlEnemy
extends InkEnemy
## Uivo de Tinta: o espectro de um cachorro magro, feito de neblina e tinta roxa. Ronda fora da vista, acende os olhos, dá o bote e foge.
## Sozinho é medroso. Em três, um uiva e os outros vêm dos dois lados, mais rápidos e com mais força.

const LONGE := 7.2                              # a que distância ele ronda, dentro da neblina
const BANDO := 3
static var _ultimo := 0.0                      # quando o bando deu o último bote
var cheio := 0.0                               # 0 = neblina, 1 = corpo inteiro
var _quer := 0.0
var _lado_dele := 1.0
var _espera := 1.2
var _bateu := false
var _alvo := Vector3.ZERO
var _y := 0.0
var _vy := 0.0
var _uivou := false
var _cair := 1.1
var ap: AnimationPlayer
var _olhos: ShaderMaterial                    # acendem na neblina antes do corpo aparecer

func _corpo() -> void:
	tres_quartos = true; modelo = (load("res://assets/creatures/uivo.glb") as PackedScene).instantiate(); add_child(modelo); modelo.scale = Vector3.ONE * escala; ap = modelo.find_children("*", "AnimationPlayer", true, false)[0]
	for n: String in ap.get_animation_list(): ap.get_animation(n).loop_mode = Animation.LOOP_LINEAR if n in ["ronda", "corre", "caido"] else Animation.LOOP_NONE
	for m in InkMaterials.malhas(modelo):
		m.extra_cull_margin = 3.0
		for s in m.mesh.get_surface_count():
			var mb := m.mesh.surface_get_material(s)
			if mb and mb.resource_name == "olhos": _olhos = ShaderMaterial.new(); _olhos.shader = preload("res://assets/shaders/lobo_traco.gdshader"); _olhos.set_shader_parameter("olho", 1.0); _olhos.set_shader_parameter("veio", Color("ff5a4a")); m.set_surface_override_material(s, _olhos)
			else: var mt := InkMaterials.vivo(load("res://assets/creatures/uivo_cor.png"), 2.0); m.set_surface_override_material(s, mt); mats.append(mt)
	ShadowKit.bicho(modelo, "res://assets/creatures/uivo", mats[-1])
	_anima("ronda", 0.0)

func _anima(n: String, fade := 0.14, vel_ := 1.0) -> void:
	if ap.current_animation != n: ap.play(n, fade)
	ap.speed_scale = vel_

func bando() -> int: return Game.combate.inimigos.filter(func(e: InkEnemy) -> bool: return e is HowlEnemy and e.vivo()).size()
func _em_bando() -> bool: return bando() >= BANDO

func _pode_atacar() -> bool:
	var n := 0
	for e in Game.combate.inimigos: if e != self and e is HowlEnemy and e.estado in ["avisa", "corre", "bote"]: n += 1
	return n < (2 if _em_bando() else 1)

func _entra(e: String) -> void:
	match e:
		"nasce", "espera", "foge": _anima("ronda" if e != "foge" else "corre")
		"caido": _anima("cai", 0.08, 2.4)
		_: _anima(e, 0.08)
	match e:
		"espera": _quer = 0.0; _espera = randf_range(1.0, 2.2); _lado_dele = 1.0 if randf() < 0.5 else -1.0
		"uiva": _quer = 0.75; Sound.toca("uivo", -4.0, 1.25)
		"avisa": _quer = 0.55; Sound.toca("rosna", -5.0, 1.45)
		"corre": _quer = 1.0; Sound.toca("galope", -10.0, 1.5)
		"bote": _bateu = false; _vy = 4.2; var d := _alvo - global_position; d.y = 0.0; vel = d.normalized() * clampf(d.length() / 0.5, 5.0, 10.5); Sound.toca("bote", -4.0, 1.2)
		"foge": _quer = 0.0; _lado_dele = signf(vel.x) if absf(vel.x) > 1.0 else -signf(ate_jogador().x); Sound.toca("guincho", -9.0, 0.7)
		"caido": _quer = 1.0; Sound.toca("guincho", -5.0, 0.6)

func _ia(dt: float) -> void:
	var j := Game.jogador; var d := ate_jogador(); d.y = 0.0; var l := d.length(); var forte := 1.25 if _em_bando() else 1.0
	match estado:
		"espera":
			var la := alvo_pos().x + _lado_dele * LONGE                  # sem lugar deste lado da arena, ronda do outro
			if la < arena.x or la > arena.y: _lado_dele = 1.0 if arena.y - alvo_pos().x > alvo_pos().x - arena.x else -1.0
			var v := Vector3(alvo_pos().x + _lado_dele * LONGE, 0, alvo_pos().z - 1.0 + 0.8 * sin(t * 1.3)) - global_position; v.y = 0.0; vel = vel.lerp(v.limit_length(4.5), 1.0 - exp(-dt * 3.0))
			if t > _espera and l > 3.0 and _pode_atacar(): _uivou_ou_avisa()
		"uiva":
			vel = vel.lerp(Vector3.ZERO, 1.0 - exp(-dt * 8.0))
			if t > 1.0: muda("espera"); _espera = 0.9
		"avisa":
			vel = vel.lerp(Vector3.ZERO, 1.0 - exp(-dt * 10.0)); param("energia", 1.0 + 4.0 * smoothstep(0.0, 0.5, t))
			if t > 0.75: param("energia", 1.4); muda("corre")
		"corre":
			vel = vel.move_toward(d.normalized() * 8.5 * forte, dt * 40.0); _alvo = alvo_pos()
			if l < 2.7: muda("bote")
			elif t > 2.2: muda("foge")
		"bote":
			if not _bateu:
				var r := Game.combate.golpe_em(global_position + Vector3(0, 0.6, 0), raio + 0.25, ficha.dano * forte, global_position - vel)
				if r == "aparou": derruba(1.5); return
				if r != "longe": _bateu = true
			if t > 0.2 and _y <= 0.001: muda("foge")
		"foge":
			vel = vel.move_toward(Vector3(_lado_dele * 8.0, 0, -0.6), dt * 30.0)
			if t > 0.9 or l > LONGE + 1.5: muda("espera")
		"caido":
			vel = vel.move_toward(Vector3.ZERO, dt * 9.0)
			if t > _cair: muda("foge")

func _uivou_ou_avisa() -> void:
	if _em_bando() and not _uivou: _uivou = true; muda("uiva")
	else: muda("avisa")

func derruba(seg := 1.1) -> void: if vivo(): _cair = seg; param("energia", 1.0); vel *= -0.3; muda("caido")
func _apanhou(_d: float) -> void: if vida > 0.0 and estado != "caido": derruba(0.55)

func _pose(dt: float) -> void:
	_vy -= 14.0 * dt; _y = maxf(_y + _vy * dt, 0.0)
	if _y <= 0.0: _vy = maxf(_vy, 0.0)
	cheio = move_toward(cheio, _quer, dt * (2.6 if _quer > cheio else 1.6)); alvejavel = cheio > 0.3 or _morto; global_position.y = chao() + _y; vira_para(global_position + vel if estado == "foge" else alvo_pos(), dt, 9.0); param("solto", 0.16)
	if not _morto and estado != "nasce": param("some", 0.72 * (1.0 - cheio))
	if estado == "espera": _anima("ronda" if vel.length() < 2.6 else "corre", 0.2, clampf(vel.length() / (0.85 if vel.length() < 2.6 else 6.0), 0.5, 1.7))
	elif estado in ["corre", "foge"]: ap.speed_scale = clampf(vel.length() / 6.0, 0.8, 1.6)
	var aceso := 1.0 if estado in ["avisa", "uiva", "corre", "bote"] else (0.0 if _morto else smoothstep(0.5, 0.9, cheio) + 0.35 * float(fmod(t, 1.7) < 0.35 and estado == "espera")); _olhos.set_shader_parameter("some", 1.0 - aceso); _olhos.set_shader_parameter("energia", 3.0 if estado == "avisa" else 1.0)
