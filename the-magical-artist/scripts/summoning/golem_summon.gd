class_name GolemSummon
extends SummonAI
## A imagem do Golem, agora do lado de cá: anda devagar e afunda o chão na frente do Sakray.

var ap: AnimationPlayer
var _bateu := false
var _al: InkEnemy

func _corpo() -> void:
	var o: Node3D = (load("res://assets/creatures/golem.glb") as PackedScene).instantiate(); add_child(o); o.scale = Vector3.ONE * ficha.escala; ap = o.find_children("*", "AnimationPlayer", true, false)[0]; ap.playback_default_blend_time = 0.18
	for n in ap.get_animation_list(): ap.get_animation(n).loop_mode = Animation.LOOP_LINEAR if n in ["parado", "anda", "atordoado"] else Animation.LOOP_NONE
	for m in InkMaterials.malhas(o):
		m.extra_cull_margin = 3.0
		for s in m.mesh.get_surface_count(): var mt := InkMaterials.vivo(load("res://assets/creatures/golem_cor.png"), 2.2); mt.set_shader_parameter("solto", 0.05); m.set_surface_override_material(s, mt); mats.append(mt)
	ShadowKit.bicho(o, "res://assets/creatures/golem", mats[-1])
	cores(InkEnemy.AMIGO); ap.play("desperta"); ap.speed_scale = 2.4; muda("nasce"); Sound.toca("golem", -4.0, 1.2)

func centro() -> Vector3: return global_position + Vector3(0, 1.8 * ficha.escala, 0)

func _entra(e: String) -> void:
	_bateu = false
	if e == "esmaga": ap.stop(true); ap.play("esmaga", 0.12); ap.speed_scale = 1.45; Sound.toca("golem", -5.0, 1.3)

func _age(dt: float) -> void:
	var j := Game.jogador
	if not is_instance_valid(_al) or not _al.vivo(): _al = alvo(9.0)
	match estado:
		"nasce":
			if t > 0.8: muda("segue")
		"segue":
			var ir: Vector3 = _al.global_position - Vector3(signf(_al.global_position.x - global_position.x) * 2.0, 0, -0.1) if _al else casa() + (Vector3(-j.lado * 2.2, 0, -0.9) if ordem == "comigo" else Vector3.ZERO); var d := ir - global_position; d.y = 0.0; var l := d.length()
			if _al and absf(_al.global_position.x - global_position.x) < 2.6 + _al.raio and absf(_al.global_position.z - global_position.z) < 1.4 + _al.raio: vira_para(_al.global_position, dt, 6.0); if t > 0.25: muda("esmaga"); return
			vel = vel.move_toward(d.normalized() * minf(l * 2.0, 3.6) if l > 0.5 else Vector3.ZERO, dt * 12.0); global_position += vel * dt
			var anda := vel.length() > 0.5; var quer := "anda" if anda else "parado"
			if anda: vira_para(global_position + vel, dt, 6.0)
			ap.speed_scale = vel.length() / (0.97 * ficha.escala) * 0.55 if anda else 1.0
			if ap.current_animation != quer: ap.play(quer, 0.22)
		"esmaga":
			if t > 0.66 and not _bateu:
				_bateu = true; var p := Vector3(global_position.x + lado * 2.0, chao(), global_position.z + 0.2); bate(p + Vector3(0, 0.6, 0), 2.1, ficha.dano, 8.0); Game.cam.treme(0.8); Sound.toca("pancada", -3.0); Game.combate.fx.onda(p, 3.0, Color("5fa8ff"), 0.6); Game.combate.fx.respingo(p, Vector3.UP, 6.0, 24, InkFx.AZUL, 0.18, 0.8); Game.combate.fx.mancha(p, 2.8, InkFx.AZUL, 2.5)
			if t > 1.35: muda("segue")
	global_position.y = lerpf(global_position.y, chao(), 1.0 - exp(-dt * 14.0))
