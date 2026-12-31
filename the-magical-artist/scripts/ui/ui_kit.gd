class_name UiKit
## O estojo da interface: cores, letras, texturas de pincel e medidas da tela.

const TINTA := Color("0d0f22")
const NOITE := Color("151a3a")
const PAPEL := Color("f8edd3")
const AZUL := Color("2f7df0")
const CLARO := Color("a9dcff")
const VERMELHO := Color("cf372c")
const OURO := Color("eab54e")
const CINZA := Color("6b6472")
static var _tx := {}

static func fonte(nome := "interface") -> FontFile: return _acha("res://assets/fonts/%s.ttf" % nome)
static func tx(nome: String) -> Texture2D: return _acha("res://assets/ui/" + nome)
static func icone(nome: String) -> Texture2D: return _acha("res://assets/ui/icones/%s.png" % nome)
static func painel(nome: String) -> Texture2D: return _acha("res://assets/story/%s.webp" % nome)

static func _acha(a: String) -> Resource:
	if not _tx.has(a): _tx[a] = load(a) if ResourceLoader.exists(a) else null
	return _tx[a]

## A mesma figura, tirada da folha da luta (tools/arte/atlas_ui.py): o que usa a mesma folha sai junto numa chamada só. Quem não está na folha volta como veio. Só para desenho em 2D sem sombreador próprio.
static var _juntas := {}
static func junta(t: Texture2D) -> Texture2D:
	if _juntas.is_empty():
		_juntas["-"] = null; var arq := "res://assets/ui/lote/luta.png"; var onde: Variant = JSON.parse_string(FileAccess.get_file_as_string("res://data/atlas_ui.json")) if ResourceLoader.exists(arq) else null
		if onde is Dictionary: for k: String in onde: var a := AtlasTexture.new(); a.atlas = tx("lote/luta.png"); a.region = Rect2(onde[k][0], onde[k][1], onde[k][2], onde[k][3]); _juntas[k] = a
	return _juntas.get(t.resource_path, t) if t else null

## Bola ou aro liso da mesma folha ("disco", "aro"; o aro tem 28% do raio de grossura).
static func bola(q: CanvasItem, c: Vector2, r: float, cor: Color, qual := "disco") -> void:
	if _juntas.is_empty(): junta(tx("botao.png"))
	var t: Texture2D = _juntas.get("res://assets/ui/" + qual)
	if t: q.draw_texture_rect(t, Rect2(c - Vector2.ONE * r, Vector2.ONE * r * 2.0), false, cor)
	elif qual == "disco": q.draw_circle(c, r, cor)
	else: q.draw_arc(c, r * 0.86, 0.0, TAU, 28, cor, r * 0.28, true)
## Moldura feita de quatro faixas cheias: a do motor é um polígono, uma chamada para cada.
static func moldura(q: CanvasItem, r: Rect2, cor: Color, l: float) -> void:
	var p := r.position; var s := r.size; var m := l / 2.0
	for f: Rect2 in [Rect2(p.x - m, p.y - m, s.x + l, l), Rect2(p.x - m, p.y + s.y - m, s.x + l, l), Rect2(p.x - m, p.y + m, l, s.y - l), Rect2(p.x + s.x - m, p.y + m, l, s.y - l)]: q.draw_rect(f, cor)

static func shader(nome: String) -> ShaderMaterial: var m := ShaderMaterial.new(); m.shader = WarmUp.shader(nome); return m

## Material dos retratos: quem está preso aparece como sombra (parâmetro "estado").
static func retrato_mat(estado := 2.0, quem := "") -> ShaderMaterial: var m := shader("ui_rosto"); m.set_shader_parameter("ordem", tx("transicao.png")); m.set_shader_parameter("estado", estado); m.set_shader_parameter("semente", semente(quem)); return m

static func semente(quem: String) -> float: return float(absi(quem.hash()) % 97)

## Texto solto. `beira` desenha tinta em volta das letras, para ler sobre qualquer fundo.
static func rotulo(texto: String, tam := 26, cor := PAPEL, fonte_ := "interface", beira := 0) -> Label:
	var l := Label.new(); l.text = texto; l.add_theme_font_override("font", fonte(fonte_)); l.add_theme_font_size_override("font_size", tam); l.add_theme_color_override("font_color", cor); l.mouse_filter = Control.MOUSE_FILTER_IGNORE
	if beira > 0: l.add_theme_constant_override("outline_size", beira); l.add_theme_color_override("font_outline_color", Color(TINTA, 0.92))
	return l

static func figura(t: Texture2D, r: Rect2, cor := Color.WHITE) -> TextureRect:
	var f := TextureRect.new(); f.texture = junta(t); f.expand_mode = TextureRect.EXPAND_IGNORE_SIZE; f.stretch_mode = TextureRect.STRETCH_SCALE; f.position = r.position; f.size = r.size; f.modulate = cor; f.mouse_filter = Control.MOUSE_FILTER_IGNORE
	return f

static func cheio(c: Control) -> Control: c.set_anchors_preset(Control.PRESET_FULL_RECT); c.mouse_filter = Control.MOUSE_FILTER_IGNORE; return c

## A folha do livro com o desenho da página, tirada do atlas.
static func folha(pagina: String) -> AtlasTexture:
	var i := BookBody.indice(pagina); var a := AtlasTexture.new(); a.atlas = preload("res://assets/parchment/paginas.png")
	if i >= BookBody.NO_ATLAS: a.atlas = load(BookBody.ATLAS_2); i -= BookBody.NO_ATLAS
	a.region = Rect2((i % 4) * 256, (i / 4) * 352, 256, 352) if i >= 0 else Rect2(0, 0, 1, 1); return a

static func titulo_da(pagina: String) -> String: var f := SummonManager.ficha(pagina); return f.titulo if f else "Lança de Tinta" if pagina == "lanca" else pagina.capitalize()

## Margens que o recorte da câmera e os cantos do celular tomam: esquerda, topo, direita, base, em pontos da interface.
static func margens(tela: Vector2) -> Vector4:
	var m := Vector4(20, 14, 20, 14); var pedido := Game.valor("area")
	if pedido != "": var p := pedido.split_floats(","); return Vector4(maxf(p[0], m.x), maxf(p[1], m.y), maxf(p[2], m.z), maxf(p[3], m.w))
	if OS.has_feature("web"):
		var j: Variant = JavaScriptBridge.eval("(function(){try{if(window.areaSegura){return JSON.stringify(window.areaSegura())}var d=document.createElement('div');d.style.cssText='position:fixed;visibility:hidden;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)';document.body.appendChild(d);var s=getComputedStyle(d);var r=[parseFloat(s.paddingLeft)||0,parseFloat(s.paddingTop)||0,parseFloat(s.paddingRight)||0,parseFloat(s.paddingBottom)||0,window.innerHeight];d.remove();return JSON.stringify(r)}catch(e){return ''}})()")
		var v: Variant = JSON.parse_string(str(j)) if j != null and str(j) != "" else null
		if v is Array and v.size() >= 5 and float(v[4]) > 1.0: var k := tela.y / float(v[4]); return Vector4(maxf(v[0] * k + 6.0, m.x), maxf(v[1] * k + 4.0, m.y), maxf(v[2] * k + 6.0, m.z), maxf(v[3] * k * 0.6, m.w))
	elif OS.has_feature("mobile"):
		var s := DisplayServer.get_display_safe_area(); var w := DisplayServer.window_get_size(); var k := tela.y / float(maxi(w.y, 1)); return Vector4(maxf(s.position.x * k, m.x), maxf(s.position.y * k, m.y), maxf((w.x - s.end.x) * k, m.z), maxf((w.y - s.end.y) * k * 0.6, m.w))
	return m
