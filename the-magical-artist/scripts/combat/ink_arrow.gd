extends Node3D
## A flecha-traço: voa reta, atravessa os monstros, quebra o que se quebra e acende tudo o que toca. Finca no chão ou na parede.
## Quem quiser ser acertado por ela sem ser monstro entra no grupo "alvo_de_flecha" (Node3D, com `raio` opcional no meta).

const FORMAS := preload("res://scripts/vfx/page_shapes.gd")
const VEL := 27.0
const ALCANCE := 18.0
const DANO := 14.0
const GRUPO := "alvo_de_flecha"
var forca := 1.0
var _dir := Vector3.RIGHT
var _andou := 0.0
var _voa := false
var _some_t := 0.0
var _ja := {}
var _acertos := 0
var _mats: Array[ShaderMaterial] = []
var _no: MeshInstance3D
var _fita := InkTrail.new().estilo("raio")

func _ready() -> void: top_level = true; _no = FORMAS.peca("flecha", _mats, 1.8); add_child(_no); _fita.vida = 0.26; _fita.max_pontos = 40; add_child(_fita); visible = false

func parte(de: Vector3, para: Vector3, forca_ := 1.0) -> void:
	forca = forca_; _dir = para - de; _dir = _dir.normalized() if _dir.length() > 0.05 else Vector3(Game.jogador.lado, 0, 0); _andou = 0.0; _acertos = 0; _ja.clear(); _voa = true; _some_t = 0.0; visible = true
	var y := Vector3(0, 0, 1).cross(_dir); y = y.normalized() if y.length() > 0.01 else Vector3.UP; global_transform = Transform3D(Basis(_dir, y, _dir.cross(y)), de); _no.scale = Vector3.ONE * (0.85 + 0.30 * clampf(forca, 0.4, 2.0))
	for k: String in AZUL: _param(k, Color(AZUL[k]))
	_param("some", 0.0); _param("energia", 1.6 + 1.6 * forca); _fita.limpa(); _fita.ponto(de, 0.2)
	Sound.toca("flecha", -5.0 + 2.0 * minf(forca, 1.6), 1.25 - 0.18 * minf(forca, 1.6)); Game.combate.fx.clarao(de + _dir * 0.3, 1.1 + 0.6 * forca, 0.14, 1.0, 1.0)

func _param(n: StringName, v: Variant) -> void: for m in _mats: InkMaterials.ajusta(m, n, v)
const COPIA := {"cor": "e8a52c", "borda": "a85cff", "veio": "ffd873", "plano": "3a1068", "fundo": "14082c"}
const AZUL := {"cor": "3f86ff", "borda": "2154ff", "veio": "6be1ff", "plano": "0d166b", "fundo": "05071d"}
## A flecha de uma cópia: roxa e dourada.
func roxa() -> void: for k: String in COPIA: _param(k, Color(COPIA[k]))
func voando() -> bool: return _voa

func _physics_process(dt: float) -> void:
	if not _voa: return
	var a := global_position; var passo := VEL * dt; var b := a + _dir * passo; var c := Game.combate; var chao := Game.nivel.altura(b.x) + 0.04; var fim := false; var bateu: Node = null
	var q := PhysicsRayQueryParameters3D.create(a, b + _dir * 0.45, 1); var fora: Array[RID] = []; for n in get_tree().get_nodes_in_group("muralha"): fora.append((n as CollisionObject3D).get_rid())
	q.exclude = fora; if c.coisas: c.coisas.toca(a, b + _dir * 0.4, 0.16, a - _dir)
	var r := get_world_3d().direct_space_state.intersect_ray(q)
	if not r.is_empty(): b = r.position - _dir * 0.42 * _no.scale.x; fim = true; bateu = r.collider
	elif b.y < chao: b.y = chao; fim = true
	var ponta := b + _dir * 0.5; _toca(a, ponta); if c.capim: c.capim.corta(a, ponta, 0.2)
	global_position = b; _andou += passo; _fita.ponto(b, 0.17 + 0.09 * forca, 1.0)
	if fim: _finca(b + _dir * 0.45, bateu)
	elif _andou > ALCANCE: _voa = false; _some_t = 0.7; c.flechou.emit(b, null)

func _toca(a: Vector3, b: Vector3) -> void:
	var c := Game.combate; var r := 0.16 + 0.05 * forca
	for e: InkEnemy in c.inimigos.duplicate():
		if _ja.has(e) or not e.vivo() or not e.alvejavel: continue
		var p := e.global_position; var q := Geometry3D.get_closest_points_between_segments(a, b, p + Vector3(0, e.raio, 0), p + Vector3(0, maxf(e.alto - e.raio, e.raio + 0.01), 0)); if q[0].distance_to(q[1]) > r + e.raio: continue
		_ja[e] = true; var onde := q[0].lerp(q[1], 0.4); c.acende(onde + Vector3(0, 0, 0.2), 3.0, e); e.clara = 1.0; c.acerta(e, DANO * forca * pow(0.85, _acertos), 2.4 + 1.8 * forca, onde, a - _dir, false, "arco"); _acertos += 1; c.flechou.emit(onde, e)
	for o: InkOrb in c.orbes.duplicate(): if o.hostil and Geometry3D.get_closest_point_to_segment(o.global_position, a, b).distance_to(o.global_position) < r + 0.35: o.rebate(a)
	for n: Node3D in get_tree().get_nodes_in_group(GRUPO):
		if _ja.has(n) or not n.is_visible_in_tree(): continue
		var p := n.global_position; var perto := Geometry3D.get_closest_point_to_segment(p, a, b); if perto.distance_to(p) > float(n.get_meta("raio", 0.6)) + r: continue
		_ja[n] = true; c.acende(p, 5.0, n); c.fx.clarao(p + Vector3(0, 0, 0.3), 1.8, 0.2, 1.1, 1.2); Sound.toca("impacto", -4.0, 1.3); c.flechou.emit(perto, n)

func _finca(p: Vector3, em: Node) -> void:
	_voa = false; _some_t = 3.6; var c := Game.combate; c.acende(p + Vector3(0, 0.12, 0.15), 3.6, null); c.fx.respingo(p, -_dir + Vector3(0, 0.6, 0.2), 3.2, 10, InkFx.AZUL, 0.09, 0.5); Sound.toca("impacto", -9.0, 1.5); c.flechou.emit(p, em)

func _process(dt: float) -> void:
	if _voa or not visible: return
	_some_t -= dt; _param("some", 1.0 - clampf(_some_t / 0.5, 0.0, 1.0)); if _some_t <= 0.0: visible = false; Game.combate.devolve_flecha(self)
