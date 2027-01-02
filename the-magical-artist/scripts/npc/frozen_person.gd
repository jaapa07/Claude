class_name FrozenPerson
extends Node3D
## Uma pessoa parada no instante mais feliz dela (capítulo 19): o corpo da festa, com rosto, preso em um quadro do movimento. A geada clareia a roupa e o gelo sobe pelos pés.
## dados: [x, z, giro, corpo, roupa, pele, movimento, instante (0 a 1), rosto, tamanho, quanto a mão já subiu (1 se faltar), quanto sai do chão, pose inteira (sem misturar com a de pé)]. `acorda(seg)` termina o aceno; `para()` congela de novo.

var corpo: FestivalBody
var mov := ""
var _geada := 1.0
var _cores := []
var adornos: Array[ShaderMaterial] = []       # o que veste por cima do corpo (CityWear)

func _init(g: Array) -> void:
	corpo = FestivalBody.new(g[3], -1, int(g[4]), int(g[5])); add_child(corpo); rotation_degrees.y = float(g[2]); scale = Vector3.ONE * float(g[9]); mov = g[6]; corpo.tinta(0.0); corpo.ganha_rosto(int(g[8]))
	var r: Array = FestivalBody.ROUPAS[int(g[4]) % FestivalBody.ROUPAS.size()]; _cores = [Color(r[0]), Color(r[1]), Color(FestivalBody.PELES[int(g[5]) % FestivalBody.PELES.size()]), corpo.mats[0].get_shader_parameter("cabelo")]; if _cores[3] == null: _cores[3] = Color(0.35, 0.32, 0.38)
	corpo.ap.play(mov, 0.0 if g.size() > 12 and g[12] else -1.0); corpo.ap.seek(corpo.ap.current_animation_length * float(g[7]), true); corpo.ap.pause(); corpo.ap.playback_active = false; _lado = "L" if int(g[4]) % 3 == 1 else "R"; _base = [corpo.skel.get_bone_pose_rotation(_osso("arm_")), corpo.skel.get_bone_pose_rotation(_osso("fore_"))]; aceno(float(g[10]) if g.size() > 10 else 1.0)
	var c := WorldKit.peca("ge_casca_pe"); c.set_surface_override_material(0, WorldKit.nevado("ge_casca_pe")); add_child(c); c.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; geada(1.0)

## 1 = coberta de geada, 0 = com a cor dela.
func geada(v: float) -> void:
	_geada = v; var g := Color("bcd8ee"); var n := ["pano", "estampa", "pele", "cabelo"]; var q := [0.46, 0.40, 0.42, 0.62]
	for m in corpo.mats: for i in 4: m.set_shader_parameter(n[i], (_cores[i] as Color).lerp(g, q[i] * v))
	for m in adornos: m.set_shader_parameter("tint", Color.WHITE.lerp(g, 0.6 * v))
func cabeca() -> Vector3: return corpo.rosto()

func _osso(n: String) -> int: return corpo.skel.find_bone(n + _lado)
## A mão sobe: 0 = o gesto de antes, 1 = o braço no alto. `vai` balança a mão de um lado para o outro.
func aceno(k: float, vai := 0.0) -> void:
	_k = k; if k <= 0.0: return
	var s := corpo.skel; var fora := 1.0 if s.get_bone_global_rest(_osso("arm_")).origin.x > 0.0 else -1.0
	s.set_bone_pose_rotation(_osso("arm_"), _base[0]); s.set_bone_pose_rotation(_osso("fore_"), _base[1]); _aponta("arm_", "fore_", Vector3(fora, lerpf(-0.6, 0.42, k), -0.10), k); _aponta("fore_", "hand_", Vector3(fora * (0.34 + 0.42 * vai), 1.0, -0.04), k)
func _aponta(de: String, ate: String, dir: Vector3, k: float) -> void:
	var s := corpo.skel; var b := _osso(de); var g := s.get_bone_global_pose(b); var d := (s.get_bone_global_pose(_osso(ate)).origin - g.origin).normalized(); var q := Quaternion.IDENTITY.slerp(Quaternion(d, dir.normalized()), k); var pai := s.get_bone_global_pose(s.get_bone_parent(b)).basis.orthonormalized()
	s.set_bone_pose_rotation(b, (pai.inverse() * Basis(q) * g.basis.orthonormalized()).get_rotation_quaternion())
var _lado := "R"
var _base := []
var _k := 0.0

## O calor chegou: a cor volta e a mão termina o aceno.
func acorda(seg := 3.0) -> void:
	var de := _k; create_tween().tween_method(geada, _geada, 0.0, 0.8); var tw := create_tween(); tw.tween_method(func(u: float) -> void: aceno(lerpf(de, 1.0, smoothstep(0.0, 0.25, u)), sin(u * TAU * 2.5) * smoothstep(0.15, 0.3, u) * (1.0 - smoothstep(0.85, 1.0, u))), 0.0, 1.0, seg); await tw.finished
func para(seg := 1.0) -> void: create_tween().tween_method(geada, _geada, 1.0, seg)
