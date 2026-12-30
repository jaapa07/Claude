class_name GolemBoss
extends InkEnemy
## O Golem do castelo: pesado e lento. O golpe de punho rasga o chão, o rodopio limpa em volta, e na segunda metade chovem gotas de tinta.

const ATRAS := 0.9                              # fica atrás do Sakray na profundidade, para não tapar ele
var ap: AnimationPlayer
var skel: Skeleton3D
var _bateu := false
var _seq := 0
var _folego := 1.0
var fase := 1
var menor := false                             # um caco dele (shard_enemy.gd): sem segunda metade, sem espinhos no chão e com menos alcance
var espera_cena := false                       # a história segura o golpe (despertar do Defensor)
var _ondas: Array = []
var _chuva := 0
var _luz := Vector3.ZERO
var _luz_seg := 3.2

func _corpo() -> void:
	_carrega(); ap = modelo.find_children("*", "AnimationPlayer", true, false)[0]; skel = modelo.find_children("*", "Skeleton3D", true, false)[0]; ap.playback_default_blend_time = 0.2; firme = 0.0; tres_quartos = true
	for n in ap.get_animation_list(): ap.get_animation(n).loop_mode = Animation.LOOP_LINEAR if n in ["parado", "anda", "atordoado"] else Animation.LOOP_NONE
	param("solto", 0.05); ap.play("parado")

func toca(nome: String, fade := 0.2, vel_ := 1.0) -> void: ap.stop(true); ap.play(nome, fade); ap.speed_scale = vel_
func _k() -> float: return 0.6 if menor else 1.0
func _voz(db := 0.0, tom := 1.0) -> void: Sound.toca("golem", db - (7.0 if menor else 0.0), tom * (1.45 if menor else 1.0))
func _atras() -> float: return ATRAS * (0.35 if menor else 1.0)
func mao(l := "L") -> Vector3: return skel.global_transform * skel.get_bone_global_pose(skel.find_bone("hand_" + l)).origin

func _entra(e: String) -> void:
	_bateu = false
	match e:
		"nasce": toca("desperta", 0.05)
		"espera": toca("parado"); _folego = randf_range(0.5, 1.0) * (0.75 if fase > 1 else 1.0)
		"anda": toca("anda", 0.25, 1.25)
		"esmaga": toca("esmaga", 0.15, 1.0 if fase == 1 else 1.15); _voz()
		"varre": toca("varre", 0.15); _voz(-2.0, 1.15)
		"chuva": toca("desperta", 0.2, 1.4); _chuva = 0; Sound.toca("golem", 0.0, 0.8)
		"tonto": toca("atordoado", 0.2); param("energia", 0.5); _voz(-6.0, 0.7)
		"luz": toca("parado", 0.35, 0.6); param("energia", 0.3); Sound.toca("golem", -7.0, 0.62)
		"caido": toca("atordoado", 0.4); alvejavel = false; vel = Vector3.ZERO
		"ergue": toca("esmaga", 0.3, 0.42)

## Uma lanterna se acendeu: ele larga o golpe e olha. Foi feito para vigiar a noite.
func olha_luz(p: Vector3, seg := 3.2) -> void: if vivo() and estado not in ["nasce", "caido", "ergue"]: _ondas.clear(); _luz = p; _luz_seg = seg; muda("luz")

func _ia(dt: float) -> void:
	var j := Game.jogador; var d := ate_jogador(); var l := Vector2(d.x, d.z).length(); var pr := 1.0 if fase == 1 else 1.15
	if estado not in ["esmaga", "varre", "luz"] or t < 0.5 and estado != "luz": vira_para(j.global_position, dt, 4.0)
	match estado:
		"espera":
			vel = vel.move_toward(Vector3(0, 0, clampf((d.z - _atras()) * 2.0, -1.4, 1.4)), dt * 9.0)
			if espera_cena or Game.cena: return
			if fase == 1 and not menor and vida < vida_max * 0.55: fase = 2; muda("chuva"); return
			if t > _folego:
				_seq += 1
				if l > 3.7 * _k() and _seq % 4 != 0: muda("anda")
				elif fase > 1 and _seq % 4 == 0: muda("chuva")
				else: muda("varre" if l < 2.6 * _k() and randf() < 0.55 else "esmaga")
		"anda":
			vel = vel.move_toward(Vector3(d.x, 0, d.z - _atras()).normalized() * ficha.velocidade * 1.6 * pr, dt * 5.0)
			if fmod(t, 0.56) < dt: Game.cam.treme(0.05 if menor else 0.16); Sound.toca("passo_golem", -13.0 if menor else -4.0, 1.3 if menor else 1.0)
			if l < 3.1 * _k(): muda("varre" if randf() < 0.45 else "esmaga")
			elif t > 2.6: muda("esmaga" if l < 6.5 else "espera")
		"esmaga":
			var bate := 0.95 / pr; vel = vel.move_toward(Vector3.ZERO, dt * 9.0); param("energia", 1.0 + 2.6 * smoothstep(0.2, bate, t) * float(t < bate))
			if t >= bate and not _bateu:
				_bateu = true; var p := Vector3(global_position.x + lado * 2.2 * escala, chao(), global_position.z + 0.5); Game.cam.treme(0.4 if menor else 1.0); Game.congela(0.06 * _k()); Sound.toca("pancada", -5.0 if menor else 0.0, 1.25 if menor else 1.0); Game.combate.fx.respingo(p + Vector3(0, 0.2, 0), Vector3.UP, 7.0, 26, InkFx.SOMBRA, 0.2, 0.8); Game.combate.fx.onda(p, 3.4 * _k(), Color("a34bff"), 0.6); Game.combate.fx.mancha(p, 3.6 * _k(), InkFx.SOMBRA, 3.0)
				var r := Game.combate.golpe_em(p + Vector3(0, 0.6, 0), 1.35 * _k(), ficha.dano + 6.0 * _k(), global_position)
				if r == "aparou": muda("tonto"); return
				for s: float in ([] if menor else [lado] if fase == 1 else [lado, -lado]): _ondas.append({"x": p.x, "s": s, "n": 0, "t": 0.0})
			if t > 1.9 / pr: muda("espera")
		"varre":
			vel = vel.move_toward(Vector3(lado * 1.6, 0, clampf(d.z - _atras(), -0.8, 0.8)) if t > 0.4 and t < 0.8 else Vector3.ZERO, dt * 12.0); param("energia", 1.0 + 2.2 * smoothstep(0.1, 0.6, t) * float(t < 0.84))
			if t > 0.62 and t < 0.86 and not _bateu:
				var r := Game.combate.golpe_em(global_position + Vector3(lado * 1.7 * escala, 0.95 * _k(), 0.4 * _k()), 1.45 * _k(), ficha.dano, global_position)
				if r != "longe": _bateu = true
				if r == "aparou": muda("tonto"); return
			if t > 1.45: muda("espera")
		"chuva":
			vel = vel.move_toward(Vector3.ZERO, dt * 9.0); param("energia", 2.2 + sin(t * 20.0))
			if t > 0.7 + 0.22 * _chuva and _chuva < 6:
				_chuva += 1; var a := Vector3(clampf(j.global_position.x + randf_range(-3.2, 3.2) * (0.0 if _chuva % 3 == 1 else 1.0), arena.x, arena.y), 0, clampf(j.global_position.z + randf_range(-1, 1), -2.2, 2.0)); a.y = Game.nivel.altura(a.x); Game.combate.fx.onda(a, 1.0, Color("ff4a7a"), 0.85, 0.10); Game.combate.atira(a + Vector3(randf_range(-1, 1), 7.5, 0), a, ficha.dano * 0.6, 8.6, self)
			if t > 2.5: param("energia", 1.0); muda("espera")
		"tonto":
			vel = vel.move_toward(Vector3.ZERO, dt * 9.0)
			if t > 2.6: param("energia", 1.0); muda("espera")
		"luz":
			vira_para(_luz, dt, 3.0); vel = vel.move_toward(Vector3.ZERO, dt * 9.0)
			if t > _luz_seg: param("energia", 1.0); muda("espera")
		"ergue": vel = Vector3.ZERO
		"caido": vel = Vector3.ZERO
	_passa_ondas(dt)

## Espinhos de tinta que correm pelo chão depois do murro.
func _passa_ondas(dt: float) -> void:
	for i in range(_ondas.size() - 1, -1, -1):
		var o: Dictionary = _ondas[i]; o.t += dt
		if o.t < 0.085: continue
		o.t = 0.0; o.n += 1; o.x += float(o.s) * 0.85; var p := Vector3(o.x, 0, global_position.z + 0.3); p.y = Game.nivel.altura(p.x)
		if o.n > 8 or p.x < arena.x or p.x > arena.y: _ondas.remove_at(i); continue
		Game.combate.fx.respingo(p, Vector3(float(o.s) * 0.3, 1, 0), 6.0, 9, InkFx.SOMBRA, 0.17, 0.5, 0.25); Game.combate.fx.mancha(p, 1.1, InkFx.SOMBRA, 1.4)
		if Game.jogador.is_on_floor() and absf(Game.jogador.global_position.x - p.x) < 0.6: Game.jogador.recebe(ficha.dano * 0.6, p - Vector3(float(o.s), 0, 0))

func _apanhou(_d: float) -> void: pass

func _vencido() -> void:
	rendido = true; vida = 1.0; muda("caido"); param("energia", 0.35); _ondas.clear(); Game.congela(0.25, 0.15); Game.cam.treme(0.9); Game.combate.fx.respingo(centro(), Vector3.UP, 7.0, 26, InkFx.SOMBRA, 0.22, 1.0); hostil = false; Game.combate.venceu.emit(self); morreu.emit()

func _pose(_dt: float) -> void: global_position.y = chao()
