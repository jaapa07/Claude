class_name Weakness
extends Node3D
## Cada monstro tem um jeito (rápido, de longe, pesado): teme uns golpes e aguenta outros. A tabela fica em data/diversao.json, "fraquezas".
## Em cheio: um risco dourado atravessa o monstro, com som cheio e mais tinta. Mal arranhou: um risquinho cinza, lascas e um som seco.

const CHEIO := Color("ffc23d")
const CASCA := Color("aeb4c2")
var cheios := 0
var arranhoes := 0
var _t := 0.0
var _falou := {}                               # 1 e -1 -> quando a palavra apareceu
var _riscos: Array[Dictionary] = []

static func tabela() -> Dictionary: return Game.ajuste.fraquezas

## "corte1" é um corte; a página da Onça é ela mesma.
static func grupo(golpe: String) -> String:
	var g: Dictionary = tabela().golpes
	for k: String in g: if golpe in g[k].vale: return k
	return golpe

static func ficha(tipo: String) -> Dictionary: var m: Dictionary = tabela().monstros.get(tipo, {}); return tabela().monstros[m.como] if m.has("como") else m

## 1: este golpe pega em cheio; -1: mal arranha; 0: nem um nem outro.
static func quanto(tipo: String, golpe: String) -> int:
	var m := ficha(tipo); if m.is_empty() or golpe == "": return 0
	var g := grupo(golpe); return 1 if g in m.teme else -1 if g in m.aguenta else 0

static func vale(q: int) -> float: return 1.0 if q == 0 else float(tabela().vantagem if q > 0 else tabela().desvantagem)

## Os monstros que temem esta página.
static func vence(pagina: String) -> Array: return tabela().monstros.keys().filter(func(m: String) -> bool: return not tabela().monstros[m].has("como") and pagina in tabela().monstros[m].teme)

## Tem por perto algum monstro que teme esta página? (a carta dela brilha)
static func serve(pagina: String, alcance := 13.0) -> bool:
	if Game.combate == null or Game.jogador == null or Game.cena: return false
	return Game.combate.inimigos.any(func(e: InkEnemy) -> bool: return e.vivo() and e.hostil and absf(e.global_position.x - Game.jogador.global_position.x) < alcance and quanto(e.tipo, pagina) > 0)

func _ready() -> void: top_level = true

func marca(e: InkEnemy, q: int, onde: Vector3, dir: Vector3, sozinho: bool) -> void:
	var fx := Game.combate.fx; var meio := e.centro() + Vector3(0, 0, 0.4); var alto := clampf(e.alto, 0.8, 1.7)
	if q > 0:
		cheios += 1; _risca(meio.lerp(onde, 0.35), 2.0 + alto * 0.7, 0.30 + 0.06 * alto, dir, CHEIO, 0.30); fx.clarao(onde, 2.2 + 0.3 * alto, 0.20, 1.1, 1.6); fx.respingo(onde, dir + Vector3(0, 0.6, 0.2), 6.5, 14, [Color("7a3c00"), CHEIO], 0.12, 0.6); Sound.toca("em_cheio", -7.0 if sozinho else -2.0, randf_range(0.96, 1.05))
	else:
		arranhoes += 1; e._flash *= 0.2; _risca(onde, 0.9, 0.12, dir, CASCA, 0.22); fx.respingo(onde, -dir + Vector3(0, 0.5, 0.3), 3.4, 7, [Color("3a3d47"), CASCA], 0.07, 0.4); Sound.toca("arranha", -10.0 if sozinho else -4.0, randf_range(0.94, 1.08))
	if e.get("pequena") != true and _t - float(_falou.get(q, -9.0)) > float(tabela().avisa) and Game.hud:
		_falou[q] = _t; var p := e.global_position + Vector3(0, e.alto + 0.55, 0.3) if q > 0 else onde + Vector3(0.1, -0.35, 0.3); Game.hud.palavras.diz("em cheio!" if q > 0 else "mal arranhou", p, CHEIO if q > 0 else CASCA, 48 if q > 0 else 34)
	if cheios + arranhoes >= int(tabela().ensina_apos) and arranhoes > 0: Game.ensina("fraqueza")

## Uma pincelada reta, de frente para a câmera, que atravessa o ponto.
func _risca(p: Vector3, comp: float, grosso: float, dir: Vector3, cor: Color, dur: float) -> void:
	var cam := get_viewport().get_camera_3d(); if cam == null: return
	var n := Node3D.new(); add_child(n); n.global_position = p; n.global_basis = cam.global_basis.orthonormalized(); n.rotate_object_local(Vector3.BACK, deg_to_rad(randf_range(18, 34)) * (-1.0 if dir.x >= 0.0 else 1.0) + (0.0 if dir.x >= 0.0 else PI)); var tx := UiKit.tx("risco.png")
	for k in 2:                                                                               # a cor por fora e a luz por dentro
		var s := Sprite3D.new(); s.texture = tx; s.shaded = false; s.no_depth_test = true; s.render_priority = 7 + k; s.pixel_size = 1.0 / tx.get_width(); s.modulate = cor if k == 0 else Color(1.0, 0.97, 0.86) if cor == CHEIO else Color("e8ebf2"); s.position.z = 0.02 * k; s.scale = Vector3(comp * (1.0 - 0.16 * k), grosso * tx.get_width() / tx.get_height() * (1.0 - 0.55 * k), 1.0); n.add_child(s)
	_riscos.append({"no": n, "t": 0.0, "dur": dur, "x": comp})
	if _riscos.size() > 10: _riscos[0].no.queue_free(); _riscos.remove_at(0)

func _process(dt: float) -> void:
	_t += dt; dt = minf(dt / maxf(Engine.time_scale, 0.05), 0.05)                              # na parada do golpe o risco continua crescendo
	for i in range(_riscos.size() - 1, -1, -1):
		var d := _riscos[i]; d.t += dt; var u: float = d.t / d.dur; var no: Node3D = d.no
		if u >= 1.0: no.queue_free(); _riscos.remove_at(i); continue
		var abre := 1.0 - pow(1.0 - minf(u / 0.34, 1.0), 3.0); var fecha := smoothstep(0.45, 1.0, u); no.scale = Vector3(maxf(abre, 0.05), maxf(1.0 - fecha, 0.05), 1.0)
		for s: Sprite3D in no.get_children(): s.modulate.a = 1.0 - fecha * fecha
