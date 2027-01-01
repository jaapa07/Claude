class_name InkTraits
extends Node3D
## Os traços que o Sakray guardou. Cada um muda o jeito de jogar, e quase todos reagem às etiquetas dos outros.
## Textos e valores em data/tracos.json; os que ele tem ficam salvos em `tracos`.

signal ganhou(id: String)
signal agiu(id: String)                        # o traço fez alguma coisa: o selo dele acende
const PAGINAS := ["onca", "espada", "defensor", "golem", "mancha_viva", "olho"]
const REFAZ := 0.20                            # segundos em que a tinta do golpe volta e refaz a lança
const ECOS := ["volta", "mancha", "espelho", "rascunho"]                                    # o que os traços fazem sozinhos: não conta como golpe misturado
const DA_ARMA := ["corte1", "corte2", "estocada", "giro", "guiada", "pincelada", "pesado"]
static var livro: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://data/tracos.json"))
var t := 0.0
var estouros := 0
var _j: PlayerController
var _marcas := {}                              # monstro -> StainMark
var _gravado: Array = []                       # o caminho do último terceiro golpe: [instante, base, ponta]
var _de := {}                                  # como foi esse golpe
var _ult := -9.0
var _ecos: Array[Dictionary] = []
var _lanca: InkWeapon
var _ar := 0.0                                 # há quanto tempo ele está fora do chão
var _pulou := false
var _vento := {}
var _fita := InkTrail.new().estilo("luz")
var _riscou := false
var _brasa := 0.0
var _retoques := 0

static func ficha(id: String) -> Dictionary: return livro.tracos[id]
static func tem(id: String) -> bool: return id in Game.dados.tracos
## Ele tem outro traço com esta etiqueta?
static func tem_etiqueta(e: String, menos := "") -> bool: return (Game.dados.tracos as Array).any(func(q: String) -> bool: return q != menos and e in ficha(q).etiquetas)
static func liga(id: String) -> bool: return tem(id) and tem_etiqueta(ficha(id).liga.com, id)

func _ready() -> void: top_level = true; _fita.vida = 0.34; _fita.max_pontos = 40; add_child(_fita)

# ---------------------------------------------------------------- a oferta
static func pode_vir(id: String) -> bool:
	match String(ficha(id).get("precisa", "")):
		"pagina": return not (Game.dados.paginas as Array).is_empty()
		"retoque": return "retoque" in Game.dados.ensinos
	return true

## Três papiros: nunca três da mesma etiqueta e, quando dá, um que combine com o que ele já tem. O sorteio é o mesmo se o jogador fechar e voltar.
static func sorteia(n := 3) -> Array[String]:
	if int(Game.dados.sorte) == 0: Game.dados.sorte = randi() % 100000 + 1
	var r := RandomNumberGenerator.new(); r.seed = int(Game.dados.sorte) * 31 + Game.dados.tracos.size() * 977; var l: Array[String] = []; var fora: Array[String] = []; var sai: Array[String] = []
	for id: String in livro.tracos: if not tem(id) and pode_vir(id): fora.append(id)
	while not fora.is_empty(): l.append(fora.pop_at(r.randi() % fora.size()))
	for id in l: if sai.is_empty() and combina(id): sai.append(id)
	for id in l: if sai.size() < n and id not in sai and not sai.any(func(q: String) -> bool: return ficha(q).etiquetas[0] == ficha(id).etiquetas[0]): sai.append(id)
	for id in l: if sai.size() < n and id not in sai and sai.filter(func(q: String) -> bool: return ficha(q).etiquetas[0] == ficha(id).etiquetas[0]).size() < 2: sai.append(id)
	return sai

static func combina(id: String) -> bool: return tem_etiqueta(ficha(id).liga.com, id) or (Game.dados.tracos as Array).any(func(q: String) -> bool: return ficha(q).liga.com in ficha(id).etiquetas)

func ganha(id: String) -> void:
	if tem(id): return
	Game.dados.tracos.append(id); aplica(); ganhou.emit(id); Game.mudou.emit()

func aplica() -> void:
	if _j == null: return
	var c := ficha("contorno_vivo"); var ha := tem("contorno_vivo"); _j.retoque.anda = float(c.anda) if ha else 0.0; _j.retoque.barato = float(c.custo) if ha else 1.0

func _conhece() -> void:
	_j = Game.jogador; _j.por_um_fio.connect(_escapou); _retoques = _j.retoque.vezes; Game.combate.traco.contou.connect(func(q: String, _c: bool) -> void: if q == "aparada" and tem("espelho"): _espelho()); Game.invocacoes.invocou.connect(_invocou); aplica()

func _fez(id: String) -> void: agiu.emit(id)

# ---------------------------------------------------------------- por onde passam todos os golpes do lado dele
func dano(e: InkEnemy, d: float, golpe: String) -> float:
	if _brasa > 0.0 and golpe in DA_ARMA: d *= float(ficha("contorno_vivo").dano)
	if golpe in PAGINAS and tem("garra_funda") and manchas(e) > 0: d *= float(ficha("garra_funda").dano); _fez("garra_funda")
	return d

func acertou(e: InkEnemy, golpe: String) -> void:
	if golpe in DA_ARMA and tem("ponta_molhada"): mancha(e, 1, golpe); _fez("ponta_molhada")
	elif golpe in PAGINAS and tem("garra_funda"): mancha(e, 2 if liga("garra_funda") else 1, golpe)
	elif golpe == "volta" and liga("corte_que_volta"): mancha(e, 2, golpe)

# ---------------------------------------------------------------- manchas
func limite() -> int: return int(ficha("ponta_molhada").limite) if liga("ponta_molhada") else int(livro.manchas.limite)
func manchas(e: InkEnemy) -> int: return (_marcas[e] as StainMark).n if _marcas.has(e) and is_instance_valid(_marcas[e]) else 0

func mancha(e: InkEnemy, n := 1, golpe := "") -> void:
	if not is_instance_valid(e): return
	if not is_instance_valid(_marcas.get(e)): _marcas.erase(e)
	var m: StainMark = _marcas.get(e)
	if m == null or not is_instance_valid(m):
		if not e.vivo(): return
		m = StainMark.new(e, float(livro.manchas.dura)); add_child(m); _marcas[e] = m
	if t - float(m.quando.get(golpe, -9.0)) < float(livro.manchas.descansa): return                    # a lâmina que passa duas vezes no mesmo golpe conta uma
	m.quando[golpe] = t; m.soma(n, limite()); if m.n >= limite(): _estoura(e, m)

func _estoura(e: InkEnemy, m: StainMark) -> void:
	var b: Dictionary = livro.manchas; var fx := Game.combate.fx; var p := e.centro(); _marcas.erase(e); m.estoura(); estouros += 1; await get_tree().create_timer(0.10, false).timeout
	if not is_inside_tree(): return
	if is_instance_valid(e): p = e.centro()
	var o := Vector3(p.x, Game.nivel.altura(p.x), p.z); Sound.toca("estoura", 0.0, 0.72); Sound.toca("impacto", -4.0, 0.8); fx.clarao(p + Vector3(0, 0, 0.5), 3.6, 0.24, 1.2, 1.5); fx.onda(o, float(b.raio) + 0.5, Color("4aa0ff"), 0.5, 0.26); fx.mancha(o + Vector3(0, 0.02, 0), 2.6, InkFx.AZUL, 5.0); fx.respingo(p, Vector3.UP, 7.0, 34, InkFx.AZUL, 0.17, 0.8); Game.cam.treme(0.30)
	Game.ensina("mancha"); if Game.hud: Game.hud.palavras.diz("estourou!", p + Vector3(0, 0.9, 0.3), Color("8fd0ff"), 46)
	for q: InkEnemy in Game.combate.inimigos.duplicate():
		if not q.vivo() or q.centro().distance_to(p) > float(b.raio) + q.raio: continue
		Game.combate.acerta(q, float(b.dano), float(b.forca), q.centro().lerp(p, 0.4), p + Vector3(0, 0, 0.1), true, "mancha"); if q != e: mancha(q, 1, "estouro")     # quem estava perto também se suja

# ---------------------------------------------------------------- Corte que Volta
## O terceiro golpe fica gravado, ponto a ponto, para uma lança de luz refazer o mesmo caminho.
func grava(a: Vector3, b: Vector3, r: float, d: float, f: float, de: Vector3) -> void:
	if not tem("corte_que_volta"): return
	if t - _ult > 0.12: _gravado = []; _de = {"t0": t, "r": r, "d": d, "f": f, "de": de}; _ecos.append({"q": _gravado, "de": _de, "u": -1.0})
	_ult = t; _gravado.append([t - float(_de.t0), a, b])

func _toca_ecos() -> void:
	for i in range(_ecos.size() - 1, -1, -1):
		var x := _ecos[i]; var q: Array = x.q; var c := ficha("corte_que_volta"); var u := t - float(x.de.t0) - float(c.espera)
		if u < -REFAZ: continue
		if not x.has("ja"): _nasce_eco(x)
		var nasce := clampf(-u / REFAZ, 0.0, 1.0); if u >= 0.0 and float(x.u) < 0.0: _parte_eco(x)
		x.u = u; u = maxf(u, 0.0); var fim: float = q.back()[0]; var k := 0
		while k < q.size() - 2 and float(q[k + 1][0]) < u: k += 1
		var g := clampf(inverse_lerp(float(q[k][0]), maxf(float(q[mini(k + 1, q.size() - 1)][0]), float(q[k][0]) + 0.001), u), 0.0, 1.0); var n: Array = q[mini(k + 1, q.size() - 1)]; var a: Vector3 = (q[k][1] as Vector3).lerp(n[1], g) + x.des; var b: Vector3 = (q[k][2] as Vector3).lerp(n[2], g) + x.des; var e := (b - a).normalized(); var z := (Vector3(0, 0, 1) - e * e.z).normalized()
		_lanca.global_transform = Transform3D(Basis(e.cross(z), e, z), a - e * float(InkWeapon.TIPOS.lanca.base)); _lanca.parametro("some", maxf(nasce, clampf((u - fim) / 0.22, 0.0, 1.0)))
		if nasce > 0.0: continue
		_lanca.rastro.ponto(b, 0.34, 1.0)
		if u <= fim + 0.04: Game.combate.arma_toca(a, b, x.de.r, float(x.de.d) * float(c.dano), x.de.f, x.ja, x.de.de, true, "volta")
		if u > fim + 0.24: _ecos.remove_at(i); if _ecos.is_empty(): _lanca.visible = false

func _nasce_eco(x: Dictionary) -> void:
	if _lanca == null: _lanca = InkWeapon.new("lanca"); add_child(_lanca); _lanca.top_level = true; _lanca.rastro.estilo("luz"); _lanca.rastro.max_pontos = 40
	var b: Vector3 = x.q.back()[2]; var a: Vector3 = x.q.back()[1]; x.ja = {}; x.des = Vector3.ZERO; _lanca.visible = true; _lanca.rastro.limpa(); _lanca.parametro("energia", 5.0); _lanca.parametro("flash", 0.35); var al := Game.combate.alvo_de(a, signf((b - a).x + 0.001), 6.5)
	if al: x.des = (al.centro() - Geometry3D.get_closest_point_to_segment(al.centro(), a, b)).limit_length(2.4)            # quem o primeiro golpe empurrou não escapa do segundo
	var de: Vector3 = x.q[0][1] + x.des; var ate: Vector3 = x.q[0][2] + x.des; for k in 3: var m := de.lerp(ate, (k + 0.5) / 3.0); Game.combate.fx.flui(b, func() -> Vector3: return m, 3, REFAZ + 0.06, "luz", 0.07, 0.6)
	Sound.toca("nasce", -9.0, 1.5); _fez("corte_que_volta")

func _parte_eco(x: Dictionary) -> void: Sound.toca("estocada", -4.0, 1.28); Game.combate.fx.clarao((x.q[0][2] as Vector3) + x.des, 1.8, 0.2, 1.1, 1.3)

# ---------------------------------------------------------------- Espelho, Rascunho, Contorno Vivo
func _em_volta(p: Vector3, r: float, d: float, f: float, golpe: String, suja := 0) -> void:
	for e: InkEnemy in Game.combate.inimigos.duplicate():
		if not e.vivo() or e.centro().distance_to(p) > r + e.raio: continue
		Game.combate.acerta(e, d, f, e.centro().lerp(p, 0.4), p, true, golpe); if suja > 0: mancha(e, suja, golpe)
	if Game.combate.coisas: Game.combate.coisas.estoura(p, r * 0.7)

func _espelho() -> void:
	var c := ficha("espelho"); var p := _j.centro(); var fx := Game.combate.fx; _fez("espelho"); Sound.toca("aparada", -4.0, 0.75); Sound.toca("sobe", -8.0, 1.2)
	for k in 3: fx.onda(_j.global_position + Vector3(0, 0.05 + 0.5 * k, 0), float(c.raio) * (1.0 - 0.16 * k), [Color("e8f6ff"), Color("8fd0ff"), Color("4a90ff")][k], 0.45 + 0.08 * k, 0.24)
	fx.respingo(p, Vector3.UP, 6.0, 30, InkFx.BRANCO, 0.13, 0.6); Game.combate.rebate(p, float(c.raio), p); _em_volta(p, float(c.raio), float(c.dano), float(c.forca), "espelho", 2 if liga("espelho") else 0)

func _escapou(_de1: Vector3) -> void:
	if liga("tinta_fiel"): for s: SummonAI in Game.invocacoes.ativos: s.resta += float(ficha("tinta_fiel").soma); _fez("tinta_fiel")
	if not tem("rascunho"): return
	var c := ficha("rascunho"); var v := _j.vulto; v.deixa(_j.corpo, float(c.espera), 0.12, Color("16348f"), Color("dff3ff")); var p := v.centro(); _fez("rascunho"); await get_tree().create_timer(float(c.espera), false).timeout
	if not is_inside_tree(): return
	var fx := Game.combate.fx; var o := Vector3(p.x, Game.nivel.altura(p.x), p.z); Sound.toca("estoura", 0.0, 0.8); fx.clarao(p, 3.4, 0.25, 1.2, 1.4); fx.onda(o, float(c.raio), Color("7fc4ff"), 0.5, 0.26); fx.respingo(p, Vector3.UP, 7.0, 34, InkFx.AZUL, 0.16, 0.8); fx.mancha(o + Vector3(0, 0.02, 0), 2.4, InkFx.AZUL, 4.0); Game.cam.treme(0.25)
	_em_volta(p, float(c.raio), float(c.dano), 5.0, "rascunho", int(c.manchas))
	if liga("rascunho"): _seca_uma()

## A página que mais ia demorar fica pronta para chamar de novo.
func _seca_uma() -> void:
	var d := Game.invocacoes.descanso; var pior := ""; var falta := 0.0
	for q: String in Game.dados.paginas: if d.falta(q) > falta: falta = d.falta(q); pior = q
	if pior != "": d._falta[pior] = 0.0; Sound.toca("pingo_alto", -6.0); Game.aviso.emit("Página seca: " + UiKit.titulo_da(pior))

func _retocou() -> void: if liga("contorno_vivo"): _brasa = float(ficha("contorno_vivo").brasa); _fez("contorno_vivo"); Sound.toca("sobe", -6.0)

# ---------------------------------------------------------------- Tinta Fiel
func _invocou(pagina: String) -> void:
	if not tem("tinta_fiel"): return
	var c := ficha("tinta_fiel"); var s := Game.invocacoes.ativa(pagina); if s == null: return
	s.resta *= float(c.tempo); s.acabou.connect(func(q: SummonAI) -> void: _j.tinta.soma(q.ficha.custo * float(c.devolve)); Sound.toca("pingo", -8.0); _fez("tinta_fiel"))

# ---------------------------------------------------------------- Passo de Nanquim e Vento da Página
func _physics_process(dt: float) -> void:
	if _j == null or not is_instance_valid(_j): return
	var chao := _j.is_on_floor(); _ar = 0.0 if chao else _ar + dt; if chao: _pulou = false
	if tem("passo_de_nanquim") and not _pulou and _ar > 0.13 and _j.livre() and _j.estado == PlayerController.LIVRE and Input.is_action_just_pressed("pular"): _pula()
	var a := _j.arma; var risca: bool = a.arma != null and a.estado == MindWeapon.TRACA and not a.guardando()
	if risca and not _riscou and not chao and _j.livre() and tem("vento_da_pagina"): _sopra()
	_riscou = risca; if not _vento.is_empty(): _voa(dt)

func _pula() -> void:
	var c := ficha("passo_de_nanquim"); var fx := Game.combate.fx; var p := _j.global_position; _pulou = true; _j.velocity.y = float(c.pulo); _j._fila_pulo = 0.0; _j._caindo = 0.0; _j.corpo.base("pular", 0.04); Sound.toca("pulo", 0.0, 1.22); Sound.toca("pingo", -9.0, 0.8); _fez("passo_de_nanquim")
	fx.onda(p, 1.3, Color("5aa8ff"), 0.42, 0.24); fx.respingo(p, Vector3.DOWN, 3.6, 22, InkFx.AZUL, 0.13, 0.7)
	if liga("passo_de_nanquim"):
		await get_tree().create_timer(0.20, false).timeout; if not is_inside_tree(): return
		var o := Vector3(p.x, Game.nivel.altura(p.x), p.z); fx.mancha(o + Vector3(0, 0.02, 0), 2.2, InkFx.AZUL, 3.0); fx.respingo(o, Vector3.UP, 3.5, 16, InkFx.AZUL, 0.12, 0.5)
		for e: InkEnemy in Game.combate.inimigos.duplicate(): if e.vivo() and Vector2(e.global_position.x - p.x, e.global_position.z - p.z).length() < float(c.raio) + e.raio and e.global_position.y < p.y: mancha(e, 1, "poca")

func _sopra() -> void:
	var c := ficha("vento_da_pagina"); var e := Game.combate.alvo_de(_j.global_position, _j.lado, float(c.alcance)); if e == null: return
	_vento = {"e": e, "t": float(c.dur)}; _fita.limpa(); Sound.toca("vento", -6.0, 1.5); Sound.toca("vira", -6.0, 0.9); _fez("vento_da_pagina"); if liga("vento_da_pagina"): _j.inv = maxf(_j.inv, 0.45)
	_j.corpo.sopra(Vector3(_j.lado * -7.0, 1.0, 0)); Game.combate.fx.respingo(_j.centro(), Vector3(-_j.lado, 0.3, 0), 4.5, 14, InkFx.BRANCO, 0.11, 0.5)

func _voa(dt: float) -> void:
	var e: InkEnemy = _vento.e if is_instance_valid(_vento.e) else null; _vento.t -= dt; if e == null or not e.vivo() or _vento.t <= 0.0 or _j.estado != PlayerController.LIVRE or Game.cena: _vento = {}; return
	var alvo := e.centro(); alvo.y = maxf(e.global_position.y + minf(e.alto * 0.45, 1.2), Game.nivel.altura(e.global_position.x) + 0.35); var d := alvo - _j.global_position; var plano := Vector2(d.x, d.z).length() - e.raio - 1.15
	if plano <= 0.05: _vento = {}; _j.velocity.y = maxf(_j.velocity.y, 1.6); return
	var v := d.normalized() * minf(float(ficha("vento_da_pagina").vel), plano / dt); _j.velocity = Vector3(v.x, clampf(v.y, -9.0, 6.0), v.z) * 0.25; _j.move_and_collide(v * dt); _fita.ponto(_j.centro() - Vector3(_j.lado * 0.2, 0, 0), 0.5, 1.0)

func _process(dt: float) -> void:
	t += dt; _brasa = maxf(_brasa - dt, 0.0)
	if _j == null or not is_instance_valid(_j):
		if Game.jogador and Game.invocacoes: _conhece()
	elif _j.retoque.vezes != _retoques: _retoques = _j.retoque.vezes; _retocou()
	if not _ecos.is_empty(): _toca_ecos()
	for e: Variant in _marcas.keys(): if not is_instance_valid(e) or not is_instance_valid(_marcas[e]): _marcas.erase(e)
