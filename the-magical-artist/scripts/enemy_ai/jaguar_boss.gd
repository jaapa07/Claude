class_name JaguarBoss
extends InkEnemy
## A Onça gigante da floresta: ronda, dá golpes de garra, salta por cima e atravessa a clareira correndo.
## Com pouca vida ela ruge e a Sombra manda Manchas. Vencida, não some: cai, à espera do desenho.

const ATRAS := 0.45                             # fica um pouco atrás do Sakray na profundidade, para não tapar ele
var corpo: JaguarBody
var fase := 1
var _bateu := false
var _alvo := Vector3.ZERO
var _seq := 0
var _de := Vector3.ZERO
var _rugiu := {}
var _folego := 1.0

func _corpo() -> void:
	corpo = JaguarBody.new(escala); add_child(corpo); modelo = corpo.modelo; mats = corpo.mats; firme = 0.0; corpo.toca("parada")

func ocupa() -> bool: return estado not in ["corre", "salto"]                             # correndo e no ar ela passa por ele

func _entra(e: String) -> void:
	_bateu = false
	match e:
		"espera": corpo.toca("parada", 0.2); _folego = randf_range(0.55, 1.1) * (0.7 if fase > 1 else 1.0)
		"ronda": corpo.toca("corre", 0.2, 0.55)
		"avisa_corre": corpo.toca("ruge", 0.12, 1.7, true); Sound.toca("ruge", -4.0, 1.25)
		"corre": corpo.toca("corre", 0.1, 1.15); _alvo = Vector3(arena.y - 1.2 if Game.jogador.global_position.x > global_position.x else arena.x + 1.2, 0, Game.jogador.global_position.z - ATRAS); Sound.toca("galope")
		"golpe": corpo.toca("golpe", 0.08, 0.72, true); Sound.toca("rosna")
		"salto": corpo.toca("salto", 0.08, 0.60, true); _de = global_position; Sound.toca("rosna", 0.0, 0.85)
		"ruge": corpo.toca("ruge", 0.1, 0.9, true); Sound.toca("ruge"); Game.cam.treme(0.8); vel = Vector3.ZERO
		"tonta": corpo.toca("senta", 0.25); vel = Vector3.ZERO; param("energia", 0.5)
		"caida": corpo.toca("senta", 0.5); vel = Vector3.ZERO; alvejavel = false

func _escolhe() -> void:
	var l := absf(ate_jogador().x); _seq += 1
	for lim: float in [0.62, 0.30]:
		if vida / vida_max < lim and not _rugiu.has(lim): _rugiu[lim] = true; fase += 1; muda("ruge"); return
	if l < 3.0: muda("golpe" if randf() < 0.72 else "avisa_corre")
	elif _seq % 3 == 0 or l > 8.5: muda("avisa_corre")
	else: muda("salto")

func _ia(dt: float) -> void:
	var j := Game.jogador; var d := ate_jogador(); var l := absf(d.x); var pr := 1.0 if fase == 1 else 1.18
	match estado:
		"espera":
			vel = vel.move_toward(Vector3.ZERO, dt * 20.0); vira_para(j.global_position, dt)
			if t > _folego:
				if l > 4.6 and l < 9.0 and randf() < 0.35: muda("ronda")
				else: _escolhe()
		"ronda":
			vira_para(j.global_position, dt, 5.0); vel.x = move_toward(vel.x, signf(d.x) * 3.4, dt * 12.0); vel.z = move_toward(vel.z, clampf(d.z - ATRAS, -1.5, 1.5), dt * 6.0)
			if l < 3.0 or t > 1.4: muda("golpe" if l < 3.4 else "salto")
		"golpe":
			vira_para(j.global_position, dt, 9.0 if t < 0.22 else 1.0); vel.x = move_toward(vel.x, signf(d.x) * (4.2 if t > 0.12 and t < 0.42 else 0.0), dt * 40.0); vel.z = clampf(d.z - ATRAS, -1.0, 1.0); param("energia", 1.0 + 2.5 * smoothstep(0.0, 0.25, t) * (1.0 - smoothstep(0.3, 0.45, t)))
			if t > 0.27 and t < 0.44 and not _bateu: _garra(global_position + Vector3(lado * 1.9, 0.75, 0), 1.0, ficha.dano)
			if t > 0.80 / pr: muda("espera" if randf() < 0.55 or l > 3.4 else "golpe")
		"salto":
			var ini := 0.44; var fim := 0.92
			if t < ini: vira_para(j.global_position, dt, 9.0); vel = vel.move_toward(Vector3.ZERO, dt * 30.0); _alvo = j.global_position + Vector3(j.velocity.x * 0.22, 0, 0); param("energia", 1.0 + 3.0 * t / ini); _de = global_position
			elif t < fim:
				var u := (t - ini) / (fim - ini); var p := _de.lerp(Vector3(_alvo.x - lado * 0.7, 0, clampf(_alvo.z - ATRAS, -2, 2)), u); global_position = Vector3(p.x, chao() + sin(PI * u) * 2.3, p.z)
				if u > 0.6 and not _bateu: _garra(global_position + Vector3(lado * 1.2, 0.5, 0), 1.05, ficha.dano + 4.0)
			else:
				if vel != Vector3.ZERO or t - dt < fim: vel = Vector3.ZERO; param("energia", 1.0); Game.cam.treme(0.55); Game.combate.fx.onda(Vector3(global_position.x, chao(), global_position.z), 3.0, Color("a34bff")); Game.combate.fx.respingo(global_position + Vector3(lado, 0.1, 0), Vector3.UP, 5.0, 18, InkFx.SOMBRA, 0.14); Sound.toca("pancada")
				if t > 1.45 / pr: muda("espera")
		"avisa_corre":
			vel = vel.move_toward(Vector3.ZERO, dt * 20.0); vira_para(j.global_position, dt); param("energia", 1.0 + 4.0 * t)
			if t > 0.75: param("energia", 1.0); muda("corre")
		"corre":
			vira_para(_alvo, dt, 14.0); vel.x = move_toward(vel.x, signf(_alvo.x - global_position.x) * 10.5 * pr, dt * 38.0); vel.z = clampf((_alvo.z - global_position.z) * 2.0, -2, 2)
			if not _bateu:
				var r := _garra(global_position + Vector3(lado * 1.3, 0.8, 0), 0.95, ficha.dano)
				if r == "aparou": vel = Vector3(-lado * 5.0, 0, 0); muda("tonta"); return
			if absf(_alvo.x - global_position.x) < 1.0 or t > 2.4: muda("freia")
		"freia":
			vel = vel.move_toward(Vector3.ZERO, dt * 22.0); corpo.toca("parada", 0.25)
			if t > 0.65: muda("espera")
		"ruge":
			vira_para(j.global_position, dt); param("energia", 2.0 + 2.0 * sin(t * 18.0))
			if t > 0.5 and not _bateu:
				_bateu = true; Game.combate.fx.onda(global_position, 7.0, Color("b04bff"), 0.9, 0.16)
				for i in 1 + fase / 2: Game.combate.cria("mancha_viva", Vector3(clampf(j.global_position.x + (3.5 if i % 2 == 0 else -3.5), arena.x + 1, arena.y - 1), chao(), randf_range(-1.6, 1.4)), {"arena": arena, "nasce_t": 0.2 * i})
			if t > 1.5: param("energia", 1.0); muda("espera")
		"tonta":
			vel = vel.move_toward(Vector3.ZERO, dt * 12.0)
			if t > 2.4: param("energia", 1.0); muda("ruge" if randf() < 0.0 else "espera")
		"caida": vel = Vector3.ZERO

func _garra(p: Vector3, r: float, dano: float) -> String:
	var q := Game.combate.golpe_em(p, r, dano, global_position)
	if q != "longe":
		_bateu = true
		if q == "aparou" and estado != "corre": muda("tonta")
	return q

func _apanhou(_d: float) -> void: pass

## Domada: a tinta escura escorre e ela espera, sentada. Quem termina a cena é a história.
func _vencido() -> void:
	rendido = true; vida = 1.0; muda("caida"); hostil = false; param("energia", 0.35); Game.combate.fx.respingo(centro(), Vector3.UP, 6.0, 26, InkFx.SOMBRA, 0.2, 0.9); Game.congela(0.25, 0.15); Game.cam.treme(0.7)
	for e: InkEnemy in Game.combate.inimigos.duplicate():
		if e != self and e.vivo(): e.set("pequena", true); e.morre()
	Game.combate.venceu.emit(self); morreu.emit()

func _pose(_dt: float) -> void:
	if estado != "salto" or t >= 0.92: global_position.y = chao()
	if _morto: corpo.ap.speed_scale = 0.4
