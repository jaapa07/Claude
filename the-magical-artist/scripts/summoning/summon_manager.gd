class_name SummonManager
extends Node3D
## Chama as páginas do livro: confere tinta, descanso e limite, faz o desenho voar da página e cuida de quem está em cena.

signal invocou(pagina: String)
signal mudou
signal mandou(a: SummonAI)
const MAX := 3
var maximo := MAX                              # no cerco cabe mais uma: o Golem que fica com o guardião não conta
var ordens := false                            # um toque na página de quem já está em cena muda a ordem dela (capítulo 7)
const IA := {"mascara": "res://scripts/summoning/mask_summon.gd", "lobo": "res://scripts/summoning/wolf_summon.gd", "lanterna": "res://scripts/summoning/lantern_summon.gd", "onca": "res://scripts/summoning/jaguar_summon.gd", "arma": "res://scripts/summoning/weapon_summon.gd", "defensor": "res://scripts/summoning/defense_summon.gd", "golem": "res://scripts/summoning/golem_summon.gd", "mancha": "res://scripts/summoning/swarm_summon.gd", "olho": "res://scripts/summoning/swarm_summon.gd"}
const AVISOS := {"descanso": "A página ainda está secando", "tinta": "Falta tinta", "ativa": "Este desenho já está em cena"}
var ativos: Array[SummonAI] = []
var descanso := CooldownManager.new()
var livre_de_custo := false                    # cenas da história
var _chamando := {}
static var _fichas := {}

func _ready() -> void: Game.invocacoes = self

static func ficha(pagina: String) -> SummonData:
	if not _fichas.has(pagina): var a := "res://data/summons/%s.tres" % pagina; _fichas[pagina] = load(a) if ResourceLoader.exists(a) else null
	return _fichas[pagina]

## Em que nível está a página: 1 Esboço, 2 Tinta Viva, 3 Obra-prima.
func nivel(pagina: String) -> int: return clampi(int(Game.dados.get("niveis", {}).get(pagina, 1)), 1, 3)

## A ficha já com a força do nível.
func ficha_no_nivel(pagina: String) -> SummonData: return ficha_com(pagina, nivel(pagina), Game.reforco(pagina))
static func ficha_com(pagina: String, n: int, reforcos := 0) -> SummonData:
	var f := ficha(pagina)
	if f == null or n == 1: return f
	f = f.duplicate(); var q: Dictionary = _niveis().forca[n - 1]; for k: String in q: f.set(k, f.get(k) * float(q[k]))
	if n >= 3 and reforcos > 0: for k: String in ["dano", "duracao"]: f.set(k, f.get(k) * (1.0 + float(_niveis().reforco[k]) * reforcos))
	return f

## A cara do nível: veios mais acesos no 2, ouro no 3.
func veste(pagina: String, mats: Array[ShaderMaterial]) -> void:
	var cara: Dictionary = _niveis().cara[nivel(pagina) - 1]
	for m in mats: for k: String in cara: InkMaterials.ajusta(m, k, Color(cara[k]) if cara[k] is String else cara[k])

static var _tab := {}
static func _niveis() -> Dictionary:
	if _tab.is_empty(): _tab = JSON.parse_string(FileAccess.get_file_as_string("res://data/niveis.json"))
	return _tab

func atalho(i: int) -> String: var l: Array = Game.dados.atalhos; return l[i] if i < l.size() else ""
func ativa(pagina: String) -> SummonAI:
	for a in ativos:
		if a.pagina == pagina: return a
	return null

## Vazio = pode chamar; senão, o motivo.
func impede(pagina: String) -> String:
	var f := ficha(pagina)
	if f == null or not Game.tem(pagina): return "pagina"
	if ativa(pagina) or _chamando.has(pagina): return "ativa"
	if not descanso.pronto(pagina): return "descanso"
	if not livre_de_custo and not Game.jogador.tinta.tem(f.custo): return "tinta"
	return ""

func pede(i: int) -> void:
	var p := atalho(i); if p == "": return
	var a := ativa(p)
	if a and a.fica: Game.aviso.emit("Este está de guarda no portão"); Sound.toca("nega", -8.0); return
	if a and ordens: proxima_ordem(a); return
	invoca(p)

## Comigo, guarda aqui, caça, comigo... "Aqui" é o portão mais perto dele, ou o chão onde ele está.
func proxima_ordem(a: SummonAI) -> void: manda(a, SummonAI.ORDENS[(SummonAI.ORDENS.find(a.ordem) + 1) % 3])

func manda(a: SummonAI, o: String, g: WallGate = null) -> void:
	if o == "guarda" and g == null:
		for q in Game.combate.cerco: if g == null or absf(q.global_position.x - Game.jogador.global_position.x) < absf(g.global_position.x - Game.jogador.global_position.x): g = q
	var p := Game.jogador.global_position if g == null else Vector3(g.global_position.x, 0, -0.6 + 0.9 * (ativos.filter(func(b: SummonAI) -> bool: return b != a and b.portao == g).size() % 3)); a.ordena(o, p, g); mandou.emit(a); mudou.emit()
	Sound.toca("fio", -4.0, {"comigo": 1.0, "guarda": 0.8, "caca": 1.3}[o]); Game.hud.palavras.diz({"comigo": "Comigo!", "guarda": "Guarda!", "caca": "Caça!"}[o], a.centro() + Vector3(0, 0.9, 0.3), Color("ffd873"), 40)

## O quanto de um golpe no portão ainda passa por quem o guarda (o Defensor não deixa passar nada).
func guarda(g: WallGate, dano: float, de: Vector3) -> float:
	var k := 1.0
	for a in ativos:
		if a.portao != g: continue
		if a is DefenseSummon: (a as DefenseSummon)._segura(dano, de, g.frente() + Vector3(0, 1.2, 1.2)); return 0.0
		if absf(a.centro().x - g.global_position.x) < 6.0: k *= 0.45 if a is GolemSummon else 0.75
	return k

func _espera(seg: float) -> void: await get_tree().create_timer(seg, false).timeout

func invoca(pagina: String, onde: Variant = null) -> bool:
	var m := impede(pagina)
	if m != "": Game.aviso.emit(AVISOS.get(m, "")); Sound.toca("nega", -6.0); return false
	var f := ficha_no_nivel(pagina); var j := Game.jogador; var c := j.corpo; _chamando[pagina] = true; descanso.comeca(pagina, f.descanso)
	if not livre_de_custo: j.tinta.gasta(f.custo)
	if ativos.size() >= maximo: ativos.filter(func(a: SummonAI) -> bool: return not a.fica)[0].some()
	c.alvo_livro = 1.0; c.livro.folheia(pagina, 3, 0.24); c.livro.alvo_luz = 1.0; c.gesto("invocar", 0.06, 1.4); Sound.toca("livro"); mudou.emit()
	await _espera(0.18)
	if not is_inside_tree(): return false
	c.livro.esvazia(1.0); var l := j.lado; var p: Vector3 = onde if onde != null else j.global_position + Vector3(l * (1.9 if f.tipo != "defensor" else 0.0), 0, 0.1 if f.tipo != "defensor" else -0.6)
	if j.limite.x > -1e8: p.x = clampf(p.x, j.limite.x + 0.6, j.limite.y - 0.6)
	if not Game.nivel.buraco_em(p.x).is_empty(): p.x = j.global_position.x
	p.y = Game.nivel.altura(p.x); var meio := p + Vector3(0, f.desenho * 0.55, 0); var d: FlyingDrawing; Sound.toca("traco")
	if AirPainting.sabe(pagina): var ar := AirPainting.new(); add_child(ar); d = await ar.pinta(pagina, meio, f.desenho, func() -> Vector3: return c.livro.centro(), 0.46, l < 0.0)      # o pincel grande desenha no ar, traço por traço
	else: d = FlyingDrawing.new(pagina, f.desenho); add_child(d); await d.voa(c.livro.centro(), func() -> Vector3: return meio, 0.42, Vector3(0, 0.55, 0.25))
	if not is_inside_tree(): return false
	d.vira_volume(); _chamando.erase(pagina); var s: SummonAI = load(IA[f.tipo]).new(); s.pagina = pagina; s.ficha = f; s.position = p; add_child(s); veste(pagina, s.mats); ativos.append(s); s.acabou.connect(_saiu)
	Game.combate.fx.clarao(p + Vector3(0, f.desenho * 0.5, 0.3), f.desenho * 1.7, 0.3, 1.1, 1.2); Game.combate.fx.respingo(p + Vector3(0, 0.4, 0), Vector3.UP, 5.0, 22, InkFx.AZUL, 0.16, 0.8); Game.combate.fx.onda(p, 1.4 + f.desenho * 0.6); Sound.toca("invoca"); invocou.emit(pagina); mudou.emit()
	await _espera(0.2)
	if is_inside_tree() and _chamando.is_empty() and not (j.especial and is_instance_valid(j.especial)) and not Game.cena: c.alvo_livro = 0.0; c.livro.alvo_luz = 0.0; if c.mix.cima.nome == "invocar": c.solta_gesto()
	return true

## Põe em cena, sem gesto, quem já estava de guarda (a luta recomeçou, ou a história mudou de hora).
func planta(pagina: String, p: Vector3, g: WallGate = null) -> SummonAI:
	var s := ativa(pagina)
	if s == null: var f := ficha_no_nivel(pagina); s = load(IA[f.tipo]).new(); s.pagina = pagina; s.ficha = f; p.y = Game.nivel.altura(p.x); s.position = p; add_child(s); veste(pagina, s.mats); ativos.append(s); s.acabou.connect(_saiu)
	s.fica = true; s.ordem = "guarda"; s.posto = p; s.portao = g; mudou.emit(); return s

func _saiu(s: SummonAI) -> void: ativos.erase(s); mudou.emit()

func limpa() -> void:
	for s: SummonAI in ativos.duplicate(): s.some()

## O Defensor (ou outro escudo) segura o golpe?
func protege(dano: float, de: Vector3) -> bool:
	for a in ativos:
		if a.absorve(dano, de): return true
	return false

func _process(dt: float) -> void: descanso.passa(dt)
