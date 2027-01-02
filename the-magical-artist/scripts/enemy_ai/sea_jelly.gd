class_name SeaJelly
extends InkEnemy
## Medusa de nanquim (o mar de baixo, capítulos 11 e 13). Nada aos impulsos atrás dele; perto, para, incha e acende, com um anel mostrando até onde vai o choque. Aí descarrega e murcha: é a hora dela.
## Vive em scripts/world/sea_place.gd, que é quem sabe o que fazer quando o choque pega nele.

const CHOQUE := 2.35                           # raio da descarga
const AVISA := 0.95
var lugar: Node3D
var casa := Vector3.ZERO                       # de onde ela não se afasta muito
var _anel: MeshInstance3D
var _imp := 0.6
var _murcha := 0.0
var _fase := randf() * TAU
static var _malha: ArrayMesh

func _corpo() -> void:
	var m := MeshInstance3D.new(); m.mesh = malha(); m.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; m.extra_cull_margin = 2.0; modelo = m; add_child(m); var mt := InkMaterials.vivo(load("res://assets/environments/veios.png"), 2.4, Color("b45cff")); mt.set_shader_parameter("solto", 0.16); m.material_override = mt; mats.append(mt); nasce_t = 0.1
	_anel = MeshInstance3D.new(); var t_ := TorusMesh.new(); t_.inner_radius = CHOQUE - 0.06; t_.outer_radius = CHOQUE; t_.rings = 40; t_.ring_segments = 4; _anel.mesh = t_; var k := StandardMaterial3D.new(); k.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; k.albedo_color = Color("d06bff"); _anel.material_override = k; _anel.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; _anel.rotation.x = PI * 0.5; _anel.visible = false; add_child(_anel)

## Sino com gomos e oito fitas, uma malha só. COLOR.b = quanto a fita balança (ink_vivo.gdshader).
static func malha() -> ArrayMesh:
	if _malha: return _malha
	var st := SurfaceTool.new(); st.begin(Mesh.PRIMITIVE_TRIANGLES); var n := 24; var perfil := [[0.0, 0.62, 0.0], [0.20, 0.60, 0.1], [0.40, 0.49, 0.25], [0.54, 0.31, 0.45], [0.60, 0.10, 0.7], [0.63, -0.06, 0.95], [0.52, 0.0, 1.0], [0.30, 0.16, 1.0], [0.0, 0.22, 1.0]]; var i0 := 0
	for p: Array in perfil:
		for i in n + 1: var a := TAU * i / n; var g := 1.0 + 0.055 * cos(a * 8.0) * float(p[2]); st.set_color(Color(1.0 if p[2] < 1.0 else 0.35, 0.8, 0.06 * float(p[2]), 1)); st.set_uv(Vector2(float(i) / n * 2.0, float(p[2]) * 0.6)); st.add_vertex(Vector3(cos(a) * p[0] * g, p[1] - 0.05 * absf(sin(a * 4.0)) * float(p[2] > 0.9), sin(a) * p[0] * g))
	for k in perfil.size() - 1: for i in n: var a := i0 + k * (n + 1) + i; var b := a + n + 1; for q: int in [a, b, a + 1, a + 1, b, b + 1]: st.add_index(q)
	i0 = perfil.size() * (n + 1)
	for f in 8:
		var a := TAU * f / 8.0 + 0.2; var r := 0.40 if f % 2 else 0.24; var comp := 1.15 if f % 2 else 1.55; var d := Vector3(cos(a), 0, sin(a)); var l := Vector3(-sin(a), 0, cos(a)); var m := 9
		for i in m + 1:
			var u := float(i) / m; var w := lerpf(0.085, 0.012, u) * (1.0 + 0.45 * sin(u * 19.0)); var c := d * r * (1.0 + 0.25 * sin(u * 3.0)) + Vector3(0, 0.05 - u * comp, 0)
			for s: float in [-1.0, 1.0]: st.set_color(Color(0.9, 0.7, 0.15 + u, 1)); st.set_uv(Vector2(0.1 * f + 0.06 * s, u)); st.add_vertex(c + l * w * s)
		for i in m: var b := i0 + i * 2; for q: int in [b, b + 1, b + 2, b + 1, b + 3, b + 2, b, b + 2, b + 1, b + 1, b + 2, b + 3]: st.add_index(q)
		i0 += (m + 1) * 2
	st.generate_normals(); _malha = st.commit(); return _malha

func chao() -> float: return global_position.y - 1.0
func centro() -> Vector3: return global_position + Vector3(0, 0.15, 0)
func ocupa() -> bool: return false
func _brota() -> void: Game.combate.fx.respingo(centro(), Vector3.UP, 2.0, 12, InkFx.SOMBRA, 0.12, 0.7)
func _desfaz() -> void: Sound.toca("desfaz"); var fx := Game.combate.fx; fx.respingo(centro(), Vector3.UP, 4.5, 26, InkFx.SOMBRA, 0.15, 1.0); fx.clarao(centro(), 2.6, 0.3, 1.1, 1.2); _anel.visible = false

func _entra(e: String) -> void:
	match e:
		"espera": param("energia", 0.9); _anel.visible = false
		"aviso": vel *= 0.3; _anel.visible = true; _anel.scale = Vector3.ONE * 0.12; Sound.toca("mira", -4.0, 0.7)
		"choque": _descarrega()
		"tonta": param("energia", 0.35); _anel.visible = false

func _ia(dt: float) -> void:
	var a: Vector3 = Game.jogador.centro() - centro(); a.z = 0.0; var longe := a.length() if lugar.no_canto(casa) else 99.0; vel = vel.lerp(Vector3.ZERO, 1.0 - exp(-dt * 1.9)); global_position.z = move_toward(global_position.z, -0.45, dt)
	match estado:
		"espera":
			_imp -= dt
			if _imp <= 0.0:                                                                 # um aperto do sino, um empurrão
				var vai := (a if longe > 1.7 else -a) if longe < 8.5 else casa - global_position + Vector3(sin(t) * 1.5, cos(t * 0.7), 0); _imp = 1.05 if longe < 8.5 else 1.7; vel += vai.limit_length(1.0) * ficha.velocidade * 1.5 + Vector3(0, 0.25, 0); _murcha = 1.0
			if longe < CHOQUE * 0.80 and t > 0.7: muda("aviso")
		"aviso":
			var u := clampf(t / AVISA, 0.0, 1.0); param("energia", 1.2 + 4.0 * u); param("flash", 0.55 * u * (0.5 + 0.5 * sin(t * 34.0))); _anel.scale = Vector3.ONE * lerpf(0.12, 1.0, 1.0 - pow(1.0 - u, 2.0)); if u >= 1.0: muda("choque")
		"choque": if t > 0.16: muda("tonta")
		"tonta": vel.y = lerpf(vel.y, -0.35, dt * 3.0); if t > 1.5: muda("espera")

func _descarrega() -> void:
	var fx := Game.combate.fx; var c := centro(); Sound.toca("estoura", -2.0, 1.25); fx.clarao(c, CHOQUE * 2.0, 0.22, 1.3, 1.6); Game.cam.treme(0.25)
	for k in 9: var g := TAU * k / 9.0; fx.respingo(c + Vector3(cos(g), sin(g), 0.1) * CHOQUE * 0.55, Vector3(cos(g), sin(g), 0), 4.5, 5, [Color("f3d8ff"), Color("b43cff")], 0.10, 0.35, 0.2)
	if lugar and Game.jogador.centro().distance_to(c) < CHOQUE + 0.15: lugar.fere(ficha.dano, c)

func _apanhou(_d: float) -> void: _murcha = 1.0; if estado == "aviso" and randf() < 0.5 and vida > 0.0: muda("tonta")
func derruba(_seg := 1.2) -> void: if vivo() and estado != "nasce": muda("tonta")
func recebe(dano: float, dir: Vector3, forca: float) -> void: super(dano * (1.4 if estado == "tonta" else 1.0), dir, forca * 0.7)
func _pose(dt: float) -> void:
	if lugar and not _morto: lugar.segura(self, 1.55, dt)
	_murcha = move_toward(_murcha, 0.0, dt * 1.6); var k := sin(_murcha * PI) * 0.26; var incha := clampf(t / AVISA, 0.0, 1.0) * 0.28 if estado == "aviso" else -0.16 if estado == "tonta" else 0.0; var p := 0.04 * sin(t * 2.6 + _fase)
	modelo.scale = Vector3(1.0 - k + incha + p, 1.0 + k * 0.9 + incha * 0.5 - p, 1.0 - k + incha + p) * 1.15; modelo.rotation.z = clampf(-vel.x * 0.11, -0.5, 0.5); modelo.rotation.x = 0.22
