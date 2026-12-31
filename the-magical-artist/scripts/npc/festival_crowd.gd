class_name FestivalCrowd
extends Node3D
## O povo da festa: muita gente dançando de máscara por quase nada. Cada corpo é um MultiMesh; os ossos da dança vêm prontos de uma textura.
## `FestivalCrowd.new().roda(centro, 14)` ou `.fila([...])`. Todos seguem DrumBeat. Não lutam e não têm colisão.

const QUADROS := 24
const DANCAS := ["danca_a", "danca_b", "parado", "palmas", "fala_a"]
const DA_RUA := [0, 1, 4, 3, 3, 0]              # quem está em fila, de dois em dois: um par dança, um conversa, um bate palmas
static var _moldes := {}                       # festeira/festeiro -> [malha, textura dos ossos]
var danca := 1.0                               # 0 = parados
var _quer := 1.0
var _some := 0.0
var _some_quer := 0.0
var _gente: Array = []                         # [corpo, transform, roupa, atraso, máscara, dança]
var _mats: Array[ShaderMaterial] = []
var _gira := 0.0                               # voltas por batida (roda)
var _raios := Vector2.ZERO
var _andou := 0.0
var _batida := 0.0
var _nos: Array[Dictionary] = []

## A malha com os ossos em atributos próprios (e as cinco máscaras leves), e a textura com os movimentos.
static func molde(qual: String) -> Array:
	if _moldes.has(qual): return _moldes[qual]
	var o := (load(FestivalBody.PASTA + qual + ".glb") as PackedScene).instantiate(); var mi: MeshInstance3D = InkMaterials.malhas(o)[0]; var sk: Skeleton3D = o.find_children("*", "Skeleton3D", true, false)[0]; var ap: AnimationPlayer = o.find_children("*", "AnimationPlayer", true, false)[0]; var de := mi.mesh.surface_get_arrays(0); var nb := mi.skin.get_bind_count()
	var osso_da := func(i: int) -> int: return mi.skin.get_bind_bone(i) if mi.skin.get_bind_name(i) == &"" else sk.find_bone(mi.skin.get_bind_name(i))
	var img := Image.create(nb * 3, QUADROS * DANCAS.size(), false, Image.FORMAT_RGBAF)
	for k in DANCAS.size():
		var an := ap.get_animation(DANCAS[k]); var tr := {}
		for i in an.get_track_count(): tr[[sk.find_bone(an.track_get_path(i).get_concatenated_subnames()), an.track_get_type(i)]] = i
		for q in QUADROS:
			var tt := an.length * q / QUADROS; var g: Array[Transform3D] = []
			for b in sk.get_bone_count():
				var l := sk.get_bone_rest(b); if tr.has([b, Animation.TYPE_ROTATION_3D]): l.basis = Basis(an.rotation_track_interpolate(tr[[b, Animation.TYPE_ROTATION_3D]], tt))
				if tr.has([b, Animation.TYPE_POSITION_3D]): l.origin = an.position_track_interpolate(tr[[b, Animation.TYPE_POSITION_3D]], tt)
				var p := sk.get_bone_parent(b); g.append(g[p] * l if p >= 0 else l)
			for i in nb:
				var m := g[osso_da.call(i)] * mi.skin.get_bind_pose(i); for r in 3: img.set_pixel(i * 3 + r, k * QUADROS + q, Color(m.basis.x[r], m.basis.y[r], m.basis.z[r], m.origin[r]))
	var bo: PackedInt32Array = de[Mesh.ARRAY_BONES]; var pe: PackedFloat32Array = de[Mesh.ARRAY_WEIGHTS]; var nv := (de[Mesh.ARRAY_VERTEX] as PackedVector3Array).size(); var por := bo.size() / nv; var c0 := PackedFloat32Array(); var c1 := PackedFloat32Array(); c0.resize(nv * 4); c1.resize(nv * 4)
	for i in nv:
		var ordem := range(por); ordem.sort_custom(func(a: int, b: int) -> bool: return pe[i * por + a] > pe[i * por + b])
		for k in 3: c0[i * 4 + k] = bo[i * por + ordem[k]]; c1[i * 4 + k] = pe[i * por + ordem[k]]
	de[Mesh.ARRAY_BONES] = null; de[Mesh.ARRAY_WEIGHTS] = null; de[Mesh.ARRAY_TANGENT] = null; de[Mesh.ARRAY_CUSTOM0] = c0; de[Mesh.ARRAY_CUSTOM1] = c1
	var fl := (Mesh.ARRAY_CUSTOM_RGBA_FLOAT << Mesh.ARRAY_FORMAT_CUSTOM0_SHIFT) | (Mesh.ARRAY_CUSTOM_RGBA_FLOAT << Mesh.ARRAY_FORMAT_CUSTOM1_SHIFT); var me := ArrayMesh.new(); me.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, de, [], mi.mesh.get_meta(&"lods", {}), fl)
	var rosto := sk.find_bone("rosto"); var cab := -1; for i in nb: if osso_da.call(i) == sk.find_bone("head"): cab = i
	me.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, _mascaras(sk.get_bone_global_rest(rosto).origin, cab), [], {}, fl); o.free(); _moldes[qual] = [me, ImageTexture.create_from_image(img)]; return _moldes[qual]

static func _mascaras(onde: Vector3, cab: int) -> Array:
	var o := (load(FestivalBody.PASTA + "mascaras_leves.glb") as PackedScene).instantiate(); var m: Mesh = InkMaterials.malhas(o)[0].mesh; var v := PackedVector3Array(); var n := PackedVector3Array(); var u := PackedVector2Array(); var c := PackedColorArray(); var ix := PackedInt32Array(); var c0 := PackedFloat32Array(); var c1 := PackedFloat32Array()
	for k in m.get_surface_count():
		var a := m.surface_get_arrays(k); var b := v.size(); for i: int in a[Mesh.ARRAY_INDEX]: ix.append(b + i)
		for i in (a[Mesh.ARRAY_VERTEX] as PackedVector3Array).size(): v.append(onde + a[Mesh.ARRAY_VERTEX][i] * FestivalBody.TAM_MASC); n.append(a[Mesh.ARRAY_NORMAL][i]); var q: Vector2 = a[Mesh.ARRAY_TEX_UV][i]; u.append((q * 0.985 + Vector2(0.0075, 0.0075) + Vector2(k % 4, k / 4)) * Vector2(0.25, 0.5)); c.append(Color(1, 1, k / 5.0)); c0.append_array([float(cab), 0.0, 0.0, 0.0]); c1.append_array([1.0, 0.0, 0.0, 0.0])
	o.free(); var r := []; r.resize(Mesh.ARRAY_MAX); r[Mesh.ARRAY_VERTEX] = v; r[Mesh.ARRAY_NORMAL] = n; r[Mesh.ARRAY_TEX_UV] = u; r[Mesh.ARRAY_COLOR] = c; r[Mesh.ARRAY_INDEX] = ix; r[Mesh.ARRAY_CUSTOM0] = c0; r[Mesh.ARRAY_CUSTOM1] = c1; return r

## Uma pessoa num lugar. `giro` em graus; `masc` e `roupa` -1 = sorteio. `dan`: 0 e 1 dançam, 2 fica parada olhando, 3 bate palmas, 4 conversa.
func poe(p: Vector3, giro := 0.0, masc := -1, roupa := -1, dan := -1, tam := 1.0) -> FestivalCrowd:
	var i := _gente.size(); var g := RandomNumberGenerator.new(); g.seed = 77 + i * 131; var m := masc if masc >= 0 else i % 4; _gente.append(["festeira" if m < 2 else "festeiro", Transform3D(Basis(Vector3.UP, deg_to_rad(giro)).scaled(Vector3.ONE * tam * g.randf_range(0.93, 1.05)), p), roupa if roupa >= 0 else (i * 3 + 1) % 8, g.randf_range(-0.03, 0.03) + (0.25 * (i * 7 % 4) if dan < 0 or dan > 1 else 0.0), m, dan if dan >= 0 else i % 2]); if is_inside_tree(): _monta()
	return self

## Uma roda de `n` pessoas viradas para dentro. `volta`: batidas que ela leva para dar uma volta inteira (0 = no lugar).
func roda(centro: Vector3, n := 12, raio_x := 4.6, raio_z := 2.4, volta := 0.0) -> FestivalCrowd:
	position = centro; _raios = Vector2(raio_x, raio_z); _batida = DrumBeat.fase; for i in n: var a := TAU * i / n; poe(Vector3(cos(a) * raio_x, 0, sin(a) * raio_z), rad_to_deg(atan2(-cos(a) * raio_x, -sin(a) * raio_z)), -1, -1, 0); _gente[-1].append(a)
	_gira = 1.0 / volta if volta > 0.0 else 0.0; return self

## Gente parada ou dançando ao longo do fundo da praça: [[x, z, giro], ...] no mundo, no chão da fase.
func fila(l: Array, dan := -1) -> FestivalCrowd:
	for q: Array in l: poe(Vector3(q[0], Game.nivel.altura(q[0]) if Game.nivel else 0.0, q[1]), q[2] if q.size() > 2 else 0.0, -1, -1, dan if dan >= 0 else DA_RUA[_gente.size() % 6])
	return self

func _ready() -> void: _monta()

func _monta() -> void:
	for n in _nos: n.no.queue_free()
	_nos.clear(); _mats.clear()
	for qual: String in ["festeira", "festeiro"]:
		var l := _gente.filter(func(g: Array) -> bool: return g[0] == qual); if l.is_empty(): continue
		var md := molde(qual); var mm := MultiMesh.new(); mm.transform_format = MultiMesh.TRANSFORM_3D; mm.use_custom_data = true; mm.mesh = md[0]; mm.instance_count = l.size(); var no := MultiMeshInstance3D.new(); no.multimesh = mm; no.extra_cull_margin = 2.0; no.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		for i in l.size(): mm.set_instance_transform(i, l[i][1]); mm.set_instance_custom_data(i, Color(l[i][2], l[i][3], l[i][4], l[i][5]))
		for s in 2:
			var mt := ShaderMaterial.new(); mt.shader = load("res://assets/shaders/povo_festa.gdshader" if s == 0 else "res://assets/shaders/povo_mascara.gdshader"); mt.set_shader_parameter("ossos", md[1]); mt.set_shader_parameter("quadros", float(QUADROS)); _mats.append(mt)
			if s == 0: mt.set_shader_parameter("tex", load(FestivalBody.PASTA + qual + "_mapa.png")); mt.set_shader_parameter("panos", PackedColorArray(FestivalBody.ROUPAS.map(func(r: Array) -> Color: return Color(r[0])))); mt.set_shader_parameter("estampas", PackedColorArray(FestivalBody.ROUPAS.map(func(r: Array) -> Color: return Color(r[1]))))
			else: mt.set_shader_parameter("quadros_mascara", load("res://assets/environments/mascaras.webp"))
		var me: ArrayMesh = (md[0] as ArrayMesh).duplicate(); me.surface_set_material(0, _mats[-2]); me.surface_set_material(1, _mats[-1]); mm.mesh = me; add_child(no); _nos.append({"no": no, "mm": mm, "l": l})

## `vivo`: param de dançar mas continuam respirando, cada um no seu tempo. Sem isso, viram estátua.
func para(seg := 0.6, vivo := false) -> void: _quer = 0.0; _vivo = vivo; _vel = 1.0 / maxf(seg, 0.05)
var _vivo := false
var _folego := 0.0
func volta_a_dancar(seg := 0.6) -> void: _quer = 1.0; _vel = 1.0 / maxf(seg, 0.05)
var _vel := 1.6
func some(seg := 1.0) -> void: _some_quer = 1.0; await get_tree().create_timer(seg, false).timeout
## Só as máscaras se desfazem: as pessoas ficam, com a cor delas.
func sem_mascara(seg := 1.4) -> void: create_tween().tween_method(func(v: float) -> void: _limpa = v, 0.0, 1.0, seg)
var _limpa := 0.0
func aparece() -> void: visible = true; _some_quer = 0.0
func quantos() -> int: return _gente.size()

func _process(dt: float) -> void:
	DrumBeat.passa(dt); danca = move_toward(danca, _quer, dt * _vel); if _some != _some_quer: _some = move_toward(_some, _some_quer, dt); visible = _some < 0.999
	if _quer > 0.0 or _vivo: _folego += dt
	if _gira != 0.0: _anda_a_roda()
	for m in _mats: m.set_shader_parameter("fase", DrumBeat.fase); m.set_shader_parameter("danca", danca); m.set_shader_parameter("folego", _folego); m.set_shader_parameter("some", _some)
	if _limpa > 0.0: for i in range(1, _mats.size(), 2): _mats[i].set_shader_parameter("some", maxf(_some, _limpa))
	if _limpa > 0.0: for i in range(0, _mats.size(), 2): _mats[i].set_shader_parameter("tinta_povo", 1.0 - _limpa)

## Cada um caminha pela roda, sempre virado para o meio.
func _anda_a_roda() -> void:
	_andou += (DrumBeat.fase - _batida) * _gira * TAU * danca; _batida = DrumBeat.fase
	for n in _nos:
		for i in n.l.size():
			var g: Array = n.l[i]; if g.size() < 7: continue
			var a: float = g[6] + _andou; var p := Vector3(cos(a) * _raios.x, 0, sin(a) * _raios.y); (n.mm as MultiMesh).set_instance_transform(i, Transform3D(Basis(Vector3.UP, atan2(-p.x, -p.z)).scaled((g[1] as Transform3D).basis.get_scale()), p))
