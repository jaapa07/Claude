class_name WolfBody
extends Node3D
## O corpo do Lobo de Tinta, o mesmo para o lobo da mata funda e para a página Lobo Ilustrado.
## A pata direita da frente nasce como rascunho: `perna(k)` vai de 0 (só linhas soltas) a 1 (tinta inteira).

const ARQ := "res://assets/creatures/lobo.glb"
const CICLOS := ["parado", "anda", "corre", "fareja", "rosna", "deitado", "treme", "caido", "parado_manco", "anda_manco", "corre_manco", "sentado", "trota", "trota_manco"]
## Enquanto o corpo definitivo não chega, a Onça empresta o dela.
const EMPRESTA := {"parado": "parada", "anda": "corre", "corre": "corre", "trota": "corre", "salto": "salto", "bote": "golpe", "fareja": "parada", "rosna": "ruge", "uiva": "ruge", "deita": "senta", "deitado": "senta", "levanta": "parada", "sentado": "senta", "treme": "senta", "pata": "golpe", "cai": "senta", "caido": "senta", "carinho": "afago"}
const NEUTRO := {"cor": Color("22408f"), "borda": Color("3a66d8"), "veio": Color("9fc4e6"), "plano": Color("10184f"), "fundo": Color("050716")}
const AMIGO := {"cor": Color("2a6cff"), "borda": Color("2154ff"), "veio": Color("6be1ff"), "plano": Color("0d166b"), "fundo": Color("05071d")}

var ap: AnimationPlayer
var skel: Skeleton3D
var modelo: Node3D
var mats: Array[ShaderMaterial] = []
var clipe := ""
var inteira := 1.0                             # quanto da pata já é tinta
var pose: WolfPose                             # olhar, cauda e boca
var _lobo := false
var _pedacos := []                             # [material, 1..3]: antebraço, canela e pata, que nascem um depois do outro
var _some := 0.0
var _tam := 1.0
const ANDA := 1.27                             # velocidades naturais de cada passo, em m/s
const TROTA := 3.76
const CORRE := 9.0
const TRACO := preload("res://assets/shaders/lobo_traco.gdshader")

func _init(escala := 1.0) -> void:
	_tam = escala; _lobo = ResourceLoader.exists(ARQ); var arq := ARQ if _lobo else "res://assets/creatures/onca.glb"; modelo = (load(arq) as PackedScene).instantiate(); add_child(modelo); modelo.scale = Vector3.ONE * escala * (1.0 if _lobo else 1.55)
	ap = modelo.find_children("*", "AnimationPlayer", true, false)[0]; skel = modelo.find_children("*", "Skeleton3D", true, false)[0]; ap.playback_default_blend_time = 0.2
	for n in ap.get_animation_list(): ap.get_animation(n).loop_mode = Animation.LOOP_LINEAR if n in CICLOS or n in ["parada", "senta"] else Animation.LOOP_NONE
	for m in InkMaterials.malhas(modelo):
		m.extra_cull_margin = 3.0
		for s in m.mesh.get_surface_count():
			var mb := m.mesh.surface_get_material(s); var n := mb.resource_name if mb else "tinta"; var mt: ShaderMaterial
			if n in ["olhos", "rascunho"]: mt = ShaderMaterial.new(); mt.shader = TRACO; mt.set_shader_parameter("olho", 1.0 if n == "olhos" else 0.0)
			else: mt = InkMaterials.vivo(load(arq.replace(".glb", "_cor.png")), 2.4); mt.set_shader_parameter("solto", 0.05)
			if n.begins_with("pata"): _pedacos.append([mt, int(n.substr(4))])
			m.set_surface_override_material(s, mt); mats.append(mt)
	for m in InkMaterials.malhas(modelo): var mt: ShaderMaterial = m.get_surface_override_material(0); if mt.shader != TRACO and not _pedacos.any(func(p: Array) -> bool: return p[0] == mt): ShadowKit.bicho(modelo, arq.trim_suffix(".glb"), mt); break      # a que some por último

	if _lobo: pose = WolfPose.new(); skel.add_child(pose)

## Toca um movimento. Com a pata em rascunho, parado, andar e correr viram a versão manca.
func toca(nome: String, fade := 0.2, vel := 1.0, de_novo := false) -> void:
	clipe = nome; var n := nome
	if inteira < 0.5 and ap.has_animation(n + "_manco"): n += "_manco"
	if not ap.has_animation(n): n = EMPRESTA.get(n, "parada")
	if ap.current_animation == n and not de_novo: ap.speed_scale = vel; return
	if de_novo: ap.stop(true)
	ap.play(n, fade); ap.speed_scale = vel

## Escolhe o passo pela velocidade (m/s no tamanho dele), sem patinar no chão.
func passo(v: float) -> void:
	var u := v / _tam
	if u > 6.0: toca("corre", 0.16, clampf(u / CORRE, 0.7, 1.35))
	elif u > 2.9: toca("trota", 0.16, clampf(u / TROTA, 0.7, 1.4))
	else: toca("anda", 0.18, clampf(u / ANDA, 0.45, 1.6))

func dura(nome: String) -> float: var n: String = nome if ap.has_animation(nome) else EMPRESTA.get(nome, "parada"); return ap.get_animation(n).length

func param(nome: StringName, v: Variant) -> void:
	for m in mats: InkMaterials.ajusta(m, nome, v)
	if nome == &"some": _some = v; _pata()

func cores(c: Dictionary) -> void:
	for k: String in c: param(k, c[k])

## 0 = a pata é só rascunho, 1 = inteira.
func perna(k: float) -> void: inteira = clampf(k, 0.0, 1.0); param("perna", inteira); _pata()

func _pata() -> void:
	for p: Array in _pedacos: InkMaterials.ajusta(p[0], "some", maxf(_some, 1.0 - smoothstep(0.0, 1.0, inteira * 3.0 - (int(p[1]) - 1))))

## O lobo da página nunca é rascunho: sem os riscos e com os três pedaços da pata numa peça só, ele gasta metade das chamadas.
static var _unido: ArrayMesh
static func unido() -> ArrayMesh:
	if _unido: return _unido
	var o: Node = (load(ARQ) as PackedScene).instantiate(); var de: ArrayMesh = InkMaterials.malhas(o)[0].mesh; var guarda := []; var patas := SurfaceTool.new(); patas.begin(Mesh.PRIMITIVE_TRIANGLES)
	for s in de.get_surface_count():
		var n := de.surface_get_material(s).resource_name
		if n in ["tinta", "olhos"]: guarda.append(de.get("_surfaces")[s])
		elif n.begins_with("pata"): patas.append_from(de, s, Transform3D.IDENTITY)
	_unido = ArrayMesh.new(); _unido.set("_surfaces", guarda); patas.commit(_unido); o.free(); return _unido
func une() -> void:
	if not _lobo or _pedacos.is_empty(): return
	var m := InkMaterials.malhas(modelo)[0]; var tinta: ShaderMaterial; var olhos: ShaderMaterial; var pata: ShaderMaterial = _pedacos[0][0]
	for s in m.mesh.get_surface_count():
		var n := m.mesh.surface_get_material(s).resource_name
		if n == "tinta": tinta = m.get_surface_override_material(s)
		elif n == "olhos": olhos = m.get_surface_override_material(s)
	m.mesh = unido(); for s in m.mesh.get_surface_count(): var b := m.mesh.surface_get_material(s); m.set_surface_override_material(s, pata if b == null or b.resource_name.begins_with("pata") else olhos if b.resource_name == "olhos" else tinta)
	mats.assign([tinta, olhos, pata]); _pedacos = [[pata, 1]]

func osso(nome: String) -> Vector3: return skel.global_transform * skel.get_bone_global_pose(skel.find_bone(nome)).origin
## Um ponto preso a um osso, em metros a partir dele.
func ponto(nome: String, d: Vector3) -> Vector3: return skel.global_transform * (skel.get_bone_global_pose(skel.find_bone(nome)) * d)
