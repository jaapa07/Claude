class_name Cold
extends Node3D
## O frio do reino do gelo (mundo 3). Só existe em fases com "gelo" no arquivo (tools/arte/nivel_gelo.py). Quem chama é scripts/world/world_level.gd.
## Longe do fogo o frio sobe de 0 a 100 e avisa quatro vezes: fumaça na boca, gelo na borda da tela, a Tinta, o coração. Com 100 ele gasta a vida devagar e PARA em 25%: o frio sozinho não derruba ninguém.
## Os números estão aqui; as falas vêm do capítulo ("frio": {"frente": [quem, texto], "atras": [...], "cheio": [...]}).

const ENCHE := 26.0                             # segundos de 0 a 100 no frio comum (a zona multiplica com "frio")
const ESQUENTA := 52.0                          # quanto cai por segundo perto do fogo
const MORDE := 3.0                              # vida por segundo com o frio cheio
const CHAO := 0.25                              # o frio nunca leva abaixo desta parte da vida
const NA_LUTA := 60.0                           # lutando o corpo aquece: não passa disto
const PASTA := "res://assets/environments/gelo/"
var valor := 0.0
var protegido := false                          # a história segura o frio
var nivel: WorldLevel
var gente: Array[Node3D] = []                   # quem parou no aceno (FrozenPerson)
var _borda := Borda.new()
var _sopro := 1.0
var _bate := 0.0
var _conta := 0.0
var _disse := {}

static func neve() -> ShaderMaterial: var m := ShaderMaterial.new(); m.shader = load(PASTA + "neve.gdshader"); m.set_shader_parameter("areia", load("res://assets/environments/deserto/areia.webp")); return m

func monta(w: WorldLevel, d: Dictionary) -> void:
	nivel = w; name = "Frio"; if w._mat_petalas: w._mat_petalas.set_shader_parameter("cor_a", Color("ffffff")); w._mat_petalas.set_shader_parameter("cor_b", Color("cfe2f6")); w._mat_petalas.set_shader_parameter("quantas", 1.0)
	var claro := PackedColorArray(); for c: Color in w._mat_folhas.get_shader_parameter("rampas"): claro.append(Color("5b7590").lerp(Color("f2f7fc"), smoothstep(0.02, 0.7, c.get_luminance())))
	w._mat_folhas.set_shader_parameter("rampas", claro); for g: Array in d.get("gente", []): var p := FrozenPerson.new(g); add_child(p); p.position = Vector3(g[0], w.altura(g[0]), g[1]); gente.append(p)
	var c := CanvasLayer.new(); c.layer = 4; add_child(c); c.add_child(_borda); _escuta()
	for p: Array in w.dados.pecas: if p[0] == "castelo" and p[3] < -40.0: _janelas(p)

## O castelo ao longe com todas as luzes acesas: pontos de tinta quente nas janelas de cada andar.
func _janelas(p: Array) -> void:
	var q := QuadMesh.new(); var m := StandardMaterial3D.new(); m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; m.disable_fog = true; m.albedo_color = Color("ffd588"); q.material = m; q.size = Vector2(0.62, 0.95)
	var mm := MultiMesh.new(); mm.transform_format = MultiMesh.TRANSFORM_3D; mm.mesh = q; var onde: Array[Vector3] = []
	for a: Array in [[4.3, 6.2, 5, 1.75], [7.9, 5.2, 5, 1.5], [11.2, 4.4, 4, 1.35], [14.3, 3.3, 3, 1.2]]: for k: int in a[2]: onde.append(Vector3((k - (a[2] - 1) * 0.5) * a[3], a[0], a[1]))
	mm.instance_count = onde.size(); for k in onde.size(): mm.set_instance_transform(k, Transform3D(Basis(), onde[k]))
	var mi := MultiMeshInstance3D.new(); mi.multimesh = mm; mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; add_child(mi); mi.position = Vector3(p[1], p[2], p[3]); mi.rotation_degrees.y = p[4]; mi.scale = Vector3.ONE * p[5]

func _escuta() -> void:
	while Game.combate == null:
		await get_tree().process_frame
		if not is_inside_tree(): return
	Game.combate.venceu.connect(func(_e: InkEnemy) -> void: valor = maxf(valor - 12.0, 0.0))

func fogos() -> Array: return nivel.lampadas.values().filter(func(l: Node3D) -> bool: return l is Bonfire)
func no_calor(p: Vector3) -> bool:
	if nivel.dados.zonas[nivel.zona_em(p.x)].get("dentro", false): return true
	for l: Node3D in nivel.lampadas.values(): if l is Bonfire and l.quente(p): return true
	return false

func _physics_process(dt: float) -> void:
	var j := Game.jogador; if j == null or Game.missoes == null: return
	var olho := get_viewport().get_camera_3d(); var ox := olho.global_position.x if olho else j.global_position.x
	for p in gente: p.visible = minf(absf(p.position.x - j.global_position.x), absf(p.position.x - ox)) < 26.0
	if j.estado == PlayerController.VENCIDO: valor = 0.0
	if no_calor(j.global_position):
		valor = maxf(valor - ESQUENTA * dt, 0.0); if valor < 30.0: _disse.clear()
	elif not Game.cena and not Game.menu and not protegido and j.estado != PlayerController.VENCIDO:
		var k: float = nivel.dados.zonas[nivel.zona_em(j.global_position.x)].get("frio", 1.0); var teto := NA_LUTA if Game.missoes.em_luta else 100.0; if valor < teto: valor = minf(valor + 100.0 / ENCHE * k * dt, teto)
		_avisa(dt, j)
	_borda.k = smoothstep(42.0, 100.0, valor)

func _avisa(dt: float, j: PlayerController) -> void:
	_sopro -= dt; _bate -= dt
	if valor > 35.0 and _sopro <= 0.0: _sopro = lerpf(2.4, 1.1, valor / 100.0); Game.combate.fx.respingo(j.global_position + Vector3(0.22 * j.lado, 1.36, 0.16), Vector3(j.lado * 0.7, 0.5, 0.1), 0.7, 5, [Color("ffffff"), Color("dcebf8")], 0.09, 1.1, 0.25)
	if Game.missoes.em_luta: return
	if valor > 70.0 and not _disse.has("perto"): _disse.perto = true; _fala("frente" if _fogo_na_frente(j) else "atras")
	if valor > 90.0 and _bate <= 0.0: _bate = 1.3; Sound.toca("coracao", -7.0)
	if valor >= 100.0:
		var piso: float = Game.dados.vida_max * CHAO; if not _disse.has("cheio"): _disse.cheio = true; _fala("cheio")
		if j.vida > piso: j.vida = maxf(j.vida - MORDE * dt, piso); _conta += dt; if _conta > 0.33: _conta = 0.0; Game.mudou.emit()

## O fogo mais perto (aceso ou por acender) está adiante?
func _fogo_na_frente(j: PlayerController) -> bool:
	var x := j.global_position.x; var d := INF; var frente := true; for l: Node3D in fogos(): var q := l.global_position.x - x; if absf(q) < d: d = absf(q); frente = q > 0.0
	return frente
func _fala(k: String) -> void: var f: Dictionary = Game.missoes.roteiro.get("frio", {}); if f.has(k) and not Game.hud.voz.ocupada(): Game.hud.voz.ja(f[k][0], f[k][1])

## O gelo que cresce na borda da tela: quatro tiras de uma pintura só, sem custo quando não há frio.
class Borda extends Control:
	var k := 0.0: set = _poe
	var _tx: Texture2D
	func _init() -> void: set_anchors_preset(Control.PRESET_FULL_RECT); mouse_filter = Control.MOUSE_FILTER_IGNORE; visible = false
	func _poe(v: float) -> void: if absf(v - k) > 0.004 or v == 0.0 and k != 0.0: k = v; visible = k > 0.01; queue_redraw()
	func _draw() -> void:
		if _tx == null and ResourceLoader.exists(PASTA + "borda.webp"): _tx = load(PASTA + "borda.webp")
		if _tx == null: return          # a pintura ainda não chegou pela internet: fica sem a borda, mas o jogo continua
		var s := size; var a := s.y * lerpf(0.05, 0.24, k); var c := Color(1, 1, 1, minf(k * 1.5, 0.95)); var u := Rect2(0, 0, _tx.get_width(), _tx.get_height())
		draw_texture_rect_region(_tx, Rect2(0, 0, s.x, a), u, c); draw_set_transform(Vector2(s.x, s.y), PI); draw_texture_rect_region(_tx, Rect2(0, 0, s.x, a), u, c)
		draw_set_transform(Vector2(0, s.y), -PI / 2); draw_texture_rect_region(_tx, Rect2(0, 0, s.y, a), u, c); draw_set_transform(Vector2(s.x, 0), PI / 2); draw_texture_rect_region(_tx, Rect2(0, 0, s.y, a), u, c); draw_set_transform(Vector2.ZERO)
