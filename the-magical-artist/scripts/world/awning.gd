extends Node3D
## Um toldo de tinta entre dois pares de bambu. Tem o jeito das lacunas (id, que, feita, d, pinta): scripts/world/paint_gap.gd.
## A malha é sempre a mesma, limpa e refeita: trocar por uma nova a cada passo da pincelada derrubava o Godot sem tela na hora de fechar.

signal pronta(id: String)
const L := 2.8                             # meio vão
const N := 24
var id := ""
var que := "toldo"
var feita := false
var d := {}
var _dono: Node3D
var _pano: MeshInstance3D
var _malha := ArrayMesh.new()
var _sombra := {}
var _k := 0.0
var _nota := 1.0
const PISCA := [Color("ffb52e"), Color("fff6c8")]      # o caminho do traço depois de dois tropeços
const SUSSURRO := ["Encoste na bolinha e siga a luz, sem pressa.", "Da esquerda para a direita. Eu seguro o pano."]

func _init(dados: Dictionary, dono: Node3D) -> void: d = dados; id = d.id; name = "lacuna_" + id; _dono = dono
func _ready() -> void: position = Vector3(d.x, _dono.nivel.altura(d.x), 0.0); _pano = MeshInstance3D.new(); _pano.mesh = _malha; _pano.extra_cull_margin = 3.0; _pano.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; add_child(_pano); _pano.material_override = InkMaterials.vivo(load("res://assets/environments/veios.png"), 2.4, Color("1c49c8")); (_pano.material_override as ShaderMaterial).set_shader_parameter("energia", 0.62); (_pano.material_override as ShaderMaterial).set_shader_parameter("plano", Color("0b1a5e"))
func perto(p: Vector3) -> bool: return not feita and absf(p.x - global_position.x) < 4.2 and absf(p.y - global_position.y) < 2.0
func ja() -> void: if not feita: feita = true; _estica(1.0)

## O pano nasce da corda e cai para a frente: `k` é até onde a pincelada já chegou, da esquerda para a direita.
func _altura_da_corda(u: float) -> float: return 3.62 - 0.16 * sin(PI * u)
func _estica(k: float) -> void:
	_k = maxf(_k, k); if _sombra.is_empty(): _sombra = _dono.poe_sombra(global_position.x - L - 0.2, global_position.x + L + 0.2, -2.6, 2.2, 0.0)
	_dono.cresce(_sombra, _k); var st := SurfaceTool.new(); st.begin(Mesh.PRIMITIVE_TRIANGLES); var g := RandomNumberGenerator.new(); g.seed = hash(id); var barra := PackedFloat32Array(); for i in N + 1: barra.append(g.randf_range(-0.22, 0.30))
	var m := 7
	for i in N + 1:
		var u := minf(float(i) / N, _k); var solta := smoothstep(0.0, 0.10, _k - u + 0.02) if _k < 1.0 else 1.0
		for q in m + 1:
			var v := float(q) / m; var z := -2.5 + v * (3.1 + barra[i] * v) * solta; var y := _altura_da_corda(u) - 0.50 * sin(PI * minf(v * 0.80, 1.0)) - 0.52 * v * v + 0.045 * sin(u * 19.0) * v; if v > 0.86: y -= (v - 0.86) * 1.9
			st.set_uv(Vector2(u * 1.5, v * 0.9)); st.set_color(Color(1.0, 0.9, 0.35 * v * v, 1.0)); st.add_vertex(Vector3(-L + 2.0 * L * u, y, z))
	for i in N: for q in m: var a := i * (m + 1) + q; var b := a + m + 1; for t: int in [a, b, a + 1, a + 1, b, b + 1, a, a + 1, b, a + 1, b + 1, b]: st.add_index(t)
	st.generate_normals(); _malha.clear_surfaces(); st.commit(_malha)

func pinta(rito: PaintRitual) -> float:
	if feita: return 1.0
	var j := Game.jogador; var o := global_position; var plano := Node3D.new(); add_child(plano); plano.position = Vector3(0, 0, -2.3); Game.cam.cena(o + Vector3(-1.2, 2.5, 10.4), o + Vector3(-0.1, 2.15, -1.2), 1.0, 38.0)
	await j.vai_para(Vector3(o.x - L - 0.9, 0, -0.4), 3.2); j.vira(o + Vector3(0, 2.6, -2.0)); var l := PackedVector2Array(); for i in 41: var u := i / 40.0; l.append(Vector2(-L + 2.0 * L * u, _altura_da_corda(u) - 0.42 * sin(PI * u)))
	Sound.toca("toldo", -12.0, 0.7); _ajuda(rito); _nota = await rito.conduz("", plano, [l], func(u: float) -> void: _estica(u), 1.25); rito.larga_pincel(); _estica(1.0); feita = true
	var fx := Game.combate.fx; Sound.toca("toldo"); Sound.toca("completo", -4.0); Game.cam.treme(0.22); for s: float in [-0.7, 0.0, 0.7]: fx.respingo(o + Vector3(L * s, 2.9, 0.2), Vector3(0, -0.4, 0.4), 2.4, 9, InkFx.AZUL, 0.09, 0.8)
	rito.guarda(); plano.queue_free(); await get_tree().create_timer(0.5, false).timeout; Game.cam.volta(1.0); pronta.emit(id); return _nota

## Tropeço é largar o traço no meio, ou riscar sem a tinta andar. No segundo o caminho acende e a Tinta sussurra o que fazer; no quarto ela mesma leva o resto. Ninguém perde nada.
func _ajuda(rito: PaintRitual) -> void:
	var erros := 0; var seguro := false; var parado := 0.0; var antes := 0.0
	while not feita and is_inside_tree():
		await get_tree().process_frame; var g: BrushGesture = rito._gesto if is_instance_valid(rito._gesto) else null
		if g == null or not g._ativo or g.sozinho: continue
		var pega: bool = g._dedo != -2; var errou := false
		if seguro and not pega and g._feito < g._total * 0.9: errou = true
		parado = parado + get_process_delta_time() if pega and g._quer <= antes + 0.001 else 0.0; if parado > 1.6: errou = true; parado = 0.0
		seguro = pega; antes = g._quer; if not errou: continue
		erros += 1; tropecos = erros
		if erros == 2 or erros == 3: g.cores(PISCA[0], PISCA[1]); g.larg = 0.60; g._monta(); g._mat.set_shader_parameter("larg", g.larg); Sound.toca("nota_alta", -8.0, 1.2); Game.hud.voz.ja("tinta", SUSSURRO[erros - 2])
		if erros >= 4: g._ajuda = true
var tropecos := 0
