class_name WolfSummon
extends SummonAI
## O Lobo Ilustrado: corre ao lado do Sakray, derruba quem ameaça e, quando não há luta, fareja o que está escondido.
## O que ele acha: qualquer nó no grupo "enterrado" ou "rastro". Se o nó tiver `farejado()`, ela é chamada na chegada; `fareja_em` avisa a história.

signal achou(no: Node3D)
const FARO := 14.0                              # até onde ele sente
var corpo: WolfBody
var _bateu := false
var _de := Vector3.ZERO
var _al: InkEnemy
var _cansa := 0.0
var _nariz := 0.6
var _pista: Node3D
var _achados := []
var _fio := InkTrail.new().estilo("luz")

func _corpo() -> void: corpo = WolfBody.new(ficha.escala); add_child(corpo); mats = corpo.mats; corpo.perna(1.0); cores(InkEnemy.AMIGO); _fio.vida = 1.6; add_child(_fio); corpo.toca("uiva", 0.05, 1.8); Sound.toca("uivo", -7.0, 1.0); muda("nasce")

## O que está escondido mais perto e ele ainda não mostrou.
func _fareja() -> Node3D:
	var melhor: Node3D = null; var perto := FARO
	for g: String in ["enterrado", "rastro"]:
		for n: Node in get_tree().get_nodes_in_group(g):
			if n is Node3D and n not in _achados and absf((n as Node3D).global_position.x - global_position.x) < perto: melhor = n; perto = absf(melhor.global_position.x - global_position.x)
	return melhor

func _age(dt: float) -> void:
	var j := Game.jogador; var c := chao(); _cansa -= dt
	if not is_instance_valid(_al) or not _al.vivo(): _al = alvo(10.0)
	match estado:
		"nasce":
			if t > 0.6: muda("segue")
		"segue":
			var ir := j.global_position + Vector3(-j.lado * 1.9, 0, -0.85)
			if _al: ir = _al.global_position - Vector3(lado * (1.6 + _al.raio), 0, 0.2)
			var d := ir - global_position; d.y = 0.0; var l := d.length()
			if _al and _cansa <= 0.0 and absf(_al.global_position.x - global_position.x) - _al.raio < 4.2 and absf(_al.global_position.z - global_position.z) < 1.4: vira_para(_al.global_position, dt, 20.0); muda("bote"); return
			if _al == null:
				_nariz -= dt
				if _nariz <= 0.0: _nariz = 0.5; _pista = _fareja(); if _pista: muda("rastreia"); return
			var v := clampf(l * 3.2, 0.0, 9.0 if _al or l > 4.0 else 5.4); vel = vel.move_toward(d.normalized() * v if l > 0.4 else Vector3.ZERO, dt * 36.0); global_position += vel * dt; _anda(dt)
		"bote":
			var u := clampf((t - 0.10) / 0.34, 0.0, 1.0); var a: Vector3 = (_al.global_position if is_instance_valid(_al) else _de + Vector3(lado * 3.5, 0, 0)) - Vector3(lado * 1.0, 0, 0.1); var p := _de.lerp(a, u); global_position = Vector3(p.x, c + sin(PI * u) * 0.9, p.z)
			if u > 0.75 and not _bateu:
				_bateu = true; bate(global_position + Vector3(lado * 0.9, 0.7, 0), 1.2, ficha.dano, 5.5)
				for e: InkEnemy in Game.combate.inimigos.duplicate(): if e.vivo() and e.centro().distance_to(global_position + Vector3(lado * 0.9, 0.7, 0)) < 1.4 + e.raio: e.derruba(1.3)
			if t > 0.70: _cansa = 0.55; muda("segue")
		"rastreia":
			if not is_instance_valid(_pista) or _al: muda("segue"); return
			var d := _pista.global_position - global_position; d.y = 0.0; vel = vel.move_toward(d.normalized() * 3.4 if d.length() > 0.7 else Vector3.ZERO, dt * 20.0); global_position += vel * dt; vira_para(_pista.global_position, dt, 8.0); corpo.toca("fareja" if vel.length() < 0.6 else "anda", 0.2, 1.4); _fio.ponto(corpo.osso("jaw") * Vector3(1, 0, 1) + Vector3(0, c + 0.12, 0), 0.10, 1.0)
			if d.length() < 0.9: muda("achou")
		"achou":
			corpo.toca("fareja", 0.2)
			if t > 0.9 and not _bateu:
				_bateu = true; _achados.append(_pista); var p := _pista.global_position; Game.combate.fx.onda(Vector3(p.x, c + 0.05, p.z), 1.6, Color("6be1ff"), 0.8, 0.12); Game.combate.fx.respingo(p + Vector3(0, 0.1, 0), Vector3.UP, 3.4, 14, InkFx.AZUL, 0.08, 0.7); Sound.toca("nota_alta", -8.0); achou.emit(_pista); Game.aviso.emit("farejou")
				if _pista.has_method("farejado"): _pista.call("farejado")
			if t > 1.5: muda("segue")
	if estado != "bote": global_position.y = lerpf(global_position.y, c, 1.0 - exp(-dt * 18.0))

func _anda(dt: float) -> void:
	if vel.length() > 0.7: vira_para(global_position + vel, dt, 10.0); corpo.toca("corre" if vel.length() > 3.0 else "anda", 0.14, clampf(vel.length() / (8.6 if vel.length() > 3.0 else 1.9), 0.5, 1.3))
	else: corpo.toca("parado", 0.25); vira_para(global_position + Vector3(Game.jogador.lado, 0, 0.5), dt, 4.0)

func _entra(e: String) -> void:
	_bateu = false
	if e == "bote": corpo.toca("bote", 0.06, 1.0, true); _de = global_position; Sound.toca("rosna", -7.0, 0.95)
