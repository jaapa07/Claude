extends StoryScene
## A porta de papiro (capítulo 10): ninguém entra, então ele desenha uma aldrava; alguém responde lá de dentro; ela abre um dedo.
## passo: {modo: "aldrava" | "responde" | "abre", antes, falas, texto, titulo, nota}

const FACE := Vector3(0.0, 1.62, 0.20)         # onde a aldrava fica, no papel
func _lugar() -> Transform3D: return Transform3D(Basis(Vector3.UP, deg_to_rad(24.0)), Game.nivel.marcos.porta + Vector3(0, 0.02, 0))
func _olha(de: Vector3, para: Vector3, seg := 1.0, fov := 38.0) -> void: var t := _lugar(); cam.cena(t * de, t * para, seg, fov)
func _argola() -> Node3D: return Game.nivel.get_node_or_null("aldrava")

func _cena(p: Dictionary) -> void:
	match p.modo:
		"aldrava": await _aldrava(p)
		"responde": await _responde(p)
		"abre": await _abre(p)

## Um círculo de giz e o gancho em cima, num traço só. Quem já sabe o que é porta sabe o que é isto.
func _aldrava(p: Dictionary) -> void:
	if _argola(): _argola().free()
	var t := _lugar(); var no := Node3D.new(); no.name = "aldrava"; Game.nivel.add_child(no); no.global_transform = t * Transform3D(Basis(), FACE); _olha(Vector3(1.0, 1.7, 5.0), Vector3(0.55, 1.45, 0)); await j.vai_para(t * Vector3(1.75, 0, 1.0), 2.6); j.vira(no.global_position); await falas(p.get("antes", [])); hud.cala()
	var arco := MeshInstance3D.new(); var tm := TorusMesh.new(); tm.inner_radius = 0.24; tm.outer_radius = 0.33; tm.rings = 26; tm.ring_segments = 7; arco.mesh = tm; arco.material_override = InkMaterials.vivo(load("res://assets/environments/veios.png"), 1.2, Color("1c49c8")); arco.rotation.x = PI / 2; arco.scale = Vector3.ONE * 0.01; arco.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; no.add_child(arco); arco.position.y = -0.05
	var l := PackedVector2Array(); for i in 45: var a := PI * 0.5 - TAU * i / 40.0; l.append(Vector2(cos(a), sin(a)) * 0.40)
	m.rito.sozinho = Game.auto; m.rito.cores = [Color("4a6fd0"), Color("ffffff")]; await m.rito.conduz("", no, [l], func(u: float) -> void: arco.scale = Vector3.ONE * maxf(u * 1.2, 0.01), 0.55); m.rito.guarda(); m.rito.cores = []; j.corpo.base("loco", 0.3)
	Sound.toca("completo", -3.0); Sound.toca("aldrava", -6.0, 1.2); fx.clarao(no.global_position + t.basis.z * 0.3, 2.0, 0.4, 0.9, 1.1); arco.scale = Vector3.ONE * 1.2; await falas(p.get("falas", [])); hud.cala()

## Silêncio. Depois, do outro lado.
func _responde(p: Dictionary) -> void:
	var t := _lugar(); _olha(Vector3(1.5, 1.7, 5.6), Vector3(0.7, 1.35, 0), 0.9); await espera(1.0); await falas(p.get("antes", [])); hud.cala(); await espera(0.9)
	for i in int(p.get("n", 3)):
		Sound.toca("responde", 0.0, 1.0); cam.treme(0.16); fx.onda(t * (FACE + Vector3(0, 0, 0.15)), 1.1, Color("ffd873"), 0.7, 0.08); fx.respingo(t * Vector3(randf_range(-0.8, 0.8), 3.6, 0.3), Vector3.DOWN, 1.0, 8, [Color("c99a5e"), Color("f0d6a4")], 0.05, 0.9)
		if _argola(): var a := _argola(); a.create_tween().tween_property(a, "rotation:x", 0.0, 0.3).from(-0.22)
		await espera(0.55)
	await falas(p.get("falas", [])); hud.cala()

## Um dedo de luz, um punhado de areia e um bilhete por baixo.
func _abre(p: Dictionary) -> void:
	var t := _lugar(); _olha(Vector3(1.9, 1.5, 5.4), Vector3(0.8, 1.2, 0), 0.9); await espera(0.6); var luz := quadro(UiKit.tx("botao.png"), Vector2(1, 1)); Game.nivel.add_child(luz); luz.global_transform = t * Transform3D(Basis(), Vector3(1.32, 2.7, 0.24)); var mt: StandardMaterial3D = luz.material_override; mt.albedo_texture = null; mt.albedo_color = Color(1.0, 0.72, 0.20, 1.0); luz.scale = Vector3(0.01, 4.6, 1); var aura := quadro(UiKit.tx("botao.png"), Vector2(1, 1)); luz.add_child(aura); aura.position.z = 0.02; aura.scale = Vector3(7.0, 1.12, 1); var ma: StandardMaterial3D = aura.material_override; ma.albedo_color = Color(1.0, 0.66, 0.16, 0.0); ma.blend_mode = BaseMaterial3D.BLEND_MODE_ADD; luz.create_tween().tween_property(ma, "albedo_color:a", 0.55, 1.2); var miolo := quadro(UiKit.tx("botao.png"), Vector2(1, 1)); luz.add_child(miolo); miolo.position.z = 0.03; miolo.scale = Vector3(0.36, 1.0, 1); (miolo.material_override as StandardMaterial3D).albedo_texture = null; (miolo.material_override as StandardMaterial3D).albedo_color = Color(1.0, 0.97, 0.80)
	Sound.toca("porta", -4.0, 0.6); luz.create_tween().tween_property(luz, "scale:x", 0.26, 1.1).set_trans(Tween.TRANS_SINE); for k in 7: fx.respingo(t * Vector3(1.32, 0.5, 0.35), Vector3(0.3, 0.5, 0.8), 2.0, 9, [Color("b8791a"), Color("ffe08a")], 0.05, 0.9); Sound.toca("areia", -12.0, 1.2); await espera(0.16)
	var folha := quadro(UiKit.tx("papel_nota.webp"), Vector2(0.62, 0.30)); Game.nivel.add_child(folha); var y := chao((t * Vector3(1.3, 0, 1.4)).x); folha.global_position = t * Vector3(1.32, 0.1, 0.3); folha.rotation = Vector3(-PI / 2, 0.5, 0); folha.create_tween().tween_property(folha, "global_position", Vector3((t * Vector3(1.3, 0, 1.4)).x, y + 0.05, (t * Vector3(1.3, 0, 1.4)).z), 0.6).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_OUT); Sound.toca("papel"); await espera(0.7)
	await falas(p.get("antes", [])); hud.cala(); await j.vai_para(Vector3(folha.global_position.x + 0.5, 0, folha.global_position.z + 0.1), 2.6); j.vira(folha.global_position); j.corpo.base("pegar", 0.2); await espera(0.55); folha.queue_free(); await espera(0.4); j.corpo.base("loco", 0.3); await hud.conquista.carta(p.texto, p.titulo, p.get("nota", ""))
	await falas(p.get("falas", [])); hud.cala(); luz.create_tween().tween_property(luz, "scale:x", 2.6, 0.7).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_IN); Sound.toca("portal", -3.0, 0.8); fx.clarao(t * Vector3(0, 2.4, 0.6), 7.0, 0.8, 1.0, 1.3); await espera(0.7); luz.create_tween().tween_callback(luz.queue_free).set_delay(1.6)
