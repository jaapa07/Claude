class_name SwarmSummon
extends SummonAI
## Os monstros pequenos que o Sakray aprendeu a desenhar: as Manchas pulam nos inimigos e o Olho atira de volta.

var _bichos: Array = []                        # {no, de, ate, t, espera}
var _tiro := 0.6

func _corpo() -> void:
	rotation = Vector3.ZERO; var n := 3 if ficha.tipo == "mancha" else 1; var arq := "mancha_viva" if n == 3 else "olho"
	for i in n:
		var o: Node3D = (load("res://assets/creatures/%s.glb" % arq) as PackedScene).instantiate(); add_child(o); o.scale = Vector3.ONE * ficha.escala; o.top_level = true; o.global_position = global_position + Vector3((i - 1) * 0.8 * lado if n > 1 else 0.0, 0.0 if n > 1 else 1.6, 0.4 * (i % 2)); o.rotation.y = deg_to_rad(48.0) * lado
		for m in InkMaterials.malhas(o):
			m.extra_cull_margin = 2.0
			for s in m.mesh.get_surface_count(): var mt := InkMaterials.vivo(load("res://assets/creatures/%s_cor.png" % arq), 2.2); m.set_surface_override_material(s, mt); mats.append(mt)
		ShadowKit.bicho(o, "res://assets/creatures/" + arq, mats[-1])
		_bichos.append({"no": o, "de": o.global_position, "ate": o.global_position, "t": 9.0, "espera": 0.25 * i, "bateu": true})
	cores(InkEnemy.AMIGO)

func centro() -> Vector3: return (_bichos[0].no as Node3D).global_position + Vector3(0, 0.4, 0) if not _bichos.is_empty() else global_position

func _quem() -> InkEnemy: return Game.combate.alvo_de(Game.jogador.global_position, Game.jogador.lado, 11.0) if ordem == "comigo" else alvo()

func _age(dt: float) -> void:
	var j := Game.jogador; var o_ := casa(); if ordem == "caca" and not _bichos.is_empty(): o_ = Vector3((_bichos[0].no as Node3D).global_position.x, 0, 0)
	o_.y = Game.nivel.altura(o_.x); global_position = o_
	if ficha.tipo == "olho":
		var o: Node3D = _bichos[0].no; o.global_position = o.global_position.lerp(o_ + Vector3(-j.lado * 0.7 if ordem != "caca" else (clampf(_quem().global_position.x - o_.x, -4.0, 4.0) if _quem() else 0.0), 1.75 + 0.14 * sin(t * 2.4), -0.3), 1.0 - exp(-dt * 5.0)); var e := _quem(); var s := signf(e.global_position.x - o.global_position.x) if e else j.lado; o.rotation.y = lerp_angle(o.rotation.y, deg_to_rad(52.0) * s, 1.0 - exp(-dt * 9.0)); _tiro -= dt
		if e and _tiro <= 0.0:
			_tiro = 0.95; var b := InkOrb.new(); b.hostil = false; b.dano = ficha.dano; Game.combate.add_child(b); b.global_position = o.global_position + Vector3(s * 0.5, 0.45, 0.2); b.vel = (e.centro() - b.global_position).normalized() * 12.0; Game.combate.orbes.append(b); Game.combate.fx.clarao(b.global_position, 1.0, 0.14); Sound.toca("orbe", -4.0, 1.3)
		return
	for i in _bichos.size():
		var b: Dictionary = _bichos[i]; var o: Node3D = b.no; b.t += dt; var u := clampf(b.t / 0.42, 0, 1)
		if u < 1.0:
			var p: Vector3 = (b.de as Vector3).lerp(b.ate, u); o.global_position = Vector3(p.x, Game.nivel.altura(p.x) + sin(PI * u) * 1.1, p.z); o.scale = ficha.escala * Vector3(1.0 - 0.18 * sin(PI * u), 1.0 + 0.3 * sin(PI * u), 1.0 - 0.18 * sin(PI * u))
		else:
			if not b.bateu: b.bateu = true; b.espera = 0.22; bate(o.global_position + Vector3(0, 0.4, 0), 0.75, ficha.dano, 1.8)
			b.espera -= dt; var a := 1.0 + 0.10 * sin(t * 9.0 + i); o.scale = ficha.escala * Vector3(2.0 - a, a, 2.0 - a)
			if b.espera <= 0.0:
				var e := Game.combate.alvo_de(o.global_position, j.lado, 8.0) if ordem == "comigo" else alvo(); var ir: Vector3 = e.global_position + Vector3(randf_range(-.3, .3), 0, randf_range(-.2, .3)) if e else o_ + Vector3((i - 1) * 0.9 - j.lado * 0.6, 0, -0.5 + 0.5 * (i % 2)); var d := ir - o.global_position; d.y = 0.0
				if e == null and d.length() < 0.9: b.espera = 0.3; continue
				b.de = o.global_position; b.ate = o.global_position + d.limit_length(2.7); b.t = 0.0; b.bateu = e == null; b.espera = 0.1; o.rotation.y = deg_to_rad(48.0) * (signf(d.x) if absf(d.x) > 0.05 else 1.0)
