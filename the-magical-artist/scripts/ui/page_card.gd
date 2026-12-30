class_name PageCard
extends Control
## Uma página do livro em miniatura: desenho, custo em tinta, descanso e tempo em cena.

const TAM := Vector2(84, 115.5)
const ORDEM := ["onca", "espada", "defensor", "golem", "mancha_viva", "olho", "lanterna", "lobo", "mascara"]        # as colunas de assets/ui/niveis.webp
var pagina := "": set = _troca
var numero := 0                                # tecla de atalho
var marcada := false
var _folha: AtlasTexture
var _pulso := 0.0
var _antes := true
var _t := 0.0
var _serve := false                            # tem por perto um monstro que teme esta página
var _olha := 0.0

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
	queue_redraw()

func _draw() -> void:
	var w := size.x; var h := size.y; var r := Rect2(Vector2.ZERO, size); var e := w / 84.0; var f := UiKit.fonte("interface")
	draw_rect(Rect2(3 * e, 4 * e, w, h), Color(0.03, 0.03, 0.08, 0.35))
	if pagina == "" or _folha == null:
		draw_rect(r, Color(UiKit.TINTA, 0.34)); draw_rect(r.grow(-3 * e), Color(UiKit.PAPEL, 0.20), false, 1.6 * e); _numero(e, f); return
	draw_texture_rect_region(_folha.atlas, r, _folha.region); _nivel(r); draw_rect(r, UiKit.TINTA, false, 2.4 * e)
	var inv := Game.invocacoes; var fi := SummonManager.ficha(pagina)
	if inv == null or fi == null: return
	var falta := inv.descanso.fracao(pagina); var ativa := inv.ativa(pagina); var sem := not inv.livre_de_custo and Game.jogador != null and not Game.jogador.tinta.tem(fi.custo)
	if ativa == null and falta > 0.0:
		var y := h * falta; var pts := PackedVector2Array([Vector2.ZERO, Vector2(w, 0)])
		for i in range(8, -1, -1): pts.append(Vector2(w * i / 8.0, clampf(y + 3.0 * e * sin(i * 1.9 + _t * 2.2), 1.5, h)))
		draw_colored_polygon(pts, Color(UiKit.TINTA, 0.76)); var s := str(ceili(inv.descanso.falta(pagina))) if inv.descanso.falta(pagina) < 100.0 else "?"# a que está perdida na história não tem hora para voltar
		var m := f.get_string_size(s, HORIZONTAL_ALIGNMENT_LEFT, -1, int(34 * e)); draw_string_outline(f, Vector2((w - m.x) / 2, h * 0.50), s, HORIZONTAL_ALIGNMENT_LEFT, -1, int(34 * e), int(8 * e), Color(UiKit.TINTA, 0.9)); draw_string(f, Vector2((w - m.x) / 2, h * 0.50), s, HORIZONTAL_ALIGNMENT_LEFT, -1, int(34 * e), UiKit.PAPEL)
	elif sem and ativa == null: draw_rect(r, Color(UiKit.TINTA, 0.42))
	if ativa and inv.ordens: _ordem(ativa, e, f)
	if ativa:
		var k := clampf(ativa.resta / maxf(ativa.ficha.duracao, 0.1), 0.0, 1.0); draw_rect(r.grow(1.5 * e), Color("4fb0ff"), false, 4.0 * e); draw_rect(Rect2(4 * e, h - 12 * e, w - 8 * e, 8 * e), Color(UiKit.TINTA, 0.85)); draw_rect(Rect2(5 * e, h - 11 * e, (w - 10 * e) * k, 6 * e), Color("6cc8ff"))
	else:                                                                                            # custo
		var g := Rect2(w - 37 * e, h - 41 * e, 40 * e, 40 * e); draw_texture_rect(UiKit.icone("gota"), g.grow(3 * e), false, UiKit.TINTA); draw_texture_rect(UiKit.icone("gota"), g, false, Color("e0483c") if sem else Color("2f8bff")); var c := str(int(fi.custo)); var m := f.get_string_size(c, HORIZONTAL_ALIGNMENT_LEFT, -1, int(19 * e)); draw_string_outline(f, Vector2(g.get_center().x - m.x / 2, h - 11 * e), c, HORIZONTAL_ALIGNMENT_LEFT, -1, int(19 * e), int(6 * e), UiKit.TINTA); draw_string(f, Vector2(g.get_center().x - m.x / 2, h - 11 * e), c, HORIZONTAL_ALIGNMENT_LEFT, -1, int(19 * e), Color.WHITE)
	if _pulso > 0.0: draw_rect(r.grow(7.0 * e * (1.0 - _pulso)), Color(0.55, 0.85, 1.0, _pulso), false, 3.0 * e)
	if _serve: _alvo(r, e)
	if marcada: draw_rect(r.grow(4 * e), UiKit.OURO, false, 4 * e)
	_numero(e, f)

## O que esta página está fazendo agora: um toque nela troca.
func _ordem(a: SummonAI, e: float, f: Font) -> void:
	var s: String = "fica" if a.fica else {"comigo": "comigo", "guarda": "guarda", "caca": "caça"}[a.ordem]; var c: Color = {"comigo": Color("2f6fe4"), "guarda": Color("b8791a"), "caca": Color("b8322a")}[a.ordem]; var y := size.y - 46 * e
	draw_rect(Rect2(-4 * e, y, size.x + 8 * e, 31 * e), UiKit.TINTA); draw_rect(Rect2(-2 * e, y + 2 * e, size.x + 4 * e, 27 * e), c); var m := f.get_string_size(s, HORIZONTAL_ALIGNMENT_LEFT, -1, int(23 * e)); draw_string(f, Vector2((size.x - m.x) / 2, y + 23 * e), s, HORIZONTAL_ALIGNMENT_LEFT, -1, int(23 * e), UiKit.PAPEL)

## Tinta Viva: veios de luz correm no desenho. Obra-prima: traços e moldura de ouro.
func _nivel(r: Rect2) -> void:
	var n := Game.grau(pagina) if Game.tem(pagina) else 1; var i := ORDEM.find(pagina); if n < 2 or i < 0: return
	var t := UiKit.tx("niveis.webp"); if t: draw_texture_rect_region(t, r, Rect2(i * 192, (n - 2) * 264, 192, 264), Color(1, 1, 1, 0.80 + 0.20 * sin(_t * 2.6 + i)))

## Esta página pega em cheio alguém que está ali: moldura dourada e um alvo no canto.
func _alvo(r: Rect2, e: float) -> void:
	var b := 0.5 + 0.5 * sin(_t * 5.0); draw_rect(r.grow((3.0 + 2.0 * b) * e), UiKit.TINTA, false, 9.0 * e); draw_rect(r.grow((3.0 + 2.0 * b) * e), Color(Weakness.CHEIO.lightened(0.25 * b), 1.0), false, 5.5 * e)
	var o := Vector2(size.x - 6 * e, 8 * e); draw_circle(o, 19 * e, UiKit.TINTA); draw_circle(o, 16.5 * e, Weakness.CHEIO.lightened(0.25 * b)); draw_arc(o, 10.0 * e, 0.0, TAU, 28, Color("7a3000"), 3.2 * e, true); draw_circle(o, 4.2 * e, Color("7a3000"))

func _numero(e: float, f: Font) -> void:
	if numero <= 0 or Game.toque: return
	draw_circle(Vector2(12, 12) * e, 14 * e, UiKit.TINTA); var s := str(numero); var m := f.get_string_size(s, HORIZONTAL_ALIGNMENT_LEFT, -1, int(19 * e)); draw_string(f, Vector2(12 * e - m.x / 2, 19 * e), s, HORIZONTAL_ALIGNMENT_LEFT, -1, int(19 * e), UiKit.PAPEL)
