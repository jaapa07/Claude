class_name WolfPose
extends SkeletonModifier3D
## Por cima dos movimentos do Lobo: a cabeça segue um alvo, a cauda atrasa nas viradas e a boca segura com cuidado.

const PESCOCO := {"neck": 0.24, "neck2": 0.30, "head": 0.46}
var alvo: Variant = null                       # Vector3 no mundo, Node3D ou null
var boca := 0.0                                # 0..1: aberta segurando alguém
var _a := Vector2.ZERO                         # quanto já virou (giro, inclinação)
var _atras := 0.0
var _antes := 0.0

func _process_modification() -> void:
	var s := get_skeleton(); var dt := get_process_delta_time(); var q := Vector2.ZERO
	if alvo is Node3D and not is_instance_valid(alvo): alvo = null
	if alvo != null:
		var p: Vector3 = (alvo as Node3D).global_position if alvo is Node3D else alvo; var h := s.get_bone_global_pose(s.find_bone("head")); var d := s.global_transform.affine_inverse() * p - h.origin; var f := h.basis.z
		q = Vector2(clampf(wrapf(atan2(d.x, d.z) - atan2(f.x, f.z), -PI, PI), -1.25, 1.25), clampf(atan2(f.y, Vector2(f.x, f.z).length()) - atan2(d.y, Vector2(d.x, d.z).length()), -0.55, 0.6))
	_a = _a.lerp(q, 1.0 - exp(-dt * 5.0))
	if _a.length() > 0.004:
		for n: String in PESCOCO:
			var b := s.find_bone(n); var g := s.get_bone_global_pose(b); var k: float = PESCOCO[n]; var gira := Basis(Vector3.UP, _a.x * k); var eixo := (gira * g.basis).x; _poe(s, b, Basis(eixo.normalized(), _a.y * k) * gira * g.basis)
	if boca > 0.01: var b := s.find_bone("jaw"); s.set_bone_pose_rotation(b, s.get_bone_pose_rotation(b) * Quaternion(Vector3.RIGHT, 0.36 * boca))
	var y := s.global_rotation.y; _atras = clampf(_atras + wrapf(y - _antes, -PI, PI), -1.4, 1.4) * exp(-dt * 5.0); _antes = y
	if absf(_atras) > 0.01:
		for i in range(1, 6): var b := s.find_bone("tail_%d" % i); if b >= 0: s.set_bone_pose_rotation(b, Quaternion(Vector3.UP, -_atras * 0.26) * s.get_bone_pose_rotation(b))

func _poe(s: Skeleton3D, b: int, g: Basis) -> void: s.set_bone_pose_rotation(b, (s.get_bone_global_pose(s.get_bone_parent(b)).basis.inverse() * g).get_rotation_quaternion())
