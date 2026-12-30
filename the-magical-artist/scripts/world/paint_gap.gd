class_name PaintGap
extends Node3D
## Uma falha no mundo, que só passa a existir depois que o Sakray a pinta: ponte, degrau de tinta ou lanterna.
## Vem da lista "lacunas" da fase (tools/arte/nivel.py). Antes da pintura é um esboço a lápis no ar.

signal pronta(id: String)
const PECAS := {"ponte": "ponte", "degrau": "pedra_tinta", "lanterna": "lanterna_pedra"}
const ESCALA := [1.0, 1.125, 1.25, 1.5, 1.667, 2.0, 2.25]
var id := ""
var que := "ponte"
var feita := false
var d := {}
var esc := 1.0
var _mi: MeshInstance3D
var _mat: ShaderMaterial
var _tra: ShaderMaterial
var _muro: StaticBody3D
var _frente := Vector2(-0.05, -0.05)           # até onde a tinta chegou em cada parte
var _alvo := Vector2(-0.05, -0.05)
var _solta := Vector2.ZERO                     # 1 = a pincelada acabou: o resto se completa sozinho
var _tabua := -1

func _init(dados: Dictionary) -> void:
	d = dados; id = d.get("id", ""); que = d.get("que", "ponte"); esc = float(d.get("esc", 1.0)); name = "lacuna_" + id

func _ready() -> void:
	position = Vector3(d.x, _chao(d.x) + float(d.get("y", 0.0)), d.get("z", 0.0)); rotation_degrees.y = d.get("yaw", 0.0)
	_mi = MeshInstance3D.new(); _mi.mesh = WorldKit.malha(PECAS[que]); _mi.scale = Vector3.ONE * esc; _mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; add_child(_mi)
	var base := WorldKit.pintado(PECAS[que]); if base == null: base = WorldKit.material()
	_mat = base.duplicate(); _mat.shader = load("res://assets/shaders/lacuna.gdshader"); _tra = ShaderMaterial.new(); _tra.shader = load("res://assets/shaders/lacuna_contorno.gdshader"); _tra.render_priority = 1; _mat.next_pass = _tra
	_poe("que", ["ponte", "degrau", "lanterna"].find(que)); _poe("feito", _frente); _mat.set_shader_parameter("sempre", 1.0); _mi.set_surface_override_material(0, _mat)
	if que == "ponte": _muro = StaticBody3D.new(); _muro.collision_layer = 1; add_child(_muro); _caixa(_muro, Vector3((d.de + d.ate) / 2.0 - d.x, 3.5, 0), Vector3(d.ate - d.de + 0.3, 9.0, 16.0))

func _chao(x: float) -> float: return Game.nivel.altura(x) if Game.nivel else (get_parent() as WorldLevel).altura(x)
func _poe(n: String, v: Variant) -> void: _mat.set_shader_parameter(n, v); _tra.set_shader_parameter(n, v)
func _espera(seg: float) -> void: await get_tree().create_timer(seg, false).timeout

static func _caixa(c: StaticBody3D, p: Vector3, t: Vector3, giro := 0.0) -> void:
	var cs := CollisionShape3D.new(); var b := BoxShape3D.new(); b.size = t; cs.shape = b; cs.position = p; cs.rotation.y = giro; c.add_child(cs)

## Dá para pintar daqui?
func perto(p: Vector3) -> bool:
	if feita: return false
	if que == "ponte": return absf(p.y - global_position.y) < 1.6 and p.x > d.de - 1.7 and p.x < d.ate + 1.7
	return absf(p.x - global_position.x) < 3.0 and absf(p.y - global_position.y) < 3.4

## Já estava pintada (jogo salvo).
func ja() -> void:
	if feita: return
	_frente = Vector2(1.5, 1.5); _alvo = _frente; _firma()

# ---------------------------------------------------------------- a pintura
## Ele vai até a beira, a câmera se abre, o jogador conduz as pinceladas e a peça passa a existir. Devolve a firmeza da mão, de 0 a 1.
func pinta(rito: PaintRitual) -> float:
	if feita: return 1.0
	var j := Game.jogador; var c := j.corpo; var s := -1.0 if j.global_position.x < global_position.x else 1.0; var o := global_position; var lugar: Vector3; var tracos: Array = []; var plano := Node3D.new(); add_child(plano); _poe("sentido", -s)
	match que:
		"ponte":
			lugar = Vector3((d.de if s < 0.0 else d.ate) + s * 0.95, 0, 0.95); plano.position = Vector3(0, 0, 1.40 * esc); Game.cam.cena(o + Vector3(s * 0.7, 2.35, 10.6), o + Vector3(s * 0.55, 0.95, 0), 1.3, 38.0)
			var piso := PackedVector2Array(); var cima := PackedVector2Array()
			for i in 49: var t := lerpf(-1.06, 1.06, i / 48.0); piso.append(Vector2(-s * 2.8 * t, 0.55 * (1.0 - t * t) + 0.05) * esc)
			for i in 49: var t := lerpf(1.02, -1.02, i / 48.0); cima.append(Vector2(-s * 2.85 * t, 0.55 * (1.0 - t * t) + 0.80) * esc)
			tracos = [piso, cima]
		"degrau":
			lugar = Vector3(o.x + s * 2.5 * esc, 0, clampf(o.z + 0.7, -1.4, 1.6)); plano.position = Vector3(0, 0.0, 1.0 * esc); Game.cam.cena(o + Vector3(s * 1.1, 1.1, 8.4), o + Vector3(s * 0.9, -0.25, 0), 0.8, 38.0)
			var l := PackedVector2Array(); for i in 33: var t := lerpf(-1.0, 1.0, i / 32.0); l.append(Vector2(-s * 1.35 * t, 0.10 * (1.0 - t * t)) * esc)
			tracos = [l]
		"lanterna":
			var y := 1.2; var luz := WorldKit.luzes(PECAS[que]); if not luz.is_empty(): y = luz[0][1]
			lugar = Vector3(o.x + s * 1.3 * esc, 0, clampf(o.z + 0.9, -2.2, 1.6)); plano.position = Vector3(0, y * esc, 0.45 * esc); Game.cam.cena(o + Vector3(s * 0.9, y + 0.55, 6.4), o + Vector3(s * 0.45, y - 0.15, 0), 0.8, 36.0)
			var l := PackedVector2Array(); for i in 41: var a := -PI * 0.5 + TAU * 1.04 * i / 40.0 * -s; l.append(Vector2(cos(a), sin(a)) * 0.46 * esc)
			tracos = [l]
	lugar.y = _chao(lugar.x)
	if j.global_position.y > _chao(j.global_position.x) + 0.6: j.velocity = Vector3.ZERO          # está em cima de outro degrau: pinta dali mesmo
	else: await j.vai_para(lugar, 3.0)
	j.vira(o + Vector3(0, 0.6, 1.2)); var n := tracos.size(); _tabua = -1
	var leva := func(u: float) -> void:
		var v := u * n; _alvo.x = clampf(v, 0.0, 1.0); if v >= 1.0: _solta.x = 1.0
		if n > 1: _alvo.y = clampf(v - 1.0, -0.05, 1.0); if v >= 2.0: _solta.y = 1.0
	var nota := await rito.conduz("", plano, tracos, leva, 1.15 * esc if que == "ponte" else esc)
	_solta = Vector2.ONE; rito.larga_pincel(); await _espera(0.26); _festa(); _firma(); rito.guarda(); plano.queue_free()
	if d.has("cor") and Game.missoes: Game.missoes.pinta_mundo(d.cor, d.get("seg", 2.6), d.get("aura", 0.0))
	c.gesto("comandar", 0.2); await _espera(0.75); c.solta_gesto(); Game.cam.volta(1.2); pronta.emit(id); return nota

func _process(dt: float) -> void:
	if feita: return
	for i in 2:
		if _solta[i] > 0.5: _frente[i] = minf(_frente[i] + dt * 2.3, 1.5)
		else: _frente[i] = maxf(_frente[i], _alvo[i])
	_poe("feito", _frente)
	if que != "ponte" or _alvo.x < 0.0: return
	var k := clampi(int(_frente.x * 12.0 + 0.5), 0, 12)
	while _tabua < k:                                                                      # cada tábua que chega toca uma nota
		_tabua += 1; var t := (_tabua / 6.0 - 1.0) * (1.0 if _mat.get_shader_parameter("sentido") > 0.0 else -1.0); var p := global_position + Vector3(2.8 * t, 0.55 * (1.0 - t * t), 0.4) * esc; Sound.toca("nota", -11.0, 0.75 * ESCALA[_tabua % 7] * (2.0 if _tabua > 6 else 1.0))
		Game.combate.fx.respingo(p + Vector3(0, -0.12, 0.9), Vector3(0, -0.7, 0.4), 1.6, 5, InkFx.AZUL, 0.07, 0.6, 0.5)
		if _tabua % 3 == 1 and absf(t) < 0.8: Game.combate.fx.onda(Vector3(p.x, Game.nivel.altura(d.de) - 0.86, 2.4), 1.1, Color("8fe0ff"), 0.9, 0.08)

func _festa() -> void:
	var o := global_position + Vector3(0, 0.7 * esc, 0.6); var fx := Game.combate.fx; Sound.toca("completo"); Game.cam.treme(0.30); fx.clarao(o, 4.6 * esc, 0.5, 1.0, 1.4)
	if que == "ponte":
		for s: float in [-1.0, 1.0]: fx.onda(global_position + Vector3(2.9 * esc * s, 0.05, 0), 1.7, Color("9fe0ff"), 0.6, 0.12); fx.respingo(global_position + Vector3(2.8 * esc * s, 0.2, 0.8), Vector3(s * 0.5, 1, 0.3), 4.6, 14, InkFx.AZUL, 0.11, 0.8)
	else: fx.respingo(o, Vector3.UP, 4.6, 20, InkFx.AZUL, 0.11, 0.8); fx.onda(global_position + Vector3(0, 0.06, 0), 1.9 * esc)

## Deixa de ser desenho: material do mundo, chão para pisar.
func _firma() -> void:
	feita = true; if _muro: _muro.queue_free(); _muro = null
	var base := WorldKit.pintado(PECAS[que]); if base == null: base = WorldKit.material()
	var m: ShaderMaterial = base.duplicate() if que != "degrau" else WorldKit.tinta_viva(); if que != "degrau": m.set_shader_parameter("sempre", 1.0)
	_mi.set_surface_override_material(0, m); _mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
	var c := StaticBody3D.new(); c.collision_layer = 1; add_child(c)
	match que:
		"ponte":
			var n := 14; var L := 2.8 * esc + 0.55                                                # rampa contínua, sem degraus para tropeçar
			for i in n:
				var a := lerpf(-L, L, float(i) / n); var b := lerpf(-L, L, float(i + 1) / n); var s := ConvexPolygonShape3D.new(); var pts := PackedVector3Array(); for z: float in [-1.5 * esc, 1.5 * esc]: pts.append_array([Vector3(a, _piso(a), z), Vector3(b, _piso(b), z), Vector3(a, _piso(a) - 0.5, z), Vector3(b, _piso(b) - 0.5, z)])
				s.points = pts; var cs := CollisionShape3D.new(); cs.shape = s; c.add_child(cs)
			for z: float in [-1.0, 1.0]:
				_caixa(c, Vector3(0, 0.9, z * 1.36 * esc), Vector3(5.9 * esc, 2.6, 0.12))              # o corrimão segura
				for x: float in [-1.0, 1.0]: _caixa(c, Vector3(x * (2.95 * esc + 0.62), 0.9, z * (1.36 * esc + 0.62)), Vector3(1.9, 2.6, 0.12), deg_to_rad(45.0) * x * z)   # e as pontas conduzem quem vem torto
		"degrau": _caixa(c, Vector3(0, -0.15 * esc, 0), Vector3(2.7, 0.30, 1.8) * esc)
		"lanterna":
			_caixa(c, Vector3(0, 0.5 * esc, 0), Vector3(0.6, 1.0, 0.5) * esc)
			for l in WorldKit.luzes(PECAS[que]):                                                 # e a chama pega
				var h := MeshInstance3D.new(); h.mesh = QuadMesh.new(); h.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; var mh := ShaderMaterial.new(); mh.shader = load("res://assets/shaders/halos.gdshader"); h.material_override = mh; add_child(h); h.position = Vector3(l[0], l[1], l[2]) * esc; h.scale = Vector3.ONE * float(l[3]) * esc * 3.0
				create_tween().tween_method(func(v: float) -> void: mh.set_shader_parameter("sempre", v), 0.0, 1.35, 0.9).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)

func _piso(x: float) -> float: var t := clampf(x / (2.8 * esc), -1.0, 1.0); return (0.55 * (1.0 - t * t) + 0.05) * esc * smoothstep(2.8 * esc + 0.55, 2.8 * esc, absf(x))
