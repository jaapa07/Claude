extends StoryScene
## A onda parada termina (capítulo 27, jogada): três costuras vermelhas enquanto o gelo cai, o {mapeiro} embaixo como prova de que a água cabe no canal, e um "JÁ" só para todo mundo. passo:
## {antes: falas, costuras: [[x, [quem, texto] depois]...], cada: segundos entre blocos, leif: x, conta: falas, ja: [quem, texto], errou: [[quem, texto]...], solta: [[quem, texto]...] (vozes), depois: falas}
var _cai := true
var _fim := false

func _cena(p: Dictionary) -> void:
	var t := Game.nivel.degelo as Thaw; var onda: Node3D = Game.nivel.pecas.ge_onda_mestra[0]; var ox: float = onda.global_position.x; var y := chao(ox); var o := Vector3(ox, y, 0); var k := 0; var leif: Villager = m.gente.mapeiro; var fios: Array[MeshInstance3D] = []
	m.entra_cena(); hud.cala(); for id: String in ["freya", "sigrid", "dylan", "bjorn"]: var v: Villager = m.gente[id]; v.segue(0.0); v.vai(ox + [-6.4, -8.4, -5.2, -7.4][k]); k += 1
	leif.segue(0.0); leif.vai(float(p.leif) - 4.6); cam.cena(o + Vector3(-1.6, 3.2, 13.4), o + Vector3(-1.6, 1.9, -4.0), 1.6, 48.0); await j.vai_para(Vector3(ox - 3.6, chao(ox - 3.6), 0.4), 3.0); j.vira(leif.global_position); await falas(p.antes); hud.cala()
	leif.vai(p.leif); await espera(0.8); leif.poe(Vector3(p.leif, chao(p.leif), -3.1), -1.0); await m.sai_cena(0.5); hud.objetivo("Costure a onda"); _desaba(p, t)
	# ---- as costuras: cada uma pede que ele pare embaixo da onda
	for q: Array in p.costuras:
		var x: float = q[0]; var f := _fio(Vector3(x, chao(x) + 0.1, -4.3)); fios.append(f); m.alvo_x = x; var tt := 0.0
		while true:
			await m.get_tree().physics_frame; if not m.is_inside_tree(): await m.nunca
			tt += m.get_physics_process_delta_time(); (f.material_override as StandardMaterial3D).albedo_color.a = 0.45 + 0.35 * sin(tt * 5.0); var perto := absf(j.global_position.x - x) < 1.1 and j.livre() and j.is_on_floor(); m.convite_extra = "Costurar a onda" if perto else ""
			if perto and Input.is_action_just_pressed("usar"): break
		m.convite_extra = ""; m.alvo_x = INF; hud.oferece(""); _cai = false; m.entra_cena(); var c := Vector3(x, chao(x), 0.0); cam.cena(c + Vector3(-0.5, 2.2, 7.4), c + Vector3(-0.3, 1.35, -3.0), 0.7, 46.0); await j.vai_para(Vector3(x - 1.5, c.y, -1.6), 3.4); j.vira(c + Vector3(0, 0, -4.0))
		var pl := Node3D.new(); Game.nivel.add_child(pl); pl.global_position = c + Vector3(0.2, 1.55, -3.0); var tr := PackedVector2Array(); for i in 33: var u := i / 32.0; tr.append(Vector2(0.30 * sin(u * TAU * 1.5) * (1.0 - 0.3 * u), lerpf(1.25, -1.0, u)))
		var era: Array = m.rito.cores; m.rito.cores = [Color(1.0, 0.26, 0.12), Color(1.0, 0.86, 0.55)]; m.rito.sozinho = Game.auto; await m.rito.conduz("", pl, [tr], func(_u: float) -> void: pass, 0.8); m.rito.cores = era; m.rito.guarda(); pl.queue_free(); j.corpo.base("loco", 0.3)
		(f.material_override as StandardMaterial3D).albedo_color = Color(1.0, 0.42, 0.16, 1.0); f.create_tween().tween_property(f, "scale", Vector3(1.9, 1.6, 1.0), 0.5).set_trans(Tween.TRANS_BACK); Sound.toca("seca", 0.0, 0.7); Sound.toca("completo", -6.0, 0.8 + 0.1 * fios.size()); cam.treme(0.5); fx.respingo(c + Vector3(0, 1.6, -3.4), Vector3(0, 0.4, 1), 5.0, 26, Thaw.COR_AGUA, 0.18, 0.9); fx.clarao(c + Vector3(0, 1.6, -3.2), 4.0, 0.5, 1.0, 1.4)
		(t.lagos.porto.mat as ShaderMaterial).set_shader_parameter("foco", Vector4(ox, -11.0, 5.0 + 4.0 * fios.size(), 0.25 * fios.size())); await espera(0.5); await diz(q[1][0], q[1][1]); hud.cala(); await m.sai_cena(0.4); _cai = true
	# ---- o JÁ de todo mundo
	_cai = false; _fim = true; m.entra_cena(); k = 0; for id: String in ["freya", "sigrid", "dylan", "bjorn"]: (m.gente[id] as Villager).vai(ox + [-4.6, -6.0, -3.5, -7.4][k]); k += 1
	cam.cena(o + Vector3(0.0, 2.7, 12.0), o + Vector3(0.0, 1.5, -4.0), 1.2, 48.0); await j.vai_para(Vector3(ox - 1.9, chao(ox - 1.9), -0.4), 3.4); j.vira(onda.global_position); await falas(p.conta); hud.cala(); await _ja(p, o)
	m.gente.bjorn.gesto("solta", 2.0); hud.voz.ja(p.ja[0], p.ja[1]); SoundRing.solta(m.gente.bjorn.global_position + Vector3(0, 1.4, 0.3), 12.0, 0.0, "som", 1.1, -4.0); j.corpo.base("comandar", 0.1); await espera(0.35)
	# ---- sete anos de onda
	Sound.toca("onda_longe", 4.0, 0.7); Sound.toca("pancada", 2.0, 0.6); Sound.toca("quebra_vaso", 0.0, 0.5); cam.treme(1.3); Sound.musica("amanhecer", 0.6); fx.clarao(o + Vector3(0, 3.0, -5.0), 12.0, 1.0, 1.4, 1.8); cam.cena(o + Vector3(0.6, 4.6, 16.0), o + Vector3(0.6, 1.6, -6.0), 2.4, 50.0); var mt: ShaderMaterial = t.lagos.porto.mat
	for f in fios: f.queue_free()
	mt.set_shader_parameter("foco", Vector4.ZERO); var oy := onda.global_position.y; var esc := onda.scale; var tw := onda.create_tween().set_parallel(); tw.tween_method(func(u: float) -> void: mt.set_shader_parameter("preso", 1.0 - u), 0.0, 1.0, 1.4); tw.tween_property(onda, "global_position:y", oy - 9.0, 2.6).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_IN); tw.tween_property(onda, "scale", esc * Vector3(1.25, 0.55, 1.1), 2.6).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_IN); tw.tween_property(onda, "rotation:x", 0.35, 2.6)
	var s := 0.0
	while s < 2.8 * (0.5 if Game.auto else 1.0):
		await m.get_tree().process_frame; if not m.is_inside_tree(): await m.nunca
		var dt := m.get_process_delta_time(); var antes := int(s * 9.0); s += dt
		if int(s * 9.0) != antes: var xx := ox + randf_range(-9, 9); fx.respingo(Vector3(xx, y + randf_range(0.0, 2.0), -5.4), Vector3(randf_range(-0.3, 0.3), 1.0, 0.5), randf_range(7.0, 12.0), 30, [Color("ffffff"), Color("dff2ff"), Color("9fd4f4")], 0.34, 1.3); fx.respingo(Vector3(ox + randf_range(-6, 6), y + 5.0, -3.0), Vector3.DOWN, 2.0, 16, Thaw.COR_AGUA, 0.26, 1.2); cam.treme(0.35)
	for v: Node3D in [leif, j]: fx.respingo(v.global_position + Vector3(0, 1.5, 0.3), Vector3.UP, 3.0, 20, Thaw.COR_AGUA, 0.13, 0.9)
	onda.visible = false; _boia(); for q: Array in [[ox - 5.6, 1.5, 2.3, 1.1], [ox - 0.6, 2.0, 2.9, 1.2], [ox + 1.6, -2.0, 2.0, 1.0], [ox + 5.4, 1.2, 2.5, 1.2]]: var po := t.poca(q[0], q[1], q[2], q[3]); po.create_tween().tween_property(po, "cresce", 1.0, 0.8)
	k = 0; for g: FrozenPerson in t.gente(): if g.position.x > 300.0: Thaw.acorda(g, ["palmas", "ri"][k % 2]); k += 1
	for q: Array in p.solta: hud.voz.ja(q[0], q[1]); await espera(2.0)
	leif.gesto("susto", 1.5); cam.cena(o + Vector3(0.2, 2.1, 9.2), o + Vector3(0.2, 0.2, -1.6), 1.4, 44.0); j.corpo.base("loco", 0.3); j.vira(leif.global_position); await falas(p.depois); hud.cala()

## De tempos em tempos um pedaço da crista cai perto dele.
func _desaba(p: Dictionary, t: Thaw) -> void:
	var cai := 2.2; var k := 0
	while m.is_inside_tree() and not _fim:
		await m.get_tree().physics_frame; if not m.is_inside_tree(): return
		if not _cai or Game.cena or Game.menu or j.estado == PlayerController.VENCIDO: continue
		cai -= m.get_physics_process_delta_time(); if cai <= 0.0: cai = p.cada; k += 1; t.derruba(j.global_position.x + [0.0, 2.4, 0.6, -2.2][k % 4], clampf(j.global_position.z, -1.4, 1.4), 1.3, 5.0)

## O tempo certo, uma vez só. Errar só faz contar de novo.
func _ja(p: Dictionary, o: Vector3) -> void:
	var anel := RingTime.new(0.8); Game.nivel.add_child(anel); m._em_cena = false; Game.cena = false; m.montado = true; hud.dica("atacar", "Soltar no JÁ"); var b := 0.72; var erros := 0
	while true:
		var t := b * 3.0; var fez := INF; var dito := 0
		while t > -0.34 and fez == INF:
			await m.get_tree().physics_frame; if not m.is_inside_tree(): await m.nunca
			t -= m.get_physics_process_delta_time(); m._em_cena = false; anel.global_position = j.global_position + Vector3(0, 1.0, 0.5); anel.poe(maxf(t, 0.0) / (b * 2.0)); m.pede_golpe = absf(t) < 0.05
			if dito < 3 and t <= b * (2 - dito): hud.palavras.diz(["Um...", "dois...", "JÁ!"][dito], o + Vector3(-1.9, 2.7, 0.4), [Color("fff1cf"), Color("ffd98a"), Color("ff6a3a")][dito], [50, 58, 84][dito], 0.5); Sound.toca("tambor", [-10.0, -6.0, 0.0][dito], [0.9, 0.95, 1.1][dito]); dito += 1
			if (Input.is_action_just_pressed("atacar") or Input.is_action_just_pressed("usar")) and t < b * 1.6: fez = t
		m.pede_golpe = false
		if absf(fez) < 0.28: break
		hud.voz.ja(p.errou[erros % p.errou.size()][0], p.errou[erros % p.errou.size()][1]); erros += 1; await m.get_tree().create_timer(0.6, false).timeout
	anel.queue_free(); m.montado = false; hud.tira_dica(); Game.cena = true; m._em_cena = true

func _fio(a: Vector3) -> MeshInstance3D:
	var st := SurfaceTool.new(); st.begin(Mesh.PRIMITIVE_TRIANGLE_STRIP); for i in 15: var u := i / 14.0; var l := 0.075 * sin(PI * clampf(u, 0.06, 0.94)) + 0.01; var x := 0.22 * sin(u * 9.0) + 0.1 * sin(u * 23.0); for s: float in [-1.0, 1.0]: st.add_vertex(Vector3(x + l * s, u * 3.4, 0))
	var n := MeshInstance3D.new(); n.mesh = st.commit(); var mt := StandardMaterial3D.new(); mt.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; mt.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA; mt.cull_mode = BaseMaterial3D.CULL_DISABLED; mt.albedo_color = Color(0.95, 0.20, 0.10, 0.6); n.material_override = mt; n.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; Game.nivel.add_child(n); n.global_position = a; return n

func _boia() -> void:
	var b: Node3D = Game.nivel.pecas.get("ge_barco", [null])[0]; if b == null: return
	var y := b.position.y; var tw := b.create_tween().set_loops().set_trans(Tween.TRANS_SINE); tw.tween_property(b, "position:y", y + 0.16, 1.5); tw.parallel().tween_property(b, "rotation:z", 0.04, 1.5); tw.tween_property(b, "position:y", y - 0.06, 1.5); tw.parallel().tween_property(b, "rotation:z", -0.04, 1.5)
