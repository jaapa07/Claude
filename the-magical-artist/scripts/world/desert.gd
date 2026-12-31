extends Node3D
## O Deserto dos Papiros (capítulo 10): a areia, as sombras em que a tinta volta e os toldos que o Sakray pinta.
## Só existe em fases com "deserto" no arquivo (tools/arte/nivel_deserto.py). Quem chama é scripts/world/world_level.gd.
##
## Sol: a tinta dele seca (SECA por segundo) até o fundo do tinteiro, nunca a vida. Sombra: ela volta depressa (VOLTA).
## A sombra do chão não vem da peça que se vê: cada uma é uma folha invisível posta no rumo do sol, para cair exatamente onde o jogo diz que é sombra.

const SECA := 6.5                              # tinta por segundo no sol (já contando o que volta sozinho)
const VOLTA := 15.0                            # tinta por segundo na sombra
const FOLHA := 7.4                             # altura da folha que faz a sombra
const PASTA := "res://assets/environments/deserto/"
var nivel: WorldLevel
var sombras: Array[Dictionary] = []            # {a, b, z0, z1, k (0 a 1: quanto já existe), no}
var abrigo := 1.0                              # 0 no sol, 1 na sombra (macio: é o que a tela e o corpo dele mostram)
var protegido := false                         # a história manda não secar (cenas, noite)
var _pinga := 0.0
var _raio := Vector3.UP                        # para onde está o sol

static func areia() -> ShaderMaterial:
	var m := ShaderMaterial.new(); m.shader = load(PASTA + "areia.gdshader"); m.set_shader_parameter("areia", load(PASTA + "areia.webp")); return m

func monta(w: WorldLevel, d: Dictionary) -> void:
	nivel = w; name = "Deserto"; _raio = w.sol.global_basis.z.normalized()
	if w._mat_petalas: w._mat_petalas.set_shader_parameter("cor_a", Color("fff3d2")); w._mat_petalas.set_shader_parameter("cor_b", Color("c99a5e")); w._mat_petalas.set_shader_parameter("quantas", 0.42)      # no lugar das pétalas, fiapos de papiro
	var seco := PackedColorArray(); for c: Color in w._mat_folhas.get_shader_parameter("rampas"): var v := c.get_luminance(); seco.append(Color("5a3f34").lerp(Color("ecd49c"), smoothstep(0.02, 0.75, v)))
	w._mat_folhas.set_shader_parameter("rampas", seco)                    # capim de deserto: palha seca
	for s: Array in d.get("sombras", []): poe_sombra(s[0], s[1], s[2], s[3])
	for t: Dictionary in d.get("toldos", []): var g: Node3D = load("res://scripts/world/awning.gd").new(t, self); w.lacunas[g.id] = g; add_child(g)

## Uma mancha de sombra no chão, de x = a até b e de z = z0 até z1. `k` cresce de a para b (o toldo faz sombra enquanto é pintado).
func poe_sombra(a: float, b: float, z0 := -2.6, z1 := 2.4, k := 1.0) -> Dictionary:
	var s := {"a": a, "b": b, "z0": z0, "z1": z1, "k": k, "no": MeshInstance3D.new()}; add_child(s.no); ShadowKit._so_sombra(s.no); s.no.material_override = _dois_lados(); _recorta(s); sombras.append(s); return s

var _mat: StandardMaterial3D
func _dois_lados() -> StandardMaterial3D:
	if _mat == null: _mat = StandardMaterial3D.new(); _mat.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; _mat.cull_mode = BaseMaterial3D.CULL_DISABLED
	return _mat

## Beirada desfiada, de pano velho; o miolo é inteiro.
func _recorta(s: Dictionary) -> void:
	var no: MeshInstance3D = s.no; no.visible = s.k > 0.02; if not no.visible: return
	var g := RandomNumberGenerator.new(); g.seed = int(float(s.a) * 31.0) + 7; var n := 22; var p := PackedVector3Array(); var fim: float = lerpf(s.a, s.b, s.k)
	var pt := func(x: float, z: float) -> Vector3: var c := Vector3(x, nivel.altura(x), z); return c + _raio * (FOLHA / _raio.y)
	for i in n:
		var u0 := float(i) / n; var u1 := float(i + 1) / n; var x0: float = lerpf(s.a, fim, u0); var x1: float = lerpf(s.a, fim, u1); var za: float = s.z0 - g.randf_range(0.0, 0.35); var zb: float = s.z1 + g.randf_range(-0.55, 0.35); var enc := 0.35 * float(i == 0) + 0.35 * float(i == n - 1); za += enc; zb -= enc
		for q: Vector3 in [pt.call(x0, za), pt.call(x1, za), pt.call(x1, zb), pt.call(x0, za), pt.call(x1, zb), pt.call(x0, zb)]: p.append(q)
	var a := []; a.resize(Mesh.ARRAY_MAX); a[Mesh.ARRAY_VERTEX] = p; if no.mesh == null: no.mesh = ArrayMesh.new()
	(no.mesh as ArrayMesh).clear_surfaces(); (no.mesh as ArrayMesh).add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, a)

func cresce(s: Dictionary, k: float) -> void: if absf(k - float(s.k)) > 0.015 or k >= 1.0 and s.k < 1.0: s.k = k; _recorta(s)

func na_sombra(p: Vector3) -> bool:
	if nivel.hora > 0.6 or nivel.dados.zonas[nivel.zona_em(p.x)].get("dentro", false): return true
	for s in sombras: if p.x > s.a and p.x < lerpf(s.a, s.b, s.k) and p.z > float(s.z0) - 0.3 and p.z < float(s.z1) + 0.3: return true
	return false

func _physics_process(dt: float) -> void:
	var j := Game.jogador; if j == null or Game.cena or protegido: return
	var s := na_sombra(j.global_position); abrigo = move_toward(abrigo, 1.0 if s else 0.0, dt * 3.0)
	if s: if j.tinta.valor < j.tinta.maximo: j.tinta.soma(VOLTA * dt)
	elif j.tinta.valor > 0.0:
		j.tinta.soma(-(SECA + j.tinta.volta) * dt); _pinga -= dt
		if _pinga <= 0.0 and Game.combate and Game.combate.fx: _pinga = 0.34; Game.combate.fx.respingo(j.centro() + Vector3(randf_range(-0.3, 0.3), 0.5, 0.2), Vector3(-0.7, 1.0, 0.0), 1.3, 3, InkFx.AZUL, 0.045, 0.8, 0.4)      # a tinta sobe dele como vapor
