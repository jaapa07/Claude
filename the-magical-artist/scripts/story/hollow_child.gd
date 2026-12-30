extends StoryScene
## O oco da árvore: folhas demais, juntas demais. Três passadas de mão e aparece quem dorme embaixo.

const CORES := [Color("d86a3a"), Color("e0a13c"), Color("a8482f"), Color("7f9a4a"), Color("c98a4a")]

func _cena(p: Dictionary) -> void:
	var o: Vector3 = m.mundo.marcos[p.get("marco", "oco_dentro")]; var lugar := Vector3(o.x - 1.7, 0, minf(o.z + 2.0, 1.2)); lugar.y = chao(lugar.x); cam.cena(o + Vector3(-0.6, 1.5, 6.4), o + Vector3(-0.35, 0.55, 0), 1.2, 36.0); await j.vai_para(lugar, 2.6); j.vira(o)
	m.bichos.poe_vultos([["crianca", "crianca", "dormindo", o.x, o.z, 0.3, o.y - chao(o.x)]]); var folhas := _monte(o + Vector3(0, 0.1, 0.35)); await falas(p.get("antes", [])); hud.cala()
	var plano := Node3D.new(); Game.nivel.add_child(plano); plano.global_position = o + Vector3(0, 0.42, 0.9); var tr: Array = []
	for k in 3:
		var l := PackedVector2Array(); var d := 1.0 if k % 2 == 0 else -1.0
		for i in 25: var u := i / 24.0; l.append(Vector2(d * lerpf(-0.8, 0.8, u), 0.30 - 0.26 * k + 0.16 * sin(PI * u)))
		tr.append(l)
	var est := {"n": 0}; var leva := func(u: float) -> void:
		while est.n < mini(int(u * folhas.size()), folhas.size()):
			_voa(folhas[est.n]); est.n += 1; if est.n % 7 == 0: Sound.toca("folhas", -5.0, randf_range(0.9, 1.15))
	m.rito.sozinho = Game.auto; m.rito.cores = [Color("ffb52e"), Color("fff2c8")]; await m.rito.conduz("", plano, tr, leva, 0.62); m.rito.guarda(); m.rito.cores = []; plano.queue_free(); leva.call(1.0)
	j.corpo.base("loco", 0.3); await espera(0.6); Sound.toca("nota", -6.0, 0.75); await falas(p.get("depois", [])); hud.cala()

func _monte(o: Vector3) -> Array:
	var l: Array = []; var g := RandomNumberGenerator.new(); g.seed = 5; var qm := _folha(); var mts: Array = CORES.map(func(c: Color) -> StandardMaterial3D: var mt := StandardMaterial3D.new(); mt.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; mt.albedo_color = c.darkened(0.12); mt.cull_mode = BaseMaterial3D.CULL_DISABLED; return mt)
	for i in 54:
		var n := MeshInstance3D.new(); n.mesh = qm; n.material_override = mts[i % 5]; n.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; Game.nivel.add_child(n); var x := g.randf_range(-0.95, 0.95); n.global_position = o + Vector3(x, 0.52 * (1.0 - x * x) * g.randf_range(0.35, 1.0), g.randf_range(-0.1, 0.25))
		n.rotation = Vector3(g.randf_range(-0.9, 0.3), g.randf_range(-0.5, 0.5), g.randf() * TAU); n.scale = Vector3.ONE * g.randf_range(0.8, 1.35); l.append(n)
	l.sort_custom(func(a: Node3D, b: Node3D) -> bool: return a.position.y > b.position.y); return l

func _folha() -> ArrayMesh:
	var st := SurfaceTool.new(); st.begin(Mesh.PRIMITIVE_TRIANGLES)
	for i in 12:
		for q: int in [-1, i, i + 1]: var a := TAU * q / 12.0; st.add_vertex(Vector3.ZERO if q < 0 else Vector3(cos(a) * 0.17, sin(a) * 0.085 * (1.0 - 0.35 * cos(a)), 0.02 * sin(a)))
	return st.commit()

func _voa(f: Node3D) -> void:
	if not is_instance_valid(f): return
	var tw := f.create_tween().set_parallel(); var d := Vector3(randf_range(-1.6, 1.6), randf_range(0.7, 1.5), randf_range(0.5, 1.4)); tw.tween_property(f, "position", f.position + d, 0.7).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_OUT); tw.tween_property(f, "rotation", f.rotation + Vector3(4, 3, 5), 0.9); tw.tween_property(f, "scale", Vector3.ONE * 0.01, 0.9); tw.chain().tween_callback(f.queue_free)
