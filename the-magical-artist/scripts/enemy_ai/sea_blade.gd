class_name SeaBlade
extends InkEnemy
## Peixe-lâmina (o mar de baixo): nanquim fino com uma espada no focinho. Ronda de lado, para, mira com um risco roxo na água e atravessa em linha reta. Quem sai do risco o vê passar e ficar tonto.

const MIRA := 0.85
const TRAVA := 0.30                            # no fim da mira ele já não corrige
var lugar: Node3D
var casa := Vector3.ZERO
var _dir := Vector3.LEFT
var _vira := Vector3.LEFT
var _risco: MeshInstance3D
var _bateu := false
var _pausa := 1.2
var _s := 1.0
static var _malha: ArrayMesh

func _corpo() -> void:
	var m := MeshInstance3D.new(); m.mesh = malha(); m.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; m.extra_cull_margin = 2.0; modelo = m; add_child(m); var mt := InkMaterials.vivo(load("res://assets/environments/veios.png"), 2.4, Color("b45cff")); mt.set_shader_parameter("solto", 0.13); mt.set_shader_parameter("solto_vel", 9.0); m.material_override = mt; mats.append(mt); nasce_t = 0.1
	_risco = MeshInstance3D.new(); var q := BoxMesh.new(); q.size = Vector3(1, 0.07, 0.02); _risco.mesh = q; var k := StandardMaterial3D.new(); k.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; k.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA; k.albedo_color = Color("d06bff"); _risco.material_override = k; _risco.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; _risco.visible = false; add_child(_risco)

## Corpo em anéis achatados, a espada na frente (+x), barbatana e rabo em meia-lua.
static func malha() -> ArrayMesh:
	if _malha: return _malha
	var st := SurfaceTool.new(); st.begin(Mesh.PRIMITIVE_TRIANGLES); var n := 10; var s := [[1.75, 0.0, 0.0], [1.2, 0.045, 0.03], [0.72, 0.075, 0.05], [0.55, 0.19, 0.10], [0.25, 0.30, 0.16], [-0.15, 0.27, 0.14], [-0.55, 0.15, 0.08], [-0.85, 0.055, 0.03]]
	for k in s.size(): for i in n + 1: var a := TAU * i / n; st.set_color(Color(1, 0.8, clampf(0.25 - float(s[k][0]), 0.0, 1.0), 1)); st.set_uv(Vector2(float(i) / n, k * 0.12)); st.add_vertex(Vector3(s[k][0], sin(a) * s[k][1], cos(a) * s[k][2]))
	for k in s.size() - 1: for i in n: var a := k * (n + 1) + i; var b := a + n + 1; for q: int in [a, b, a + 1, a + 1, b, b + 1]: st.add_index(q)
	var i0 := s.size() * (n + 1)
	for f: Array in [[[0.30, 0.26], [-0.05, 0.78], [-0.28, 0.24]], [[0.20, -0.26], [-0.10, -0.60], [-0.20, -0.22]], [[-0.78, 0.0], [-1.30, 0.55], [-1.02, 0.0]], [[-0.78, 0.0], [-1.02, 0.0], [-1.30, -0.55]]]:
		for p: Array in f: st.set_color(Color(0.9, 0.7, clampf(0.25 - float(p[0]), 0.0, 1.0), 1)); st.set_uv(Vector2(p[0], p[1])); st.add_vertex(Vector3(p[0], p[1], 0))
		for q: int in [0, 1, 2, 0, 2, 1]: st.add_index(i0 + q)
		i0 += 3
	st.generate_normals(); _malha = st.commit(); return _malha

func chao() -> float: return global_position.y - 1.0
func centro() -> Vector3: return global_position
func ocupa() -> bool: return false
func _brota() -> void: Game.combate.fx.respingo(centro(), Vector3.UP, 2.0, 12, InkFx.SOMBRA, 0.12, 0.7)
func _desfaz() -> void: Sound.toca("desfaz"); var fx := Game.combate.fx; fx.respingo(centro(), Vector3.UP, 4.5, 24, InkFx.SOMBRA, 0.15, 1.0); fx.clarao(centro(), 2.4, 0.3, 1.1, 1.2); _risco.visible = false

func _entra(e: String) -> void:
	_risco.visible = e == "mira"
	match e:
		"espera": param("energia", 0.9); _pausa = randf_range(1.0, 1.7); _s = signf(global_position.x - Game.jogador.global_position.x); if _s == 0.0: _s = 1.0
		"mira": Sound.toca("mira", -3.0, 1.5); param("energia", 2.4)
		"bote": _bateu = false; vel = _dir * 15.0; Sound.toca("bote", -2.0, 1.4); Game.combate.fx.respingo(centro(), -_dir, 4.0, 12, InkFx.SOMBRA, 0.10, 0.5)
		"tonta": param("energia", 0.35)

func _ia(dt: float) -> void:
	var a: Vector3 = Game.jogador.centro() - global_position; a.z = 0.0; global_position.z = move_toward(global_position.z, 0.0, dt)
	match estado:
		"espera":
			var longe := a.length() if lugar.no_canto(casa) else 99.0; var quer := casa + Vector3(3.5 * sin(t * 0.8), 0.6 * sin(t * 1.3), 0) if longe > 10.0 else Game.jogador.centro() + Vector3(_s * 4.8, 0.35 * sin(t * 2.0), 0); var v := quer - global_position; v.z = 0.0
			vel = vel.lerp((v * 2.0).limit_length(ficha.velocidade), 1.0 - exp(-dt * 3.0)); _vira = a.normalized() if longe < 10.0 and v.length() < 2.0 else vel.normalized() if vel.length() > 0.5 else _vira
			if t > _pausa and longe < 7.5: muda("mira")
		"mira":
			vel = vel.lerp(-_dir * 0.9, 1.0 - exp(-dt * 6.0)); if t < MIRA - TRAVA: _dir = a.normalized()
			_vira = _dir; var u := clampf(t / (MIRA - TRAVA), 0.0, 1.0); var c := 9.0 * u; _risco.scale = Vector3(maxf(c, 0.01), 1.0 + float(t > MIRA - TRAVA) * 1.6, 1); _risco.global_position = global_position + _dir * (1.6 + c * 0.5); _risco.rotation.z = atan2(_dir.y, _dir.x); param("flash", 0.5 * float(t > MIRA - TRAVA))
			if t > MIRA: muda("bote")
		"bote":
			_vira = _dir; if not _bateu and a.length() < 1.15: _bateu = true; lugar.fere(ficha.dano, global_position)
			if t > 0.62: muda("tonta")
		"tonta": vel = vel.lerp(Vector3(0, -0.3, 0), 1.0 - exp(-dt * 5.0)); _vira = _dir.rotated(Vector3.BACK, sin(t * 9.0) * 0.35); if t > 1.6: muda("espera")

func _apanhou(_d: float) -> void: if estado == "mira" and vida > 0.0: muda("tonta")
func derruba(_seg := 1.2) -> void: if vivo() and estado != "nasce": muda("tonta")
func recebe(dano: float, dir: Vector3, forca: float) -> void: super(dano * (1.4 if estado == "tonta" else 1.0), dir, forca * 0.6)
func _pose(dt: float) -> void:
	if lugar and not _morto: lugar.segura(self, 0.0 if estado == "bote" else 1.5, dt)
	var x := _vira; x.z = 0.0; x = x.normalized() if x.length() > 0.1 else Vector3.LEFT; var y := Vector3.BACK.cross(x); if y.y < 0.0: y = -y
	modelo.basis = modelo.basis.orthonormalized().slerp(Basis(x, y, x.cross(y)), 1.0 - exp(-dt * 12.0))
