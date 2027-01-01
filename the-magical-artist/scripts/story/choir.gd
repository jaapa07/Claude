extends StoryScene
## Os onze que ouviram (capítulo 21): estão parados atrás de uma parede de gelo, no terraço do sino. {monta: true, aberto: bool} põe o sino grande e a parede no lugar.
## {solta: true}: joga; três golpes pesados no gelo do sino, com falas: [[...], [...], [...]]. {mostra: true}: cena; a parede cai e eles aparecem. passo: {x: [de, ate], falas, quem}
static var sino: BigBell
static var capas: Array = []
const SINO := Vector3(223.4, 4.66, -3.7)
const PANOS := [[229.6, -3.75, 0.62], [232.2, -3.6, 0.66], [234.8, -3.7, 0.64], [237.0, -3.8, 0.58]]

static func monta(livre: bool, aberto: bool) -> void:
	if is_instance_valid(sino): sino.queue_free()
	for c: Variant in capas: if is_instance_valid(c): c.queue_free()
	capas.clear(); sino = BigBell.new(livre); Game.nivel.add_child(sino); sino.global_position = SINO + Vector3(0, Game.nivel.altura(SINO.x), 0); if aberto: return
	for q: Array in PANOS: var o := MeshInstance3D.new(); o.mesh = WorldKit.malha("ms_gelo_b" if capas.size() % 2 == 0 else "ms_gelo"); var mt := ShaderMaterial.new(); mt.shader = load("res://assets/environments/gelo/casca.gdshader"); mt.set_shader_parameter("cresce", 9.0); o.material_override = mt; o.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; Game.nivel.add_child(o); o.global_position = Vector3(q[0], Game.nivel.altura(q[0]) - 0.1, q[1]); o.rotation.y = PI / 2; o.scale = Vector3(0.55, 0.78, q[2]); capas.append(o)

func _cena(p: Dictionary) -> void:
	if p.get("monta", false): monta(p.get("livre", false), p.get("aberto", false)); return
	if p.get("solta", false): await _solta_sino(p); return
	await _mostra_todos(p)

func _solta_sino(p: Dictionary) -> void:
	m.pede_pesado = true; var n := [0]; var t := 0.0; sino.rachou.connect(func(k: int) -> void: for f: Array in p.falas[mini(k - 1, p.falas.size() - 1)]: hud.voz.fala(f[0], f[1]))
	while sino.preso:
		await m.get_tree().physics_frame; if not m.is_inside_tree(): await m.nunca
		m.alvo_x = SINO.x - 1.6; t += m.get_physics_process_delta_time(); if t > 15.0 and p.has("dica") and not hud.voz.ocupada(): t = -10.0; hud.voz.ja(p.dica[0], p.dica[1])
	m.pede_pesado = false; m.alvo_x = INF; n.clear(); await espera(1.0)

func _mostra_todos(p: Dictionary) -> void:
	hud.cala(); var c0 := Vector3(233.0, chao(233.0), -4.2); cam.cena(c0 + Vector3(-1.2, 2.2, 9.6), c0 + Vector3(-0.2, 1.3, 0), 1.2, 44.0); Sound.musica("", 1.5); await espera(0.8)
	for o: MeshInstance3D in capas:
		if not is_instance_valid(o): continue
		(o.material_override as ShaderMaterial).set_shader_parameter("racha", 1.0); Sound.toca("racha_mascara", -3.0, randf_range(0.8, 1.0)); await espera(0.22); var q := o.global_position; for k in 6: fx.respingo(q + Vector3(randf_range(-1.1, 1.1), 0.3 + 0.45 * k, 0.5), Vector3(randf_range(-0.5, 0.5), -0.2, 0.8), 3.2, 12, IceWall.IcicleGelo, 0.17, 1.0)
		o.queue_free()
	capas.clear(); Sound.toca("quebra_vaso", -6.0, 0.6); await espera(0.9); cam.cena(c0 + Vector3(-1.0, 1.6, 7.4), c0 + Vector3(0.1, 0.65, 0), 2.6, 42.0); await falas(p.get("ve", [])); hud.cala()
	if p.has("quem"): var v: Villager = m.gente[p.quem]; v.vai(229.9); cam.cena(c0 + Vector3(-2.2, 1.6, 7.2), c0 + Vector3(-1.5, 0.7, 0), 1.8, 42.0); await espera(1.6); v.olha(c0 + Vector3(0, 1.2, -0.5)); await falas(p.get("falas", [])); hud.cala()
