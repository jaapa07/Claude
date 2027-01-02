extends StoryScene
## A xícara do neto (capítulo 27): a avó ainda abraçada, a estátua pingando, e o Vermelho Primeiro servido há sete anos numa xícara lascada.
## passo: {x, antes: falas ao chegar, recado: falas do Escultor, pede, acha: falas quando a fumaça vermelha aparece, da: falas enquanto ele pega, fim}
const LUGAR := Vector3(1.20, 0.49, -2.98)          # em cima da bandeja do banco da casa de chá
static var copo: Node3D

func _cena(p: Dictionary) -> void:
	hud.cala(); var x: float = p.x; var y := chao(x); var o := Vector3(x, y, -2.4); poe_na_mesa(x); pinga(m, "avo27")
	var k := 0; for id: String in ["freya", "sigrid", "dylan", "bjorn"]: var v: Villager = m.gente[id]; v.segue(0.0); v.vai(x - 4.1 - 0.95 * k); k += 1
	cam.cena(o + Vector3(-1.2, 1.9, 8.6), o + Vector3(-1.2, 0.85, 0.2), 1.2, 42.0); await j.vai_para(Vector3(x - 1.9, chao(x - 1.9), -0.9), 2.4); j.vira(o); await falas(p.antes); hud.cala()
	cam.cena(o + Vector3(0.9, 1.35, 4.3), o + Vector3(0.1, 0.45, 0.2), 1.6, 38.0); await espera(0.7); await falas(p.recado); hud.cala()
	cam.cena(o + Vector3(-1.0, 1.7, 7.4), o + Vector3(-1.0, 0.85, 0.2), 1.3, 42.0); await falas(p.pede); hud.cala()
	# ---- a fumaça vermelha
	var c := copo.global_position; Sound.toca("portal", -9.0, 1.5); cam.cena(c + Vector3(-0.35, 0.5, 2.1), c + Vector3(-0.15, -0.12, 0), 1.6, 34.0); copo.create_tween().tween_property(copo, "lume", 1.0, 2.0); await espera(1.6); await falas(p.acha); hud.cala()
	cam.cena(o + Vector3(0.5, 1.55, 5.9), o + Vector3(0.5, 0.4, 0.3), 0.9, 40.0); await espera(0.5); await j.vai_para(Vector3(x + 2.3, chao(x + 2.3), -1.5), 3.0); j.vira(c); j.corpo.base("pegar", 0.15); await espera(0.45); na_mao(j); Sound.toca("premio", -6.0, 0.8); fx.clarao(c, 2.4, 0.5, 1.0, 1.3); fx.respingo(c, Vector3.UP, 2.4, 14, BRASA, 0.06, 0.8); await espera(0.5); j.corpo.base("loco", 0.3)
	j.vira(o + Vector3(-0.3, 0, 0)); await falas(p.da); hud.cala()

const BRASA := [Color("ff6a3a"), Color("ffb45a"), Color("ffe9b0")]
static func poe_na_mesa(x: float) -> Node3D:
	larga(); copo = Xicara.new(); Game.nivel.add_child(copo); copo.global_position = Vector3(x, Game.nivel.altura(x), 0) + LUGAR; return copo
static func na_mao(j: PlayerController) -> void:
	if not is_instance_valid(copo): poe_na_mesa(j.global_position.x)
	(copo as Xicara).dono = j; (copo as Xicara).lume = maxf(copo.lume, 1.0)
static func larga() -> void:
	if is_instance_valid(copo): copo.queue_free()
	copo = null

## Gotas que caem da estátua do menino, sem pressa. Para quando a cena dele acaba.
static func pinga(mm: MissionManager, id: String) -> void:
	var g: Variant = MomentStage.cenas.get(id, {}).get("gente", []); if g.size() < 2 or g[1].has_meta("pinga"): return
	g[1].set_meta("pinga", true); g[1].set_meta("neto", true)
	while is_instance_valid(mm) and mm.is_inside_tree() and is_instance_valid(g[1]) and g[1].visible:
		await mm.get_tree().create_timer(randf_range(0.5, 1.3), false).timeout; if not is_instance_valid(mm) or not is_instance_valid(g[1]): return
		if absf(g[1].global_position.x - Game.jogador.global_position.x) > 9.0: continue
		Game.combate.fx.respingo(g[1].global_position + Vector3(randf_range(-0.16, 0.16), randf_range(0.45, 0.95), 0.16), Vector3(0, -0.4, 0.15), 0.5, 1, [Color("d8f2ff"), Color("ffffff")], 0.07, 0.6, 1.0); Sound.toca("pingo", -17.0, randf_range(1.1, 1.5))

## A xícara: pequena, lascada, e com a cor mais quente do mundo dentro.
class Xicara extends Node3D:
	var lume := 0.35                                 # 0 = morna, 1 = acesa
	var dono: PlayerController = null
	var _mi := MeshInstance3D.new()
	var _luz := MeshInstance3D.new()
	var _t := 0.0
	var _sai := 0.0
	func _ready() -> void:
		_mi.mesh = WorldKit.malha("dg_xicara"); var mt: ShaderMaterial = WorldKit.material().duplicate(); mt.set_shader_parameter("sempre", 1.0); _mi.set_surface_override_material(0, mt); _mi.scale = Vector3.ONE * 0.72; _mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; add_child(_mi)
		var q := QuadMesh.new(); q.size = Vector2(1.5, 1.5); _luz.mesh = q; var ml := Bonfire._luz_no_chao(); ml.billboard_mode = BaseMaterial3D.BILLBOARD_ENABLED; _luz.material_override = ml; _luz.position = Vector3(0, 0.16, 0.05); _luz.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; add_child(_luz)
	func _process(dt: float) -> void:
		_t += dt; if is_instance_valid(dono): var a := dono.corpo.mao("L"); global_position = a + Vector3(0.0, 0.02, 0.06); rotation = Vector3.ZERO
		var k := lume * (1.0 + 0.08 * sin(_t * 5.0)); (_luz.material_override as StandardMaterial3D).albedo_color = Color(1.0, 0.30, 0.12) * (0.55 * k); _luz.scale = Vector3.ONE * (0.7 + 0.5 * k); _sai -= dt
		if _sai <= 0.0 and Game.combate: _sai = lerpf(0.5, 0.16, clampf(lume, 0.0, 1.0)); Game.combate.fx.respingo(global_position + Vector3(randf_range(-0.04, 0.04), 0.20, 0.03), Vector3(0.1 * sin(_t * 2.0), 1.0, 0.1), 0.55, 1, [Color("fff1e0").lerp(Color("ff7a4a"), clampf(lume, 0.0, 1.0) * 0.8), Color("fff6ea")], 0.09, 1.1, 0.15)
