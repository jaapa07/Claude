class_name InkLock
extends Node3D
## O que o mundo guarda fechado e só abre com tinta: selo de papel, corda, cipós, laje, tranca, baú no alto e baú que ainda é rabisco.
## O jogador traça a ordem e quem obedece é a tinta: a Onça rasga, o Golem ergue os punhos junto com o dedo, a Mancha escorre até a fechadura.
## Vem da lista "fechaduras" da fase (tools/arte/nivel.py); peças em tools/arte/baus.py. Quem oferece "Abrir" e guarda o prêmio é scripts/progression.

signal aberta(id: String)
signal _escolheu(k: int)
const TAMPA := Vector3(0, 0.60, -0.37)          # a dobradiça
const NO_ALTO := 1.90                           # altura do baú pendurado no gancho
const PREMIOS := {"gota": ["Gota", "+10 de tinta"], "coracao": ["Coração", "+10 de vida"], "pena": ["Pena", "evolui uma página"]}
const AZUL_LINHA := Color(0.62, 0.90, 1.0)
const CINZA_LINHA := Color(0.36, 0.33, 0.44)
var id := ""
var que := "bau"
var abre := "pincel"
var nivel := 1
var feita := false
var d := {}
var _s := -1.0                                  # de que lado do baú ele está: -1 = esquerda
var _bau: Node3D
var _tampa: Node3D
var _vao := 104.0                               # quanto a tampa abre, em graus
var _inteira: MeshInstance3D                   # a laje enquanto ninguém mexe nela: as pedras numa malha só
var _fecho: Array[Node3D] = []                  # o que mantém fechado
var _marca: MeshInstance3D                      # o rabisco da página que abre
var _corpo: StaticBody3D
var _muro: StaticBody3D
var _cacos: Array[Dictionary] = []              # pedaços da laje no ar
var _portal: LightPortal
var _ops: Array[MeshInstance3D] = []
var _rotulos: Array[Label3D] = []
var _i := 0
var _pronto := false
var _em_cena := false
var _t := randf() * 9.0
var _feixe: MeshInstance3D

func _init(dados: Dictionary) -> void:
	d = dados; id = d.get("id", ""); que = d.get("que", "bau"); abre = d.get("abre", "pincel"); nivel = int(d.get("nivel", 1)); name = "fechadura_" + id

func _ready() -> void:
	position = Vector3(d.x, _chao(d.x), d.get("z", -2.0)); rotation_degrees.y = d.get("yaw", 0.0); _corpo = StaticBody3D.new(); _corpo.collision_layer = 1; _corpo.collision_mask = 0; add_child(_corpo)
	if que == "bau" or not d.get("premios", []).is_empty(): _bau = _peca("bau", self); _tampa = _peca("bau_tampa", _bau, TAMPA)
	match abre:
		"pincel": var m := MeshInstance3D.new(); m.mesh = _malha_selo(); var mt := WorldLevel.shader("selo"); mt.set_shader_parameter("selos", load("res://assets/environments/selos.png")); mt.set_shader_parameter("qual", ["selo_circulo", "selo_onda", "selo_raio", "selo_folha"].find(d.get("selo", "selo_circulo"))); m.material_override = mt; m.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; _bau.add_child(m); _fecho.append(m)
		"onca":
			for k: String in ["cipo_a", "cipo_b", "cipo_c"]: var c := _peca(k, self); c.set_surface_override_material(0, _cipo()); _fecho.append(c)
		"espada":
			for s: float in [1.0, -1.0]: var eixo := Node3D.new(); add_child(eixo); eixo.position = Vector3(0.69 * s, 0.68, 0.29); var c := _peca("faixa", eixo, -eixo.position); c.scale.x = s; _fecho.append(eixo)
		"mancha_viva": _fecho.append(_peca("tranca", self, Vector3(0, 0.36, 0.41)))
		"olho": for m: MeshInstance3D in [_bau, _tampa]: m.set_surface_override_material(0, _rabisco()); m.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		"lanca": _peca("gancho", self, Vector3(-1.36, 0, 0)); _bau.position.y = NO_ALTO; _fecho.append(_peca("corda", _bau)); PaintGap._caixa(_corpo, Vector3(-1.36, 1.0, 0), Vector3(0.34, 2.0, 0.34))
		"golem":
			_peca("nicho", self); _vao = 78.0; if _bau: _bau.position.z = -0.50
			for q: Array in JSON.parse_string(FileAccess.get_file_as_string("res://data/laje.json")): _fecho.append(_peca("laje_%d" % _fecho.size(), self, Vector3(q[0], q[1], 0.02)))
			_junta_laje()
			for s: float in [-1.0, 1.0]: PaintGap._caixa(_corpo, Vector3(1.17 * s, 1.1, -0.35), Vector3(0.5, 2.2, 1.2))
			_muro = StaticBody3D.new(); _muro.collision_layer = 1; _muro.collision_mask = 0; add_child(_muro); PaintGap._caixa(_muro, Vector3(0, 1.0, 0.0), Vector3(1.9, 2.0, 0.32))
	if _bau and abre != "lanca": PaintGap._caixa(_corpo, _bau.position + Vector3(0, 0.42, 0), Vector3(1.2, 0.84, 0.78))
	if abre != "pincel": _poe_marca()

func _chao(x: float) -> float: return (Game.nivel if Game.nivel else get_parent() as WorldLevel).altura(x) + float(d.get("y", 0.0))      # `y`: baú em cima de uma pedra
func _peca(nome: String, pai: Node, p := Vector3.ZERO) -> MeshInstance3D: var m := WorldKit.peca(nome); pai.add_child(m); m.position = p; return m
func _espera(seg: float) -> void: await get_tree().create_timer(seg, false).timeout
func _poe(m: MeshInstance3D, n: String, v: Variant) -> void: InkMaterials.ajusta(m.material_override if m.material_override else m.get_surface_override_material(0), n, v)
func _anima(m: MeshInstance3D, n: String, de: float, ate: float, seg: float, espera := 0.0) -> Tween: var tw := m.create_tween(); tw.tween_method(func(v: float) -> void: _poe(m, n, v), de, ate, seg).set_delay(espera); return tw

## Os cipós são da mesma tinta doente dos monstros.
static func _cipo() -> ShaderMaterial:
	var m := InkMaterials.vivo(load("res://assets/environments/veios.png"), 2.2, InkEnemy.HOSTIL.cor); for k: String in InkEnemy.HOSTIL: InkMaterials.ajusta(m, k, InkEnemy.HOSTIL[k])
	InkMaterials.ajusta(m, "energia", 1.25); InkMaterials.ajusta(m, "solto", 0.10); return m

## Peça que ainda é só um esboço (o mesmo efeito das pontes e lanternas por pintar).
static func _rabisco() -> ShaderMaterial:
	var m: ShaderMaterial = WorldKit.material().duplicate(); m.shader = load("res://assets/shaders/lacuna.gdshader"); var c := ShaderMaterial.new(); c.shader = load("res://assets/shaders/lacuna_contorno.gdshader"); c.render_priority = 1; m.next_pass = c
	for q: ShaderMaterial in [m, c]: q.set_shader_parameter("que", 1); q.set_shader_parameter("feito", Vector2(-0.05, 0)); q.set_shader_parameter("esboco", 0.75)
	m.set_shader_parameter("sempre", 1.0); return m

static func _malha_selo() -> Mesh:
	var st := SurfaceTool.new(); st.begin(Mesh.PRIMITIVE_TRIANGLES); var p: Array[Vector2] = [Vector2(0.10, 0.402), Vector2(0.22, 0.424), Vector2(0.40, 0.432), Vector2(0.58, 0.436), Vector2(0.67, 0.438), Vector2(0.735, 0.408), Vector2(0.785, 0.345)]; var l := 0.0; var s: Array[float] = [0.0]
	for i in range(1, p.size()): l += p[i].distance_to(p[i - 1]); s.append(l)
	for i in p.size():
		for x: float in [-1.0, 1.0]: st.set_color(Color(1.0 - 0.10 * smoothstep(0.62, 0.80, p[i].x) - 0.06 * float(x < 0.0), 0, 0)); st.set_uv(Vector2(x * 0.5 + 0.5, 1.0 - s[i] / l)); st.add_vertex(Vector3(x * 0.235, p[i].x, p[i].y))
	for i in p.size() - 1: for k: int in [0, 2, 1, 1, 2, 3]: st.add_index(i * 2 + k)
	return st.commit()

# ---------------------------------------------------------------- de fora da cena
## Dá para abrir daqui?
func perto(p: Vector3) -> bool: return not feita and not _em_cena and absf(p.x - global_position.x) < 2.4 and absf(p.z - global_position.z) < 4.6 and absf(p.y - _chao(global_position.x)) < 1.4

## O pincel sempre pode; uma página, só se ele já a tem no nível pedido.
func pode() -> bool: return abre == "pincel" or Game.tem(abre) and (Game.invocacoes == null or Game.invocacoes.nivel(abre) >= nivel)

## Já estava aberta (jogo salvo).
func ja() -> void:
	if feita: return
	feita = true; _some_marca(); if _inteira: _inteira.queue_free(); _inteira = null
	for n in _fecho: n.queue_free()
	_fecho.clear(); if _muro: _muro.queue_free(); _muro = null
	if abre == "olho": _firma()
	if abre == "lanca": _bau.position.y = 0.0; _solido_do_bau()
	if _tampa: _tampa.rotation_degrees.x = -_vao

func _firma() -> void:
	for m: MeshInstance3D in [_bau, _tampa]: m.set_surface_override_material(0, null); m.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
func _solido_do_bau() -> void: PaintGap._caixa(_corpo, _bau.position + Vector3(0, 0.42, 0), Vector3(1.2, 0.84, 0.78))

# ---------------------------------------------------------------- o rabisco que diz qual página abre
func _poe_marca() -> void:
	_marca = _quadro(abre, 0.86 if abre != "golem" else 1.25); _marca.top_level = false; add_child(_marca); _poe(_marca, "cheio", 0.0); _poe(_marca, "esboco", 0.0)
	match abre:
		"golem": _marca.position = Vector3(0, 0.98, 0.205)
		"lanca": _marca.position = Vector3(0.0, 3.05, 0.55)
		"olho": _marca.position = Vector3(0, 1.42, 0.25)
		_: _marca.position = Vector3(0, 1.50, 0.15)

func _some_marca() -> void: if _marca: var m := _marca; _marca = null; _anima(m, "some", 0.0, 1.0, 0.35).tween_callback(m.queue_free)

static func _quadro(nome: String, alto: float) -> MeshInstance3D:
	var tx: Texture2D = load("res://assets/parchment/%s.png" % nome); var q := MeshInstance3D.new(); var me := QuadMesh.new(); me.size = Vector2(alto * tx.get_width() / float(tx.get_height()), alto); q.mesh = me; q.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; q.top_level = true
	var m := WorldLevel.shader("premio"); m.set_shader_parameter("desenho", tx); var o := "res://assets/parchment/ordem_%s.png" % nome; if ResourceLoader.exists(o): m.set_shader_parameter("ordem", load(o))
	q.material_override = m; return q

func _process(dt: float) -> void:
	_t += dt
	if _marca and Game.jogador: _marca.visible = _em_cena or absf(Game.jogador.global_position.x - global_position.x) < 7.6      # longe ela é transparente: nem desenha
	if _marca and _marca.visible and Game.jogador:
		var l := absf(Game.jogador.global_position.x - global_position.x); var f := smoothstep(7.5, 4.0, l) if not _em_cena else 1.0; var sim := pode()
		_poe(_marca, "linha", AZUL_LINHA if sim else CINZA_LINHA); _poe(_marca, "esboco", f * (0.95 if sim else 0.80)); _poe(_marca, "cheio", f * (0.30 if sim else 0.0)); _poe(_marca, "acende", f * (0.45 + 0.25 * sin(_t * 3.0)) if sim else 0.0); if abre != "golem": _marca.position.y += 0.0016 * sin(_t * 1.9)
	if _cacos.is_empty() and _ops.is_empty(): return
	for c in _cacos:
		var n: Node3D = c.no; if not is_instance_valid(n): continue
		c.v.y -= 14.0 * dt; n.global_position += c.v * dt; n.rotation += c.g * dt; var chao := global_position.y + 0.10
		if n.global_position.y < chao and c.v.y < 0.0: n.global_position.y = chao; c.v = Vector3(c.v.x * 0.45, -c.v.y * 0.28, c.v.z * 0.45); c.g *= 0.35
		c.t -= dt; n.scale = Vector3.ONE * clampf(c.t / 0.35, 0.001, 1.0); if c.t <= 0.0: n.queue_free(); Game.combate.fx.respingo(n.global_position, Vector3.UP, 1.6, 4, InkFx.AZUL, 0.07, 0.5)
	_cacos = _cacos.filter(func(c: Dictionary) -> bool: return c.t > 0.0)
	for k in _ops.size():
		var q := _ops[k]; if not is_instance_valid(q) or not _pronto: continue
		var eu := k == _i; q.scale = q.scale.lerp(Vector3.ONE * (1.16 if eu else 0.94), 1.0 - exp(-dt * 11.0)); q.global_position.y = _lugar(k, _ops.size()).y + 0.05 * sin(_t * 1.8 + k * 2.0); _poe(q, "acende", (0.55 + 0.25 * sin(_t * 4.0)) if eu else 0.10); _poe(q, "esboco", 1.15 if eu else 0.95); _rotulos[k].modulate.a = move_toward(_rotulos[k].modulate.a, 1.0 if eu else 0.80, dt * 4.0)

# ---------------------------------------------------------------- a cena
func _cam(dx: float, y: float, dist: float, alvo: float, seg := 0.8, fov := 35.0) -> void: var o := Vector3(global_position.x, _chao(global_position.x), global_position.z); Game.cam.cena(o + Vector3(dx, y, dist), o + Vector3(dx * 0.92, alvo, 0), seg, fov)

## Um plano para o pincel, na frente do baú. Devolve o nó; os traços vão nas medidas dele.
func _plano(p: Vector3) -> Node3D: var n := Node3D.new(); add_child(n); n.position = p; return n

## Ele vai até o baú, o jogador traça a ordem, o que fechava se desfaz. Devolve o prêmio escolhido, ou {} se não havia baú.
func abre_com(rito: PaintRitual) -> Dictionary:
	if feita or _em_cena: return {}
	_em_cena = true; var j := Game.jogador; var c := j.corpo; var o := global_position; _s = float(d.get("lado", -1.0 if j.global_position.x < o.x else 1.0)); var afasta: float = {"golem": 2.7, "lanca": 1.9}.get(abre, 1.45)
	match abre:
		"pincel": _cam(_s * 0.50, 1.62, 5.0, 0.98)
		"golem": _cam(0.0, 1.9, 8.6, 1.35, 0.9, 36.0)
		"lanca": _cam(_s * 0.75, 1.75, 8.8, 1.90, 0.9, 36.0)
		_: _cam(_s * 0.15, 1.75, 6.6, 0.98, 0.9, 36.0)
	var l := Vector3(o.x + _s * afasta, 0, clampf(o.z + 1.0, -1.5, 1.2)); l.y = _chao(l.x); await j.vai_para(l, 3.0); j.vira(o + Vector3(0, 0.6, 0.5)); c.olhar = o + Vector3(0, 0.7, 0.3)
	match abre:
		"pincel": await _selo(rito)
		"onca": await _garras(rito)
		"golem": await _punhos(rito)
		"mancha_viva": await _onda(rito)
		"olho": await _facho(rito)
		"espada": await _corta(rito)
		"lanca": await _solta(rito)
	feita = true; aberta.emit(id); if _muro: _muro.queue_free(); _muro = null
	var p := {}; if _bau: await _levanta_tampa(); p = await _premia(rito)
	rito.guarda(); c.solta_gesto(); c.olhar = Vector3.INF; Game.cam.volta(1.0); _em_cena = false; return p

## A criatura sai da página: o pincel grande a desenha no ar e ela ganha corpo no lugar.
func _chama(pagina: String, onde: Vector3, alto: float, faz: Callable) -> void:
	var c := Game.jogador.corpo; var fx := Game.combate.fx; c.alvo_livro = 1.0; c.livro.folheia(pagina, 3, 0.26); c.livro.alvo_luz = 1.0; c.gesto("invocar", 0.08, 1.3); Sound.toca("livro"); await _espera(0.24)
	c.livro.esvazia(1.0); Sound.toca("traco"); var meio := onde + Vector3(0, alto * 0.52, 0); var v: FlyingDrawing
	if AirPainting.sabe(pagina): var ar := AirPainting.new(); add_child(ar); v = await ar.pinta(pagina, meio, alto, func() -> Vector3: return c.livro.centro(), 0.42, onde.x > global_position.x)
	else: v = FlyingDrawing.new(pagina, alto); add_child(v); await v.voa(c.livro.centro(), func() -> Vector3: return meio, 0.42, Vector3(0, 0.6, 0.3))
	v.vira_volume(); faz.call(); Sound.toca("invoca"); fx.clarao(meio + Vector3(0, 0, 0.3), alto * 1.5, 0.3, 1.1, 1.2); fx.respingo(onde + Vector3(0, 0.3, 0), Vector3.UP, 4.4, 18, InkFx.AZUL, 0.13, 0.7); fx.onda(onde, 0.9 + alto * 0.5); await _espera(0.22); c.solta_gesto()

## Uma criatura do livro, do lado de cá. {no, ap, mats}
func _bicho(arq: String, escala: float, p: Vector3, olha: Vector3) -> Dictionary:
	var o: Node3D = (load("res://assets/creatures/%s.glb" % arq) as PackedScene).instantiate(); add_child(o); o.top_level = true; o.global_position = p; o.scale = Vector3.ONE * escala; o.rotation.y = atan2(olha.x - p.x, olha.z - p.z); var mats: Array[ShaderMaterial] = []
	for m in InkMaterials.malhas(o):
		m.extra_cull_margin = 3.0
		for s in m.mesh.get_surface_count(): var mt := InkMaterials.vivo(load("res://assets/creatures/%s_cor.png" % arq), 2.2); mt.set_shader_parameter("solto", 0.05); m.set_surface_override_material(s, mt); mats.append(mt)
	var l := o.find_children("*", "AnimationPlayer", true, false); var b := {"no": o, "ap": l[0] if not l.is_empty() else null, "mats": mats}; for k: String in InkEnemy.AMIGO: _tinge(b, k, InkEnemy.AMIGO[k])
	if Game.invocacoes: Game.invocacoes.veste(arq, mats)
	return b

func _tinge(b: Dictionary, n: String, v: Variant) -> void: for m: ShaderMaterial in b.mats: InkMaterials.ajusta(m, n, v)

## A criatura volta a ser tinta e corre para o livro.
func _volta(b: Dictionary, meio: Vector3) -> void:
	var c := Game.jogador.corpo; var fx := Game.combate.fx; Sound.toca("desfaz", -5.0, 1.2); fx.flui(meio, func() -> Vector3: return c.livro.centro(), 6, 0.7, "tinta", 0.10, 0.9); fx.respingo(meio, Vector3.UP, 3.6, 16, InkFx.AZUL, 0.12, 0.7); var tw := create_tween(); tw.tween_method(func(v: float) -> void: _tinge(b, "some", v), 0.0, 1.0, 0.55); tw.tween_callback((b.no as Node3D).queue_free); c.livro.esvazia(0.0)

func _reta(a: Vector2, b: Vector2, barriga := 0.0) -> PackedVector2Array:
	var l := PackedVector2Array(); var n := (b - a).orthogonal().normalized(); for i in 25: var u := i / 24.0; l.append(a.lerp(b, u) + n * barriga * 4.0 * u * (1.0 - u))
	return l

# ---------------------------------------------------------------- cada fechadura
## Selo de papel: o símbolo salta para o ar, o traço completo o acende e o papel se queima.
func _selo(rito: PaintRitual) -> void:
	var m := _fecho[0] as MeshInstance3D; var pl := _plano(Vector3(0, 1.02, 0.95)); var tam := Vector2(1.16, 1.74); var tr: Array = []
	for l: Array in PaintRitual.linhas(d.get("selo", "selo_circulo")):
		var q := PackedVector2Array(); for a: Array in l: q.append(Vector2(float(a[0]) - 0.5, 0.5 - float(a[1])) * tam)
		tr.append(q)
	await rito.conduz("", pl, tr, func(u: float) -> void: _poe(m, "feito", u * 1.04), 0.60); _poe(m, "feito", 1.2); rito.larga_pincel()
	var fx := Game.combate.fx; var p := _bau.to_global(Vector3(0, 0.42, 0.45)); fx.flui(pl.global_position, func() -> Vector3: return p, 6, 0.30, "luz", 0.05, 0.5); pl.queue_free(); _anima(m, "acende", 0.0, 1.0, 0.24); await _espera(0.30)
	Sound.toca("lacre"); _anima(m, "queima", 0.0, 1.0, 0.62); fx.clarao(p, 1.9, 0.35, 1.1, 1.1); fx.respingo(p, Vector3(0, 0.8, 0.6), 3.4, 18, [Color("f4e3bd"), Color("a3231c")], 0.07, 0.8); fx.respingo(p, Vector3(0, 0.6, 0.8), 2.6, 14, InkFx.AZUL, 0.07, 0.6); Game.cam.treme(0.18); await _espera(0.55); m.queue_free(); _fecho.clear()

## Cipós: um risco em ziguezague, três passadas, três garras.
func _garras(rito: PaintRitual) -> void:
	var o := global_position; var p := Vector3(o.x - _s * 1.72, 0, o.z + 0.85); p.y = _chao(p.x); var g: Dictionary = {"b": null}
	await _chama("onca", p, 1.35, func() -> void: g.b = _bicho("onca", 1.12, p, o + Vector3(0, 0, 0.35)); (g.b.ap as AnimationPlayer).play("ruge"); (g.b.ap as AnimationPlayer).speed_scale = 1.5; Sound.toca("ruge", -7.0, 1.35))
	_some_marca(); var pl := _plano(Vector3(0, 0.62, 1.0)); var z := PackedVector2Array(); var q := [Vector2(-0.74, 0.62), Vector2(0.70, 0.30), Vector2(-0.70, 0.02), Vector2(0.74, -0.40)]
	for i in 3: for k in 17: if i == 0 or k > 0: z.append((q[i] as Vector2).lerp(q[i + 1], k / 16.0) * Vector2(-_s, 1.0))
	var n := {"k": 0}; var passa := func(u: float) -> void: while n.k < 3 and u > [0.30, 0.64, 0.97][n.k]: _rasga(n.k, g.b); n.k += 1
	await rito.conduz("", pl, [z], passa, 0.62); passa.call(1.0); rito.larga_pincel(); pl.queue_free(); await _espera(0.42); (g.b.ap as AnimationPlayer).play("parada", 0.2); _volta(g.b, p + Vector3(0, 0.8, 0)); await _espera(0.30)

func _rasga(k: int, b: Dictionary) -> void:
	var ap: AnimationPlayer = b.ap; ap.stop(true); ap.play("golpe", 0.05); ap.speed_scale = 1.9; Sound.toca("cipo", -2.0, 0.94 + 0.10 * k); if k == 0: Sound.toca("rosna", -8.0, 1.3)
	var m := _fecho[k] as MeshInstance3D; var fx := Game.combate.fx; var c := global_position + Vector3(0.25 * (k - 1) * _s, 0.55, 0.75); _arranha(c, Vector3(_s, -0.75 + 0.55 * k, 0).normalized()); Game.congela(0.045); Game.cam.treme(0.34); fx.clarao(c, 1.7, 0.18, 1.1, 1.2); fx.respingo(c, Vector3(_s, 0.7, 0.6), 4.8, 16, InkFx.SOMBRA, 0.10, 0.7)
	_anima(m, "flash", 1.0, 0.0, 0.16); _anima(m, "some", 0.0, 1.0, 0.42, 0.05).tween_callback(m.queue_free); create_tween().tween_property(m, "scale", Vector3(1.10, 0.90, 1.10), 0.45)

## Três riscos paralelos no ar.
func _arranha(c: Vector3, dir: Vector3) -> void:
	var n := Vector3(-dir.y, dir.x, 0)
	for k in 3:
		var f := InkTrail.new().estilo("corte"); f.vida = 0.26; f.max_pontos = 40; add_child(f)
		for i in 13: var u := i / 12.0; f.ponto(c + n * (k - 1) * 0.19 + dir * lerpf(-0.72, 0.72, u) + n * 0.10 * sin(PI * u) + Vector3(0, 0, 0.12 * sin(PI * u)), 0.11 * sin(PI * clampf(u * 0.9 + 0.07, 0, 1)), 1.0)
		f.some(0.30); get_tree().create_timer(0.6, false).timeout.connect(f.queue_free)

## Laje: o dedo sobe e o Golem ergue os punhos junto; no fim do traço, eles caem.
func _punhos(rito: PaintRitual) -> void:
	var o := global_position; var p := Vector3(o.x - _s * 2.05, 0, o.z + 1.25); p.y = _chao(p.x); var g := {"b": null}
	await _chama("golem", p, 2.5, func() -> void: g.b = _bicho("golem", 0.70, p, o + Vector3(-_s * 0.2, 0, 0.1)); (g.b.ap as AnimationPlayer).play("parado"); Sound.toca("golem", -4.0, 1.2))
	_solta_laje(); var ap: AnimationPlayer = g.b.ap; ap.play("esmaga", 0.25); ap.speed_scale = 0.0; var pl := _plano(Vector3(0, 0.0, 1.05)); var u0 := {"u": 0.0}
	await rito.conduz("", pl, [_reta(Vector2(0.10 * _s, 0.35), Vector2(-0.10 * _s, 2.15), 0.10)], func(u: float) -> void: u0.u = lerpf(u0.u, u, 0.5); ap.seek(0.58 * u0.u, true); for c: Node3D in _fecho: c.position.z = 0.02 + 0.006 * u * sin(_t * 50.0 + c.position.x * 9.0), 0.80)
	rito.larga_pincel(); pl.queue_free(); ap.speed_scale = 1.7; Sound.toca("golem", -6.0, 1.35); await _espera(0.22); _some_marca(); _quebra_laje(); await _espera(0.75); _volta(g.b, p + Vector3(0, 1.3, 0)); await _espera(0.15)

## Onze pedras, cada uma com corpo, traço e sombra, são 33 chamadas. Paradas, viram uma peça; quando o Golem ergue os punhos, voltam a ser onze.
static var _laje: ArrayMesh
func _junta_laje() -> void:
	if _laje == null:
		var st := SurfaceTool.new(); st.begin(Mesh.PRIMITIVE_TRIANGLES)
		for n: MeshInstance3D in _fecho: st.append_from(n.mesh, 0, n.transform)
		_laje = st.commit(); _laje.surface_set_material(0, (_fecho[0] as MeshInstance3D).mesh.surface_get_material(0))
	_inteira = MeshInstance3D.new(); _inteira.mesh = _laje; add_child(_inteira); for n in _fecho: n.visible = false
func _solta_laje() -> void:
	if _inteira: _inteira.queue_free(); _inteira = null
	for n in _fecho: n.visible = true

func _quebra_laje() -> void:
	_solta_laje()
	var c := global_position + Vector3(0, 0.9, 0.3); var fx := Game.combate.fx; Sound.toca("laje", 1.0); Sound.toca("impacto", -2.0); Game.congela(0.10); Game.cam.treme(1.0); fx.clarao(c, 4.2, 0.35, 1.2, 1.3); fx.onda(global_position + Vector3(0, 0.05, 0.6), 3.4, Color("5fa8ff"), 0.6); fx.respingo(c, Vector3(0, 0.6, 1.0), 6.2, 30, InkFx.AZUL, 0.15, 0.9); fx.respingo(c, Vector3(0, 0.8, 0.6), 4.0, 26, [Color("4a4258"), Color("a89fb4")], 0.11, 1.0)
	for n: Node3D in _fecho: var q := n.position - Vector3(0, 0.9, 0); _cacos.append({"no": n, "v": Vector3(q.x * randf_range(2.2, 3.6), randf_range(2.0, 4.6) + q.y * 1.2, randf_range(1.6, 3.8)), "g": Vector3(randf_range(-5, 5), randf_range(-3, 3), randf_range(-5, 5)), "t": randf_range(1.0, 1.5)})
	_fecho.clear()

## Tranca por dentro: a Mancha segue o traço, se espreme no buraco da fechadura e abre pelo outro lado.
func _onda(rito: PaintRitual) -> void:
	var o := global_position; var p := Vector3(o.x - _s * 1.55, 0, o.z + 1.0); p.y = _chao(p.x); var g := {"b": null}; await _chama("mancha_viva", p, 0.95, func() -> void: g.b = _bicho("mancha_viva", 0.72, p, p + Vector3(_s * 0.4, 0, 1.0)))
	_some_marca(); var pl := _plano(Vector3(0, 0, 0.62)); var z := PackedVector2Array(); for i in 49: var u := i / 48.0; z.append(Vector2(-_s * 1.50 * (1.0 - u), 0.38 + 0.36 * sin(u * TAU * 1.5) * pow(1.0 - u, 0.6)))
	var no: Node3D = g.b.no; var f := InkTrail.new().estilo("tinta"); f.vida = 0.5; f.max_pontos = 80; add_child(f); var fecha := to_global(Vector3(0, 0.39, 0.47))
	await rito.conduz("", pl, [z], func(u: float) -> void:
		var i := clampi(int(u * 48.0), 0, 47); var q := z[i].lerp(z[i + 1], clampf(u * 48.0 - i, 0.0, 1.0)); var w := pl.to_global(Vector3(q.x, q.y - 0.18 * (1.0 - u), lerpf(0.35, -0.12, u))); var e := lerpf(0.72, 0.10, u * u); no.global_position = no.global_position.lerp(w, 0.6); no.scale = Vector3(e * 1.25, e * 0.85, e); no.rotation.z = 0.35 * cos(u * TAU * 1.5) * -_s; f.ponto(no.global_position + Vector3(0, 0.18 * e, 0), 0.34 * e, 1.0), 0.62)
	rito.larga_pincel(); pl.queue_free(); f.some(0.4); no.visible = false; var fx := Game.combate.fx; Sound.toca("mergulho"); fx.respingo(fecha, Vector3(0, 0.4, 1), 2.4, 14, InkFx.AZUL, 0.06, 0.5); fx.clarao(fecha, 0.9, 0.2, 1.0, 1.0); await _espera(0.28); Sound.toca("destranca")
	for k in 3: _pula(0.05 + 0.03 * k, (k % 2 * 2 - 1) * 2.5); fx.clarao(fecha, 0.7 + 0.2 * k, 0.16, 1.0, 1.0); Game.cam.treme(0.10 + 0.06 * k); await _espera(0.30)
	var t := _fecho[0]; _fecho.clear(); _cacos.append({"no": t, "v": Vector3(_s * 1.4, 3.8, 2.6), "g": Vector3(4.0, 1.5, 7.0 * -_s), "t": 1.3}); Sound.toca("estoura", -4.0, 1.2); fx.respingo(fecha, Vector3(0, 0.8, 0.8), 4.0, 18, InkFx.AZUL, 0.09, 0.7); await _espera(0.10); _sai_de_dentro(g.b)

## Ela salta de dentro do baú quando a tampa sobe.
func _sai_de_dentro(b: Dictionary) -> void:
	await _espera(0.42); var no: Node3D = b.no; if not is_instance_valid(no): return
	no.visible = true; no.rotation = Vector3(0, 0, 0); var de := _bau.global_position + Vector3(0, 0.5, 0); var ate := Vector3(de.x - _s * 1.5, 0, de.z + 0.9); ate.y = _chao(ate.x); var t := 0.0; Sound.toca("sobe", -8.0, 1.3)
	while t < 0.5: await get_tree().process_frame; t += get_process_delta_time(); var u := minf(t / 0.5, 1.0); no.global_position = de.lerp(ate, u) + Vector3(0, 1.15 * 4.0 * u * (1.0 - u), 0); no.scale = Vector3.ONE * 0.72 * smoothstep(0.0, 0.35, u) * Vector3(1.0 - 0.15 * sin(PI * u), 1.0 + 0.25 * sin(PI * u), 1.0)
	Game.combate.fx.respingo(ate, Vector3.UP, 2.4, 10, InkFx.AZUL, 0.08, 0.5); _volta(b, ate + Vector3(0, 0.4, 0))

func _pula(alto: float, giro: float) -> void:
	var tw := create_tween(); tw.tween_property(_bau, "position:y", _bau.position.y + alto, 0.07).set_ease(Tween.EASE_OUT); tw.parallel().tween_property(_bau, "rotation_degrees:z", giro, 0.07); tw.tween_property(_bau, "position:y", _bau.position.y, 0.09).set_ease(Tween.EASE_IN); tw.parallel().tween_property(_bau, "rotation_degrees:z", 0.0, 0.09)

## Baú que é só rabisco: o Olho flutua por cima e a luz dele segue o pincel; onde ela passa, o rabisco vira coisa.
func _facho(rito: PaintRitual) -> void:
	var o := global_position; var p := o + Vector3(-_s * 1.45, 1.25, 1.0); var g := {"b": null}; await _chama("olho", p, 1.2, func() -> void: g.b = _bicho("olho", 0.62, p, o + Vector3(0, 0, 0.4)))
	_some_marca(); var no: Node3D = g.b.no; var pl := _plano(Vector3(0, 0.10, 0.75)); var z := PackedVector2Array(); for i in 49: var u := i / 48.0; z.append(Vector2(_s * lerpf(0.82, -0.82, u), 0.45 + 0.36 * sin(u * TAU * 2.0)))
	_feixe = MeshInstance3D.new(); _feixe.mesh = ImmediateMesh.new(); _feixe.material_override = WorldLevel.shader("feixe"); _feixe.top_level = true; _feixe.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; add_child(_feixe); _rabisca("sentido", -_s); Sound.toca("mira", -5.0)
	await rito.conduz("", pl, [z], func(u: float) -> void:
		var i := clampi(int(u * 48.0), 0, 47); var q := z[i].lerp(z[i + 1], clampf(u * 48.0 - i, 0.0, 1.0)); var w := pl.to_global(Vector3(q.x, q.y, -0.25)); var de := no.global_position + Vector3(0, 0.42, 0); no.global_position = p + Vector3(0.10 * sin(_t * 1.7), 0.10 * sin(_t * 2.3), 0); no.look_at(no.global_position * 2.0 - Vector3(w.x, no.global_position.y + (w.y - de.y) * 0.4, w.z)); no.scale = Vector3.ONE * 0.62; _ilumina(de, w); _rabisca("feito", Vector2(lerpf(0.20, 0.56, u), 0.0)), 0.62)
	rito.larga_pincel(); pl.queue_free(); var fx := Game.combate.fx; var tw := create_tween(); tw.tween_method(func(v: float) -> void: _rabisca("feito", Vector2(v, 0.0)), 0.56, 1.5, 0.35); await _espera(0.36); _feixe.queue_free(); _feixe = null; _firma(); Sound.toca("completo"); fx.clarao(o + Vector3(0, 0.6, 0.6), 3.2, 0.4, 1.1, 1.3); fx.respingo(o + Vector3(0, 0.5, 0.4), Vector3.UP, 4.2, 20, InkFx.AZUL, 0.10, 0.8); Game.cam.treme(0.25); await _espera(0.25); _volta(g.b, p + Vector3(0, 0.4, 0)); await _espera(0.20)

func _rabisca(n: String, v: Variant) -> void:
	for m: MeshInstance3D in [_bau, _tampa]: var a: ShaderMaterial = m.get_surface_override_material(0); if a: a.set_shader_parameter(n, v); (a.next_pass as ShaderMaterial).set_shader_parameter(n, v)

func _ilumina(de: Vector3, ate: Vector3) -> void:
	var im := _feixe.mesh as ImmediateMesh; im.clear_surfaces(); var dir := ate - de; var l := dir.cross(Vector3.BACK).normalized(); var fim := ate + dir.normalized() * 0.35; im.surface_begin(Mesh.PRIMITIVE_TRIANGLE_STRIP)
	for i in 7:
		var u := i / 6.0; var w := lerpf(0.05, 0.62, u)
		for s: float in [-1.0, 1.0]: im.surface_set_uv(Vector2(s, u)); im.surface_set_uv2(Vector2(1, 0)); im.surface_add_vertex(de.lerp(fim, u) + l * w * s)
	im.surface_end()

## Corda sagrada: a Espada corre junto com o dedo e as metades caem.
func _corta(rito: PaintRitual) -> void:
	var o := global_position; var a := Vector2(_s * 1.15, 1.45); var b := Vector2(-_s * 1.05, 0.18); var p := o + Vector3(a.x, 0.35, 1.0); var g := {"a": null}
	await _chama("espada", p, 1.6, func() -> void: var w := InkWeapon.new("espada"); add_child(w); w.top_level = true; w.parametro("energia", 2.4); g.a = w; _aponta(w, o + Vector3(a.x, a.y, 0.95), Vector3(-_s * 0.25, -0.45, -0.75)); Sound.toca("gira", -4.0))
	_some_marca(); var pl := _plano(Vector3(0, 0, 0.95)); var risco := _reta(a, b, 0.10 * _s); var e: InkWeapon = g.a
	await rito.conduz("", pl, [risco], func(u: float) -> void:
		var i := clampi(int(u * 24.0), 0, 23); var q := risco[i].lerp(risco[i + 1], clampf(u * 24.0 - i, 0.0, 1.0)); _aponta(e, pl.to_global(Vector3(q.x, q.y, 0)), Vector3(-_s * lerpf(0.25, 0.85, u), -0.45 + 0.25 * u, -0.75)); e.rastro.ponto(e.ponta(), 0.30, 1.0), 0.72)
	rito.larga_pincel(); pl.queue_free(); var fx := Game.combate.fx; var c := o + Vector3(0, 0.62, 0.62); Sound.toca("corte", 0.0, 1.05); Sound.toca("cipo", -8.0, 1.4); Game.congela(0.07); Game.cam.treme(0.42); fx.clarao(c, 2.2, 0.2, 1.2, 1.3); fx.respingo(c, Vector3(-_s * 0.6, 0.6, 0.8), 4.6, 22, [Color("e8d9a4"), Color("fbf3dc")], 0.07, 0.9)
	for k in 2: var no := _fecho[k]; var tw := create_tween(); tw.tween_property(no, "rotation:z", deg_to_rad(86.0) * (1.0 if k == 0 else -1.0), 0.34).set_ease(Tween.EASE_IN).set_trans(Tween.TRANS_QUAD); tw.tween_property(no, "position:y", 0.10, 0.22).set_ease(Tween.EASE_IN); tw.tween_property(no, "scale", Vector3.ONE * 0.01, 0.25).set_delay(0.15); tw.tween_callback(no.queue_free)
	_fecho.clear(); await _espera(0.38); var m := {"no": e, "mats": e.mats}; _volta(m, e.global_position); await _espera(0.25)

## Põe a ponta da arma em `p`, com a lâmina na direção `dir`.
func _aponta(w: InkWeapon, p: Vector3, dir: Vector3) -> void: var n := dir.normalized(); w.quaternion = MindWeapon._ori(n, Vector3(0, 0, 1)); w.global_position = p - n * float(InkWeapon.TIPOS[w.tipo].ponta)

## Baú no alto: a Lança sobe pela linha do traço, corta a corda e ele despenca.
func _solta(rito: PaintRitual) -> void:
	var o := global_position; var a := Vector2(_s * 1.45, 1.15); var b := Vector2(0.0, 3.30); var g := {"a": null}
	await _chama("lanca", o + Vector3(a.x, 0.0, 0.9), 1.9, func() -> void: var w := InkWeapon.new("lanca"); add_child(w); w.top_level = true; w.parametro("energia", 2.4); g.a = w; _aponta(w, o + Vector3(a.x, a.y, 0.55), Vector3(b.x - a.x, b.y - a.y, 0)); Sound.toca("gira", -4.0))
	_some_marca(); var pl := _plano(Vector3(0, 0, 0.50)); var risco := _reta(a, b, 0.12 * _s); var e: InkWeapon = g.a
	await rito.conduz("", pl, [risco], func(u: float) -> void:
		var i := clampi(int(u * 24.0), 0, 23); var q := risco[i].lerp(risco[i + 1], clampf(u * 24.0 - i, 0.0, 1.0)); var t := (risco[i + 1] - risco[i]).normalized(); _aponta(e, pl.to_global(Vector3(q.x, q.y, -0.45 * u)), Vector3(t.x, t.y, 0)); e.rastro.ponto(e.ponta(), 0.24, 1.0), 0.85)
	rito.larga_pincel(); pl.queue_free(); var fx := Game.combate.fx; var c := o + Vector3(0, 3.25, 0.1); Sound.toca("estocada"); Sound.toca("cipo", -4.0, 1.3); fx.clarao(c, 1.8, 0.18, 1.1, 1.3); fx.respingo(c, Vector3(-_s * 0.4, 0.8, 0.5), 3.8, 16, [Color("e8d9a4"), Color("fbf3dc")], 0.06, 0.8); Game.cam.treme(0.22); var tw0 := create_tween(); tw0.tween_property(e, "global_position", e.global_position + e.quaternion * Vector3.UP * 0.9, 0.20).set_ease(Tween.EASE_OUT)
	var co := _fecho[0]; _fecho.clear(); var tw := create_tween(); tw.tween_property(_bau, "position:y", 0.0, 0.42).set_ease(Tween.EASE_IN).set_trans(Tween.TRANS_QUAD); tw.parallel().tween_property(_bau, "rotation_degrees:z", 7.0 * _s, 0.38); await tw.finished
	_bau.rotation_degrees.z = 0.0; Sound.toca("impacto", -1.0); Sound.toca("quebra_madeira", -9.0, 0.8); Game.congela(0.06); Game.cam.treme(0.75); fx.onda(o + Vector3(0, 0.05, 0.2), 2.2, Color("9fe0ff"), 0.5, 0.12); fx.respingo(o + Vector3(0, 0.1, 0.4), Vector3.UP, 3.4, 22, [Color("8a6a58"), Color("e3c9a8")], 0.12, 0.8)
	_solido_do_bau(); var tq := create_tween(); tq.tween_property(_bau, "scale", Vector3(1.10, 0.84, 1.10), 0.06); tq.tween_property(_bau, "scale", Vector3(0.97, 1.06, 0.97), 0.10); tq.tween_property(_bau, "scale", Vector3.ONE, 0.10); var tc := create_tween(); tc.tween_property(co, "scale", Vector3(1.25, 0.02, 1.25), 0.28); tc.tween_callback(co.queue_free)
	_volta({"no": e, "mats": e.mats}, e.global_position); await _espera(0.42)

# ---------------------------------------------------------------- o baú abre
func _levanta_tampa() -> void:
	var fx := Game.combate.fx; var p := _bau.global_position + Vector3(0, 0.62, 0.1); _cam(_s * 0.02, 1.95, 5.5, 1.32, 0.7, 36.0); _pula(0.05, 2.2); await _espera(0.16); _pula(0.07, -2.6); await _espera(0.17); Sound.toca("tampa")
	var tw := create_tween(); tw.tween_property(_tampa, "rotation_degrees:x", 5.0, 0.07); tw.tween_property(_tampa, "rotation_degrees:x", -_vao, 0.42).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT); await _espera(0.12)
	_portal = LightPortal.new(0.46); _bau.add_child(_portal); _portal.position = Vector3(0, 0.50, 0.0); _portal.aponta(Vector3(0, 1, 0.12)); _portal.abre(0.35); fx.clarao(p + Vector3(0, 0.35, 0.3), 3.4, 0.5, 1.2, 1.5); fx.respingo(p, Vector3.UP, 5.2, 26, InkFx.AZUL, 0.10, 0.9); fx.respingo(p, Vector3.UP, 3.6, 14, InkFx.BRANCO, 0.05, 0.7); Game.cam.treme(0.30); await _espera(0.30)

func _lugar(k: int, n: int) -> Vector3: return Vector3(global_position.x - _s * 0.62 + (k - (n - 1) / 2.0) * 1.12, _chao(global_position.x) + 1.86, global_position.z + 0.75)

## O baú está vazio: o que há dentro é tinta. Ela sobe em três contornos, o jogador escolhe um e o pinta; só então ele existe.
func _premia(rito: PaintRitual) -> Dictionary:
	var ids: Array = d.get("premios", []); if ids.is_empty(): return {}
	var fx := Game.combate.fx; var n := ids.size(); var de := _bau.global_position + Vector3(0, 0.60, 0.15); var textos: Dictionary = Game.ajuste.get("baus", {}); _ops.clear(); _rotulos.clear(); _pronto = false; _i = n / 2; Sound.toca("obra", -8.0)
	for k in n:
		var q := _quadro(ids[k], 0.94); add_child(q); q.global_position = de; q.scale = Vector3.ONE * 0.08; _poe(q, "cheio", 0.62); _poe(q, "papel", 1.0); _ops.append(q); var ate := _lugar(k, n); fx.flui(de, func() -> Vector3: return q.global_position if is_instance_valid(q) else ate, 2, 0.6, "luz" if k % 2 else "tinta", 0.06, 0.35)
		var tw := create_tween().set_parallel().set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT); tw.tween_property(q, "global_position", ate, 0.55).set_delay(0.09 * k); tw.tween_property(q, "scale", Vector3.ONE * 0.94, 0.50).set_delay(0.09 * k); get_tree().create_timer(0.12 + 0.09 * k, false).timeout.connect(func() -> void: Sound.toca("nota", -6.0, [1.0, 1.25, 1.5][k % 3]))
		var tx: Dictionary = textos.get(ids[k], {}); var pa: Array = PREMIOS.get(ids[k], [ids[k], ""]); _rotulos.append(_rotulo("%s\n%s" % [tx.get("nome", pa[0]), tx.get("linha", pa[1])], ate + Vector3(0, -0.66, 0.05)))
	await _espera(0.62 + 0.09 * n); _pronto = true; var k: int = await _escolhe(rito); _pronto = false; _some_rotulos(k); Sound.toca("vira", -6.0, 1.1); var q := _ops[k]
	for m in n: if m != k: var o := _ops[m]; _anima(o, "some", 0.0, 1.0, 0.42).tween_callback(o.queue_free); create_tween().tween_property(o, "global_position:y", o.global_position.y - 0.45, 0.42).set_ease(Tween.EASE_IN)
	Sound.toca("desfaz", -10.0, 1.3); create_tween().tween_property(q, "scale", Vector3.ONE * 1.22, 0.20); _poe(q, "acende", 0.45); _poe(q, "esboco", 1.2); var pl := Node3D.new(); add_child(pl); pl.global_position = q.global_position; pl.global_rotation = Vector3.ZERO; var t := (q.mesh as QuadMesh).size * 1.22; var tr: Array = []
	for l: Array in PaintRitual.linhas(ids[k]):
		var v := PackedVector2Array(); for a: Array in l: v.append(Vector2((float(a[0]) - 0.5) * t.x, (0.5 - float(a[1])) * t.y))
		tr.append(v)
	await rito.conduz("", pl, tr, func(u: float) -> void: if is_instance_valid(q): _poe(q, "progresso", u * 1.04), 0.50); _poe(q, "progresso", 1.2); rito.larga_pincel(); pl.queue_free(); await _entrega(q, ids[k]); _ops.clear()
	if _portal: _portal.fecha(0.5); _portal = null
	return {"id": ids[k]}

## Pintado, ele existe: brilha, dá uma volta e vai para o peito ou para o livro.
func _entrega(q: MeshInstance3D, qual: String) -> void:
	var fx := Game.combate.fx; var c := Game.jogador.corpo; var de := q.global_position; Sound.toca("completo", -2.0); fx.clarao(de + Vector3(0, 0, 0.2), 2.6, 0.4, 1.1, 1.3); fx.respingo(de, Vector3(0, 0.6, 0.5), 4.0, 20, InkFx.AZUL, 0.09, 0.8); _anima(q, "acende", 1.6, 0.4, 0.5); var tw := create_tween(); tw.tween_property(q, "scale", Vector3.ONE * 1.36, 0.12).set_ease(Tween.EASE_OUT); tw.tween_property(q, "scale", Vector3.ONE * 1.18, 0.16); await _espera(0.42)
	c.gesto("guiar", 0.18); Sound.toca("premio"); var f := InkTrail.new().estilo("luz"); f.vida = 0.42; f.max_pontos = 60; add_child(f); var t := 0.0; var alvo := func() -> Vector3: return c.osso("chest") + Vector3(0, 0, 0.18) if qual == "coracao" else c.livro.centro() + Vector3(0, 0.12, 0.06)
	while t < 0.62:
		await get_tree().process_frame; t += get_process_delta_time(); var u := minf(t / 0.62, 1.0); var e := u * u * (3.0 - 2.0 * u); var fim: Vector3 = alvo.call(); q.global_position = de.lerp(fim, e) + Vector3(0, 0.55 * sin(PI * e), 0.30 * sin(PI * e)); q.scale = Vector3(cos(e * TAU), 1.0, 1.0) * lerpf(1.18, 0.16, e); f.ponto(q.global_position, 0.12 * (1.0 - 0.6 * e), 1.0)
	var p: Vector3 = alvo.call(); _anima(q, "some", 0.0, 1.0, 0.12).tween_callback(q.queue_free); f.some(0.4); get_tree().create_timer(0.7, false).timeout.connect(f.queue_free); fx.clarao(p, 2.4, 0.4, 1.2, 1.4); fx.onda(Game.jogador.global_position + Vector3(0, 0.05, 0), 1.8, Color("9fe0ff"), 0.6, 0.12); fx.respingo(p, Vector3.UP, 3.4, 18, InkFx.AZUL if qual != "pena" else [Color("8a4a10"), Color("ffd564")], 0.07, 0.8); Game.cam.treme(0.22); c.livro.alvo_luz = 1.2; await _espera(0.65)

func _rotulo(texto: String, p: Vector3) -> Label3D:
	var l := Label3D.new(); l.text = texto; l.font = UiKit.fonte("titulo"); l.font_size = 42; l.line_spacing = -11.0; l.pixel_size = 0.0034; l.outline_size = 14; l.modulate = Color(0.98, 0.95, 0.86, 0.0); l.outline_modulate = Color(0.03, 0.04, 0.12, 0.0); l.billboard = BaseMaterial3D.BILLBOARD_ENABLED; l.no_depth_test = true; l.render_priority = 3; l.outline_render_priority = 2; l.top_level = true; add_child(l); l.global_position = p; var tw := l.create_tween().set_parallel(); tw.tween_property(l, "modulate:a", 0.75, 0.3).set_delay(0.55); tw.tween_property(l, "outline_modulate:a", 0.92, 0.3).set_delay(0.55); return l

func _some_rotulos(k: int) -> void:
	for i in _rotulos.size(): var l := _rotulos[i]; var tw := create_tween(); tw.tween_property(l, "modulate:a", 0.0, 0.25 if i != k else 0.5); tw.parallel().tween_property(l, "outline_modulate:a", 0.0, 0.25 if i != k else 0.5); tw.tween_callback(l.queue_free)

# ---------------------------------------------------------------- a escolha
func _escolhe(rito: PaintRitual) -> int:
	Game.aviso.emit("premio:escolha"); var k := 0
	if rito.sozinho or Game.auto: await _espera(0.35); k = clampi(int(Game.valor("premio")), 0, _ops.size() - 1); _i = k; await _espera(0.25)
	else: k = await _escolheu
	Game.aviso.emit("premio:"); return k

func _em(p: Vector2) -> int:
	var cam := get_viewport().get_camera_3d(); if cam == null: return -1
	for k in _ops.size(): var q := _ops[k].global_position; if cam.unproject_position(q).distance_to(p) < cam.unproject_position(q).distance_to(cam.unproject_position(q + cam.global_basis.x * 0.56)): return k
	return -1

func _marca_op(k: int) -> void: if k != _i and k >= 0 and k < _ops.size(): _i = k; Sound.toca("vira", -9.0, 1.2)

## No celular, tocar no contorno já o escolhe, e o mesmo dedo começa a pintar.
func _input(e: InputEvent) -> void:
	if not _pronto: return
	if e is InputEventMouseMotion and e.device != InputEvent.DEVICE_ID_EMULATION: _marca_op(_em(e.position)); return
	var k := -1
	if e is InputEventScreenTouch and e.pressed: k = _em(e.position)
	elif e is InputEventMouseButton and e.pressed and e.button_index == MOUSE_BUTTON_LEFT and e.device != InputEvent.DEVICE_ID_EMULATION: k = _em(e.position)
	elif e is InputEventMouseButton or e is InputEventMouseMotion: return
	elif e.is_action_pressed("direita"): _marca_op(_i + 1)
	elif e.is_action_pressed("esquerda"): _marca_op(_i - 1)
	elif e.is_action_pressed("atacar") or e.is_action_pressed("usar") or e.is_action_pressed("pular"): k = _i
	if k >= 0: _pronto = false; _i = k; _escolheu.emit(k)
