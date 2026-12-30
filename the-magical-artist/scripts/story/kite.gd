extends StoryScene
## A pipa do irmão: ele pinta uma pipa para quem acabou de lembrar, e ela sobe sozinha acima da praça apagada.
## passo: {id: quem lembrou, antes, tracos: [[quem, texto]], sobe: [[quem, texto]], depois}

const LADO := 0.62
var _mt := StandardMaterial3D.new()

static func riscos() -> Array:
	var a := LADO; var l := a * 0.78
	return [_reto([Vector2(0, a), Vector2(l, 0.08), Vector2(0, -a), Vector2(-l, 0.08), Vector2(0, a)]), Footprints.liso([Vector2(-l * 0.9, 0.08), Vector2(0, 0.18), Vector2(l * 0.9, 0.08)]), Footprints.liso([Vector2(0, -a), Vector2(0.16, -a - 0.20), Vector2(-0.10, -a - 0.38), Vector2(0.10, -a - 0.60)])]

func _cena(p: Dictionary) -> void:
	var c := m.festa.quem(p.id); if c == null: return
	var l := signf(j.global_position.x - c.global_position.x); if l == 0.0: l = -1.0
	var o := c.global_position + Vector3(l * 0.75, 1.55, 0.9); await j.vai_para(o + Vector3(l * 0.95, -1.55, -0.2), 2.4); j.vira(c.global_position); cam.cena(o + Vector3(0.1 * l, 0.05, 4.3), o + Vector3(0.05 * l, -0.15, 0), 1.0, 36.0); await falas(p.get("antes", [])); hud.cala()
	var plano := Node3D.new(); Game.nivel.add_child(plano); plano.global_position = o; var corpo := _papel(); plano.add_child(corpo); corpo.position.z = -0.02
	var diz_ := func(i: int) -> void: if i < (p.tracos as Array).size(): hud.voz.ja(p.tracos[i][0], p.tracos[i][1])
	m.rito.sozinho = Game.auto; m.rito.calado = true; m.rito.pincelada.connect(diz_); await m.rito.conduz("", plano, riscos(), func(u: float) -> void: _mt.albedo_color.a = u, 0.55); m.rito.pincelada.disconnect(diz_); m.rito.guarda(); m.rito.calado = false
	_mt.albedo_color.a = 1.0; fx.clarao(o + Vector3(0, 0, 0.3), 2.0, 0.5, 0.9, 1.0); Sound.toca("premio", -4.0); j.corpo.base("loco", 0.3); await espera(0.5)
	# sobe: o vento é a tinta dele. A linha fica na mão de quem lembrou.
	var linha := MeshInstance3D.new(); var im := ImmediateMesh.new(); linha.mesh = im; var ml := StandardMaterial3D.new(); ml.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; ml.albedo_color = Color("cfe6ff"); linha.material_override = ml; Game.nivel.add_child(linha); linha.extra_cull_margin = 20.0
	var alto := o + Vector3(2.0 * l, 4.6, -1.6); var tw := plano.create_tween().set_parallel(); tw.tween_property(plano, "global_position", alto, 3.4).set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_IN_OUT)
	var voa := func(u: float) -> void:
		plano.rotation.z = 0.16 * sin(u * 9.0) - 0.12 * l; plano.rotation.y = 0.22 * sin(u * 6.0); var a := (c as FestivalBody).mao("R") if c is FestivalBody else c.global_position + Vector3(0, 1, 0); var b: Vector3 = plano.global_position
		im.clear_surfaces(); im.surface_begin(Mesh.PRIMITIVE_LINE_STRIP); for i in 13: var k := i / 12.0; im.surface_add_vertex(a.lerp(b, k) - Vector3(0, sin(PI * k) * 0.35, 0))
		im.surface_end()
	var vt := plano.create_tween(); vt.tween_method(voa, 0.0, 60.0, 60.0); Sound.toca("folhas", -2.0); m.mundo.festa.cor(Color("8fc4ff"), 3.0, Color("ffd9a0"))
	cam.cena(o + Vector3(0.6 * l, 0.6, 8.4), o + Vector3(1.0 * l, 1.55, 0), 2.6, 42.0); await espera(2.2); await falas(p.get("sobe", [])); hud.cala(); await falas(p.get("depois", [])); hud.cala()
	plano.reparent(Game.nivel); vt.kill(); linha.queue_free(); var solta := plano.create_tween().set_parallel(); solta.tween_property(plano, "global_position", alto + Vector3(9.0 * l, 12.0, -14.0), 9.0).set_ease(Tween.EASE_IN).set_trans(Tween.TRANS_QUAD); solta.tween_property(plano, "rotation:z", 0.5, 9.0); solta.chain().tween_callback(plano.queue_free)

func _papel() -> MeshInstance3D:
	var a := LADO; var l := a * 0.78; var im := ImmediateMesh.new(); im.surface_begin(Mesh.PRIMITIVE_TRIANGLES); var v := [Vector2(0, a), Vector2(l, 0.08), Vector2(0, -a), Vector2(-l, 0.08)]; var meio := Vector2(0, 0.08); var cor := [Color("f6efe0"), Color("4f9bff"), Color("f6efe0"), Color("d8434f")]
	for i in 4:
		for q: Vector2 in [v[i], v[(i + 1) % 4], meio]: im.surface_set_color(cor[i]); im.surface_add_vertex(Vector3(q.x, q.y, 0))
	im.surface_end(); _mt.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; _mt.vertex_color_use_as_albedo = true; _mt.vertex_color_is_srgb = true; _mt.cull_mode = BaseMaterial3D.CULL_DISABLED; _mt.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA; _mt.albedo_color.a = 0.0
	var n := MeshInstance3D.new(); n.mesh = im; n.material_override = _mt; n.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; return n

## Um risco de lados retos: os cantos não arredondam.
static func _reto(l: Array) -> PackedVector2Array:
	var r := PackedVector2Array()
	for i in l.size() - 1:
		for k in 10: r.append((l[i] as Vector2).lerp(l[i + 1], k / 10.0))
	r.append(l[-1]); return r
