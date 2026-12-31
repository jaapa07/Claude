class_name RoomLevel
extends WorldLevel
## Um cômodo por dentro: uma peça só, aberta para a câmera, longe do mundo de fora, com luz de lanterna.

var origem := Vector3.ZERO
var ar_cor := Color("241733")
var _hal: ShaderMaterial
var _pele: ShaderMaterial
var escuridao := 0.0
var _claros: Array[OmniLight3D] = []

func sala(peca: String, o: Vector3, meio: float, cor := Color("ffd9a0"), forca := 1.0) -> void:
	origem = o; limites = Vector2(o.x - meio, o.x + meio); tem_fundo = false; var mi := WorldKit.peca(peca); mi.position = o; add_child(mi); pecas[peca] = [mi]; mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON; ShadowKit.peca(mi)
	sol = DirectionalLight3D.new(); sol.rotation_degrees = Vector3(-38, 28, 0); sol.light_color = Color("e9d8ff"); sol.light_energy = 0.92; sol.shadow_enabled = true; sol.directional_shadow_mode = DirectionalLight3D.SHADOW_ORTHOGONAL; sol.directional_shadow_max_distance = 34.0; sol.shadow_bias = 0.05; sol.shadow_normal_bias = 1.0; add_child(sol)
	var h: Array = []
	for l in WorldKit.luzes(peca):
		var p := o + Vector3(l[0], l[1], l[2]); h.append([p, float(l[3])]); var lz := OmniLight3D.new(); lz.position = p + Vector3(0, -0.2, 0.7); lz.light_color = cor; lz.light_energy = 0.55 * forca; lz.omni_range = 6.5; add_child(lz); LampReach.liga(lz); _claros.append(lz)
	_hal = _halos(h); var bm := mi.get_surface_override_material(0) as ShaderMaterial; _pele = (bm if bm else WorldKit.material()).duplicate(); mi.set_surface_override_material(0, _pele); var c := StaticBody3D.new(); c.collision_layer = 1; var cs := CollisionShape3D.new(); var b := BoxShape3D.new(); b.size = Vector3(meio * 2 + 8, 2, 16); cs.shape = b; cs.position = o + Vector3(0, -1, 0); c.add_child(cs); add_child(c)

func altura(_x: float) -> float: return origem.y
func buraco_em(_x: float) -> Array: return []
func zona_em(_x: float) -> int: return 0

func luz(v: float, seg := 0.8) -> void:
	var tw := create_tween().set_parallel(); tw.tween_property(sol, "light_energy", 0.92 * v, seg)
	for l in _claros: tw.tween_property(l, "light_energy", 0.55 * v, seg)

## 1 = sem chama nenhuma: só o que uma lanterna tocar tem cor. Volta com 0.
func escura(k: float, seg := 0.8) -> void:
	noite(k, seg); luz(lerpf(1.0, 0.62, k), maxf(seg, 0.01)); var de := escuridao; escuridao = k
	create_tween().tween_method(func(v: float) -> void:
		if _hal: _hal.set_shader_parameter("forca", 1.0 - v)
		_pele.set_shader_parameter("lume", 1.0 - 0.97 * v), de, k, maxf(seg, 0.01))

func acompanha(_cam: Camera3D, _foco: Vector3, _dt: float) -> void:
	var n := ar_cor.srgb_to_linear(); RenderingServer.global_shader_parameter_set("nevoa", Vector4(n.r, n.g, n.b, 0.18)); RenderingServer.global_shader_parameter_set("sombra_cor", Vector4(0.22, 0.17, 0.42, 1)); RenderingServer.global_shader_parameter_set("nevoa_alc", Vector4(-3.0, -11.0, 0.0, 0.01)); RenderingServer.global_shader_parameter_set("rendilhado", 0.0)
