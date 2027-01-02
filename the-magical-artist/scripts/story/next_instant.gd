class_name NextInstant
extends StoryScene
## As cenas do Escultor (capítulo 26). `parte`:
## "encontro": ele talha a milésima estátua, ouve o recado da avó e oferece um globo. passo: {x, talha, recado, globo, nega, martelo: falas}
## "cai": vencido, ele ajoelha, e um fio roxo escorrega do pulso. passo: {ajoelha, fio, leva: falas}
## "janela": ele leva o grupo até ela. passo: {x, chega: falas}
## "entra": o Sakray entra no instante dela: o mundo para. passo: {dentro: falas}
## "po": o traço no nariz dele, e o tempo volta só ali. passo: {antes, volta, fala, abre, passa, fica: falas}
## "fica": o castelo começa a rachar, ele segura. passo: {racha, fica, ultima: falas}
static var ator: SculptorBoss
static var ela: FrozenPerson
static var _cor_dela: Array = []
static var _pos := []

static func escultor(x: float, l: float, clip := "parado") -> SculptorBoss:
	if is_instance_valid(ator) and ator.is_inside_tree(): return ator
	ator = SculptorBoss.atriz(Game.nivel, Vector3(x, Game.nivel.altura(x), -0.9), l, clip); return ator
static func tira() -> void: if is_instance_valid(ator): ator.queue_free()

## A {signe}: o corpo da festa, quimono azul claro, cabelo castanho preso com um lápis, no meio de uma risada.
static func poe_ela(x: float, z: float) -> FrozenPerson:
	if is_instance_valid(ela) and ela.is_inside_tree(): return ela
	ela = FrozenPerson.new([x, z, -46.0, "festeira", 1, 3, "ri", 0.42, 1, 1.12]); Game.nivel.add_child(ela); ela.position = Vector3(x, Game.nivel.altura(x), z); ela._cores = [Color("a9cfee"), Color("f4f9ff"), Color("f3d9c4"), Color("6a4428")]; ela.geada(1.0)
	var at := BoneAttachment3D.new(); at.bone_name = "rosto"; ela.corpo.skel.add_child(at); var c := CylinderMesh.new(); c.top_radius = 0.008; c.bottom_radius = 0.014; c.height = 0.42; var mi := MeshInstance3D.new(); mi.mesh = c; var mt := StandardMaterial3D.new(); mt.albedo_color = Color("d9a23a"); mt.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; mi.material_override = mt; at.add_child(mi); mi.position = Vector3(0.0, 0.20, -0.16); mi.rotation = Vector3(0.1, 0, 1.15); return ela

const NARIZ := Vector3(0.0050, 0.0718, 0.1812)              # a ponta do nariz dele, a partir do osso da cabeça (sai de tools/arte/escultor_modelo.py)
func nariz(e: SculptorBoss) -> Vector3: return e.skel.global_transform * (e.skel.get_bone_global_pose(e.skel.find_bone("head")) * NARIZ)
const PINTURA := "res://assets/environments/gelo/quadro_po.webp"
## Ela ri, e ele com o pó no nariz: o instante inteiro num quadro de tela cheia, por trás das falas. Chega mais perto bem devagar. Sem a pintura, fica a câmera de sempre.
func pintura() -> CanvasLayer:
	if not ResourceLoader.exists(PINTURA): return null
	var cl := CanvasLayer.new(); cl.layer = -1; m.add_child(cl); var t := TextureRect.new(); t.texture = load(PINTURA); t.expand_mode = TextureRect.EXPAND_IGNORE_SIZE; t.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_COVERED; t.mouse_filter = Control.MOUSE_FILTER_IGNORE; cl.add_child(t); t.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT); t.pivot_offset = t.get_viewport_rect().size * Vector2(0.5, 0.42); t.modulate.a = 0.0
	t.create_tween().tween_property(t, "modulate:a", 1.0, 0.7); t.create_tween().tween_property(t, "scale", Vector2.ONE * 1.05, 16.0).set_trans(Tween.TRANS_SINE); return cl
func guarda_pintura(cl: CanvasLayer) -> void:
	if cl == null: return
	var tw := cl.create_tween(); tw.tween_property(cl.get_child(0), "modulate:a", 0.0, 0.6); tw.tween_callback(cl.queue_free)

func _cena(p: Dictionary) -> void: hud.cala(); await call("_" + String(p.parte), p); hud.cala()
func plano(de: Vector3, para: Vector3, seg := 1.0, fov := 40.0) -> void: cam.cena(de, para, seg, fov)

# ---------------------------------------------------------------- o encontro
func _encontro(p: Dictionary) -> void:
	var x: float = p.x; var y := chao(x); var e := escultor(x, 1.0, "guarda"); var mt := Workshop.gelo(); var b := FestivalBody.new("festeira", -1, 0, 0); Game.nivel.add_child(b); b.global_position = Vector3(x + 1.5, chao(x + 1.5), -1.0); b.rotation_degrees.y = -50.0; b.scale = Vector3.ONE * 1.12
	for m_ in InkMaterials.malhas(b.modelo): for s in m_.mesh.get_surface_count(): m_.set_surface_override_material(s, mt)
	b.ap.play("ri", 0.0); b.ap.seek(0.5, true); b.ap.pause(); b.process_mode = Node.PROCESS_MODE_DISABLED
	Sound.musica("castelo", 1.6); plano(Vector3(x - 0.6, y + 2.0, 8.2), Vector3(x + 0.4, y + 1.35, -0.8), 1.4, 40.0); await j.vai_para(Vector3(x - 4.2, 0, 0.5), 3.0); j.vira(e.global_position); e.toca("batida1", 0.1); await espera(0.4); Sound.toca("cinzel", -4.0, 1.2); fx.respingo(b.global_position + Vector3(-0.2, 1.4, 0.3), Vector3(-0.4, 0.5, 0.3), 2.6, 8, SculptorBoss.GELO, 0.07, 0.6); await espera(0.7)
	await falas(p.talha); hud.cala(); e.yaw = deg_to_rad(-50.0); e.lado = -1.0; e.toca("parado", 0.4); await espera(0.6)
	plano(Vector3(x - 2.0, y + 1.75, 6.6), Vector3(x - 1.9, y + 1.25, -0.6), 1.2, 42.0); await espera(0.6); await falas(p.recado); hud.cala()
	# o globo
	var g := Node3D.new(); Game.nivel.add_child(g); var o := Vector3(x - 1.9, y + 1.15, 2.2); g.global_position = e.global_position + Vector3(-0.4, 1.2, 0.5); g.scale = Vector3.ONE * 0.2; var c := MeshInstance3D.new(); c.mesh = WorldKit.malha("of_globo"); c.set_surface_override_material(0, WorldKit.pintado("of_globo") if WorldKit.pintado("of_globo") else WorldKit.material()); g.add_child(c)
	var v := MeshInstance3D.new(); var sm := SphereMesh.new(); sm.radius = 0.47; sm.height = 0.94; v.mesh = sm; v.position.y = 0.70; var vm := StandardMaterial3D.new(); vm.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA; vm.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; vm.albedo_color = Color(0.80, 0.93, 1.0, 0.22); v.material_override = vm; v.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; g.add_child(v)
	var br := StoryScene.quadro(UiKit.tx("papel_nota.webp"), Vector2(0.05, 0.30)); br.position = Vector3(-0.26, 0.90, 0.34); br.rotation.z = -0.5; StoryScene.visto(br, 0.75); g.add_child(br)
	e.toca("devolve", 0.3); Sound.toca("sininho", -2.0); var de := g.global_position; var tw := g.create_tween().set_parallel(); tw.tween_method(func(u: float) -> void: g.global_position = de.lerp(o, smoothstep(0.0, 1.0, u)) + Vector3(0, 0.3 * sin(PI * u), 0), 0.0, 1.0, 1.1); tw.tween_property(g, "scale", Vector3.ONE * 0.95, 1.1); var gira := g.create_tween().set_loops(); gira.tween_property(g, "rotation:y", 0.5, 2.4).set_trans(Tween.TRANS_SINE); gira.tween_property(g, "rotation:y", -0.5, 2.4).set_trans(Tween.TRANS_SINE)
	plano(o + Vector3(0.1, 0.75, 3.3), o + Vector3(0.1, 0.42, 0), 1.2, 36.0); await espera(1.2); await falas(p.globo); hud.cala()
	plano(Vector3(x - 2.0, y + 1.75, 6.9), Vector3(x - 1.9, y + 1.25, -0.6), 1.0, 42.0); var f := g.global_position; var t2 := g.create_tween().set_parallel(); t2.tween_method(func(u: float) -> void: g.global_position = f.lerp(e.centro() + Vector3(-0.4, 0.1, 0.5), u), 0.0, 1.0, 0.8); t2.tween_property(g, "scale", Vector3.ONE * 0.12, 0.8); await t2.finished; g.queue_free(); await falas(p.nega); hud.cala()
	e.toca("arma", 0.2); Sound.toca("cinzel", -2.0, 0.6); plano(Vector3(x - 1.6, y + 1.5, 6.0), Vector3(x - 1.2, y + 1.35, -0.6), 0.9, 42.0); await espera(0.9); await falas(p.martelo); hud.cala(); b.queue_free()

# ---------------------------------------------------------------- ele cai
func _cai(p: Dictionary) -> void:
	var x := j.global_position.x; var ex: float = m.chefe_e.global_position.x if is_instance_valid(m.chefe_e) else x + 2.6; ex = clampf(ex, 148.0, 166.0); var s := 1.0 if ex <= x else -1.0
	await hud.pincel.cobre(0.3); if is_instance_valid(m.chefe_e): Game.combate.tira(m.chefe_e); m.chefe_e.queue_free()
	tira(); var e := escultor(ex, s, "ajoelha"); e.yaw = deg_to_rad(48.0) * s; e.rotation.y = e.yaw; var y := chao(ex); j.aparece(Vector3(ex + s * 2.7, chao(ex + s * 2.7), 0.4), -s); m.entra_cena(); j.vira(e.global_position); var k := 0
	for v: Villager in m.gente.values(): if v.visible: v.segue(0.0); v.poe(Vector3(ex + s * (3.8 + 0.95 * k), chao(ex), -0.9 - 0.4 * (k % 2)), -s); k += 1
	cam.cena(Vector3(ex + s * 2.3, y + 2.0, 8.4), Vector3(ex + s * 2.3, y + 0.95, -0.5), 0.1, 42.0); await espera(0.3); await hud.pincel.lava(0.4); Sound.musica("triste", 1.6); await espera(0.9); await falas(p.ajoelha); hud.cala()
	# o fio: ninguém o puxou, e ele escorrega sozinho
	var ln: MeshInstance3D = load("res://scripts/story/the_receipt.gd").fio(); Game.nivel.add_child(ln); var de := e.osso("hand_L") + Vector3(s * 0.15, 0.0, 0.5); de.y = maxf(de.y, y + 0.55); var chega := Vector3(ex + s * 1.0, y + 0.85, 1.1); ln.global_position = de; ln.scale = Vector3(0.5, 0.95, 1.0); Sound.toca("fio", -3.0, 0.7)
	cam.cena(Vector3(ex + s * 0.9, y + 1.05, 4.2), Vector3(ex + s * 0.8, y + 0.45, 0), 1.2, 38.0); var t := 0.0
	while t < 1.0: await m.get_tree().process_frame; t += m.get_process_delta_time() / (0.8 if Game.auto else 2.2); var u := smoothstep(0.0, 1.0, t); ln.global_position = de.lerp(chega, u) + Vector3(s * 0.2 * sin(u * 9.0), 0, 0); ln.rotation = Vector3(0, 0, 1.3 * (1.0 - u) + 0.25 * sin(u * 12.0))
	var bo := ln.create_tween().set_loops(); bo.tween_property(ln, "rotation:z", 0.22, 1.3).set_trans(Tween.TRANS_SINE); bo.tween_property(ln, "rotation:z", -0.18, 1.3).set_trans(Tween.TRANS_SINE); await espera(0.5); await falas(p.fio); hud.cala(); bo.kill(); var t2 := ln.create_tween(); t2.tween_property(ln, "global_position:x", ex + s * 9.0, 2.6).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_IN); t2.tween_callback(ln.queue_free); Sound.toca("fio", -8.0, 1.2)
	cam.cena(Vector3(ex + s * 2.3, y + 1.9, 7.8), Vector3(ex + s * 2.3, y + 0.95, -0.5), 1.2, 42.0); await espera(1.0); await falas(p.leva); hud.cala(); e.toca("levanta", 0.3); await espera(1.0); e.toca("anda", 0.3); e.yaw = deg_to_rad(80.0); e.vel = Vector3(1.9, 0, 0); await espera(1.6); m.get_tree().create_timer(5.0, false).timeout.connect(func() -> void: if is_instance_valid(e): e.vel = Vector3.ZERO)

# ---------------------------------------------------------------- a janela dela
func _janela(p: Dictionary) -> void:
	var x: float = p.x; var y := chao(x); if is_instance_valid(ator): ator.queue_free(); ator = null
	var e := escultor(x - 1.35, 1.0); e.global_position = Vector3(x - 1.35, y, -2.2); poe_ela(x + 0.35, -2.3); Workshop.uma.janela(0.0); Sound.musica("triste", 1.4); await j.vai_para(Vector3(x - 3.4, 0, 0.3), 3.0); j.vira(Vector3(x, 0, -1.5)); var k := 0
	for v: Villager in m.gente.values(): if v.visible: v.segue(0.0); v.poe(Vector3(x - 4.5 - 0.95 * k, chao(x - 4.5), -0.7 - 0.5 * (k % 2)), 1.0); k += 1
	plano(Vector3(x - 1.5, y + 2.1, 7.6), Vector3(x - 1.3, y + 1.25, -1.6), 1.4, 42.0); await espera(1.0); await falas(p.chega)

func _entra(p: Dictionary) -> void:
	var x: float = p.x; var y := chao(x); poe_ela(x + 0.35, -2.3); var e := escultor(x - 1.35, 1.0); e.global_position = Vector3(x - 1.35, y, -2.2); hud.cala(); var q := MomentStage.Quadro.new(); m.add_child(q); q.abre(); plano(Vector3(x - 0.5, y + 1.9, 6.0), Vector3(x - 0.5, y + 1.35, -2.2), 1.0, 38.0); await espera(0.6); StillTime.para(99999.0, [e]); await espera(0.7); await falas(p.dentro); q.fecha(); hud.cala()

func _po(p: Dictionary) -> void:
	var x: float = p.x; var y := chao(x); poe_ela(x + 0.35, -2.3); var e := escultor(x - 1.35, 1.0); e.global_position = Vector3(x - 1.35, y, -2.2); var st := StillTime.agora if StillTime.agora else StillTime.para(99999.0, [e]); await j.vai_para(Vector3(x - 2.9, 0, -0.9), 3.0); j.vira(e.global_position)
	plano(Vector3(x - 0.9, y + 2.05, 2.6), Vector3(x - 0.75, y + 1.75, -2.2), 1.2, 36.0); await espera(1.2); await falas(p.antes); hud.cala()
	# de perto: é dele que ela ri
	var h := e.osso("head") + Vector3(0, 0.10, 0); plano(h + Vector3(0.55, 0.05, 1.75), h + Vector3(0.12, -0.05, 0), 0.9, 30.0); await espera(1.0); var n := nariz(e); var l := PackedVector2Array(); for i in 25: var u := i / 24.0; l.append(Vector2(0.07 * cos(u * 7.0) * (1.0 - u * 0.6), 0.05 * sin(u * 7.0) * (1.0 - u * 0.6)))
	var pl := Node3D.new(); Game.nivel.add_child(pl); pl.global_position = n; pl.look_at(pl.global_position * 2.0 - cam.cam.global_position)
	m.rito.sozinho = Game.auto; await m.rito.conduz("", pl, [l], func(u: float) -> void: e.param("po", u), 0.12); m.rito.guarda(); j.corpo.base("loco", 0.3); pl.queue_free(); await espera(1.1); plano(Vector3(x - 0.9, y + 2.05, 2.6), Vector3(x - 0.75, y + 1.75, -2.2), 0.9, 36.0); await espera(0.7)
	# o tempo volta só aqui
	Sound.toca("perfeita", -3.0, 1.1); st.acaba(); await st.voltou; Sound.musica("amanhecer", 1.2); ela.corpo.ap.active = true; ela.corpo.ap.play("ri", 0.2); ela.create_tween().tween_method(ela.geada, 1.0, 0.0, 1.0); for c: Node in ela.get_children(): if c is MeshInstance3D: c.visible = false
	fx.respingo(ela.cabeca(), Vector3.UP, 2.4, 26, SculptorBoss.GELO, 0.10, 1.0); plano(Vector3(x - 0.5, y + 1.95, 3.4), Vector3(x - 0.5, y + 1.5, -2.2), 0.8, 38.0); Sound.toca("riso", -6.0, 1.15); var qd := pintura(); await espera(1.1); await falas(p.volta); hud.cala(); guarda_pintura(qd); ela.corpo.toca("fala_a", 0.3); plano(Vector3(x - 0.2, y + 2.0, 4.6), Vector3(x - 0.2, y + 1.5, -2.4), 1.2, 42.0); await falas(p.fala); hud.cala()
	# a janela se abre com um traço
	var w := PackedVector2Array(); for i in 33: var u := i / 32.0; w.append(Vector2(lerpf(-1.1, 1.1, u), 0.35 * sin(u * PI)))
	var pw := Node3D.new(); Game.nivel.add_child(pw); pw.global_position = Vector3(x, y + 2.9, -3.5); m.rito.sozinho = Game.auto; plano(Vector3(x, y + 2.3, 5.6), Vector3(x, y + 2.0, -3.0), 1.0, 42.0); await m.rito.conduz("", pw, [w], func(u: float) -> void: Workshop.uma.janela(u * 0.25), 0.8); m.rito.guarda(); pw.queue_free(); j.corpo.base("loco", 0.3); Sound.toca("porta", -2.0, 0.9); Sound.toca("vento", -4.0); var tw := m.create_tween(); tw.tween_method(Workshop.uma.janela, 0.25, 1.0, 0.9).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT); neva(x, y); await espera(1.0)
	ela.rotation_degrees.y = 168.0; e.yaw = deg_to_rad(150.0); ela.corpo.toca("parado", 0.4); var de := ela.position; ela.create_tween().tween_property(ela, "position", Vector3(x - 0.45, de.y, -2.7), 1.4); var ed := e.global_position; e.create_tween().tween_property(e, "global_position", Vector3(x - 1.25, ed.y, -2.6), 1.2); await espera(1.4); await falas(p.abre); hud.cala(); var t3 := ela.create_tween(); t3.tween_property(ela, "rotation_degrees:z", 9.0, 1.4).set_trans(Tween.TRANS_SINE); await t3.finished; await espera(0.8); await falas(p.passa); hud.cala()
	# e passa
	Sound.toca("sininho", -4.0, 0.9); var t := 0.0
	while t < 1.0:
		await m.get_tree().process_frame; t += m.get_process_delta_time() / (1.0 if Game.auto else 3.4); ela.corpo.param("some", t); if randf() < 0.7: fx.respingo(ela.global_position + Vector3(randf_range(-0.3, 0.3), 1.7 * (1.0 - t) + randf_range(-0.1, 0.2), 0.3), Vector3(0.9, 0.9, -0.3), 1.5, 2, [Color("ffffff"), Color("dcefff")], 0.07, 1.5, 0.2)
	ela.queue_free(); ela = null; await espera(0.9); e.yaw = deg_to_rad(-40.0); e.toca("parado", 0.5); plano(Vector3(x - 1.5, y + 1.95, 5.4), Vector3(x - 1.5, y + 1.35, -2.0), 1.4, 40.0); await espera(1.0); await falas(p.fica); hud.cala(); e.toca("devolve", 0.3)

func neva(x: float, y: float) -> void:
	for k in 110:
		if not m.is_inside_tree(): return
		fx.respingo(Vector3(x + randf_range(-1.0, 1.0), y + 3.2 + randf_range(-0.3, 0.5), -3.4), Vector3(randf_range(-0.4, 0.2), -0.1, 0.8), 1.5, 3, [Color("ffffff"), Color("e6f3ff")], 0.09, 2.4, 0.15); await m.get_tree().create_timer(0.16, false).timeout

# ---------------------------------------------------------------- ele fica
func _fica(p: Dictionary) -> void:
	var x := j.global_position.x; var ex: float = p.x; var y := chao(ex); tira(); ator = null; var e := escultor(ex, 1.0, "guarda"); e.global_position.z = -1.2; await j.vai_para(Vector3(ex + 2.6, 0, 0.4), 3.2); j.vira(e.global_position); var k := 0
	for v: Villager in m.gente.values(): if v.visible: v.segue(0.0); v.poe(Vector3(ex + 3.8 + 0.95 * k, chao(ex + 4.0), -0.8 - 0.5 * (k % 2)), -1.0); k += 1
	plano(Vector3(ex + 2.5, y + 2.0, 8.0), Vector3(ex + 2.5, y + 1.15, -0.6), 1.2, 42.0); Sound.toca("racha_mascara", 0.0, 0.5); cam.treme(0.9); for i in 6: fx.respingo(Vector3(ex + randf_range(-1.0, 6.0), y + 4.5, -0.5), Vector3.DOWN, 2.0, 8, SculptorBoss.GELO, 0.16, 1.1)
	await espera(0.8); await falas(p.racha); hud.cala(); e.yaw = deg_to_rad(20.0); e.toca("arma", 0.2); await espera(0.9); e.toca("batida1", 0.1); await espera(0.4); Sound.toca("pesado", -2.0, 0.8); cam.treme(0.4); fx.onda(Vector3(ex, y + 0.05, -0.6), 4.0, Color("9fd8ff"), 0.7, 0.2); await espera(0.5); plano(Vector3(ex + 1.4, y + 1.75, 5.6), Vector3(ex + 1.4, y + 1.3, -0.8), 1.0, 42.0); await falas(p.fica); hud.cala(); plano(Vector3(ex + 3.5, y + 3.2, 13.0), Vector3(ex + 3.5, y + 1.9, -2.0), 2.2, 44.0); await espera(1.2); await falas(p.ultima)
