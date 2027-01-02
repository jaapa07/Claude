extends HandGame
## A luz da tarde (capítulo 16, jogada): o sol entra por cima do muro, e as bacias com água jogam a luz de uma para a outra, até a folha.
## passo: {sol: [x, y, z], folha: [x, y, z], bacias: [{x, z, alvos: [[x, y, z]...], certo: n, erra: {"0": [quem, texto]}, acerta: [quem, texto]}]}. O alvo certo de cada uma é a bacia seguinte (ou a folha).
const ALTO := 0.78
var _raios: Array[MeshInstance3D] = []
var _pocas: Array[MeshInstance3D] = []

func _cena(p: Dictionary) -> void:
	var l: Array = []; var n: int = p.bacias.size()
	for q: Dictionary in p.bacias:
		var no := MeshInstance3D.new(); no.mesh = WorldKit.malha("at_bacia"); Game.nivel.add_child(no); no.global_position = Vector3(q.x, chao(q.x), q.z); l.append({"no": no, "d": q, "vira": int(q.get("vira", 0)), "ja": false, "o": Vector3(q.x, chao(q.x) + ALTO, q.z)})
	var lado_a_lado := Gradient.new(); lado_a_lado.offsets = PackedFloat32Array([0.0, 0.30, 0.44, 0.5, 0.56, 0.70, 1.0]); lado_a_lado.colors = PackedColorArray([0.0, 0.16, 0.42, 0.85, 0.42, 0.16, 0.0].map(func(f: float) -> Color: return Color(1, 1, 1, f)))
	var em_volta := Gradient.new(); em_volta.offsets = PackedFloat32Array([0.0, 0.25, 1.0]); em_volta.colors = PackedColorArray([Color(1, 1, 1, 0.95), Color(1, 1, 1, 0.5), Color(1, 1, 1, 0)])
	var tr := GradientTexture2D.new(); tr.gradient = lado_a_lado; tr.width = 4; tr.height = 64; tr.fill_from = Vector2(0, 0); tr.fill_to = Vector2(0, 1); var tp := GradientTexture2D.new(); tp.gradient = em_volta; tp.width = 64; tp.height = 64; tp.fill = GradientTexture2D.FILL_RADIAL; tp.fill_from = Vector2(0.5, 0.5); tp.fill_to = Vector2(1.0, 0.5)
	for i in n + 1:
		_raios.append(_luz(tr)); _pocas.append(_luz(tp))
	var papel := quadro(UiKit.tx("papel_nota.webp"), Vector2(1.7, 2.1)); Game.nivel.add_child(papel); papel.global_position = _v(p.folha) - Vector3(0, 0, 0.05)
	var sol := Vector3(p.sol[0], p.sol[1], p.sol[2]); m.entra_cena(); cam.cena(Vector3(p.bacias[0].x + 2.2, 3.0, 10.4), Vector3(p.bacias[0].x + 2.6, 1.3, -1.6), 1.2, 46.0); _mostra(l, sol); Sound.toca("nota", -6.0, 0.8); await espera(1.3); await falas(p.get("antes", [])); hud.cala(); await m.sai_cena(0.8); hud.objetivo(p.get("objetivo", "Leve a luz até a folha"))
	var vez := 0
	while vez < n:
		await passa(); var q: Dictionary = l[vez]; m.alvo_x = q.o.x; var perto: Dictionary = {}; for i in n: if i >= vez and absf(j.global_position.x - l[i].o.x) < 1.25 and j.livre() and j.is_on_floor(): perto = l[i]
		m.convite_extra = "Virar a bacia" if not perto.is_empty() else ""
		if perto.is_empty() or not Input.is_action_just_pressed("usar"): continue
		var d: Dictionary = perto.d; perto.vira = (int(perto.vira) + 1) % (d.alvos as Array).size(); Sound.toca("molha", -6.0, 1.1); fx.respingo(perto.o, Vector3.UP, 1.6, 8, [Color("dff2ff"), Color("9fd4f4")], 0.05, 0.5); var no: Node3D = perto.no; no.create_tween().tween_property(no, "rotation:y", no.rotation.y + 0.9, 0.35).set_trans(Tween.TRANS_BACK); _mostra(l, sol)
		if perto.o != q.o:
			if not hud.voz.ocupada(): hud.voz.ja("tinta", "Nessa ainda não chega luz. Comece pela que já brilha.")
		elif int(perto.vira) == int(d.certo):
			vez += 1; perto.ja = true; m.convite_extra = ""; Sound.toca("nota", -1.0, PaintGap.ESCALA[vez]); Sound.toca("perfeita", -8.0, 1.0 + 0.1 * vez); fx.clarao(l[vez].o if vez < n else _v(p.folha), 2.2, 0.5, 1.0, 1.2); if d.has("acerta"): hud.voz.ja(d.acerta[0], d.acerta[1])
		elif (d.get("erra", {}) as Dictionary).has(str(perto.vira)): hud.voz.ja(d.erra[str(perto.vira)][0], d.erra[str(perto.vira)][1])
	m.alvo_x = INF; hud.oferece(""); m.entra_cena(); var f := _v(p.folha); cam.cena(f + Vector3(-1.6, 0.9, 7.0), f + Vector3(-0.8, -0.2, 0), 1.2, 42.0); await espera(1.2); await falas(p.get("depois", [])); hud.cala(); papel.queue_free()
	for r in _raios + _pocas: m.get_tree().create_timer(float(p.get("dura", 60.0)), false).timeout.connect(r.queue_free)

func _v(a: Array) -> Vector3: return Vector3(a[0], a[1], a[2])
func _luz(t: Texture2D) -> MeshInstance3D:
	var mt := StandardMaterial3D.new(); mt.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; mt.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA; mt.cull_mode = BaseMaterial3D.CULL_DISABLED; mt.albedo_texture = t; mt.albedo_color = Color(1.0, 0.95, 0.66); mt.render_priority = 3
	var r := MeshInstance3D.new(); r.mesh = QuadMesh.new(); r.material_override = mt; r.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; r.visible = false; Game.nivel.add_child(r); return r

## O caminho da luz até onde ela chega hoje.
func _mostra(l: Array, sol: Vector3) -> void:
	for r: MeshInstance3D in _raios + _pocas: r.visible = false
	_raio(0, sol, l[0].o)
	for i in l.size():
		_raio(i + 1, l[i].o, _v(l[i].d.alvos[int(l[i].vira)])); if int(l[i].vira) != int(l[i].d.certo): return

## Uma faixa de luz de a até b, e a mancha clara onde ela bate. Cresce como quem corre.
func _raio(i: int, a: Vector3, b: Vector3) -> void:
	var r := _raios[i]; var q := _pocas[i]; var d := b - a; var s := Vector3(0, 0, 1).cross(d).normalized() * 0.85; var z := d.normalized().cross(s.normalized()); var novo: bool = r.get_meta("ate", Vector3.INF) != b; r.set_meta("ate", b); r.visible = true; q.visible = true
	q.global_transform = Transform3D(Basis.from_scale(Vector3.ONE * 1.9), b + Vector3(0, 0, 0.10)); var poe := func(u: float) -> void: r.global_transform = Transform3D(Basis(d * u, s, z), a + d * 0.5 * u); q.visible = u > 0.95 and r.visible
	if novo: r.create_tween().tween_method(poe, 0.05, 1.0, 0.35)
	else: poe.call(1.0)
