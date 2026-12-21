class_name Hud
extends CanvasLayer
## Interface do jogo montada em código: retrato com nível, vida/mana/experiência, minimapa circular,
## barra de 4 magias com recarga, ajuda, nome da magia, faixa central, vinheta de dano e tela inicial.

signal jogar
signal magia_clicada(i: int)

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


func montar(info: Dictionary, magias: Array) -> void:
	cinzel = load("res://assets/fontes/Cinzel.ttf")
	nunito = load("res://assets/fontes/Nunito.ttf")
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
	_barra_magias(magias)
	_ajuda()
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
	# retrato: recorte dos olhos do mago num círculo dourado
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
	var at := AtlasTexture.new()
	at.atlas = load("res://assets/texturas/rosto_piscando.png")
	at.region = Rect2(330, 330, 360, 360)  # olhos/nariz (lado frontal da textura do rosto)
	rosto.texture = at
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
	v.add_child(_label("APRENDIZ ARCANO", cinzel, 18, Color.WHITE))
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


func _barra_magias(magias: Array) -> void:
	var p := PanelContainer.new()
	p.add_theme_stylebox_override("panel", _caixa())
	p.set_anchors_preset(Control.PRESET_CENTER_BOTTOM)
	p.grow_horizontal = Control.GROW_DIRECTION_BOTH
	p.grow_vertical = Control.GROW_DIRECTION_BEGIN
	p.position = Vector2(-170, -104)
	jogo.add_child(p)
	var h := HBoxContainer.new()
	h.add_theme_constant_override("separation", 10)
	p.add_child(h)
	var cores := [Color("2b6fe0"), Color("e0602b"), Color("2bc0d8"), Color("9a6ff0")]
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
		var custo := _label(str(s["custo"]), nunito, 12, Color.WHITE)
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
		h.add_child(slot)
		slots.append({"botao": slot, "recarga": rec, "seg": seg, "icone": icone})


func _ajuda() -> void:
	var p := PanelContainer.new()
	p.add_theme_stylebox_override("panel", _caixa())
	p.set_anchors_preset(Control.PRESET_BOTTOM_LEFT)
	p.grow_vertical = Control.GROW_DIRECTION_BEGIN
	p.position = Vector2(14, -150)
	jogo.add_child(p)
	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", 2)
	p.add_child(v)
	for linha in ["[WASD] andar   [Shift] correr", "[Espaço] pular", "[1]–[4] ou clique: magias", "Arraste: girar câmera · roda: zoom", "[P] desempenho"]:
		v.add_child(_label(linha, nunito, 14, Color("e8eaff")))


func _tela_inicial() -> void:
	inicio = Control.new()
	inicio.set_anchors_preset(Control.PRESET_FULL_RECT)
	add_child(inicio)
	var fundo := TextureRect.new()
	var gt := GradientTexture2D.new()
	var g := Gradient.new()
	g.set_color(0, Color(0.04, 0.05, 0.16, 0.92))
	g.set_color(1, Color(0.04, 0.05, 0.16, 0.0))
	gt.gradient = g
	gt.fill_from = Vector2(0, 0)
	gt.fill_to = Vector2(0.62, 0)
	fundo.texture = gt
	fundo.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	fundo.stretch_mode = TextureRect.STRETCH_SCALE
	fundo.set_anchors_preset(Control.PRESET_FULL_RECT)
	fundo.mouse_filter = Control.MOUSE_FILTER_IGNORE
	inicio.add_child(fundo)
	var v := VBoxContainer.new()
	v.position = Vector2(80, 150)
	v.add_theme_constant_override("separation", 14)
	inicio.add_child(v)
	v.add_child(_label("✦ VERSÃO GODOT", nunito, 16, OURO))
	v.add_child(_label("RPG Arcano", cinzel, 64, Color("fff3cf")))
	v.add_child(_label("Aprendiz de mago na vila do castelo.\nTreine as quatro magias nos bonecos da arena.", nunito, 20, Color("dfe4ff")))
	var b := Button.new()
	b.text = "Jogar"
	b.custom_minimum_size = Vector2(220, 56)
	b.add_theme_font_override("font", cinzel)
	b.add_theme_font_size_override("font_size", 24)
	b.add_theme_color_override("font_color", Color("1a1030"))
	for estado in ["normal", "hover", "pressed", "focus"]:
		var st := StyleBoxFlat.new()
		st.bg_color = OURO if estado != "hover" else OURO_CLARO
		st.set_corner_radius_all(28)
		st.border_color = Color("fff3cf")
		st.set_border_width_all(2)
		b.add_theme_stylebox_override(estado, st)
	b.pressed.connect(func(): jogar.emit())
	v.add_child(b)
	v.add_child(_label("Enter também começa · WASD andar · Shift correr · Espaço pular · 1–4 magias", nunito, 15, Color("aab3e8")))
	b.grab_focus.call_deferred()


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
	for i in slots.size():
		var s: Dictionary = slots[i]
		var cd: float = magias[i]["cd"]
		(s["recarga"] as TextureProgressBar).value = 1000.0 * j.recargas[i] / cd
		(s["seg"] as Label).text = str(ceili(j.recargas[i])) if j.recargas[i] > 0.95 else ""
		(s["icone"] as TextureRect).modulate = Color(1, 1, 1, 1) if j.mp >= magias[i]["custo"] else Color(0.5, 0.5, 0.6, 0.6)
	mapa.jogador = j.global_position
	mapa.yaw_jogador = j.yaw
	mapa.yaw_camera = yaw_camera
	mapa.queue_redraw()
	_nome_t -= dt
	nome_magia.modulate.a = clampf(_nome_t * 3, 0, 1)
	_faixa_t -= dt
	if not _derrota:
		faixa_caixa.modulate.a = clampf(_faixa_t * 2.5, 0, 1)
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
