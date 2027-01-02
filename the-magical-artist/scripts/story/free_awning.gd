class_name FreeAwning
extends Node3D
## Um toldo do formato que o jogador desenhou (capítulo 10). A folha nasce de pé, no lugar do desenho; depois deita por cima de quem está embaixo, e a sombra no chão sai igual a ela.
## O desenho é uma lista de polígonos em metros, no quadro TAM com o meio em (0, 0). Guardado em centímetros em Game.dados.marcas.toldos.
const TAM := Vector2(3.9, 2.4)
const CEL := 0.05
const TRACO := 0.11
const PRECISA := Vector2(0.74, 0.50)           # a mancha de que ele precisa
var poligonos: Array = []
var _pano := MeshInstance3D.new()
var _malha := ArrayMesh.new()
var _sombra := MeshInstance3D.new()
var _chao := 0.0

func _init() -> void:
	_pano.mesh = _malha; _pano.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; var mt := InkMaterials.vivo(load("res://assets/environments/veios.png"), 0.0); mt.set_shader_parameter("energia", 0.62); mt.set_shader_parameter("plano", Color("0b1a5e")); _pano.material_override = mt; _pano.extra_cull_margin = 2.0; add_child(_pano)

## Dos riscos para a forma: o que o traço fecha se enche; o que não fecha fica só na largura do traço.
static func forma(riscos: Array) -> Array:
	var w := int(TAM.x / CEL); var h := int(TAM.y / CEL); var b := BitMap.new(); b.create(Vector2i(w + 2, h + 2)); var r := int(ceilf(TRACO / CEL))
	for l: PackedVector2Array in riscos:
		var q := PackedVector2Array(l); if q.size() > 2 and q[0].distance_to(q[-1]) < 1.0: q.append(q[0])
		for i in range(1, q.size()):
			var n := maxi(int(q[i - 1].distance_to(q[i]) / CEL), 1)
			for k in n + 1:
				var c := q[i - 1].lerp(q[i], float(k) / n); var cx := int((c.x + TAM.x * 0.5) / CEL) + 1; var cy := int((TAM.y * 0.5 - c.y) / CEL) + 1
				for dx in range(-r, r + 1): for dy in range(-r, r + 1): if dx * dx + dy * dy <= r * r and cx + dx > 0 and cy + dy > 0 and cx + dx <= w and cy + dy <= h: b.set_bit(cx + dx, cy + dy, true)
	var fora := BitMap.new(); fora.create(b.get_size()); var fila: Array[Vector2i] = [Vector2i.ZERO]; fora.set_bit(0, 0, true)
	while not fila.is_empty():
		var c: Vector2i = fila.pop_back()
		for d: Vector2i in [Vector2i.LEFT, Vector2i.RIGHT, Vector2i.UP, Vector2i.DOWN]:
			var v := c + d; if v.x < 0 or v.y < 0 or v.x > w + 1 or v.y > h + 1 or fora.get_bitv(v) or b.get_bitv(v): continue
			fora.set_bitv(v, true); fila.append(v)
	for x in w + 2: for y in h + 2: b.set_bit(x, y, not fora.get_bit(x, y))
	var s: Array = []
	for l: PackedVector2Array in b.opaque_to_polygons(Rect2i(Vector2i.ZERO, b.get_size()), 1.3):
		if area(l) * CEL * CEL < 0.05: continue
		var q := PackedVector2Array()
		for i in l.size(): var a := l[i]; var c := l[(i + 1) % l.size()]; for u: float in [0.25, 0.75]: var v := a.lerp(c, u); q.append(Vector2((v.x - 1.0) * CEL - TAM.x * 0.5, TAM.y * 0.5 - (v.y - 1.0) * CEL))
		if not Geometry2D.triangulate_polygon(q).is_empty(): s.append(q)
	return s
static func area(l: PackedVector2Array) -> float:
	var s := 0.0
	for i in l.size(): var b := l[(i + 1) % l.size()]; s += l[i].x * b.y - b.x * l[i].y
	return absf(s) * 0.5
## Quanto da mancha de que ele precisa o desenho cobre, de 0 a 1.
static func cobre(pol: Array) -> float:
	var n := 0; var t := 0
	for i in 15: for k in 11:
		var q := Vector2((i - 7) / 7.0, (k - 5) / 5.0); if q.length() > 1.0: continue
		t += 1; if pol.any(func(l: PackedVector2Array) -> bool: return Geometry2D.is_point_in_polygon(q * PRECISA, l)): n += 1
	return float(n) / t
static func caixa(pol: Array) -> Rect2:
	var r := Rect2(pol[0][0], Vector2.ZERO)
	for l: PackedVector2Array in pol: for q in l: r = r.expand(q)
	return r

static func para_guardar(pol: Array) -> Array:
	var s := []
	for l: PackedVector2Array in pol:
		var r := []; for q in l: r.append_array([roundi(q.x * 100.0), roundi(q.y * 100.0)])
		s.append(r)
	return s
static func de_guardado(a: Array) -> Array:
	var s := []
	for l: Array in a:
		var r := PackedVector2Array(); for i in range(0, l.size() - 1, 2): r.append(Vector2(float(l[i]), float(l[i + 1])) * 0.01)
		s.append(r)
	return s

func monta(pol: Array) -> void:
	poligonos = pol; var st := SurfaceTool.new(); st.begin(Mesh.PRIMITIVE_TRIANGLES)
	for l: PackedVector2Array in pol:
		var t := Geometry2D.triangulate_polygon(l); var volta := t.duplicate(); volta.reverse(); t.append_array(volta)      # dos dois lados, senão o contorno cobre o avesso
		for i in t: var q := l[i]; var v := 0.5 - q.y / TAM.y; st.set_normal(Vector3(0.12 * sin(q.x * 5.0), 0.1 * sin(q.y * 6.0), 1).normalized()); st.set_color(Color(1.0, 0.9, 0.30 * v * v, 1.0)); st.set_uv(Vector2(q.x / TAM.x * 1.5, v * 0.9)); st.add_vertex(Vector3(q.x, q.y, 0.05 * sin(q.x * 4.0 + q.y * 3.0)))
	st.index(); _malha.clear_surfaces(); st.commit(_malha)

## `k`: 0 de pé, 1 deitada. A sombra cresce com ela. `z`: o meio da sombra no chão.
func deita(k: float, z: float) -> void:
	_pano.rotation.x = deg_to_rad(-74.0) * k; _poe_sombra(k, z)
func _poe_sombra(k: float, z: float) -> void:
	var d: Node3D = Game.nivel.deserto; if _sombra.get_parent() == null: add_child(_sombra); _sombra.top_level = true; ShadowKit._so_sombra(_sombra); _sombra.material_override = d._dois_lados(); _sombra.global_transform = Transform3D.IDENTITY
	_sombra.visible = k > 0.05; var p := PackedVector3Array(); var sobe: Vector3 = d._raio * (float(d.FOLHA) / float(d._raio.y))
	for l: PackedVector2Array in poligonos:
		var t := Geometry2D.triangulate_polygon(l); t.reverse()                     # virado para o sol: a sombra só conta este lado
		for i in t: var x := global_position.x + l[i].x; p.append(Vector3(x, Game.nivel.altura(x), z - l[i].y * k) + sobe)
	if p.is_empty(): return
	var a := []; a.resize(Mesh.ARRAY_MAX); a[Mesh.ARRAY_VERTEX] = p; if _sombra.mesh == null: _sombra.mesh = ArrayMesh.new()
	(_sombra.mesh as ArrayMesh).clear_surfaces(); (_sombra.mesh as ArrayMesh).add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, a)

## Pronta: duas linhas de tinta a prendem na areia, e a sombra passa a valer para a tinta dele também.
func prende(z: float) -> void:
	var r := caixa(poligonos); _chao = Game.nivel.altura(global_position.x)
	for x: float in [r.position.x + 0.12, r.end.x - 0.12]:
		var y := 0.0; var melhor := INF; for l: PackedVector2Array in poligonos: for q in l: if absf(q.x - x) < melhor: melhor = absf(q.x - x); y = q.y
		var alto := _pano.transform * Vector3(x, y, 0); var l := PackedVector2Array(); var xc := global_position.x + x; var desce := global_position.y + alto.y - Game.nivel.altura(xc); for i in 9: var u := i / 8.0; l.append(Vector2(0.05 * sin(u * 7.0), -desce * u))
		var f := HammerBeat.fita(l, 0.06, 1.0, 0.0, Color("1c49c8")); add_child(f); f.position = Vector3(x, alto.y, alto.z)
	Game.nivel.deserto.sombras.append({"a": global_position.x + r.position.x, "b": global_position.x + r.end.x, "z0": z - r.end.y, "z1": z - r.position.y, "k": 1.0, "no": _sombra})
