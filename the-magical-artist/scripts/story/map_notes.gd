extends StoryScene
## Andar pelo mapa de outra pessoa (capítulo 24, jogada): de noite, no branco, cada placa tem um recado escrito por quem passou antes. Um deles pede que se pise no que não se vê.
## passo: {placas: [{x, nome: no botão, falas, depois: [quem, texto] andando, que: "" | "lenha" | "ponte"}], ponte: [de, ate], ate, perdido: [quem, texto]}   {monta: true}: a ponte some no branco
## Ninguém perde: fora do caminho o vento só empurra de volta para a última placa.
func _cena(p: Dictionary) -> void:
	var f := Game.nivel.papel; f.ativo = false
	if p.get("monta", false): _esconde(p.ponte); return
	_esconde(p.ponte); var cl := CanvasLayer.new(); cl.layer = -1; m.add_child(cl); var v := ColorRect.new(); v.set_anchors_preset(Control.PRESET_FULL_RECT); v.mouse_filter = Control.MOUSE_FILTER_IGNORE; v.color = Color(0.62, 0.70, 0.90, 0.0); cl.add_child(v)
	var l: Array = (p.placas as Array).duplicate(); var fio := 0.0; var a: float = p.ponte[0]; var b: float = p.ponte[1]; var pisou := false; var luzes := {}
	for q: Dictionary in l: var s := quadro(Bonfire._luz_no_chao().albedo_texture, Vector2(3.4, 2.6)); (s.material_override as StandardMaterial3D).albedo_color = Color(1.0, 0.80, 0.30, 0.5); Game.nivel.add_child(s); s.rotation.x = -PI / 2; s.position = Vector3(q.x, chao(q.x) + 0.05, -1.0); luzes[q.x] = s
	while not l.is_empty() or j.global_position.x < float(p.ate):
		await m.get_tree().physics_frame; if not m.is_inside_tree(): await m.nunca
		var dt := m.get_physics_process_delta_time(); var x := j.global_position.x; v.color.a = move_toward(v.color.a, 0.0 if m.em_cena() else 0.20, dt * 0.5); fio -= dt
		if fio < 0.0 and not m.em_cena(): fio = 0.05; fx.respingo(Vector3(x + randf_range(-2.0, 9.0), chao(x) + randf_range(0.2, 3.4), randf_range(-1.5, 2.2)), Vector3(-1, 0.05, 0), 9.0, 2, [Color("ffffff"), Color("dbe6f8")], 0.09, 0.8, 0.1)
		# a ponte: cada tábua aparece embaixo do pé
		if x > a - 1.0 and x < b + 1.0:
			var i := f.folha(x + 0.75 * j.lado); if i >= 0 and f.est[i] > 1.5: f.est[i] = 0.0; f.azul[i] = 0.9; f._mudou = true; Sound.toca("laje", -6.0, 1.1); fx.respingo(Vector3(f.centro(i), chao(x) + 0.1, 0.5), Vector3.UP, 2.2, 10, [Color("ffffff"), Color("dcebf8")], 0.12, 0.8)
			if not pisou and x > a + 1.2: pisou = true; if p.has("pisou"): hud.voz.ja(p.pisou[0], p.pisou[1])
		if l.is_empty(): m.alvo_x = p.ate; continue
		var q: Dictionary = l[0]; m.alvo_x = q.x; if x > float(q.x) + 3.0: j.move_and_collide(Vector3(-5.0 * dt, 0, 0))
		var perto := absf(float(q.x) - x) < 1.2 and j.livre() and j.is_on_floor(); m.convite_extra = q.get("nome", "Ler a placa") if perto else ""
		if not perto or not Input.is_action_just_pressed("usar"): continue
		m.convite_extra = ""; m.alvo_x = INF; hud.oferece(""); l.pop_front(); m.entra_cena(); var o := Vector3(q.x, chao(q.x), -1.7); cam.cena(o + Vector3(-0.2, 1.65, 6.6), o + Vector3(-0.2, 1.0, 0), 0.9, 40.0); await j.vai_para(Vector3(q.x - 1.9, 0, -0.9), 2.4); j.vira(o + Vector3(0, 0, 1.9)); var nota := _nota(q.escrito); Game.nivel.add_child(nota); nota.global_position = o + Vector3(0.75, 2.02, 0.5); Sound.toca("papel", -4.0); await espera(0.5); await falas(q.falas); hud.cala(); nota.queue_free(); luzes[q.x].queue_free(); await m.sai_cena(0.6)
		if q.has("depois"): hud.voz.ja(q.depois[0], q.depois[1])
	m.convite_extra = ""; m.alvo_x = INF; f.refaz(); var tw := m.create_tween(); tw.tween_property(v, "color:a", 0.0, 0.8); tw.tween_callback(cl.queue_free)
## O recado, na letra corrida dele.
func _nota(t: String) -> Node3D:
	var no := Node3D.new(); no.add_child(quadro(UiKit.tx("papel_nota.webp"), Vector2(2.3, 1.16))); var r := Label3D.new(); r.font = UiKit.fonte("titulo"); r.text = t; r.font_size = 64; r.pixel_size = 0.0032; r.outline_size = 0; r.modulate = Color("5a3a1e"); r.position.z = 0.03; no.add_child(r); no.rotation.z = 0.04; no.scale = Vector3.ONE * 0.1; no.create_tween().tween_property(no, "scale", Vector3.ONE, 0.4).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT); return no
func _esconde(t: Array) -> void: var f := Game.nivel.papel; for i in f.n: if f.tem(f.centro(i)) and f.centro(i) > float(t[0]) and f.centro(i) < float(t[1]): f.est[i] = 2.0; f._mudou = true
