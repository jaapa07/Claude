class_name SeaSting
extends Node3D
## O escorpião caça por cima da areia (capítulo 13) e fura o teto do mar com o ferrão. Antes cai areia e um risco roxo mostra onde; quem está fundo ou sai de baixo não é tocado.

const AVISA := 1.15
const DESCE := 5.6                             # até onde o ferrão chega, abaixo do teto
var m: SeaPlace
var _n: MeshInstance3D
var _r: MeshInstance3D
var _t := -4.0
var _x := 0.0
var _bateu := false
var _soa := 0.0

func _ready() -> void:
	_n = MeshInstance3D.new(); _n.mesh = SeaScene.malha("ds_ferrao"); var mt := InkMaterials.vivo(load("res://assets/environments/veios.png"), 2.4, Color("b45cff")); for c: String in InkEnemy.HOSTIL: mt.set_shader_parameter(c, InkEnemy.HOSTIL[c])
	_n.material_override = mt; _n.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; _n.scale = Vector3.ONE * 1.75; _n.rotation.z = PI; _n.visible = false; add_child(_n)
	_r = MeshInstance3D.new(); var q := BoxMesh.new(); q.size = Vector3(0.08, 1, 0.02); _r.mesh = q; var k := StandardMaterial3D.new(); k.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; k.albedo_color = Color("d06bff"); _r.material_override = k; _r.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; _r.visible = false; add_child(_r)

func _process(dt: float) -> void:
	if not m.pronto or Game.menu: return
	var antes := _t; _t += dt; var p := m.onde_ele(); var fx := Game.combate.fx
	if _t < 0.0: return
	if antes < 0.0:
		if p.y > DESCE + 2.0 or absf(p.x) > m.boca - 2.5: _t = -0.8; return                     # fundo, ou na boca: o ferrão espera
		_x = clampf(p.x + 1.2 * Game.jogador.lado, -m.boca + 3.0, m.boca - 3.0); _bateu = false; _r.visible = true; Sound.toca("areia", 0.0, 0.8)
	var topo := m.teto(_x, 0.0)
	if _t < AVISA:
		_soa -= dt; if _soa <= 0.0: _soa = 0.07; fx.respingo(m.global_position + Vector3(_x + randf_range(-0.5, 0.5), topo - 0.3, 0.1), Vector3.DOWN, 2.2, 3, [Color("c99a5e"), Color("f0d6a4")], 0.10, 0.8)
		var u := _t / AVISA; _r.scale = Vector3(1.0 + 1.5 * float(u > 0.7), DESCE * minf(u * 1.5, 1.0), 1); _r.position = Vector3(_x, topo - _r.scale.y * 0.5, 0.0); return
	_r.visible = false; _n.visible = true; if antes < AVISA: Sound.toca("estocada", 0.0, 0.7); Game.cam.treme(0.4); fx.respingo(m.global_position + Vector3(_x, topo - 0.2, 0.1), Vector3.DOWN, 6.0, 22, [Color("c99a5e"), Color("f0d6a4"), Color("8a6a58")], 0.18, 0.9)
	var s := _t - AVISA; var desce := minf(s / 0.13, 1.0) if s < 0.75 else 1.0 - (s - 0.75) / 0.5; _n.position = Vector3(_x - 0.4, topo + 6.5 * (1.0 - desce) + 0.9, -0.1)
	if not _bateu and s < 0.35 and absf(p.x - _x) < 0.95 and p.y < DESCE + 0.5: _bateu = true; m.fere(8.0, m.global_position + Vector3(_x, -p.y + 0.4, 0))
	if s > 1.25: _n.visible = false; _t = -randf_range(3.2, 4.6)
