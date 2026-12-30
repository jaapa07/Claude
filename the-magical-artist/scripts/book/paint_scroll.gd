class_name PaintScroll
extends Node3D
## Papiro grande com duas varas: desenrola no ar ou preso a um portão e recebe o desenho do Sakray. A frente é o +Z local; a origem é a vara de cima.

var tam := Vector2(2.0, 3.0)
var nome := ""
var aberto := 0.0
var progresso := 0.0
var mat := WorldLevel.shader("papiro")
var area := Vector4.ZERO
var flutua := true
var _folha := MeshInstance3D.new()
var _baixo := Node3D.new()
var _t := randf() * 5.0
var _y := 0.0
static var _madeira: ShaderMaterial

func _init(t: Vector2, desenho: String) -> void:
	tam = t; nome = desenho; var q := PlaneMesh.new(); q.size = Vector2(t.x, 1.0); q.subdivide_width = 8; q.subdivide_depth = 26; q.orientation = PlaneMesh.FACE_Z; _folha.mesh = q; _folha.material_override = mat; _folha.custom_aabb = AABB(Vector3(-t.x, -t.y, -0.6), Vector3(t.x * 2, t.y * 2, 1.2)); add_child(_folha)
	var tx: Texture2D = load("res://assets/parchment/%s.png" % nome); var livre := t - Vector2(0.62, 0.72); var a := tx.get_width() / float(tx.get_height()); var d := Vector2(livre.x, livre.x / a); if d.y > livre.y: d = Vector2(livre.y * a, livre.y)
	area = Vector4((t.x - d.x) / 2 / t.x, (t.y - d.y) / 2 / t.y, (t.x + d.x) / 2 / t.x, (t.y + d.y) / 2 / t.y)
	for p: Array in [["desenho", tx], ["ordem", load("res://assets/parchment/ordem_%s.png" % nome)], ["selo", preload("res://assets/vfx/selo.png")], ["tam", tam], ["area", area], ["aberto", 0.0], ["progresso", -0.1]]: mat.set_shader_parameter(p[0], p[1])
	add_child(_vara(1.0)); add_child(_baixo); _baixo.add_child(_vara(1.0))

func _ready() -> void: _y = position.y; _poe()

func _vara(_e: float) -> Node3D:
	if _madeira == null:
		var im := Image.create(4, 1, false, Image.FORMAT_RGB8); im.set_pixel(0, 0, Color("6b2a22")); im.set_pixel(1, 0, Color("6b2a22")); im.set_pixel(2, 0, Color("e2a83a")); im.set_pixel(3, 0, Color("e2a83a")); _madeira = InkMaterials.toon(ImageTexture.create_from_image(im), 2.0)
	var n := Node3D.new(); var r := 0.045 + 0.018 * tam.x
	for c: Array in [[r, tam.x + 0.22, 0.0, 0.2], [r * 1.55, 0.09, tam.x / 2 + 0.13, 0.8], [r * 1.55, 0.09, -tam.x / 2 - 0.13, 0.8], [r * 0.95, 0.10, tam.x / 2 + 0.21, 0.8], [r * 0.95, 0.10, -tam.x / 2 - 0.21, 0.8]]:
		var st := SurfaceTool.new(); st.begin(Mesh.PRIMITIVE_TRIANGLES); var k := 14                    # cilindro deitado, com a cor escolhida pela uv
		for s: float in [-1.0, 1.0]:
			for i in k + 1: var a := TAU * i / k; st.set_color(Color(1, 1, 0, 0)); st.set_uv(Vector2(c[3], 0.5)); st.set_normal(Vector3(0, cos(a), sin(a))); st.add_vertex(Vector3(c[2] + s * c[1] / 2, cos(a) * c[0], sin(a) * c[0]))
		for i in k:
			for v: int in [i, i + k + 1, i + 1, i + 1, i + k + 1, i + k + 2]: st.add_index(v)
		for s: float in [-1.0, 1.0]:
			var b := (2 * (k + 1)) if s < 0 else (2 * (k + 1) + k + 1); st.set_color(Color(1, 1, 0, 0)); st.set_uv(Vector2(c[3], 0.5)); st.set_normal(Vector3(s, 0, 0)); st.add_vertex(Vector3(c[2] + s * c[1] / 2, 0, 0))
			for i in k: var a := TAU * i / k; st.set_color(Color(1, 1, 0, 0)); st.set_uv(Vector2(c[3], 0.5)); st.set_normal(Vector3(s, 0, 0)); st.add_vertex(Vector3(c[2] + s * c[1] / 2, cos(a) * c[0], sin(a) * c[0]))
			for i in k:
				for v: int in ([b, b + 1 + (i + 1) % k, b + 1 + i] if s < 0 else [b, b + 1 + i, b + 1 + (i + 1) % k]): st.add_index(v)
		var m := MeshInstance3D.new(); m.mesh = st.commit(); m.material_override = _madeira; n.add_child(m)
	return n

func _poe() -> void: mat.set_shader_parameter("aberto", aberto); _baixo.position = Vector3(0, -tam.y * aberto - 0.02, 0.0); _baixo.rotation.x = -aberto * tam.y / (0.045 + 0.018 * tam.x)

func desenrola(seg := 1.1) -> void:
	Sound.toca("papel"); var tw := create_tween().set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT); tw.tween_method(_abre, aberto, 1.0, seg); await tw.finished

func enrola(seg := 0.8) -> void:
	Sound.toca("papel", 0.0, 1.2); var tw := create_tween().set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_IN); tw.tween_method(_abre, aberto, 0.0, seg); await tw.finished

func _abre(v: float) -> void: aberto = clampf(v, 0.0, 1.0); _poe()
func pinta_ate(v: float) -> void: progresso = v; mat.set_shader_parameter("progresso", v if v > 0.0 else -0.1)
func esboca(v: float) -> void: mat.set_shader_parameter("esboco", v)

## Um ponto do papel, em metros do mundo (u, v de 0 a 1 dentro do desenho).
func ponto(u: float, v: float) -> Vector3: var x := lerpf(area.x, area.z, u); var y := lerpf(area.y, area.w, v); return global_transform * Vector3((x - 0.5) * tam.x, -y * tam.y, 0.04)
## O mesmo ponto no plano do papiro (x, y locais, em metros).
func local(u: float, v: float) -> Vector2: return Vector2((lerpf(area.x, area.z, u) - 0.5) * tam.x, -lerpf(area.y, area.w, v) * tam.y)
func centro() -> Vector3: return ponto(0.5, 0.5)
func altura_desenho() -> float: return (area.w - area.y) * tam.y

## O desenho completo descola do papel e voa até um lugar. Devolve quando chega.
func solta_desenho(ate: Callable, seg := 0.9, arco := Vector3(0, 0.6, 0.8), altura := 0.0) -> FlyingDrawing:
	var d := FlyingDrawing.new(nome, altura_desenho() if altura <= 0.0 else altura); get_parent().add_child(d); var tw := create_tween(); tw.tween_method(func(v: float) -> void: mat.set_shader_parameter("vazia", v), 0.0, 1.0, 0.5); Sound.toca("traco"); Game.combate.fx.respingo(centro(), global_basis.z, 3.4, 26, InkFx.AZUL, 0.07, 0.8)
	await d.voa(centro(), ate, seg, arco, 1.0 if altura <= 0.0 else altura_desenho() / altura); return d

func _process(dt: float) -> void:
	_t += dt
	if flutua: position.y = _y + 0.05 * sin(_t * 1.3); rotation.z = 0.012 * sin(_t * 0.9)
