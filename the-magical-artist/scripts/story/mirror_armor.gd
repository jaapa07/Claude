extends StoryScene
## Três armaduras na sala e quatro no espelho: qual delas não está aqui? (capítulo 25). passo: {x: onde está a que sobra, verdadeiras: [x...], nega: [[quem, texto]...], acha: [quem, texto]}
static var sobra: MeshInstance3D
func _cena(p: Dictionary) -> void:
	if p.get("monta", false): _monta(p); return
	if not is_instance_valid(sobra): _monta(p)
	var e := Mirror.daqui(); var x: float = p.x; var n := sobra; var t := 0.0; var vez := 0; var pausa := 0.0
	while m.is_inside_tree():
		await m.get_tree().physics_frame; var dt := m.get_physics_process_delta_time(); t += dt; pausa -= dt; var d := x - j.global_position.x; m.alvo_x = x - 0.9; m.pede = "atacar" if absf(d) < 1.5 and d * j.lado > 0.0 and not m._pintando else ""; n.rotation.y = 0.10 * sin(t * 1.3) * smoothstep(4.0, 9.0, t)
		if not j.arma.estado in [MindWeapon.GOLPE, MindWeapon.GUIA, MindWeapon.PESADO]: continue
		if absf(d) < 1.8 and d * j.lado > -0.5: break
		if pausa <= 0.0 and (p.verdadeiras as Array).any(func(v: float) -> bool: return absf(v - j.global_position.x) < 1.6): pausa = 3.0; var f: Array = p.nega[mini(vez, p.nega.size() - 1)]; vez += 1; Sound.toca("bloqueio", -4.0, 0.9); hud.voz.ja(f[0], f[1])
	m.alvo_x = INF; m.pede = ""; await m.get_tree().create_timer(0.15, false).timeout; e.poe_modo(n, "igual"); var c := n.position + Vector3(0, 1.2, 0.3); Sound.toca("racha_mascara", 1.0, 0.9); Game.cam.treme(0.5); fx.clarao(c, 3.0, 0.35, 1.2, 1.3); if p.has("acha"): hud.voz.ja(p.acha[0], p.acha[1])
	for k in 5: fx.respingo(c + Vector3(0, -0.8 + 0.4 * k, 0), Vector3(randf_range(-0.8, 0.8), 0.7, 0.5), 4.2, 9, MirrorBoss.GELO, 0.15, 0.8)
	await m.get_tree().create_timer(0.12, false).timeout; e.larga(n); n.queue_free(); await espera(0.3)

## Ela já está no vidro antes de alguém contar.
func _monta(p: Dictionary) -> void:
	var e := Mirror.daqui(); var x: float = p.x; var n := WorldKit.peca("ep_armadura"); n.set_surface_override_material(0, WorldKit.nevado("ep_armadura")); Game.nivel.add_child(n); n.position = Vector3(x, chao(x), -1.5); n.scale = Vector3.ONE * 1.15; n.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; e.reflete(n, "so_la"); sobra = n
