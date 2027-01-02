extends StoryScene
## Levar a xícara acesa pela rua (capítulo 27, jogada). O calor é um círculo no chão: quem fica dentro dele acorda. A água das poças bebe o calor; o fogo e quem já acordou devolvem. Ninguém perde: xícara fria só não acorda ninguém.
## passo: {a, b: o trecho, quantos, pocas: [[x, z, rx, rz]...], falas: {"1": [[quem, texto]...], ...}: pela ordem em que acordam, molhou, esfriou, perto: [quem, texto]}
const RAIO := Vector2(0.9, 2.7)
var _molhou := false
var _esfriou := false

func _cena(p: Dictionary) -> void:
	var t := Game.nivel.degelo as Thaw; var Copo := load("res://scripts/story/warm_cup.gd"); if not is_instance_valid(Copo.copo) or Copo.copo.dono == null: Copo.na_mao(j)
	var copo: Node3D = Copo.copo; var calor := 0.9; var n := 0; var chia := 0.0; var faz := {}
	for q: Array in p.pocas: var o := t.poca(q[0], q[1], q[2], q[3]); o.create_tween().tween_property(o, "cresce", 1.0, 1.5)
	var roda := _circulo(); var mr: StandardMaterial3D = roda.material_override; Game.nivel.add_child(roda)
	while n < int(p.quantos):
		await m.get_tree().physics_frame; if not m.is_inside_tree(): await m.nunca
		var dt := m.get_physics_process_delta_time(); var jp := j.global_position; var l: Array = t.gente().filter(func(g: FrozenPerson) -> bool: return not Thaw.acordada(g) and g.position.x > float(p.a) and g.position.x < float(p.b) and g.mov != "ajoelhada")
		if l.is_empty(): break
		l.sort_custom(func(a: FrozenPerson, b: FrozenPerson) -> bool: return absf(a.position.x - jp.x) < absf(b.position.x - jp.x)); var alvo: FrozenPerson = l[0]; m.alvo_x = alvo.position.x; m.alvo_z = -1.0 if absf(alvo.position.x - jp.x) < 5.0 else 1.5
		var agua: bool = j.is_on_floor() and t.na_poca(jp); var perto: bool = Game.nivel.gelo.no_calor(jp) or t.gente().any(func(g: FrozenPerson) -> bool: return Thaw.acordada(g) and absf(g.position.x - jp.x) < 2.6)
		if Game.cena or m.em_cena(): continue
		calor = clampf(calor + dt * (-0.34 if agua else 0.55 if perto else -0.022), 0.0, 1.0); copo.lume = calor; chia -= dt
		if agua and chia <= 0.0: chia = 0.28; fx.respingo(jp + Vector3(0, 0.15, 0.3), Vector3.UP, 1.9, 6, [Color("ffffff"), Color("dfeaf2")], 0.16, 0.9); Sound.toca("seca", -12.0, 1.7)
		if agua and not _molhou and calor < 0.75: _molhou = true; hud.voz.ja(p.molhou[0], p.molhou[1])
		if calor < 0.12 and not _esfriou: _esfriou = true; hud.voz.ja(p.esfriou[0], p.esfriou[1])
		if calor > 0.5: _esfriou = false
		if calor < 0.14: var v := _quem_esquenta(t, jp); m.alvo_x = v; m.alvo_z = -1.0
		var r := lerpf(RAIO.x, RAIO.y, calor); roda.global_position = Vector3(jp.x, chao(jp.x) + 0.06, jp.z); roda.scale = Vector3.ONE * r; mr.albedo_color.a = 0.45 + 0.55 * calor
		for g: FrozenPerson in l:
			var d := Vector2(g.position.x - jp.x, (g.position.z - jp.z) * 0.66).length(); var k: float = faz.get(g, 0.0)
			if d < r + 0.25 and calor > 0.12: k += dt * (0.35 + calor)
			else: k = maxf(k - dt * 0.15, 0.0)
			faz[g] = k; g.geada(1.0 - minf(k, 1.0) * 0.9); if randf() < k * dt * 9.0: fx.respingo(g.position + Vector3(randf_range(-0.3, 0.3), randf_range(0.4, 1.3) * g.scale.y, 0.3), Vector3.DOWN, 0.6, 2, Thaw.COR_AGUA, 0.06, 0.5)
			if k >= 1.0: n += 1; Thaw.acorda(g); calor = minf(calor + 0.35, 1.0); fx.onda(g.position + Vector3(0, 0.05, 0), 2.6, Color("ffb45a"), 0.8, 0.14); hud.palavras.diz(str(n) + " de " + str(int(p.quantos)), g.position + Vector3(0, 2.1 * g.scale.y, 0.3), Color("ffe08a"), 44); _conta(p.falas.get(str(n), []))
	m.alvo_x = INF; m.alvo_z = 0.0; var tw := roda.create_tween(); tw.tween_property(mr, "albedo_color:a", 0.0, 0.6); tw.tween_callback(roda.queue_free); await m.get_tree().create_timer(0.8, false).timeout

func _conta(l: Array) -> void: for f: Array in l: hud.voz.fala(f[0], f[1])
func _quem_esquenta(t: Thaw, p: Vector3) -> float:
	var x := INF; for g: FrozenPerson in t.gente(): if Thaw.acordada(g) and absf(g.position.x - p.x) < absf(x - p.x): x = g.position.x
	for f: Node3D in Game.nivel.gelo.fogos(): if f.estado == "acesa" and absf(f.global_position.x - p.x) < absf(x - p.x): x = f.global_position.x
	return x if x != INF else p.x

## O círculo do calor: um miolo de brasa que some para fora e um fio de tinta vermelha na beira.
func _circulo() -> MeshInstance3D:
	var st := SurfaceTool.new(); st.begin(Mesh.PRIMITIVE_TRIANGLES); var faixas := [[0.0, 0.0], [0.72, 0.20], [0.93, 0.34], [0.935, 0.95], [1.0, 0.85], [1.005, 0.0]]
	for i in 64:
		for k in faixas.size() - 1:
			for q: Array in [[k, 0], [k + 1, 0], [k + 1, 1], [k, 0], [k + 1, 1], [k, 1]]: var a: float = TAU * (i + q[1]) / 64.0; var f: Array = faixas[q[0]]; var r: float = float(f[0]) * (1.0 + 0.012 * sin(a * 5.0) + 0.01 * sin(a * 9.0)); st.set_color(Color(Color("ff8a4a") if q[0] < 3 else Color("e8431f"), f[1])); st.add_vertex(Vector3(cos(a) * r, 0, sin(a) * r * 0.9))
	var n := MeshInstance3D.new(); n.mesh = st.commit(); n.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; var mt := StandardMaterial3D.new(); mt.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; mt.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA; mt.vertex_color_use_as_albedo = true; mt.cull_mode = BaseMaterial3D.CULL_DISABLED; mt.render_priority = 2; n.material_override = mt; return n
