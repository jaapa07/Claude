class_name IceWall
extends StaticBody3D
## A parede de cristais que fecha o caminho (capítulo 21). Lança e corte ricocheteiam; ela cede ao golpe pesado ou ao som, conforme o que `pede`:
## "pesado", "som", "qualquer", ou "os dois" (o som racha, o pesado derruba).

signal quebrou
signal rachou
signal ricocheteou
var pede := "qualquer"
var largo := 0.8
var esc := 1.0
var peca := "ms_gelo"
var vida := 1
var rachas := 0
var _caiu := false
var _mi: MeshInstance3D
var _mat: ShaderMaterial
var _treme := 0.0
var _bateu := false

func _init(o_que_pede := "qualquer", peca_ := "ms_gelo", esc_ := 1.0, vida_ := 1) -> void: pede = o_que_pede; peca = peca_; esc = esc_; vida = vida_; largo = 0.8 * esc_
func _ready() -> void:
	collision_layer = 1; collision_mask = 0; add_to_group("gelo_duro"); add_to_group("ouve_som")
	_mi = MeshInstance3D.new(); _mi.mesh = WorldKit.malha(peca); _mat = ShaderMaterial.new(); _mat.shader = load("res://assets/environments/gelo/casca.gdshader"); _mat.set_shader_parameter("cresce", 9.0); _mi.material_override = _mat; _mi.scale = Vector3.ONE * esc; _mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; add_child(_mi)
	PaintGap._caixa(self, Vector3(0, 4.0, 0), Vector3(1.3 * esc, 9.0, 16.0))

func de_pe() -> bool: return not _caiu
func centro() -> Vector3: return global_position + Vector3(0, 1.2, 0.5)
func fx() -> InkFx: return Game.combate.fx

## Um golpe ou um som chegou.
func apanha(como: String, _de := Vector3.ZERO) -> void:
	if _caiu: return
	var vale := pede == "qualquer" or pede == como or pede == "os dois" and (como == "som" and rachas == 0 or como == "pesado" and rachas > 0)
	_treme = 1.0; if not vale: _ricocheteia(); return
	rachas += 1; if rachas >= (2 if pede == "os dois" else vida): _quebra(); return
	_mat.set_shader_parameter("racha", 0.9 if pede == "os dois" else float(rachas) / vida); Sound.toca("racha_mascara", -1.0, 0.9); Game.cam.treme(0.4); for k in 4: fx().respingo(global_position + Vector3(randf_range(-0.5, 0.5), 0.5 + 0.7 * k, 0.8), Vector3(0, 0.3, 1), 3.4, 8, IcicleGelo, 0.14, 0.7)
	rachou.emit()
const IcicleGelo := [Color("eaf7ff"), Color("9fd4f4")]
func no_som(de: Vector3) -> void: apanha("som", de)

func _ricocheteia() -> void:
	Sound.toca("bloqueio", -4.0, 1.4); var j := Game.jogador; fx().respingo(global_position + Vector3(signf(j.global_position.x - global_position.x) * 0.6 * esc, 1.3, 0.6), Vector3(signf(j.global_position.x - global_position.x), 0.5, 0.3), 3.6, 8, IcicleGelo, 0.09, 0.5); ricocheteou.emit()

func _quebra() -> void:
	_caiu = true; remove_from_group("gelo_duro"); remove_from_group("ouve_som"); collision_layer = 0; Sound.toca("racha_mascara", 1.0, 0.75); Sound.toca("quebra_vaso", -4.0, 0.7); Game.cam.treme(0.9); Game.congela(0.06); var p := global_position; fx().onda(p, 3.4 * esc, Color("bfe6ff"), 0.6, 0.2); fx().clarao(p + Vector3(0, 1.5, 0.8), 4.0, 0.3, 1.2, 1.3)
	for k in 6: fx().respingo(p + Vector3(randf_range(-0.6, 0.6), 0.3 + 0.55 * k, 0.5), Vector3(randf_range(-0.8, 0.8), 0.6, 0.6), 6.0, 13, IcicleGelo, 0.20, 0.9)
	_lascas(p); _mi.visible = false; quebrou.emit(); get_tree().create_timer(1.6, false).timeout.connect(queue_free)

## Os pedaços grandes voam e somem no chão.
func _lascas(p: Vector3) -> void:
	for k in 7:
		var m := MeshInstance3D.new(); m.mesh = WorldKit.malha("ge_cristais"); m.material_override = _mat; m.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; add_child(m); m.scale = Vector3.ONE * randf_range(0.25, 0.5) * esc; var de := p + Vector3(randf_range(-0.5, 0.5), randf_range(0.4, 2.8), randf_range(-1.6, 1.2)); var v := Vector3(randf_range(-3.6, 3.6), randf_range(2.0, 5.0), randf_range(-0.5, 2.5)); var g := Vector3(randf_range(-9, 9), 0, randf_range(-9, 9))
		m.global_position = de; var tw := m.create_tween(); tw.tween_method(func(t: float) -> void: m.global_position = Vector3(de.x + v.x * t, maxf(de.y + v.y * t - 9.0 * t * t, p.y - 0.05), de.z + v.z * t); m.rotation = g * minf(t, 0.7); m.scale *= 1.0 if t < 0.75 else 0.94, 0.0, 1.35, 1.35)

func _process(dt: float) -> void:
	_treme = maxf(_treme - dt * 3.0, 0.0); _mi.position.x = 0.07 * _treme * sin(_treme * 60.0); if _caiu: return
	var j := Game.jogador; if j == null: return
	var bate := j.arma.estado == MindWeapon.GOLPE and absf(j.global_position.x - global_position.x) < 2.6 * maxf(esc, 0.8) and signf(global_position.x - j.global_position.x) == j.lado
	if bate and not _bateu and j.arma.t > 0.12: _bateu = true; _treme = maxf(_treme, 0.4); _ricocheteia()
	elif not bate: _bateu = false
