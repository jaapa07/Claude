class_name PageCard
extends Control
## Uma página do livro em miniatura: desenho, custo em tinta, descanso e tempo em cena.

const TAM := Vector2(84, 115.5)
const ORDEM := ["onca", "espada", "defensor", "golem", "mancha_viva", "olho", "lanterna", "lobo", "mascara"]        # as colunas de assets/ui/niveis.webp
const ORDEM_2 := ["escorpiao", "arco", "ancora", "muralha", "copia", "raposa", "sino", "espadas", "armadura"]                                         # as de assets/parchment/niveis2.webp
const NIVEIS_2 := "res://assets/parchment/niveis2.webp"
var pagina := "": set = _troca
var numero := 0                                # tecla de atalho
var marcada := false
var _folha: AtlasTexture
var _pulso := 0.0
var _antes := true
var _t := 0.0
var _serve := false                            # tem por perto um monstro que teme esta página
var _olha := 0.0
var fileira: Control = null                    # quem pinta esta página junto com as vizinhas
var _fi: SummonData
var _ativa: SummonAI
var _falta := 0.0
var _borrao := false                           # a mão está embaralhada (SummonManager.embaralha): só se vê uma mancha
var _afina := 1.0                              # a mancha fica fina e deixa ver o desenho (SummonManager.vaza)
var _sem := false                              # falta tinta para chamar
const CAMADAS := 13
const COR_DA_ORDEM := {"comigo": Color("2f6fe4"), "guarda": Color("b8791a"), "caca": Color("b8322a")}

func _init(tam := TAM) -> void: size = tam; custom_minimum_size = tam; mouse_filter = Control.MOUSE_FILTER_IGNORE; pivot_offset = tam / 2.0

func _troca(p: String) -> void: pagina = p; _folha = UiKit.folha(p) if p != "" else null; queue_redraw()

func _process(dt: float) -> void:
	dt = minf(dt / maxf(Engine.time_scale, 0.05), 0.05); _t += dt; _pulso = maxf(_pulso - dt * 1.8, 0.0)
	if not is_visible_in_tree(): return
	if pagina != "" and Game.invocacoes:
		var ok := Game.invocacoes.descanso.pronto(pagina)
		if ok and not _antes: _pulso = 1.0
		_antes = ok; _olha -= dt
		if _olha <= 0.0: _olha = 0.2; _serve = numero > 0 and ok and Game.invocacoes.impede(pagina) == "" and Weakness.serve(pagina)
	if fileira == null: queue_redraw()
	elif fileira.cartas[0] == self: fileira.queue_redraw()

func _draw() -> void:
	if fileira: return
	for c in CAMADAS: pinta(self, c)

## Uma camada de cada vez: quem pinta várias páginas passa a mesma camada em todas, e o que tem a mesma textura vai junto (Row).
func pinta(q: CanvasItem, c: int) -> void:
	if c == 0: _prepara()
	var w := size.x; var h := size.y; var r := Rect2(Vector2.ZERO, size); var e := w / 84.0
	if _folha == null or pagina == "":
		if c == 0: q.draw_rect(Rect2(3 * e, 4 * e, w, h), Color(0.03, 0.03, 0.08, 0.35)); q.draw_rect(r, Color(UiKit.TINTA, 0.34)); UiKit.moldura(q, r.grow(-3 * e), Color(UiKit.PAPEL, 0.20), 1.6 * e)
		elif c == 12: _numero(q, e)
		return
	match c:
		0: q.draw_rect(Rect2(3 * e, 4 * e, w, h), Color(0.03, 0.03, 0.08, 0.35))
		1: q.draw_texture_rect_region(_folha.atlas, r, _folha.region)
		2:
			if _borrao: _mancha(q, e)
			else: _nivel(q, r)
		3:
			UiKit.moldura(q, r, UiKit.TINTA, 2.4 * e)
			if _fi and _ativa == null and _falta <= 0.0 and _sem: q.draw_rect(r, Color(UiKit.TINTA, 0.42))
		4: if _fi and _ativa == null and _falta > 0.0: _cobre(q, e)                             # descanso: a tinta sobe com ondas
		5: if _fi: _molduras(q, r, e)
		6:
			var g := Rect2(w - 37 * e, h - 41 * e, 40 * e, 40 * e); if _borrao and Game.invocacoes.proxima == pagina: g.position += Vector2(sin(_t * 31.0) * 1.9, cos(_t * 23.0) * 1.3) * e * (0.35 + 0.65 * maxf(sin(_t * 2.6), 0.0))
			if _fi and _ativa == null: q.draw_texture_rect(UiKit.junta(UiKit.icone("gota")), g.grow(3 * e), false, UiKit.TINTA); q.draw_texture_rect(UiKit.junta(UiKit.icone("gota")), g, false, Color("e0483c") if _sem else Color("2f8bff"))
		7, 8: if _fi and _ativa == null: _custo(q, e, c == 7)
		9, 10: if _fi: _escritas(q, e, c == 9)
		11: if _fi and _serve and not _borrao: _alvo(q, e)
		12: if _fi: _numero(q, e)

func _prepara() -> void:
	var inv := Game.invocacoes; _borrao = inv != null and numero > 0 and inv.suja(pagina); _fi = SummonManager.ficha(pagina) if pagina != "" and inv else null
	if _fi == null: return
	_falta = inv.descanso.fracao(pagina); _ativa = inv.ativa(pagina); _sem = not inv.livre_de_custo and Game.jogador != null and not Game.jogador.tinta.tem(_fi.custo)

func _cobre(q: CanvasItem, e: float) -> void:
	var w := size.x; var h := size.y; var y := h * _falta; var cor := PackedColorArray([Color(UiKit.TINTA, 0.76)]); var de := Vector2.ZERO
	for i in 9:
		var ate := Vector2(w * i / 8.0, clampf(y + 3.0 * e * sin(i * 1.9 + _t * 2.2), 1.5, h))
		if i > 0: q.draw_primitive(PackedVector2Array([Vector2(de.x, 0), Vector2(ate.x, 0), ate, de]), cor, PackedVector2Array())
		de = ate

func _molduras(q: CanvasItem, r: Rect2, e: float) -> void:
	var w := size.x; var h := size.y
	if _ativa:
		if Game.invocacoes.ordens: var y := h - 46 * e; q.draw_rect(Rect2(-4 * e, y, w + 8 * e, 31 * e), UiKit.TINTA); q.draw_rect(Rect2(-2 * e, y + 2 * e, w + 4 * e, 27 * e), COR_DA_ORDEM[_ativa.ordem])
		var k := clampf(_ativa.resta / maxf(_ativa.ficha.duracao, 0.1), 0.0, 1.0); UiKit.moldura(q, r.grow(1.5 * e), Color("4fb0ff"), 4.0 * e); q.draw_rect(Rect2(4 * e, h - 12 * e, w - 8 * e, 8 * e), Color(UiKit.TINTA, 0.85)); q.draw_rect(Rect2(5 * e, h - 11 * e, (w - 10 * e) * k, 6 * e), Color("6cc8ff"))
	if _pulso > 0.0: UiKit.moldura(q, r.grow(7.0 * e * (1.0 - _pulso)), Color(0.55, 0.85, 1.0, _pulso), 3.0 * e)
	if _serve and not _borrao: var b := 0.5 + 0.5 * sin(_t * 5.0); UiKit.moldura(q, r.grow((3.0 + 2.0 * b) * e), UiKit.TINTA, 9.0 * e); UiKit.moldura(q, r.grow((3.0 + 2.0 * b) * e), Color(Weakness.CHEIO.lightened(0.25 * b), 1.0), 5.5 * e)        # moldura dourada de quem pega em cheio
	if marcada: UiKit.moldura(q, r.grow(4 * e), UiKit.OURO, 4 * e)

func _custo(q: CanvasItem, e: float, contorno: bool) -> void:
	var f := UiKit.fonte("interface"); var c := "?" if _borrao else str(int(_fi.custo)); var m := f.get_string_size(c, HORIZONTAL_ALIGNMENT_LEFT, -1, int(19 * e)); var p := Vector2(size.x - 17 * e - m.x / 2, size.y - 11 * e)
	if contorno: q.draw_string_outline(f, p, c, HORIZONTAL_ALIGNMENT_LEFT, -1, int(19 * e), int(6 * e), UiKit.TINTA)
	else: q.draw_string(f, p, c, HORIZONTAL_ALIGNMENT_LEFT, -1, int(19 * e), Color.WHITE)

## Os segundos que faltam para voltar, ou o que esta página está fazendo agora: um toque nela troca.
func _escritas(q: CanvasItem, e: float, contorno: bool) -> void:
	var f := UiKit.fonte("interface"); var w := size.x; var h := size.y
	if _ativa == null and _falta > 0.0:
		var d := Game.invocacoes.descanso.falta(pagina); var s := str(ceili(d)) if d < 100.0 else "?"          # a que está perdida na história não tem hora para voltar
		var m := f.get_string_size(s, HORIZONTAL_ALIGNMENT_LEFT, -1, int(34 * e)); var p := Vector2((w - m.x) / 2, h * 0.50)
		if contorno: q.draw_string_outline(f, p, s, HORIZONTAL_ALIGNMENT_LEFT, -1, int(34 * e), int(8 * e), Color(UiKit.TINTA, 0.9))
		else: q.draw_string(f, p, s, HORIZONTAL_ALIGNMENT_LEFT, -1, int(34 * e), UiKit.PAPEL)
	if _ativa and Game.invocacoes.ordens and not contorno:
		var s: String = "fica" if _ativa.fica else {"comigo": "comigo", "guarda": "guarda", "caca": "caça"}[_ativa.ordem]; var m := f.get_string_size(s, HORIZONTAL_ALIGNMENT_LEFT, -1, int(23 * e)); q.draw_string(f, Vector2((w - m.x) / 2, h - 23 * e), s, HORIZONTAL_ALIGNMENT_LEFT, -1, int(23 * e), UiKit.PAPEL)

## Tinta Viva: veios de luz correm no desenho. Obra-prima: traços e moldura de ouro.
func _nivel(q: CanvasItem, r: Rect2) -> void:
	var n := Game.grau(pagina) if Game.tem(pagina) else 1; var i := ORDEM.find(pagina); var dois := i < 0; if dois: i = ORDEM_2.find(pagina)
	if n < 2 or i < 0: return
	var t: Texture2D = UiKit._acha(NIVEIS_2) if dois else UiKit.tx("niveis.webp"); if t: q.draw_texture_rect_region(t, r, Rect2(i * 192, (n - 2) * 264, 192, 264), Color(1, 1, 1, 0.80 + 0.20 * sin(_t * 2.6 + i)))

## A tinta escorreu por cima do desenho: não dá para saber que página é.
func _mancha(q: CanvasItem, e: float) -> void:
	var t := UiKit.tx("respingo.png"); var w := size.x; var inv := Game.invocacoes; _afina = move_toward(_afina, 0.22 if inv.vaza > 0.0 and inv.proxima == pagina else 1.0, get_process_delta_time() * 4.0)
	for k in 3: var s := w * (1.02 - 0.12 * k) * (1.0 + 0.03 * sin(_t * 1.7 + k * 2.0 + numero)); q.draw_texture_rect(t, Rect2(w * 0.5 - s * 0.5 + sin(k * 2.4 + numero) * 6.0 * e, size.y * 0.42 - s * 0.5 + (k - 1) * 9.0 * e, s, s), false, Color([UiKit.TINTA, Color("1a1f6a"), UiKit.TINTA][k], _afina))

## Esta página pega em cheio alguém que está ali: um alvo no canto.
func _alvo(q: CanvasItem, e: float) -> void:
	var b := 0.5 + 0.5 * sin(_t * 5.0); var o := Vector2(size.x - 6 * e, 8 * e); UiKit.bola(q, o, 19 * e, UiKit.TINTA); UiKit.bola(q, o, 16.5 * e, Weakness.CHEIO.lightened(0.25 * b)); UiKit.bola(q, o, 11.6 * e, Color("7a3000"), "aro"); UiKit.bola(q, o, 4.2 * e, Color("7a3000"))

func _numero(q: CanvasItem, e: float) -> void:
	if numero <= 0 or Game.toque: return
	var f := UiKit.fonte("interface"); q.draw_circle(Vector2(12, 12) * e, 14 * e, UiKit.TINTA); var s := str(numero); var m := f.get_string_size(s, HORIZONTAL_ALIGNMENT_LEFT, -1, int(19 * e)); q.draw_string(f, Vector2(12 * e - m.x / 2, 19 * e), s, HORIZONTAL_ALIGNMENT_LEFT, -1, int(19 * e), UiKit.PAPEL)

## As quatro páginas do canto pintadas por um só: 24 chamadas viram 7.
class Row extends Control:
	var cartas: Array[PageCard] = []
	func _init(l: Array[PageCard]) -> void: cartas = l; mouse_filter = Control.MOUSE_FILTER_IGNORE; for c in l: c.fileira = self
	func _draw() -> void:
		for k in PageCard.CAMADAS: for c in cartas: if c.visible: draw_set_transform(c.position); c.pinta(self, k)
