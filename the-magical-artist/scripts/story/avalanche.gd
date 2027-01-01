extends StoryScene
## A montanha responde (capítulo 21, jogada): a neve desce atrás do sino em ondas. Quem bate no sino na hora parte a onda ao meio; cedo, o som se perde. Ninguém cai: se a onda chega, as mãos do {bjorn} a seguram.
## passo: {vezes, arena, quem, falas: [fala de cada onda], cedo: [quem, texto], segura: [[quem, texto]...], dica: [quem, texto]}
const DUR := 5.6
const HORA := [0.46, 0.95]
var _lados: Array[MeshInstance3D] = []

func _cena(p: Dictionary) -> void:
	var s: BigBell = load("res://scripts/story/choir.gd").sino; var v: Villager = m.gente[p.quem]; var a := Vector2(p.arena[0], p.arena[1]); j.limite = a; var base := chao(s.global_position.x); cam.luta = {"a": a.x, "b": a.y, "dist": 14.6}; Sound.musica("chefe", 0.8); var seguradas := 0; var avisou := false
	for k in 2: var o := WorldKit.peca("ms_neve_desce"); o.material_override = _neve(); o.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; Game.nivel.add_child(o); o.visible = false; _lados.append(o)
	var anel := quadro(null, Vector2(8.4, 8.4)); var mt := ShaderMaterial.new(); mt.shader = load("res://assets/environments/gelo/som.gdshader"); anel.material_override = mt; mt.set_shader_parameter("vida", 0.0); Game.nivel.add_child(anel); anel.global_position = s.global_position + Vector3(0, -1.2, 1.3); var tocou := [false]; var liga := func() -> void: tocou[0] = true
	s.tocou.connect(liga); m.pede_pesado = true
	for k in int(p.vezes):
		var t := 0.0; var soou := false; var dur := DUR - 0.35 * k; tocou[0] = false; if k < p.falas.size(): hud.voz.ja(p.falas[k][0], p.falas[k][1])
		for o in _lados: o.visible = true
		Sound.toca("onda_longe", -2.0, 0.7); Sound.toca("ruge", -12.0, 0.5)
		while true:
			await m.get_tree().physics_frame; if not m.is_inside_tree(): await m.nunca
			if Game.cena: continue
			var dt := m.get_physics_process_delta_time(); t += dt; var u := clampf(t / dur, 0.0, 1.0); var hora: bool = u > HORA[0] and u < HORA[1]; m.alvo_x = s.global_position.x - 1.6; m.hora_pesado = hora; _poe(s, base, u, 0.0); cam.treme(0.05 + 0.16 * u)
			var fecha := clampf(u / float(HORA[0]), 0.0, 1.0); mt.set_shader_parameter("u", lerpf(1.0, 0.34, fecha)); mt.set_shader_parameter("vida", 0.35 + 0.65 * fecha); mt.set_shader_parameter("cor", Color("ffb52e") if hora else Color("3f86ff")); mt.set_shader_parameter("claro", Color("fff3c0") if hora else Color("e0f2ff"))
			if hora and not soou: soou = true; Sound.toca("nota_alta", -4.0)
			if tocou[0]:
				tocou[0] = false
				if hora: await _parte(s, base, u); break
				elif not avisou: avisou = true; hud.voz.ja(p.cedo[0], p.cedo[1])
			if u >= 1.0: seguradas += 1; await _segura(s, v, base, p, seguradas); break
		mt.set_shader_parameter("vida", 0.0); await espera(0.9)
	s.tocou.disconnect(liga); m.pede_pesado = false; m.hora_pesado = true; m.alvo_x = INF; anel.queue_free(); for o in _lados: o.queue_free()
	cam.luta = {}; m._limites()

## As duas metades da onda. `u`: o quanto já desceu; `abre`: o quanto já se partiu.
func _poe(s: BigBell, base: float, u: float, abre: float) -> void:
	for k in 2:
		var l := -1.0 if k == 0 else 1.0; var o := _lados[k]; o.scale = Vector3(1.45, lerpf(2.6, 3.4, u), 1.7); o.global_position = Vector3(s.global_position.x + 1.0 + l * (8.6 + 15.0 * abre), base + lerpf(7.5, -0.4, pow(u, 0.8)) - 5.5 * abre, lerpf(-30.0, -9.6, u) + 7.0 * abre); o.rotation = Vector3(0.05 * sin(u * 40.0 + k), 0.16 * -l, 0.02 * sin(u * 31.0))
	if randf() < 0.5: fx.respingo(Vector3(s.global_position.x + randf_range(-9, 9), base + lerpf(11.0, 1.8, u), lerpf(-32.0, -7.6, u)), Vector3(0, 0.6, 1), 5.0, 10, [Color("ffffff"), Color("dcebf8")], 0.34, 0.9)

func _parte(s: BigBell, base: float, u: float) -> void:
	Sound.toca("quebra_vaso", -3.0, 0.5); cam.treme(1.0); Game.congela(0.08); var t := 0.0
	while t < 1.0: await m.get_tree().process_frame; t += m.get_process_delta_time() / 1.1; _poe(s, base, minf(u + 0.3 * t, 1.0), t * t); if randf() < 0.6: fx.respingo(Vector3(s.global_position.x + randf_range(-3, 3), base + 2.5, -7.0), Vector3(signf(randf() - 0.5), 0.5, 0.6), 8.0, 14, [Color("ffffff"), Color("dcebf8")], 0.36, 0.9)
	for o in _lados: o.visible = false

func _segura(s: BigBell, v: Villager, base: float, p: Dictionary, n: int) -> void:
	v.olha(Vector3(v.global_position.x, base + 1.5, -8.0)); load("res://scripts/story/hands_say.gd").faz(v, "solta", 1.4); Sound.toca("pesado", 0.0, 0.8); cam.treme(1.0); fx.clarao(v.centro() + Vector3(0, 0.3, 0.4), 5.0, 0.4, 1.4, 1.6); fx.onda(v.global_position + Vector3(0, 0.05, 0), 5.0, Color("ffc46a"), 0.7, 0.24)
	if n <= p.segura.size(): hud.voz.ja(p.segura[n - 1][0], p.segura[n - 1][1])
	var t := 0.0
	while t < 1.0: await m.get_tree().process_frame; t += m.get_process_delta_time() / 1.2; _poe(s, base, 1.0, t * t)
	for o in _lados: o.visible = false
	v._olha = null

## Neve fofa: clara até na sombra e sem contorno, para não parecer pedra.
static func _neve() -> StandardMaterial3D: var mt := StandardMaterial3D.new(); mt.albedo_color = Color("dfeaf8"); mt.emission_enabled = true; mt.emission = Color("8fa6cc"); mt.emission_energy_multiplier = 0.55; mt.roughness = 1.0; mt.specular_mode = BaseMaterial3D.SPECULAR_DISABLED; return mt
