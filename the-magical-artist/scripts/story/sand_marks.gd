extends Node3D
## O que fica desenhado na areia (capítulo 10): pegadas que o vento leva e folhas de sombra que acompanham a duna. Quem usa: wind_tracks.gd, eraser_hand.gd e shell_sound.gd.

const PASTA := "res://assets/environments/deserto/"
var _mm: MultiMesh
var _p: Array[Transform3D] = []
var xs := PackedFloat32Array()
var _forca := PackedFloat32Array()
var _cor := Color("6b4326")

static func _mat(tx: Texture2D, cor: Color, vertice := false) -> StandardMaterial3D:
	var m := StandardMaterial3D.new(); m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA; m.cull_mode = BaseMaterial3D.CULL_DISABLED; m.albedo_texture = tx; m.albedo_color = cor; m.vertex_color_use_as_albedo = vertice; return m

## Uma fila de pegadas de `de` até `ate`, um pé de cada lado de `z`. `gordo` alarga a sola, para ler de uma câmera baixa. Começam apagadas: mostra(i, v).
func pegadas(de: float, ate: float, z: float, tam := 0.42, cor := Color("6b4326"), passo := 0.62, gordo := 1.0) -> int:
	_cor = cor; var s := signf(ate - de); var n := int(absf(ate - de) / passo) + 1; _mm = MultiMesh.new(); _mm.transform_format = MultiMesh.TRANSFORM_3D; _mm.use_colors = true; var q := QuadMesh.new(); q.size = Vector2.ONE * tam; _mm.mesh = q; _mm.instance_count = n
	for i in n:
		var x := de + s * passo * i; var pe := 1.0 if i % 2 == 0 else -1.0; var zz := z + 0.30 * tam * gordo * pe + 0.05 * sin(i * 2.3); var y := Game.nivel.altura(x); var sobe := (Game.nivel.altura(x + 0.2) - Game.nivel.altura(x - 0.2)) / 0.4; var frente := Vector3(s, sobe * s, 0).normalized(); var cima := Vector3(-sobe, 1, 0).normalized(); var lado := frente.cross(cima) * pe
		_mm.set_instance_transform(i, Transform3D(Basis(lado * gordo, frente, cima if pe > 0 else cima), Vector3(x, y + 0.03, zz))); xs.append(x); _forca.append(0.0); mostra(i, 0.0)
	var mi := MultiMeshInstance3D.new(); mi.multimesh = _mm; mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; mi.material_override = _mat(UiKit.painel("pegada_gente"), Color.WHITE, true); add_child(mi); return n

func mostra(i: int, v: float) -> void: _forca[i] = v; _mm.set_instance_color(i, Color(_cor, v * 0.88))
func forca(i: int) -> float: return _forca[i]
## Aparecem uma a uma, como se alguém estivesse passando agora.
func anda(seg_por_passo := 0.16) -> void: for i in xs.size(): create_tween().tween_method(func(v: float) -> void: mostra(i, v), 0.0, 1.0, 0.25).set_delay(i * seg_por_passo)

# ---------------------------------------------------------------- folha que se deita na duna
var _folha: MeshInstance3D
var _malha := ArrayMesh.new()
const NX := 18
const NY := 5
func folha(tx: Texture2D, cor: Color) -> StandardMaterial3D: _folha = MeshInstance3D.new(); _folha.mesh = _malha; _folha.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; _folha.extra_cull_margin = 6.0; _folha.material_override = _mat(tx, cor); add_child(_folha); return _folha.material_override

## `ponta` = onde ficam os dedos; `giro` em graus (0: aponta para a direita). `dobra` curva o desenho, como quem varre.
func deita(ponta: Vector2, giro: float, comp: float, larg: float, dobra := 0.0) -> void:
	var p := PackedVector3Array(); var uv := PackedVector2Array(); var ix := PackedInt32Array(); var g := deg_to_rad(giro)
	for i in NX + 1: for k in NY + 1:
		var u := float(i) / NX; var v := float(k) / NY; var c := Vector2((u - 1.0) * comp, (v - 0.5) * larg + dobra * u * u); c = c.rotated(g) + ponta; p.append(Vector3(c.x, Game.nivel.terreno(c.x) + 0.045 + maxf(-c.y - 3.2, 0.0) * 0.26, c.y)); uv.append(Vector2(u, v))
	for i in NX: for k in NY: var a := i * (NY + 1) + k; var b := a + NY + 1; ix.append_array([a, b, a + 1, a + 1, b, b + 1])
	var m := []; m.resize(Mesh.ARRAY_MAX); m[Mesh.ARRAY_VERTEX] = p; m[Mesh.ARRAY_TEX_UV] = uv; m[Mesh.ARRAY_INDEX] = ix; _malha.clear_surfaces(); _malha.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, m)
