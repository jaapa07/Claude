extends StoryScene
## Qual chapéu tremeu? (jogada): chapéus largados na areia. Só um tem alguém embaixo, e esse treme. Puxar o certo tira o chapéu do Sedento antes da luta; puxar um vazio rende gotas de tinta e uma risada.
## passo: {rodadas: [{x: [..], certo: i, sai: "sedento"|"respingo"..., voz: [quem, texto]}], vazio: [[quem, texto]...], sussurro: [quem, texto], arena: [a, b], musica, depois}

func _cena(p: Dictionary) -> void:
	var erros := 0; var leve := QuietGround.na(m, p)
	for r: Dictionary in p.rodadas:
		var l: Array = []; for i in (r.x as Array).size(): l.append(_chapeu(float(r.x[i]), 0.35 * (1.0 if i % 2 == 0 else -1.0)))
		var certo: int = r.certo; var fez := false; var t := 0.0; if r.has("voz"): hud.voz.fala(r.voz[0], r.voz[1])
		while not fez:
			await m.get_tree().physics_frame; if not m.is_inside_tree(): await m.nunca
			t += m.get_physics_process_delta_time(); var forca := 0.05 + 0.03 * mini(erros, 3); var c: Node3D = l[certo]; var treme := fmod(t, 1.7) < 0.55; c.rotation.z = 0.10 + (forca * 1.6 * sin(t * 46.0) if treme else 0.0); c.position.x = float(r.x[certo]) + (forca * 0.5 * sin(t * 53.0) if treme else 0.0)
			if treme and fmod(t, 1.7) < 0.03: Sound.toca("areia", -15.0, 1.6)
			m.alvo_x = c.position.x; var perto := -1; for i in l.size(): if is_instance_valid(l[i]) and absf((l[i] as Node3D).position.x - j.global_position.x) < 1.0: perto = i
			m.convite_extra = "Puxar o chapéu" if perto >= 0 and j.livre() and j.is_on_floor() else ""
			if m.convite_extra == "" or not Input.is_action_just_pressed("usar"): continue
			m.convite_extra = ""; j.corpo.gesto("comandar_golpe", 0.05, 1.5); var o := (l[perto] as Node3D).global_position; fx.respingo(o, Vector3.UP, 3.4, 14, [Color("c99a5e"), Color("f0d6a4")], 0.10, 0.7, 0.5); Sound.toca("areia"); _voa(l[perto]); l[perto] = null
			if perto == certo: fez = true; break
			erros += 1; Sound.toca("riso", -9.0, 1.4); Game.combate.gotas.solta(o + Vector3(0, 0.6, 0.3), 4); var f: Array = p.sussurro if erros == 2 else p.vazio[(erros - 1) % (p.vazio as Array).size()]; hud.voz.ja(f[0], f[1])
		m.alvo_x = INF; m.convite_extra = ""; hud.oferece(""); for q: Variant in l: if q != null and is_instance_valid(q): _voa(q, 0.6)
		_descobre(); await m._luta({"arena": p.arena, "ondas": [[[r.sai, r.x[certo], 0.0]]], "musica": p.get("musica", "combate"), "depois": p.get("depois", "deserto"), "dist": 11.6}); await espera(0.5)
	if leve: leve.acaba()

## Quem foi puxado sai sem chapéu.
func _descobre() -> void:
	var t := 0.0
	while t < 6.0 and m.is_inside_tree():
		await m.get_tree().process_frame; t += m.get_process_delta_time()
		for e: InkEnemy in Game.combate.inimigos: if e.tipo == "sedento" and e.estado != "nasce" and e.get("chapeu"): e.call("derruba_chapeu", -j.lado); return

func _chapeu(x: float, z: float) -> Node3D:
	var cena := (load("res://assets/creatures/sedento_chapeu.glb") as PackedScene).instantiate(); var n: MeshInstance3D = InkMaterials.malhas(cena)[0]; n.get_parent().remove_child(n); n.owner = null; cena.free(); var mt := ShaderMaterial.new(); mt.shader = load("res://assets/creatures/raiva/corpo.gdshader"); mt.set_shader_parameter("tex", load("res://assets/creatures/sedento_cor.png")); var o := ShaderMaterial.new(); o.shader = load("res://assets/creatures/raiva/contorno.gdshader"); mt.next_pass = o; n.material_override = mt
	Game.nivel.add_child(n); n.position = Vector3(x, chao(x) + 0.10, z); n.rotation = Vector3(0.06, x, 0.10); n.scale = Vector3.ONE * 1.12; InkMaterials.ajusta(mt, "pivo", n.global_position - Vector3(0, 0.3, 0)); return n

func _voa(n: Node3D, k := 1.0) -> void:
	var de := n.position; var s := randf_range(-1.0, 1.0); var tw := n.create_tween(); tw.tween_method(func(u: float) -> void: n.position = de + Vector3(s * 2.4 * u, 2.6 * k * sin(PI * u * 0.8), -1.6 * u); n.rotation.y += 0.24; n.scale = Vector3.ONE * 1.12 * (1.0 - smoothstep(0.7, 1.0, u)), 0.0, 1.0, 0.9); tw.tween_callback(n.queue_free)
