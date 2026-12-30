extends StoryScene
## O retrato falado: quem viu conta, e o jogador pinta no papel. Na ida sai um monstro; na volta, o verso da mesma folha mostra quem ele é.
## passo: {que: "monstro" | "amigo", antes: [], tracos: [[quem, texto] por traço], depois: []}

const TINTAS := {"monstro": [Color("241a4a"), Color("8d2fe0")], "amigo": [Color("1f4fd0"), Color("d6f4ff")]}

func _cena(p: Dictionary) -> void:
	var o := j.global_position + Vector3(1.05, 1.45, 0.35); j.vira(o); cam.cena(o + Vector3(-0.35, 0.0, 4.9), o + Vector3(-0.35, -0.28, 0), 0.9, 36.0)      # enquanto falam, os rostos ficam acima da caixa
	await falas(p.get("antes", [])); hud.cala(); cam.cena(o + Vector3(-0.35, 0.52, 4.9), o + Vector3(-0.35, 0.24, 0), 0.6, 36.0)
	var f := Folha.new(p.que); Game.nivel.add_child(f); f.global_position = o + Vector3(0, -0.5, 0); f.scale = Vector3(0.05, 0.05, 1); Sound.toca("papel", -3.0); var tw := f.create_tween().set_parallel().set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT); tw.tween_property(f, "scale", Vector3.ONE, 0.45); tw.tween_property(f, "global_position", o, 0.45); await espera(0.5)
	var diz_ := func(i: int) -> void: if i < (p.tracos as Array).size(): hud.voz.ja(p.tracos[i][0], p.tracos[i][1])
	m.rito.sozinho = Game.auto; m.rito.cores = TINTAS[p.que]; m.rito.pincelada.connect(diz_); await m.rito.conduz("", f, f.tracos, f.leva, 0.62); m.rito.pincelada.disconnect(diz_); m.rito.guarda(); m.rito.cores = []; f.leva(1.0); Sound.toca("premio", -4.0); fx.clarao(o + Vector3(0, 0, 0.3), 2.0, 0.5, 0.8, 1.0); j.corpo.base("loco", 0.3); await espera(0.9)
	hud.voz.limpa(); await falas(p.get("depois", [])); hud.cala(); var t2 := f.create_tween().set_parallel(); t2.tween_property(f, "scale", Vector3.ONE * 0.05, 0.45); t2.tween_property(f, "global_position", j.corpo.livro.centro(), 0.45); t2.chain().tween_callback(f.queue_free); Sound.toca("papel", -5.0, 1.2); await espera(0.45)

## O papel e o que já foi pintado nele.
class Folha extends Node3D:
	const MONSTRO := [
		[[-0.52, -0.30], [-0.60, 0.05], [-0.62, 0.62], [-0.34, 0.30], [0.0, 0.34], [0.34, 0.30], [0.62, 0.62], [0.60, 0.05], [0.52, -0.30]],
		[[-0.44, -0.16], [-0.32, -0.46], [-0.20, -0.16], [-0.08, -0.46], [0.04, -0.16], [0.16, -0.46], [0.28, -0.16], [0.40, -0.46], [0.46, -0.16]],
		[[-0.44, 0.22], [-0.14, 0.04], [-0.36, 0.02], [0.0, -0.06], [0.36, 0.02], [0.14, 0.04], [0.44, 0.22]]]
	const AMIGO := [
		[[-0.30, -0.34], [-0.52, -0.05], [-0.50, 0.30], [-0.38, 0.60], [-0.20, 0.38], [0.0, 0.34], [0.20, 0.38], [0.38, 0.60], [0.50, 0.30], [0.52, -0.05], [0.30, -0.34]],
		[[-0.40, 0.10], [-0.28, 0.20], [-0.15, 0.08], [0.0, -0.10], [0.15, 0.08], [0.28, 0.20], [0.40, 0.10]],
		[[-0.28, -0.16], [-0.16, -0.28], [0.0, -0.16], [0.16, -0.28], [0.28, -0.16]]]
	const BICO := [[false, true, true], [false, false, false]]                             # traços de canto vivo ou curvos
	var tracos: Array = []
	var _im := ImmediateMesh.new()
	var _cor := Color.BLACK
	func _init(que: String) -> void:
		var bom := que == "amigo"; _cor = Color("1f4fd0") if bom else Color("241a4a")
		for l: Array in AMIGO if bom else MONSTRO:
			var v: Array[Vector2] = []; for q: Array in l: v.append(Vector2(q[0], q[1]) * 0.92)
			tracos.append(PackedVector2Array(v) if BICO[1 if bom else 0][tracos.size()] else Footprints.liso(v))
		var pm := ImmediateMesh.new(); pm.surface_begin(Mesh.PRIMITIVE_TRIANGLES); var b := PackedVector2Array(); var r := RandomNumberGenerator.new(); r.seed = 5
		for c: Array in [[-0.78, -0.72, 0.78, -0.72], [0.78, -0.72, 0.78, 0.80], [0.78, 0.80, -0.78, 0.80], [-0.78, 0.80, -0.78, -0.72]]:
			for i in 12: b.append(Vector2(c[0], c[1]).lerp(Vector2(c[2], c[3]), i / 12.0) + Vector2(r.randf_range(-0.018, 0.018), r.randf_range(-0.018, 0.018)))
		for i in b.size():
			var a := b[i]; var d := b[(i + 1) % b.size()]
			for q: Vector2 in [Vector2.ZERO, a, d]: pm.surface_set_color(Color("fbf0d2") if q == Vector2.ZERO else Color("e3c690")); pm.surface_add_vertex(Vector3(q.x, q.y, 0))
		pm.surface_end(); for k: Mesh in [pm, _im]: var mi := MeshInstance3D.new(); mi.mesh = k; var mt := StandardMaterial3D.new(); mt.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; mt.vertex_color_use_as_albedo = true; mt.cull_mode = BaseMaterial3D.CULL_DISABLED; mt.disable_fog = true; mi.material_override = mt; mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; add_child(mi); mi.position.z = 0.012 if k == _im else 0.0
	func leva(u: float) -> void:
		_im.clear_surfaces(); var n := tracos.size(); if u <= 0.002: return
		_im.surface_begin(Mesh.PRIMITIVE_TRIANGLES)
		for t in n:
			var p: PackedVector2Array = tracos[t]; var k := clampf(u * n - t, 0.0, 1.0) * (p.size() - 1)
			for i in p.size() - 1:
				if k <= i: break
				var a := p[i]; var b := a.lerp(p[i + 1], minf(k - i, 1.0)); var l := (p[i + 1] - a).normalized().orthogonal() * 0.030; var e := (p[i + 1] - a).normalized() * 0.016
				for q: Vector2 in [a - e + l, b + e + l, b + e - l, a - e + l, b + e - l, a - e - l]: _im.surface_set_color(_cor); _im.surface_add_vertex(Vector3(q.x, q.y, 0))
		_im.surface_end()
