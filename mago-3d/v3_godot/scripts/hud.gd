class_name Hud
extends CanvasLayer
## Interface do jogo montada em código: retrato com nível, vida/mana/experiência, minimapa circular,
## barra de 4 magias com recarga, missões, avisos, grimório, ajuda, nome da magia, faixa central,
## vinheta de dano, tela inicial com a escolha das duas afinidades e controles de toque (celular).

signal jogar
signal magia_clicada(i: int)
signal grimorio_pedido
signal continuar
signal despertar(el: String)
signal sensibilidade_mudou(v: float)
signal toque_mudou(v: float)
signal volume_mudou(musica: float, efeitos: float)
signal apagar_progresso

const AZUL := Color("151a44")
const AZUL2 := Color("0b0d22")
const OURO := Color("f4c25a")
const OURO_CLARO := Color("ffe08a")

var cinzel: Font
var nunito: Font
var hp_barra: ProgressBar
var hp_txt: Label
var mp_barra: ProgressBar
var mp_txt: Label
var xp_barra: ProgressBar
var nivel_txt: Label
var slots: Array = []
var nome_magia: Label
var faixa: Label
var faixa_sub: Label
var faixa_caixa: VBoxContainer
var vinheta: ColorRect
var inicio: Control
var jogo: Control
var desempenho: Label
var mapa: Minimapa
var _faixa_t := 0.0
var _nome_t := 0.0
var _dano := 0.0
var _derrota := false
var barra: PanelContainer
var titulo_lbl: Label
var escolhidos: Array = []
var cartas := {}
var lin_titulo: Label
var lin_desc: Label
var botao_jogar: Button
var painel_missoes: VBoxContainer
var aviso_lbl: Label
var _aviso_t := 0.0
var grimorio: PanelContainer
var grimorio_txt: RichTextLabel
var ajuda_painel: Control
var botao_grimorio: Button
var botao_pulo: Button
var toque: ControlesToque
var modo_toque := false
var girar_aviso: Control
var botao_continuar: Button
var painel_despertar: Control
var combo_lbl: Label
var _combo_t := 0.0
var opcoes: PanelContainer
var botao_opcoes: Button
var linha_toque: VBoxContainer
var linha_mouse: VBoxContainer
var titulo_capitulo := ""
var _titulos_missao: Array = []
var _titular_t := 0.0
var botao_esquiva: Button
var chefe: VBoxContainer
var fala: PanelContainer
var fala_rosto: TextureRect
var fala_nome: Label
var fala_texto: Label
var _falas: Array = []
var _fala_t := 0.0
var brasao: TextureRect
var chefe_barra: ProgressBar
var chefe_nome: Label
var chefe_dica: Label
var vol_musica: HSlider
var vol_efeitos: HSlider


## Fonte com o peso pedido (os arquivos são variáveis e, sem isto, abrem no traço mais fino).
static func fonte(nome: String, peso: int) -> Font:
	var f := FontVariation.new()
	f.base_font = load("res://assets/fontes/%s.ttf" % nome)
	f.variation_opentype = {TextServerManager.get_primary_interface().name_to_tag("wght"): peso}
	return f


func montar(info: Dictionary) -> void:
	cinzel = fonte("Cinzel", 700)
	nunito = fonte("Nunito", 650)
	jogo = Control.new()
	jogo.set_anchors_preset(Control.PRESET_FULL_RECT)
	jogo.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(jogo)
	vinheta = ColorRect.new()
	vinheta.set_anchors_preset(Control.PRESET_FULL_RECT)
	vinheta.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var vm := ShaderMaterial.new()
	vm.shader = load("res://shaders/vinheta.gdshader")
	vinheta.material = vm
	jogo.add_child(vinheta)
	_retrato()
	_mapa(info)
	_painel_missoes()
	_ajuda()
	toque = ControlesToque.new()
	toque.set_anchors_preset(Control.PRESET_FULL_RECT)
	toque.mouse_filter = Control.MOUSE_FILTER_IGNORE
	toque.visible = false
	jogo.add_child(toque)
	botao_grimorio = _botao_redondo("Grimório", 15, Vector2(112, 40))
	botao_grimorio.set_anchors_preset(Control.PRESET_TOP_RIGHT)
	botao_grimorio.position = Vector2(-312, 18)
	botao_grimorio.pressed.connect(func(): grimorio_pedido.emit())
	jogo.add_child(botao_grimorio)
	botao_pulo = _botao_redondo("Pular", 20, Vector2(104, 104))
	botao_pulo.visible = false
	botao_pulo.mouse_filter = Control.MOUSE_FILTER_IGNORE
	jogo.add_child(botao_pulo)
	botao_esquiva = _botao_redondo("Esquiva", 17, Vector2(96, 96))
	botao_esquiva.visible = false
	botao_esquiva.mouse_filter = Control.MOUSE_FILTER_IGNORE
	jogo.add_child(botao_esquiva)
	aviso_lbl = _label("", nunito, 21, Color.WHITE)
	aviso_lbl.set_anchors_preset(Control.PRESET_CENTER_TOP)
	aviso_lbl.position = Vector2(-450, 112)
	aviso_lbl.size = Vector2(900, 34)
	aviso_lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	aviso_lbl.add_theme_constant_override("outline_size", 6)
	aviso_lbl.modulate.a = 0
	jogo.add_child(aviso_lbl)
	nome_magia = _label("", cinzel, 30, Color.WHITE)
	nome_magia.set_anchors_preset(Control.PRESET_CENTER_BOTTOM)
	nome_magia.position = Vector2(-300, -215)
	nome_magia.size = Vector2(600, 40)
	nome_magia.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	nome_magia.modulate.a = 0
	jogo.add_child(nome_magia)
	faixa_caixa = VBoxContainer.new()
	faixa_caixa.set_anchors_preset(Control.PRESET_CENTER_TOP)
	faixa_caixa.position = Vector2(-400, 150)
	faixa_caixa.size = Vector2(800, 120)
	faixa_caixa.mouse_filter = Control.MOUSE_FILTER_IGNORE
	faixa_sub = _label("", nunito, 18, OURO)
	faixa = _label("", cinzel, 46, Color("fff3cf"))
	for l in [faixa_sub, faixa]:
		l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		faixa_caixa.add_child(l)
	faixa_caixa.modulate.a = 0
	jogo.add_child(faixa_caixa)
	desempenho = _label("", nunito, 14, Color("c8d0ff"))
	desempenho.position = Vector2(16, 140)
	desempenho.visible = false
	jogo.add_child(desempenho)
	jogo.visible = false
	_tela_inicial()
	_grimorio()
	_combo()
	_chefe()
	_fala()
	_opcoes()
	_aviso_girar()


# ------------------------------------------------------------ peças
func _caixa(raio := 12, borda := 2) -> StyleBoxFlat:
	var s := StyleBoxFlat.new()
	s.bg_color = Color(AZUL, 0.92)
	s.border_color = OURO
	s.set_border_width_all(borda)
	s.set_corner_radius_all(raio)
	s.shadow_color = Color(0, 0, 0, 0.45)
	s.shadow_size = 8
	s.set_content_margin_all(10)
	return s


func _label(t: String, f: Font, tam: int, cor: Color) -> Label:
	var l := Label.new()
	l.text = t
	l.add_theme_font_override("font", f)
	l.add_theme_font_size_override("font_size", tam)
	l.add_theme_color_override("font_color", cor)
	l.add_theme_color_override("font_outline_color", Color(0, 0, 0, 0.7))
	l.add_theme_constant_override("outline_size", 4)
	l.mouse_filter = Control.MOUSE_FILTER_IGNORE
	return l


func _barra(c1: Color, c2: Color, altura: int) -> ProgressBar:
	var b := ProgressBar.new()
	b.custom_minimum_size = Vector2(200, altura)
	b.show_percentage = false
	b.max_value = 100
	var fundo := StyleBoxFlat.new()
	fundo.bg_color = AZUL2
	fundo.set_corner_radius_all(altura / 2)
	fundo.border_color = Color(OURO, 0.35)
	fundo.set_border_width_all(1)
	var cheio := StyleBoxFlat.new()
	cheio.bg_color = c1
	cheio.set_corner_radius_all(altura / 2)
	cheio.border_color = c2
	cheio.border_width_top = 2
	b.add_theme_stylebox_override("background", fundo)
	b.add_theme_stylebox_override("fill", cheio)
	return b


func _retrato() -> void:
	var p := PanelContainer.new()
	p.add_theme_stylebox_override("panel", _caixa())
	p.position = Vector2(14, 14)
	jogo.add_child(p)
	var h := HBoxContainer.new()
	h.add_theme_constant_override("separation", 12)
	p.add_child(h)
	# retrato do mago num círculo dourado
	var moldura := Panel.new()
	moldura.custom_minimum_size = Vector2(66, 66)
	var mc := StyleBoxFlat.new()
	mc.bg_color = Color("2a2070")
	mc.border_color = OURO
	mc.set_border_width_all(3)
	mc.set_corner_radius_all(33)
	moldura.add_theme_stylebox_override("panel", mc)
	moldura.clip_children = CanvasItem.CLIP_CHILDREN_AND_DRAW
	h.add_child(moldura)
	var rosto := TextureRect.new()
	rosto.texture = load("res://assets/texturas/retrato.png")  # foto do próprio modelo (testes/retrato.gd)
	rosto.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	rosto.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_COVERED
	rosto.set_anchors_preset(Control.PRESET_FULL_RECT)
	rosto.offset_left = 3
	rosto.offset_top = 3
	rosto.offset_right = -3
	rosto.offset_bottom = -3
	rosto.mouse_filter = Control.MOUSE_FILTER_IGNORE
	moldura.add_child(rosto)
	var selo := PanelContainer.new()
	var sc := _caixa(14, 2)
	sc.set_content_margin_all(2)
	sc.bg_color = Color("2a2f70")
	sc.shadow_size = 0
	selo.add_theme_stylebox_override("panel", sc)
	selo.position = Vector2(-8, 40)
	selo.custom_minimum_size = Vector2(30, 30)
	nivel_txt = _label("Nv\n1", cinzel, 10, OURO_CLARO)
	nivel_txt.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	nivel_txt.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	nivel_txt.add_theme_constant_override("line_spacing", -4)
	selo.add_child(nivel_txt)
	moldura.add_child(selo)
	moldura.clip_children = CanvasItem.CLIP_CHILDREN_DISABLED  # o selo pode passar da borda
	rosto.clip_contents = true
	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", 4)
	h.add_child(v)
	titulo_lbl = _label("APRENDIZ ARCANO", cinzel, 18, Color.WHITE)
	var lt := HBoxContainer.new()
	brasao = TextureRect.new()
	brasao.custom_minimum_size = Vector2(26, 26)
	brasao.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	brasao.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	brasao.visible = false
	lt.add_child(brasao)
	lt.add_child(titulo_lbl)
	v.add_child(lt)
	hp_barra = _barra(Color("e2392e"), Color("ff8a7a"), 18)
	mp_barra = _barra(Color("2b7fe8"), Color("8fd0ff"), 18)
	xp_barra = _barra(Color("d9a233"), Color("ffe08a"), 6)
	for par in [[hp_barra, "hp"], [mp_barra, "mp"]]:
		var b: ProgressBar = par[0]
		var t := _label("100 / 100", nunito, 12, Color.WHITE)
		t.set_anchors_preset(Control.PRESET_FULL_RECT)
		t.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		t.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
		b.add_child(t)
		if par[1] == "hp":
			hp_txt = t
		else:
			mp_txt = t
		v.add_child(b)
	v.add_child(xp_barra)


func _mapa(info: Dictionary) -> void:
	var borda := Panel.new()
	var s := StyleBoxFlat.new()
	s.bg_color = Color("3d7a2a")
	s.border_color = OURO
	s.set_border_width_all(4)
	s.set_corner_radius_all(84)
	s.shadow_color = Color(0, 0, 0, 0.5)
	s.shadow_size = 8
	borda.add_theme_stylebox_override("panel", s)
	borda.set_anchors_preset(Control.PRESET_TOP_RIGHT)
	borda.position = Vector2(-182, 14)
	borda.size = Vector2(168, 168)
	borda.clip_children = CanvasItem.CLIP_CHILDREN_AND_DRAW
	jogo.add_child(borda)
	mapa = Minimapa.new()
	mapa.info = info
	mapa.set_anchors_preset(Control.PRESET_FULL_RECT)
	mapa.mouse_filter = Control.MOUSE_FILTER_IGNORE
	borda.add_child(mapa)
	var norte := _label("N", cinzel, 13, OURO_CLARO)
	norte.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	norte.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	var ns := PanelContainer.new()
	var nb := _caixa(12, 2)
	nb.set_content_margin_all(0)
	nb.shadow_size = 0
	ns.add_theme_stylebox_override("panel", nb)
	ns.custom_minimum_size = Vector2(24, 24)
	ns.add_child(norte)
	ns.set_anchors_preset(Control.PRESET_TOP_RIGHT)
	jogo.add_child(ns)
	mapa.marcador_norte = ns
	mapa.centro_tela = borda


## (Re)monta a barra com as 4 magias ativas (elemento A, elemento B, linhagem, escudo).
func definir_magias(magias: Array) -> void:
	if barra:
		barra.queue_free()
	slots.clear()
	var p := PanelContainer.new()
	barra = p
	p.add_theme_stylebox_override("panel", _caixa())
	p.set_anchors_preset(Control.PRESET_CENTER_BOTTOM)
	p.grow_horizontal = Control.GROW_DIRECTION_BOTH
	p.grow_vertical = Control.GROW_DIRECTION_BEGIN
	p.offset_left = 0
	p.offset_right = 0
	p.offset_top = -16
	p.offset_bottom = -16
	jogo.add_child(p)
	var h := HBoxContainer.new()
	h.add_theme_constant_override("separation", 10)
	p.add_child(h)
	var cores: Array = []
	for m in magias:
		cores.append((m["cor"] as Color).lerp(Color("2b3a90"), 0.25))
	var redondo := Image.create(64, 64, false, Image.FORMAT_RGBA8)
	redondo.fill(Color(0.02, 0.02, 0.08, 0.72))
	var tex_recarga := ImageTexture.create_from_image(redondo)
	for i in magias.size():
		var s: Dictionary = magias[i]
		var slot := Button.new()
		slot.custom_minimum_size = Vector2(68, 68)
		slot.focus_mode = Control.FOCUS_NONE
		for estado in ["normal", "hover", "pressed", "disabled"]:
			var st := StyleBoxFlat.new()
			st.bg_color = Color(cores[i], 0.28 if estado != "hover" else 0.45).darkened(0.35)
			st.border_color = cores[i].lightened(0.25) if estado != "disabled" else Color(0.4, 0.4, 0.5)
			st.set_border_width_all(2)
			st.set_corner_radius_all(10)
			slot.add_theme_stylebox_override(estado, st)
		var icone := TextureRect.new()
		icone.texture = load("res://assets/vfx/%s_vfx.png" % s["sprite"])
		icone.self_modulate = s.get("tint", Color.WHITE)
		icone.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		icone.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
		icone.set_anchors_preset(Control.PRESET_FULL_RECT)
		icone.offset_left = 2
		icone.offset_top = 2
		icone.offset_right = -2
		icone.offset_bottom = -2
		icone.scale = Vector2.ONE * 1.35
		icone.pivot_offset = Vector2(32, 32)
		icone.mouse_filter = Control.MOUSE_FILTER_IGNORE
		var ic_mat := CanvasItemMaterial.new()
		ic_mat.blend_mode = CanvasItemMaterial.BLEND_MODE_ADD
		icone.material = ic_mat
		slot.add_child(icone)
		var rec := TextureProgressBar.new()
		rec.texture_progress = tex_recarga
		rec.fill_mode = TextureProgressBar.FILL_COUNTER_CLOCKWISE
		rec.nine_patch_stretch = true
		rec.set_anchors_preset(Control.PRESET_FULL_RECT)
		rec.max_value = 1000
		rec.value = 0
		rec.mouse_filter = Control.MOUSE_FILTER_IGNORE
		slot.add_child(rec)
		var tecla := _label(str(i + 1), cinzel, 13, OURO_CLARO)
		tecla.position = Vector2(5, 1)
		slot.add_child(tecla)
		if s.get("bloqueado", false):
			icone.modulate = Color(0.4, 0.4, 0.5, 0.5)
			var tr := _label("Nv %d" % s["nivel"], cinzel, 15, Color("c8c8e0"))
			tr.set_anchors_preset(Control.PRESET_FULL_RECT)
			tr.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
			tr.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
			slot.add_child(tr)
		var custo := _label(str(s["custo"]) if not s.get("bloqueado", false) else "", nunito, 12, Color.WHITE)
		custo.set_anchors_preset(Control.PRESET_BOTTOM_RIGHT)
		custo.position = Vector2(-20, -19)
		slot.add_child(custo)
		var seg := _label("", cinzel, 22, Color.WHITE)
		seg.set_anchors_preset(Control.PRESET_FULL_RECT)
		seg.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		seg.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
		slot.add_child(seg)
		var idx := i
		slot.pressed.connect(func(): magia_clicada.emit(idx))
		slot.tooltip_text = s["nome"]
		if modo_toque:
			slot.mouse_filter = Control.MOUSE_FILTER_IGNORE
		h.add_child(slot)
		slots.append({"botao": slot, "recarga": rec, "seg": seg, "icone": icone})


func _ajuda() -> void:
	var p := PanelContainer.new()
	p.add_theme_stylebox_override("panel", _caixa())
	p.set_anchors_preset(Control.PRESET_BOTTOM_LEFT)
	p.grow_vertical = Control.GROW_DIRECTION_BEGIN
	p.position = Vector2(14, -170)
	jogo.add_child(p)
	ajuda_painel = p
	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", 2)
	p.add_child(v)
	for linha in ["[WASD] andar   [Shift] correr", "[Espaço] pular   [F] esquivar", "[1]–[5] ou clique: magias", "Dois elementos em seguida: fusão", "Arraste: girar câmera · roda: zoom", "[G] grimório   [P] desempenho"]:
		v.add_child(_label(linha, nunito, 14, Color("e8eaff")))


func _tela_inicial() -> void:
	inicio = Control.new()
	inicio.set_anchors_preset(Control.PRESET_FULL_RECT)
	add_child(inicio)
	var fundo := TextureRect.new()
	var gt := GradientTexture2D.new()
	var g := Gradient.new()
	g.set_color(0, Color(0.04, 0.05, 0.16, 0.94))
	g.set_color(1, Color(0.04, 0.05, 0.16, 0.0))
	gt.gradient = g
	gt.fill_from = Vector2(0, 0)
	gt.fill_to = Vector2(0.75, 0)
	fundo.texture = gt
	fundo.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	fundo.stretch_mode = TextureRect.STRETCH_SCALE
	fundo.set_anchors_preset(Control.PRESET_FULL_RECT)
	fundo.mouse_filter = Control.MOUSE_FILTER_IGNORE
	inicio.add_child(fundo)
	var v := VBoxContainer.new()
	v.position = Vector2(70, 36)
	v.add_theme_constant_override("separation", 10)
	inicio.add_child(v)
	v.add_child(_label("ORDEM DOS SETE CÍRCULOS", nunito, 16, OURO))
	v.add_child(_label("RPG Arcano", cinzel, 56, Color("fff3cf")))
	botao_continuar = _botao_redondo("Continuar", 20, Vector2(420, 50))
	botao_continuar.visible = false
	botao_continuar.pressed.connect(func(): continuar.emit())
	v.add_child(botao_continuar)
	v.add_child(_label("Escolha a sua afinidade de origem. As outras despertam com o tempo.", nunito, 20, Color("dfe4ff")))
	var h := HBoxContainer.new()
	h.add_theme_constant_override("separation", 12)
	v.add_child(h)
	for el in Magias.ORDEM_ELEMENTOS:
		var d: Dictionary = Magias.ELEMENTOS[el]
		var c := Button.new()
		c.custom_minimum_size = Vector2(160, 184)
		c.focus_mode = Control.FOCUS_NONE
		var cv := VBoxContainer.new()
		cv.set_anchors_preset(Control.PRESET_FULL_RECT)
		cv.offset_left = 8
		cv.offset_right = -8
		cv.offset_top = 8
		cv.offset_bottom = -6
		cv.add_theme_constant_override("separation", 2)
		cv.mouse_filter = Control.MOUSE_FILTER_IGNORE
		c.add_child(cv)
		var ic := TextureRect.new()
		ic.texture = load("res://assets/vfx/%s_vfx.png" % d["sprite"])
		ic.self_modulate = d["tint"]
		ic.custom_minimum_size = Vector2(0, 58)
		ic.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		ic.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
		ic.mouse_filter = Control.MOUSE_FILTER_IGNORE
		var ic_mat := CanvasItemMaterial.new()
		ic_mat.blend_mode = CanvasItemMaterial.BLEND_MODE_ADD
		ic.material = ic_mat
		cv.add_child(ic)
		var nome := _label(d["elemento"], cinzel, 21, Color("fff3cf"))
		nome.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		cv.add_child(nome)
		var desc := _label(d["desc"], nunito, 14, Color("c8cff5"))
		desc.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		desc.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		desc.custom_minimum_size = Vector2(142, 0)
		cv.add_child(desc)
		var chave: String = el
		c.pressed.connect(func():
			Som.tocar("clique")
			escolher(chave))
		h.add_child(c)
		cartas[el] = c
		c.set_meta("cv", cv)
	lin_titulo = _label("", cinzel, 26, OURO_CLARO)
	v.add_child(lin_titulo)
	lin_desc = _label("", nunito, 16, Color("dfe4ff"))
	lin_desc.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	lin_desc.custom_minimum_size = Vector2(640, 44)
	v.add_child(lin_desc)
	var hb := HBoxContainer.new()
	hb.add_theme_constant_override("separation", 18)
	v.add_child(hb)
	var b := Button.new()
	botao_jogar = b
	b.text = "Começar a jornada"
	b.custom_minimum_size = Vector2(300, 56)
	b.focus_mode = Control.FOCUS_NONE
	b.add_theme_font_override("font", cinzel)
	b.add_theme_font_size_override("font_size", 24)
	b.add_theme_color_override("font_color", Color("1a1030"))
	b.add_theme_color_override("font_disabled_color", Color("d8d2ea"))
	for estado in ["normal", "hover", "pressed", "focus", "disabled"]:
		var st := StyleBoxFlat.new()
		st.bg_color = OURO if estado in ["normal", "focus", "pressed"] else (OURO_CLARO if estado == "hover" else Color("3a3560"))
		st.set_corner_radius_all(28)
		st.border_color = Color("fff3cf")
		st.set_border_width_all(2)
		b.add_theme_stylebox_override(estado, st)
	b.pressed.connect(func():
		Som.tocar("clique")
		jogar.emit())
	hb.add_child(b)
	var dica := _label("Teclado: WASD andar · 1–5 magias · F esquivar · G grimório\nCelular: joystick à esquerda, arraste à direita", nunito, 14, Color("aab3e8"))
	dica.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	hb.add_child(dica)
	_atualizar_escolha()


## Escolhe a afinidade de origem (uma só).
func escolher(el: String) -> void:
	escolhidos = [el]
	_atualizar_escolha()


func mostrar_continuar(texto: String) -> void:
	botao_continuar.text = texto
	botao_continuar.visible = texto != ""


func _atualizar_escolha() -> void:
	for el in cartas:
		var c: Button = cartas[el]
		var d: Dictionary = Magias.ELEMENTOS[el]
		var marcado: bool = el in escolhidos
		for estado in ["normal", "hover", "pressed"]:
			var st := StyleBoxFlat.new()
			var cor: Color = d["cor"]
			st.bg_color = Color(cor.darkened(0.55), 0.9 if marcado else (0.55 if estado == "hover" else 0.4))
			st.border_color = OURO_CLARO if marcado else Color(cor, 0.6)
			st.set_border_width_all(4 if marcado else 2)
			st.set_corner_radius_all(14)
			st.shadow_color = Color(cor, 0.5) if marcado else Color(0, 0, 0, 0.3)
			st.shadow_size = 14 if marcado else 4
			c.add_theme_stylebox_override(estado, st)
	if escolhidos.size() >= 1:
		var e: Dictionary = Magias.ELEMENTOS[escolhidos[0]]
		lin_titulo.text = "Origem: %s · %s" % [e["elemento"], e["nome"]]
		lin_desc.text = "No nível %d desperta a segunda afinidade e a sua Linhagem. No nível %d, a terceira: a Tríade." % [Magias.NIVEL_SEGUNDA, Magias.NIVEL_TERCEIRA]
		botao_jogar.disabled = false
	else:
		lin_titulo.text = "Escolha uma afinidade"
		lin_desc.text = "Fogo, Água, Terra e Ar formam 6 linhagens e 4 tríades. O caminho que você seguir decide qual."
		botao_jogar.disabled = true


static func _de(nome: String) -> String:
	return ("da " if nome in ["Bruma", "Raiz", "Geada", "Duna"] else "do ") + nome


func linhagem_escolhida(L: Dictionary) -> void:
	titulo_lbl.text = ("Linhagem " + _de(L["nome"])).to_upper()


func _botao_redondo(texto: String, tam: int, minimo: Vector2) -> Button:
	var b := Button.new()
	b.pressed.connect(func(): Som.tocar("clique"))
	b.text = texto
	b.custom_minimum_size = minimo
	b.size = minimo
	b.focus_mode = Control.FOCUS_NONE
	b.add_theme_font_override("font", cinzel)
	b.add_theme_font_size_override("font_size", tam)
	b.add_theme_color_override("font_color", OURO_CLARO)
	for estado in ["normal", "hover", "pressed"]:
		var st := _caixa(int(minimo.y / 2), 2)
		st.set_content_margin_all(4)
		st.shadow_size = 4
		if estado == "hover":
			st.bg_color = Color("232a6a")
		elif estado == "pressed":
			st.bg_color = Color("3a3a90")
		b.add_theme_stylebox_override(estado, st)
	return b


# ------------------------------------------------------------ missões
func _painel_missoes() -> void:
	var p := PanelContainer.new()
	var st := _caixa(10, 2)
	st.bg_color = Color(AZUL, 0.78)
	p.add_theme_stylebox_override("panel", st)
	p.set_anchors_preset(Control.PRESET_TOP_RIGHT)
	p.position = Vector2(-292, 196)
	p.custom_minimum_size = Vector2(278, 0)
	p.mouse_filter = Control.MOUSE_FILTER_IGNORE
	jogo.add_child(p)
	painel_missoes = VBoxContainer.new()
	painel_missoes.add_theme_constant_override("separation", 3)
	p.add_child(painel_missoes)


func atualizar_missoes(lista: Array) -> void:
	for c in painel_missoes.get_children():
		c.queue_free()
	_titulos_missao.clear()
	painel_missoes.add_child(_label(titulo_capitulo.to_upper() if titulo_capitulo != "" else "MISSÕES", cinzel, 15, OURO))
	for m in lista:
		var feito: bool = m["feito"]
		var livre: bool = m.get("livre", false)
		var t := _label("", nunito, 13 if livre else 15, Color(0.6, 0.62, 0.7) if feito else (m["cor"] as Color).lightened(0.25))
		t.clip_text = true
		t.custom_minimum_size = Vector2(262, 0)
		painel_missoes.add_child(t)
		_titulos_missao.append([t, m])
		if livre:
			continue  # tarefas livres ocupam uma linha só
		var r := _label("Concluída" if feito else str(m["resumo"]), nunito, 12, Color(0.55, 0.58, 0.7) if feito else Color("dfe4ff"))
		r.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		r.custom_minimum_size = Vector2(262, 0)
		painel_missoes.add_child(r)
	mapa.missoes = lista
	_titular_missoes()


## Título, progresso e a distância até cada missão aberta.
func _titular_missoes() -> void:
	for par in _titulos_missao:
		var m: Dictionary = par[1]
		var txt := ("◇ " if m.get("livre", false) else "• ") + str(m["titulo"])
		if not m["feito"]:
			if m["progresso"] != "":
				txt += "  " + str(m["progresso"])
			var dist := Vector2(m["x"] - mapa.jogador.x, m["z"] - mapa.jogador.z).length()
			if dist > 14.0:
				txt += "  · %d m" % roundi(dist)
		(par[0] as Label).text = txt


func aviso(texto: String, cor := Color.WHITE) -> void:
	aviso_lbl.text = texto
	aviso_lbl.add_theme_color_override("font_outline_color", Color(cor.darkened(0.6), 0.9))
	aviso_lbl.add_theme_color_override("font_color", cor.lightened(0.35))
	_aviso_t = 3.0


# ------------------------------------------------------------ grimório
func _grimorio() -> void:
	grimorio = PanelContainer.new()
	var st := _caixa(16, 3)
	st.bg_color = Color("161029", 0.96)
	st.set_content_margin_all(22)
	grimorio.add_theme_stylebox_override("panel", st)
	grimorio.set_anchors_preset(Control.PRESET_CENTER)
	grimorio.custom_minimum_size = Vector2(860, 560)
	grimorio.position = Vector2(-430, -280)
	grimorio.visible = false
	add_child(grimorio)
	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", 10)
	grimorio.add_child(v)
	var topo := HBoxContainer.new()
	v.add_child(topo)
	var t := _label("Grimório", cinzel, 36, Color("fff3cf"))
	t.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	topo.add_child(t)
	var fechar := _botao_redondo("Fechar", 16, Vector2(110, 40))
	fechar.pressed.connect(func(): grimorio.visible = false)
	topo.add_child(fechar)
	grimorio_txt = RichTextLabel.new()
	grimorio_txt.bbcode_enabled = true
	grimorio_txt.size_flags_vertical = Control.SIZE_EXPAND_FILL
	grimorio_txt.add_theme_font_override("normal_font", nunito)
	grimorio_txt.add_theme_font_override("bold_font", cinzel)
	grimorio_txt.add_theme_font_size_override("normal_font_size", 16)
	grimorio_txt.add_theme_font_size_override("bold_font_size", 20)
	grimorio_txt.add_theme_color_override("default_color", Color("e4e2f4"))
	grimorio_txt.scroll_following = false
	v.add_child(grimorio_txt)


func mostrar_grimorio(bbcode: String, abrir := true) -> void:
	grimorio_txt.text = bbcode
	grimorio.visible = abrir


func _aviso_girar() -> void:
	var r := ColorRect.new()
	r.color = Color(0.03, 0.04, 0.12, 0.95)
	r.set_anchors_preset(Control.PRESET_FULL_RECT)
	r.visible = false
	add_child(r)
	var l := _label("Gire o celular\npara jogar na horizontal", cinzel, 34, Color("fff3cf"))
	l.set_anchors_preset(Control.PRESET_FULL_RECT)
	l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	l.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	r.add_child(l)
	girar_aviso = r


# ------------------------------------------------------------ toque (celular)
## Liga o modo celular: joystick, botão de pulo e magias maiores no canto direito.
func ativar_toque() -> void:
	if modo_toque:
		return
	modo_toque = true
	toque.visible = true
	botao_pulo.visible = true
	botao_esquiva.visible = true
	ajuda_painel.visible = false
	linha_mouse.visible = false
	botao_grimorio.mouse_filter = Control.MOUSE_FILTER_IGNORE
	botao_opcoes.mouse_filter = Control.MOUSE_FILTER_IGNORE
	for s in slots:
		(s["botao"] as Button).mouse_filter = Control.MOUSE_FILTER_IGNORE


## Que botão está sob o dedo: "m0".."m3", "pular", "grimorio" ou "".
func acao_toque(pos: Vector2) -> String:
	if despertar_aberto() or opcoes.visible:
		return "modal"
	if grimorio.visible:
		return "grimorio" if grimorio.get_global_rect().has_point(pos) else "fechar_grimorio"
	for i in slots.size():
		if (slots[i]["botao"] as Button).get_global_rect().grow(6).has_point(pos):
			return "m%d" % i
	if botao_pulo.visible and botao_pulo.get_global_rect().grow(10).has_point(pos):
		return "pular"
	if botao_esquiva.visible and botao_esquiva.get_global_rect().grow(8).has_point(pos):
		return "esquivar"
	if botao_grimorio.get_global_rect().grow(8).has_point(pos):
		return "grimorio"
	if fala.visible and fala.get_global_rect().has_point(pos):
		return "fala"
	if botao_opcoes.get_global_rect().grow(8).has_point(pos):
		return "opcoes"
	return ""


func _posicionar_toque(tela: Vector2) -> void:
	if barra:
		barra.scale = Vector2.ONE * 1.3
		barra.set_anchors_preset(Control.PRESET_TOP_LEFT)
		barra.position = tela - barra.size * 1.3 - Vector2(24, 20)
		botao_pulo.position = Vector2(tela.x - 104 - 30, barra.position.y - 104 - 18)
		# a fala dos mestres cabe no rodapé, entre o joystick e as magias
		fala.set_anchors_preset(Control.PRESET_TOP_LEFT)
		fala.size.x = minf(620.0, barra.position.x - 262.0 - 14.0)
		fala.position = Vector2(262, tela.y - fala.size.y - 20)
		botao_esquiva.position = botao_pulo.position + Vector2(-96 - 18, 8)


# ------------------------------------------------------------ despertar, combo e opções
## Mostra as afinidades que faltam; ao tocar numa, emite `despertar`.
func mostrar_despertar(atuais: Array, nivel: int) -> void:
	if painel_despertar:
		painel_despertar.queue_free()
	_faixa_t = 0.0
	var fundo := ColorRect.new()
	fundo.color = Color(0.02, 0.02, 0.08, 0.72)
	fundo.set_anchors_preset(Control.PRESET_FULL_RECT)
	add_child(fundo)
	painel_despertar = fundo
	var v := VBoxContainer.new()
	v.set_anchors_preset(Control.PRESET_CENTER)
	v.position = Vector2(-380, -250)
	v.custom_minimum_size = Vector2(760, 0)
	v.add_theme_constant_override("separation", 12)
	fundo.add_child(v)
	var t := _label("Despertar · Nível %d" % nivel, cinzel, 40, Color("fff3cf"))
	t.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	v.add_child(t)
	var sub := _label("Uma nova afinidade acorda em você. Escolha qual.", nunito, 19, Color("dfe4ff"))
	sub.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	v.add_child(sub)
	var h := HBoxContainer.new()
	h.alignment = BoxContainer.ALIGNMENT_CENTER
	h.add_theme_constant_override("separation", 14)
	v.add_child(h)
	for el in Magias.ORDEM_ELEMENTOS:
		if el in atuais:
			continue
		var e: Dictionary = Magias.ELEMENTOS[el]
		var res: Dictionary
		var nome_res: String
		if atuais.size() == 1:
			res = Magias.LINHAGENS[Magias.chave_de(atuais[0], el)]
			nome_res = "Linhagem " + _de(res["nome"])
		else:
			res = Magias.TRIADES[Magias.chave_de(atuais[0], atuais[1], el)]
			nome_res = "Tríade: " + str(res["nome"])
		var c := Button.new()
		c.custom_minimum_size = Vector2(230, 300)
		c.focus_mode = Control.FOCUS_NONE
		for estado in ["normal", "hover", "pressed"]:
			var st := StyleBoxFlat.new()
			var cor: Color = e["cor"]
			st.bg_color = Color(cor.darkened(0.6), 0.95 if estado != "normal" else 0.85)
			st.border_color = OURO_CLARO if estado == "hover" else Color(cor, 0.8)
			st.set_border_width_all(3)
			st.set_corner_radius_all(14)
			st.shadow_color = Color(cor, 0.4)
			st.shadow_size = 10
			c.add_theme_stylebox_override(estado, st)
		var cv := VBoxContainer.new()
		cv.set_anchors_preset(Control.PRESET_FULL_RECT)
		cv.offset_left = 10
		cv.offset_right = -10
		cv.offset_top = 10
		cv.offset_bottom = -10
		cv.mouse_filter = Control.MOUSE_FILTER_IGNORE
		c.add_child(cv)
		var ic := TextureRect.new()
		ic.texture = load("res://assets/vfx/%s_vfx.png" % e["sprite"])
		ic.self_modulate = e["tint"]
		ic.custom_minimum_size = Vector2(0, 64)
		ic.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		ic.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
		ic.mouse_filter = Control.MOUSE_FILTER_IGNORE
		var im := CanvasItemMaterial.new()
		im.blend_mode = CanvasItemMaterial.BLEND_MODE_ADD
		ic.material = im
		cv.add_child(ic)
		for par in [[e["elemento"], cinzel, 24, Color("fff3cf")], [nome_res, cinzel, 16, OURO_CLARO], [res["hab"], nunito, 15, (res["cor"] as Color).lightened(0.3)], [res["desc"], nunito, 13, Color("c8cff5")]]:
			var l := _label(par[0], par[1], par[2], par[3])
			l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
			l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
			l.custom_minimum_size = Vector2(205, 0)
			cv.add_child(l)
		var chave: String = el
		c.pressed.connect(func():
			Som.tocar("clique")
			painel_despertar.queue_free()
			painel_despertar = null
			despertar.emit(chave))
		h.add_child(c)


func fechar_despertar() -> void:
	if despertar_aberto():
		painel_despertar.queue_free()
	painel_despertar = null


func despertar_aberto() -> bool:
	return painel_despertar != null and is_instance_valid(painel_despertar)


func mostrar_combo(n: int) -> void:
	if n < 3:
		return
	combo_lbl.text = "Combo ×%d" % n
	combo_lbl.add_theme_font_size_override("font_size", 26 + mini(n, 20))
	_combo_t = 2.2


func _combo() -> void:
	combo_lbl = _label("", cinzel, 28, OURO_CLARO)
	combo_lbl.set_anchors_preset(Control.PRESET_CENTER_RIGHT)
	combo_lbl.position = Vector2(-330, 30)
	combo_lbl.size = Vector2(300, 50)
	combo_lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	combo_lbl.add_theme_constant_override("outline_size", 8)
	combo_lbl.add_theme_color_override("font_outline_color", Color("5a2a00"))
	combo_lbl.modulate.a = 0
	jogo.add_child(combo_lbl)


func _opcoes() -> void:
	botao_opcoes = _botao_redondo("Opções", 15, Vector2(100, 40))
	botao_opcoes.set_anchors_preset(Control.PRESET_TOP_RIGHT)
	botao_opcoes.position = Vector2(-420, 18)
	botao_opcoes.pressed.connect(func(): opcoes.visible = not opcoes.visible)
	jogo.add_child(botao_opcoes)
	opcoes = PanelContainer.new()
	var st := _caixa(14, 3)
	st.bg_color = Color("161029", 0.96)
	st.set_content_margin_all(20)
	opcoes.add_theme_stylebox_override("panel", st)
	opcoes.set_anchors_preset(Control.PRESET_CENTER)
	opcoes.custom_minimum_size = Vector2(520, 0)
	opcoes.position = Vector2(-260, -230)
	opcoes.visible = false
	add_child(opcoes)
	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", 14)
	opcoes.add_child(v)
	v.add_child(_label("Opções", cinzel, 32, Color("fff3cf")))
	linha_toque = _sensibilidade(v, "Câmera no toque (dedo)", func(x: float): toque_mudou.emit(x))
	linha_mouse = _sensibilidade(v, "Câmera no mouse", func(x: float): sensibilidade_mudou.emit(x))
	v.add_child(_label("Menor = gira mais devagar. Vale na hora e fica salvo.", nunito, 14, Color("aab3e8")))
	vol_musica = _volume(v, "Música")
	vol_efeitos = _volume(v, "Efeitos")
	var hb := HBoxContainer.new()
	hb.add_theme_constant_override("separation", 12)
	v.add_child(hb)
	var fechar := _botao_redondo("Fechar", 16, Vector2(120, 44))
	fechar.pressed.connect(func(): opcoes.visible = false)
	hb.add_child(fechar)
	var apagar := _botao_redondo("Apagar progresso salvo", 14, Vector2(240, 44))
	apagar.pressed.connect(func():
		apagar_progresso.emit()
		apagar.text = "Progresso apagado")
	hb.add_child(apagar)


func _sensibilidade(pai: Control, texto: String, mudou: Callable) -> VBoxContainer:
	var cx := VBoxContainer.new()
	pai.add_child(cx)
	var h := HBoxContainer.new()
	cx.add_child(h)
	var l := _label(texto, nunito, 18, Color("dfe4ff"))
	l.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	h.add_child(l)
	var valor := _label("1,0", cinzel, 18, OURO_CLARO)
	h.add_child(valor)
	var s := HSlider.new()
	s.min_value = 0.3
	s.max_value = 2.5
	s.step = 0.1
	s.value = 1.0
	s.custom_minimum_size = Vector2(0, 40)
	s.focus_mode = Control.FOCUS_NONE
	_estilo_slider(s)
	s.value_changed.connect(func(x: float):
		valor.text = ("%.1f" % x).replace(".", ",")
		mudou.call(x))
	cx.add_child(s)
	cx.set_meta("slider", s)
	cx.set_meta("valor", valor)
	return cx


func _estilo_slider(s: HSlider) -> void:
	for par in [["slider", Color("3a3560")], ["grabber_area", OURO], ["grabber_area_highlight", OURO_CLARO]]:
		var st := StyleBoxFlat.new()
		st.bg_color = par[1]
		st.set_corner_radius_all(6)
		st.content_margin_top = 6
		st.content_margin_bottom = 6
		s.add_theme_stylebox_override(par[0], st)
	# bolinha grande, fácil de pegar com o dedo
	var img := Image.create(34, 34, false, Image.FORMAT_RGBA8)
	for y in 34:
		for x in 34:
			var d := Vector2(x - 16.5, y - 16.5).length()
			img.set_pixel(x, y, Color(Color("fff3cf") if d < 12.0 else Color("8a5a10"), clampf(16.0 - d, 0.0, 1.0)))
	var tx := ImageTexture.create_from_image(img)
	for n in ["grabber", "grabber_highlight", "grabber_disabled"]:
		s.add_theme_icon_override(n, tx)


func _volume(pai: Control, texto: String) -> HSlider:
	var h := HBoxContainer.new()
	h.add_theme_constant_override("separation", 16)
	pai.add_child(h)
	var l := _label(texto, nunito, 18, Color("dfe4ff"))
	l.custom_minimum_size = Vector2(90, 0)
	h.add_child(l)
	var s := HSlider.new()
	s.max_value = 1.0
	s.step = 0.05
	s.custom_minimum_size = Vector2(0, 40)
	s.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	s.focus_mode = Control.FOCUS_NONE
	_estilo_slider(s)
	s.value_changed.connect(func(_x: float):
		volume_mudou.emit(vol_musica.value, vol_efeitos.value)
		if s == vol_efeitos:
			Som.tocar("essencia"))
	h.add_child(s)
	return s


func definir_volumes(musica: float, efeitos: float) -> void:
	vol_musica.set_value_no_signal(musica)
	vol_efeitos.set_value_no_signal(efeitos)


# ------------------------------------------------------------ fala dos mestres
func _fala() -> void:
	fala = PanelContainer.new()
	var st := _caixa(14, 2)
	st.bg_color = Color("161029", 0.93)
	st.set_content_margin_all(10)
	fala.add_theme_stylebox_override("panel", st)
	fala.set_anchors_preset(Control.PRESET_CENTER_TOP)
	fala.offset_left = -290
	fala.offset_right = 290
	fala.offset_top = 150
	fala.mouse_filter = Control.MOUSE_FILTER_IGNORE
	fala.visible = false
	jogo.add_child(fala)
	var h := HBoxContainer.new()
	h.add_theme_constant_override("separation", 14)
	h.mouse_filter = Control.MOUSE_FILTER_IGNORE
	fala.add_child(h)
	fala_rosto = TextureRect.new()
	fala_rosto.custom_minimum_size = Vector2(92, 92)
	fala_rosto.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	fala_rosto.mouse_filter = Control.MOUSE_FILTER_IGNORE
	h.add_child(fala_rosto)
	var v := VBoxContainer.new()
	v.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	v.mouse_filter = Control.MOUSE_FILTER_IGNORE
	h.add_child(v)
	fala_nome = _label("", cinzel, 17, OURO_CLARO)
	fala_texto = _label("", nunito, 17, Color("eeeaff"))
	fala_texto.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	fala_texto.custom_minimum_size = Vector2(200, 62)
	v.add_child(fala_nome)
	v.add_child(fala_texto)


## Um mestre da Ordem fala com o mago (não interrompe o jogo; tocar na caixa passa adiante).
func falar(retrato: String, nome: String, cor: Color, falas: Array) -> void:
	_falas = []
	for f in falas:
		_falas.append([retrato, nome, cor, f])
	_fala_t = 0.0


func passar_fala() -> void:
	_fala_t = 0.0


func _atualizar_fala(dt: float) -> void:
	if (_falas.is_empty() and not fala.visible) or despertar_aberto():
		return
	_fala_t -= dt
	if _faixa_t > 0 and not fala.visible:
		return  # espera o título do capítulo sair da tela
	if _fala_t <= 0:
		if _falas.is_empty():
			fala.visible = false
			return
		var f: Array = _falas.pop_front()
		fala_rosto.texture = load("res://assets/kit/retrato_%s.png" % f[0])
		fala_nome.text = f[1]
		fala_nome.add_theme_color_override("font_color", (f[2] as Color).lightened(0.3))
		fala_texto.text = f[3]
		fala_texto.visible_ratio = 0.0
		_fala_t = 2.8 + str(f[3]).length() * 0.05
		fala.visible = true
	fala_texto.visible_ratio = minf(1.0, fala_texto.visible_ratio + dt * 55.0 / maxf(1.0, fala_texto.text.length()))


# ------------------------------------------------------------ chefe
func _chefe() -> void:
	chefe = VBoxContainer.new()
	chefe.set_anchors_preset(Control.PRESET_CENTER_TOP)
	chefe.offset_left = -200
	chefe.offset_right = 200
	chefe.offset_top = 10
	chefe.add_theme_constant_override("separation", 2)
	chefe.mouse_filter = Control.MOUSE_FILTER_IGNORE
	chefe.visible = false
	jogo.add_child(chefe)
	chefe_nome = _label("", cinzel, 21, Color("fff3cf"))
	chefe_barra = _barra(Color("9a5cf0"), Color("d8c0ff"), 16)
	chefe_barra.max_value = 1.0
	chefe_barra.step = 0.001
	chefe_dica = _label("", nunito, 15, Color("fff3cf"))
	chefe_nome.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	chefe_dica.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	for l in [chefe_nome, chefe_dica]:
		l.add_theme_constant_override("outline_size", 9)
		l.add_theme_color_override("font_outline_color", Color(AZUL, 0.95))
	for c in [chefe_nome, chefe_barra, chefe_dica]:
		chefe.add_child(c)


func mostrar_chefe(nome: String, vida: float, cor: Color, dica: String, dt: float) -> void:
	if not chefe.visible:
		chefe.visible = true
		chefe_barra.value = vida
		Som.tocar("guardiao_ruge", 0.0, 0.0)
	chefe_nome.text = nome
	chefe_dica.text = dica
	chefe_barra.value = lerpf(chefe_barra.value, vida, 1.0 - exp(-8.0 * dt))
	(chefe_barra.get_theme_stylebox("fill") as StyleBoxFlat).bg_color = cor


func esconder_chefe() -> void:
	chefe.visible = false


func definir_sensibilidade(mouse: float, dedo: float) -> void:
	for par in [[linha_mouse, mouse], [linha_toque, dedo]]:
		(par[0].get_meta("slider") as HSlider).set_value_no_signal(par[1])
		(par[0].get_meta("valor") as Label).text = ("%.1f" % par[1]).replace(".", ",")


# ------------------------------------------------------------ estado
func comecar() -> void:
	var tw := create_tween()
	tw.tween_property(inicio, "modulate:a", 0.0, 0.5)
	tw.tween_callback(inicio.hide)
	jogo.visible = true
	jogo.modulate.a = 0
	create_tween().tween_property(jogo, "modulate:a", 1.0, 0.6)


func atualizar(j: Jogador, magias: Array, yaw_camera: float, dt: float) -> void:
	hp_barra.value = j.hp
	hp_txt.text = "%d / 100" % roundi(j.hp)
	mp_barra.value = j.mp
	mp_txt.text = "%d / 100" % floori(j.mp)
	xp_barra.value = 100.0 * j.xp / j.xp_necessario()
	nivel_txt.text = "Nv\n%d" % j.nivel
	for i in mini(slots.size(), magias.size()):
		if magias[i].get("bloqueado", false):
			continue
		var s: Dictionary = slots[i]
		var cd: float = magias[i]["cd"]
		(s["recarga"] as TextureProgressBar).value = 1000.0 * j.recargas[i] / cd
		(s["seg"] as Label).text = str(ceili(j.recargas[i])) if j.recargas[i] > 0.95 else ""
		(s["icone"] as TextureRect).modulate = Color(1, 1, 1, 1) if j.mp >= magias[i]["custo"] else Color(0.5, 0.5, 0.6, 0.6)
	mapa.jogador = j.global_position
	mapa.yaw_jogador = j.yaw
	mapa.yaw_camera = yaw_camera
	mapa.queue_redraw()
	_titular_t -= dt
	if _titular_t <= 0:
		_titular_t = 0.4
		_titular_missoes()
	_nome_t -= dt
	nome_magia.modulate.a = clampf(_nome_t * 3, 0, 1)
	_faixa_t -= dt
	if not _derrota:
		faixa_caixa.modulate.a = clampf(_faixa_t * 2.5, 0, 1)
	_atualizar_fala(dt)
	_aviso_t -= dt
	aviso_lbl.modulate.a = clampf(_aviso_t * 1.5, 0, 1)
	_combo_t -= dt
	combo_lbl.modulate.a = clampf(_combo_t * 2.0, 0, 1)
	var tela := get_viewport().get_visible_rect().size
	girar_aviso.visible = modo_toque and tela.y > tela.x * 1.05
	if modo_toque:
		_posicionar_toque(tela)
	_dano = maxf(0, _dano - dt * 2)
	var vm := vinheta.material as ShaderMaterial
	if _derrota:
		vm.set_shader_parameter("cor", Color(0.16, 0, 0.08))
		vm.set_shader_parameter("forca", 0.85)
	else:
		vm.set_shader_parameter("cor", Color(0.8, 0, 0))
		vm.set_shader_parameter("forca", _dano)
	if desempenho.visible:
		desempenho.text = "%d fps · %d draw calls · %dk tri" % [Engine.get_frames_per_second(), RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_DRAW_CALLS_IN_FRAME), RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_PRIMITIVES_IN_FRAME) / 1000]


func mostrar_magia(s: Dictionary, i: int) -> void:
	nome_magia.text = s["nome"]
	nome_magia.add_theme_color_override("font_outline_color", Color(s["cor"], 0.8))
	nome_magia.add_theme_constant_override("outline_size", 8)
	_nome_t = 0.7
	var icone: TextureRect = slots[i]["icone"]
	var tw := create_tween()
	tw.tween_property(icone, "scale", Vector2.ONE * 1.6, 0.08)
	tw.tween_property(icone, "scale", Vector2.ONE * 1.35, 0.18)


func anunciar(sub: String, titulo: String, segundos: float) -> void:
	faixa_sub.text = sub
	faixa.text = titulo
	_faixa_t = segundos


func ferido() -> void:
	_dano = 1.0


func derrota(on: bool) -> void:
	_derrota = on
	if on:
		faixa_sub.text = "Você foi derrotado"
		faixa.text = "Retornando à praça…"
		faixa_caixa.modulate.a = 1
	else:
		faixa_caixa.modulate.a = 0


func alternar_desempenho() -> void:
	desempenho.visible = not desempenho.visible
