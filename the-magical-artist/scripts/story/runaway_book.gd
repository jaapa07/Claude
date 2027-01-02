class_name RunawayBook
extends Node3D
## O livro que fugiu (pedido do capítulo 15): um livro que corre como bicho entre seis pilhas, por caminhos de folha, atrás da plataforma do meio do poço. Cercado e terminado, ele dorme aberto na pilha de baixo, com a volta do barco desenhada.
const PILHAS := [Vector2(-3.4, 0.2), Vector2(0, 0.0), Vector2(3.4, 0.2), Vector2(-3.1, 2.7), Vector2(0.1, 3.0), Vector2(3.3, 2.7)]
const FOLHAS := [[0, 1], [1, 2], [3, 4], [4, 5], [0, 3], [1, 4], [2, 5]]
const FRENTE := Vector3(0, 0.06, 0.30)         # o livro fica à frente das pilhas
const PAPEL := Color("efe2c0")
var pedido: Dictionary
var feito := false
var segura := 3                                 # quantas folhas ficam fechadas ao mesmo tempo (o livro cansa, e elas aguentam mais)
var fechadas: Array = []                        # índices de FOLHAS, da mais antiga para a mais nova
var onde := 4
var antes := -1
var livro: Node3D
var _capas: Array = []
var _olhos: Array = []
var _tiras: Array = []
var _t := 0.0
var _pausa := 1.2
var _pulo := 1.0
var _de := Vector3.ZERO
var _ate := Vector3.ZERO
var _medo := 0.0

func comeca(p: Dictionary, ja: bool) -> void:
	pedido = p; position = Vector3(p.x, Game.nivel.altura(p.x) + 0.06, -2.95)
	for q: Vector2 in PILHAS: var n := WorldKit.peca("bb_pilha"); add_child(n); n.position = Vector3(q.x, q.y - 0.45, -0.1); n.scale = Vector3(0.34, 0.32, 0.5); n.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	for i in 6: if i > 2: for s: float in [-1.0, 1.0]: var c := _caixa(Vector3(0.035, 6.0, 0.035), Color("241a4a")); add_child(c); c.position = Vector3(PILHAS[i].x + 0.5 * s, PILHAS[i].y + 2.6, -0.25)   # as de cima pendem de cordas
	for i in FOLHAS.size():
		var a := _topo(FOLHAS[i][0]); var b := _topo(FOLHAS[i][1]); var no := Node3D.new(); add_child(no); var d := b - a; no.position = a + d.normalized() * 0.5; no.rotation.z = atan2(d.y, d.x); var vira := Node3D.new(); no.add_child(vira); vira.rotation.x = 1.4 if i > 3 else 0.55; no = vira     # a folha mostra a face para quem olha
		var l := d.length() - 1.0; var fio := _caixa(Vector3(l + 0.12, 0.10, 0.64), Color("241a4a")); no.add_child(fio); fio.position = Vector3(l * 0.5, -0.05, -0.04); var tira := _caixa(Vector3(l, 0.07, 0.58), PAPEL); no.add_child(tira); tira.position = Vector3(l * 0.5, 0, 0.02)
		var r := WorldKit.peca("bb_carretel"); no.add_child(r); r.scale = Vector3(0.30, 0.30, 0.13); r.position = Vector3(0.0, 0.08, 0); r.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; _tiras.append({"fio": fio, "tira": tira, "rolo": r, "l": l, "k": 1.0, "cor": 0.0})
	_faz_livro(); if ja: dorme(Game.dados.marcas.get("livro_fim", []))
	else: livro.position = _topo(onde) + FRENTE

func _topo(i: int) -> Vector3: var q: Vector2 = PILHAS[i]; return Vector3(q.x, q.y + 0.14, 0.15)
static func _caixa(tam: Vector3, cor: Color) -> MeshInstance3D:
	var b := BoxMesh.new(); b.size = tam; var n := MeshInstance3D.new(); n.mesh = b; n.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; var mt := StandardMaterial3D.new(); mt.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; mt.cull_mode = BaseMaterial3D.CULL_DISABLED; mt.albedo_color = cor; n.material_override = mt; return n

## Duas capas que batem, um miolo de folhas, duas perninhas de fita e dois olhos de tinta.
func _faz_livro() -> void:
	livro = Node3D.new(); add_child(livro); livro.scale = Vector3.ONE * 1.35
	for s: float in [-1.0, 1.0]:
		var eixo := Node3D.new(); livro.add_child(eixo); _capas.append(eixo); var c := _caixa(Vector3(0.62, 0.05, 0.50), Color("24306e")); eixo.add_child(c); c.position = Vector3(0.31 * s, 0, 0); var f := _caixa(Vector3(0.55, 0.09, 0.44), Color("ffe09a")); eixo.add_child(f); f.position = Vector3(0.28 * s, 0.065, 0); var ouro := _caixa(Vector3(0.10, 0.06, 0.52), Color("e8a52c")); eixo.add_child(ouro); ouro.position = Vector3(0.55 * s, -0.002, 0)
		var o := _caixa(Vector3(0.09, 0.02, 0.15), Color("1a1040")); eixo.add_child(o); _olhos.append(o); o.position = Vector3(0.30 * s, 0.118, -0.03)
func _abre_capas(g: float) -> void: for i in 2: (_capas[i] as Node3D).rotation.z = g * (1.0 if i == 1 else -1.0)

# ---------------------------------------------------------------- o jogo
func meio(i: int) -> Vector3: return to_global((_topo(FOLHAS[i][0]) + _topo(FOLHAS[i][1])) * 0.5)
static func saidas(n: int, f: Array) -> Array:
	var r: Array = []; for i in FOLHAS.size(): if i not in f and n in FOLHAS[i]: r.append(int(FOLHAS[i][0]) + int(FOLHAS[i][1]) - n)
	return r
## Para onde ele corre: a pilha com mais saídas, sem voltar por onde veio. -1: cercado.
static func foge(n: int, veio: int, f: Array) -> int:
	var melhor := -1; var nota := -INF
	for q: int in saidas(n, f): var v := saidas(q, f).size() * 10.0 + (0.0 if q == veio else 5.0) - q * 0.1; if v > nota: nota = v; melhor = q
	return melhor
static func troca(f: Array, i: int, cabe := 3) -> Array:
	var r := f.duplicate(); if i in r: r.erase(i)
	else: r.append(i)
	return r if r.size() <= cabe else r.slice(r.size() - cabe)
## A folha que cerca o livro em menos jogadas (a dica, e o robô).
static func melhor(n: int, veio: int, f: Array, cabe := 3) -> int:
	var fila: Array = [[n, veio, f, -1]]; var ja := {}; var k := 0
	while k < fila.size():
		var q: Array = fila[k]; k += 1
		for i in FOLHAS.size():
			var g := troca(q[2], i, cabe); var v := foge(q[0], q[1], g); var um: int = i if q[3] < 0 else q[3]; if v < 0: return um
			var c := "%d %d %s" % [v, q[0], g]; if not ja.has(c): ja[c] = true; fila.append([v, q[0], g, um])
	return 0
func mexe(i: int) -> void:
	var era := i in fechadas; fechadas = troca(fechadas, i, segura); Sound.toca("papel", -2.0, 0.8 if not era else 1.1)
## Ele corre um passo. false: não tem para onde.
func corre() -> bool:
	var v := foge(onde, antes, fechadas); if v < 0: return false
	antes = onde; onde = v; _de = livro.position; _ate = _topo(v) + FRENTE; _pulo = 0.0; Sound.toca("folhas", -6.0, 1.4); return true
func mostra(i: int) -> void: for k in _tiras.size(): _tiras[k].cor = 1.0 if k == i else 0.0
func treme(k: float) -> void: _medo = k

## Terminado: aberto na pilha de baixo, com a linha da volta na folha.
func dorme(linha: Array) -> void:
	for o: Node3D in _olhos: o.visible = false
	feito = true; onde = 1; antes = -1; fechadas = []; _pulo = 1.0; livro.position = _topo(1) + Vector3(0, 0.15, 0.42); livro.rotation = Vector3(0.95, 0, 0); _medo = 0.0; _abre_capas(0.06); if linha.size() < 2: return
	var l := PackedVector2Array(); for q: Array in linha: l.append(Vector2((float(q[0]) - 0.5) * 1.0, (0.5 - float(q[1])) * 0.38))
	var f := HammerBeat.fita(l, 0.035, 1.0, 0.0, Color("1f4fd8")); livro.add_child(f); f.rotation.x = -PI / 2; f.position = Vector3(0, 0.15, 0)

func _process(dt: float) -> void:
	_t += dt; for i in _tiras.size():
		var q: Dictionary = _tiras[i]; var quer := 0.0 if i in fechadas else 1.0; if q.k != quer or q.cor > 0.0 or q.get("pintada", false):
			q.k = move_toward(q.k, quer, dt * 3.2); var c: float = q.cor * (0.65 + 0.35 * sin(_t * 7.0)); q.pintada = c > 0.0; var e := maxf(q.k, 0.001); for n: MeshInstance3D in [q.tira, q.fio]: n.scale.x = e; n.position.x = q.l * 0.5 * e; n.visible = q.k > 0.02
			(q.tira.material_override as StandardMaterial3D).albedo_color = PAPEL.lerp(Color("5aa8ff"), c); var r: float = 0.26 + 0.26 * (1.0 - q.k); q.rolo.scale = Vector3(r, r, 0.10 + 0.02 * q.cor); q.rolo.position = Vector3(q.l * q.k, 0.05 + r * 0.45, 0); q.rolo.rotation.z = -q.k * 9.0
	if feito: return
	if _pulo < 1.0:
		_pulo = minf(_pulo + dt * 1.9, 1.0); var u := smoothstep(0.0, 1.0, _pulo); livro.position = _de.lerp(_ate, u) + Vector3(0, 0.1 + 0.34 * absf(sin(_pulo * PI * 3.0)), 0); _abre_capas(0.5 + 0.55 * sin(_pulo * PI * 6.0)); livro.rotation.z = -0.25 * signf(_ate.x - _de.x) * sin(_pulo * PI)
	else: _abre_capas(0.62 + 0.10 * sin(_t * 5.0)); livro.position = _topo(onde) + FRENTE + Vector3(0.05 * _medo * sin(_t * 47.0), 0.04 * absf(sin(_t * 5.0)), 0); livro.rotation = Vector3(0.8, 0.35 * sin(_t * 1.7), 0)
	if Game.missoes == null or Game.missoes.pedidos.fazendo: return
	_pausa -= dt; if _pausa <= 0.0 and _pulo >= 1.0: _pausa = randf_range(0.5, 1.6); var l := saidas(onde, []); var v: int = l.pick_random(); antes = onde; onde = v; _de = livro.position; _ate = _topo(v) + FRENTE; _pulo = 0.0
