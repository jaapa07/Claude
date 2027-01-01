class_name SmallBell
extends Node3D
## O sininho do caminho (capítulo 21). Mudo: congelou e perdeu o som, que se pinta em volta dele. Abafado: o som chega e morre na neve. Vivo: toca quando a arma esbarra, quando se pede e quando ouve outro sino.

signal tocou
signal calou                                   # o som chegou até aqui e não passou
const ALCANCE := 5.2
const PAUSA := 2.2
var estado := "mudo"                           # mudo, abafado, vivo
var tom := 1.0
var alcance := ALCANCE
var dano := 26.0
var _mi: MeshInstance3D
var _neve: Node3D
var _t := 9.0
var _bateu := false

func _init(e := "mudo", tom_ := 1.0, alcance_ := ALCANCE) -> void: estado = e; tom = tom_; alcance = alcance_
func _ready() -> void:
	add_to_group("ouve_som"); add_to_group("sininhos"); _mi = WorldKit.peca("ms_sininho"); _mi.set_surface_override_material(0, WorldKit.nevado("ms_sininho")); _mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; _mi.scale = Vector3.ONE * 1.12; add_child(_mi)
	if estado == "abafado":
		_neve = Node3D.new(); add_child(_neve); var mt := StandardMaterial3D.new(); mt.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; mt.albedo_color = Color("eef4fb")
		for k in 6: var e := MeshInstance3D.new(); var b := SphereMesh.new(); b.radius = [0.42, 0.34, 0.33, 0.30, 0.26, 0.24][k]; b.height = b.radius * 1.7; b.radial_segments = 10; b.rings = 6; e.mesh = b; e.material_override = mt; e.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; _neve.add_child(e); e.position = [Vector3(0, 1.72, 0.06), Vector3(0.28, 1.50, 0.1), Vector3(-0.27, 1.48, 0.12), Vector3(0.02, 1.34, 0.2), Vector3(0.16, 1.96, 0), Vector3(-0.2, 1.94, 0)][k]

func centro() -> Vector3: return global_position + Vector3(0, 1.72, 0.25)
func perto(p: Vector3) -> bool: return absf(p.x - global_position.x) < 1.35 and _t > PAUSA

func toca(longe := 1.0) -> void:
	if _t < PAUSA: return
	_t = 0.0; var r := alcance * longe; SoundRing.solta(centro(), r, dano, "som", 0.94 + 0.12 * tom, -6.0); tocou.emit()

func no_som(de: Vector3) -> void:
	if estado != "vivo":
		if _t > 0.6: _t = PAUSA; Sound.toca("nega", -12.0, 0.8); Game.combate.fx.respingo(centro(), Vector3.DOWN, 1.2, 5, [Color("ffffff"), Color("dcebf8")], 0.10, 0.7); calou.emit()
		return
	if _t < PAUSA or de.distance_to(centro()) < 0.3: return
	await get_tree().create_timer(0.16, false).timeout; toca()

func acorda() -> void:
	if estado == "vivo": return
	var era := estado; estado = "vivo"; _t = 9.0; Game.combate.fx.clarao(centro(), 2.6, 0.4, 1.1, 1.3)
	if era == "abafado":
		Sound.toca("pouso", -3.0, 0.9); Game.combate.fx.respingo(centro(), Vector3.DOWN, 3.4, 22, [Color("ffffff"), Color("dcebf8"), Color("b9d2ec")], 0.17, 0.8); var n := _neve; var tw := create_tween(); tw.tween_property(n, "position:y", -1.9, 0.35).set_ease(Tween.EASE_IN).set_trans(Tween.TRANS_QUAD); tw.tween_callback(n.queue_free)

func _process(dt: float) -> void:
	_t += dt; var k := clampf(1.0 - _t / 1.6, 0.0, 1.0); _mi.rotation.z = 0.05 * k * sin(_t * 34.0); if estado == "mudo": return
	var j := Game.jogador; if j == null or Game.cena: return
	var bate := j.arma.estado in [MindWeapon.GOLPE, MindWeapon.GUIA, MindWeapon.PESADO] and j.arma.arma and j.arma.arma.visible and Vector2(j.arma._p.x - global_position.x, j.arma._p.y - centro().y).length() < 1.5
	if bate and not _bateu:
		if estado == "abafado": acorda()
		else: toca()
	_bateu = bate
