class_name JaguarSummon
extends SummonAI
## A Onça de Tinta, agora amiga: corre ao lado, salta em quem ameaça e volta para perto do Sakray.

var corpo: JaguarBody
var _bateu := false
var _de := Vector3.ZERO
var _al: InkEnemy
var _cansa := 0.0

var _treme := false                            # a primeira que a mãe do Sakray pintou: pequena e com medo

func _corpo() -> void: _treme = Game.quem == "mae"; corpo = JaguarBody.new(ficha.escala); add_child(corpo); mats = corpo.mats; cores(InkEnemy.AMIGO); corpo.toca("ruge", 0.05, 1.7); Sound.toca("ruge", -8.0, 1.9 if _treme else 1.35); muda("nasce")

func _age(dt: float) -> void:
	var j := Game.jogador; var c := chao(); _cansa -= dt
	if not is_instance_valid(_al) or not _al.vivo(): _al = alvo(10.0)
	match estado:
		"nasce":
			if t > 0.55: muda("segue")
		"segue":
			var ir := casa() + (Vector3(-j.lado * 1.9, 0, -0.75) if ordem == "comigo" else Vector3.ZERO)
			if _al: ir = _al.global_position - Vector3(lado * (1.35 + _al.raio), 0, -0.15)
			var d := ir - global_position; d.y = 0.0; var l := d.length()
			if _al and _cansa <= 0.0:
				vira_para(_al.global_position, dt, 14.0); var la := absf(_al.global_position.x - global_position.x) - _al.raio; var lz := absf(_al.global_position.z - global_position.z) - _al.raio
				if la < 1.7 and lz < 0.5: muda("golpe" if _al.centro().y - global_position.y < 1.5 + _al.raio else "salto"); return     # no alto, só pulando
				if la < 5.2 and la > 2.3: muda("salto"); return
			var v := clampf(l * 3.2, 0.0, 8.8 if _al or l > 4.0 else 5.6); vel = vel.move_toward(d.normalized() * v if l > 0.35 else Vector3.ZERO, dt * 36.0); global_position += vel * dt
			if vel.length() > 0.9: vira_para(global_position + vel, dt, 10.0); corpo.toca("corre", 0.12, clampf(vel.length() / 8.6, 0.45, 1.15))
			else: corpo.toca("parada", 0.22); vira_para(global_position + Vector3(j.lado, 0, 0.5), dt, 4.0)
		"golpe":
			global_position.x += lado * 2.6 * dt * float(t < 0.2)
			if is_instance_valid(_al) and t < 0.2: global_position.z = move_toward(global_position.z, _al.global_position.z + 0.15, dt * 3.0)
			if t > 0.20 and not _bateu: _bateu = true; var la := clampf(absf(_al.global_position.x - global_position.x), 0.2, 1.5) if is_instance_valid(_al) else 1.5; bate(global_position + Vector3(lado * la, 0.7, 0), 1.05, ficha.dano, 3.2)
			if t > 0.52: _cansa = 0.22; muda("segue")
		"salto":
			var u := clampf((t - 0.10) / 0.40, 0, 1); var a: Vector3 = (_al.global_position if is_instance_valid(_al) else _de + Vector3(lado * 4, 0, 0)) - Vector3(lado * 0.9, 0, -0.1); var p := _de.lerp(a, u); global_position = Vector3(p.x, c + sin(PI * u) * 1.5, p.z)
			if u > 0.8 and not _bateu: _bateu = true; bate(global_position + Vector3(lado * 0.9, 0.6, 0), 1.25, ficha.dano * 1.4, 5.0)
			if t > 0.66: _cansa = 0.3; muda("segue")
	if _treme: var parada := estado == "segue" and vel.length() < 0.9; corpo.position = Vector3(sin(resta * 71.0), 0.0, cos(resta * 83.0)) * (0.011 if parada else 0.004); corpo.scale.y = lerpf(corpo.scale.y, 0.90 + 0.015 * sin(resta * 47.0) if parada else 1.0, 1.0 - exp(-dt * 8.0))      # encolhida quando para
	if estado != "salto": global_position.y = lerpf(global_position.y, c, 1.0 - exp(-dt * 18.0))

func _entra(e: String) -> void:
	_bateu = false
	match e:
		"golpe": corpo.toca("golpe", 0.06, 1.0, true); Sound.toca("rosna", -7.0, 1.25)
		"salto": corpo.toca("salto", 0.06, 1.15, true); _de = global_position; Sound.toca("rosna", -7.0, 1.1)
