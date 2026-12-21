# HUD: vida, ouro, retratos (toque para trocar), falas, avisos, menus e controles de toque multitoque.
extends CanvasLayer

var main: Node
var root: Control
var hp_bar: Control
var gold_label: Label
var portraits := []
var dialog_panel: PanelContainer
var dialog_label: Label
var dialog_text := ""
var toast_label: Label
var toast_t := 0.0
var menu: PanelContainer
var menu_box: VBoxContainer
var touch_layer: Control
var pause_btn: Button
# Toque: índice do dedo -> papel ("joy", "attack", "skill", "dodge")
var touches := {}
var joy_origin := Vector2.ZERO
var joy_pos := Vector2.ZERO
const JOY_R := 70.0

func _ready() -> void:
	layer = 10
	process_mode = Node.PROCESS_MODE_ALWAYS
	root = Control.new()
	root.set_anchors_preset(Control.PRESET_FULL_RECT)
	root.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(root)
	_build_top()
	_build_dialog()
	touch_layer = Control.new()
	touch_layer.set_anchors_preset(Control.PRESET_FULL_RECT)
	touch_layer.mouse_filter = Control.MOUSE_FILTER_IGNORE
	touch_layer.draw.connect(_draw_touch)
	root.add_child(touch_layer)
	toast_label = _label("", 20, Color.WHITE)
	toast_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	toast_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	root.add_child(toast_label)
	_build_menu()
	main.player.hp_changed.connect(refresh)
	main.player.hero_changed.connect(refresh)
	# Controles de toque só aparecem em aparelho de toque (ou no primeiro toque na tela).
	set_touch(OS.has_feature("web_android") or OS.has_feature("web_ios") or OS.has_feature("mobile"))
	refresh()
	if Game.has_meta("autostart"):
		Game.remove_meta("autostart")
		_close_menu()
		main.start_game(false)
	else:
		title_menu()

func _label(t: String, size: int, col: Color) -> Label:
	var l := Label.new()
	l.text = t
	l.add_theme_font_size_override("font_size", size)
	l.add_theme_color_override("font_color", col)
	l.add_theme_color_override("font_outline_color", Color("0c1a2c"))
	l.add_theme_constant_override("outline_size", 7)
	l.mouse_filter = Control.MOUSE_FILTER_IGNORE
	return l

func _panel_style(alpha := 0.86) -> StyleBoxFlat:
	var s := StyleBoxFlat.new()
	s.bg_color = Color(0.05, 0.12, 0.21, alpha)
	s.set_corner_radius_all(14)
	s.set_border_width_all(2)
	s.border_color = Color(1, 0.88, 0.55, 0.55)
	s.content_margin_left = 14
	s.content_margin_right = 14
	s.content_margin_top = 8
	s.content_margin_bottom = 8
	return s

func _build_top() -> void:
	var p := PanelContainer.new()
	p.add_theme_stylebox_override("panel", _panel_style())
	p.position = Vector2(10, 10)
	p.mouse_filter = Control.MOUSE_FILTER_IGNORE
	root.add_child(p)
	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", 0)
	p.add_child(v)
	v.add_child(_label(main.level.data.get("name", ""), 14, Color("ffd98a")))
	# Corações desenhados (a fonte da web não tem o caractere ♥).
	hp_bar = Control.new()
	hp_bar.custom_minimum_size = Vector2(Player.MAX_HP * 19, 22)
	hp_bar.mouse_filter = Control.MOUSE_FILTER_IGNORE
	hp_bar.draw.connect(_draw_hearts)
	v.add_child(hp_bar)
	gold_label = _label("", 15, Color("ffe27a"))
	v.add_child(gold_label)
	for i in 3:
		var b := Button.new()
		b.focus_mode = Control.FOCUS_NONE
		var a := AtlasTexture.new()
		a.atlas = Sheets.tex("heroes")
		a.region = Rect2(29, i * 8 * 176, 118, 118)
		b.icon = a
		b.expand_icon = true
		b.custom_minimum_size = Vector2(64, 64)
		b.add_theme_stylebox_override("normal", _panel_style(0.7))
		b.add_theme_stylebox_override("hover", _panel_style(0.8))
		b.add_theme_stylebox_override("pressed", _panel_style(0.9))
		b.pressed.connect(func(): main.player.switch_to(i))
		root.add_child(b)
		portraits.append(b)
	pause_btn = Button.new()
	pause_btn.text = "II"
	pause_btn.focus_mode = Control.FOCUS_NONE
	pause_btn.custom_minimum_size = Vector2(52, 52)
	pause_btn.add_theme_font_size_override("font_size", 20)
	pause_btn.add_theme_stylebox_override("normal", _panel_style(0.7))
	pause_btn.pressed.connect(pause_menu)
	root.add_child(pause_btn)

func _build_dialog() -> void:
	dialog_panel = PanelContainer.new()
	dialog_panel.add_theme_stylebox_override("panel", _panel_style(0.9))
	dialog_panel.mouse_filter = Control.MOUSE_FILTER_IGNORE
	dialog_panel.visible = false
	root.add_child(dialog_panel)
	dialog_label = _label("", 17, Color.WHITE)
	dialog_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	dialog_panel.add_child(dialog_label)

func _process(delta: float) -> void:
	var vp := root.get_viewport_rect().size
	# Retratos no canto superior direito
	for i in 3:
		var b: Button = portraits[i]
		b.position = Vector2(vp.x - 10 - (3 - i) * 72, 10)
		var on: bool = main.player.hero == i
		b.modulate = Color(1, 1, 1, 1) if on else Color(0.7, 0.7, 0.75, 0.85)
		b.scale = Vector2(1.12, 1.12) if on else Vector2.ONE
		var sb := b.get_theme_stylebox("normal") as StyleBoxFlat
		sb.border_color = Game.HERO_COLORS[i] if on else Color(1, 0.88, 0.55, 0.35)
		sb.set_border_width_all(4 if on else 2)
		if main.echoes.has(i):
			b.modulate = Color(0.6, 0.85, 1, 0.7)
	pause_btn.position = Vector2(vp.x - 10 - 3 * 72 - 62, 16)
	var w: float = min(620.0, vp.x - 30)
	dialog_panel.size = Vector2(w, 0)
	dialog_panel.position = Vector2((vp.x - w) / 2, 96 if vp.x < 820 else 14 + (0 if vp.x > 1100 else 84))
	if vp.x >= 1100:
		dialog_panel.position.x = (vp.x - w) / 2
	toast_t -= delta
	toast_label.visible = toast_t > 0
	toast_label.size = Vector2(min(640.0, vp.x - 40), 0)
	toast_label.position = Vector2((vp.x - toast_label.size.x) / 2, vp.y * 0.30)
	if touch_layer.visible:
		touch_layer.queue_redraw()
	_update_touch_player()

func refresh() -> void:
	var p: Player = main.player
	hp_bar.queue_redraw()
	gold_label.text = "%d ouro" % Game.save.gold

func set_dialog(t: String) -> void:
	if t == dialog_text:
		return
	dialog_text = t
	dialog_label.text = t
	dialog_panel.visible = t != ""

func toast(t: String) -> void:
	toast_label.text = t
	toast_t = 3.6

# --- Menus ---
func _open_menu(title: String, sub: String) -> void:
	main.paused_game = true
	for c in menu_box.get_children():
		c.queue_free()
	var t := _label(title, 30, Color("ffe08a"))
	t.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	menu_box.add_child(t)
	if sub != "":
		var s := _label(sub, 16, Color("d8e6ff"))
		s.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		s.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		s.custom_minimum_size = Vector2(380, 0)
		menu_box.add_child(s)
	menu.visible = true

func _btn(text: String, cb: Callable) -> Button:
	var b := Button.new()
	b.text = text
	b.custom_minimum_size = Vector2(320, 54)
	b.add_theme_font_size_override("font_size", 19)
	var n := _panel_style(0.95)
	n.bg_color = Color("1c4b6e")
	b.add_theme_stylebox_override("normal", n)
	var h := n.duplicate()
	h.bg_color = Color("2a6a96")
	b.add_theme_stylebox_override("hover", h)
	b.add_theme_stylebox_override("focus", h)
	b.add_theme_stylebox_override("pressed", h)
	b.pressed.connect(cb)
	menu_box.add_child(b)
	return b

func _build_menu() -> void:
	menu = PanelContainer.new()
	menu.add_theme_stylebox_override("panel", _panel_style(0.94))
	menu.set_anchors_preset(Control.PRESET_CENTER)
	root.add_child(menu)
	menu_box = VBoxContainer.new()
	menu_box.add_theme_constant_override("separation", 10)
	menu.add_child(menu_box)
	menu.visible = false

func _close_menu() -> void:
	menu.visible = false

func _center_menu() -> void:
	await get_tree().process_frame
	var vp := root.get_viewport_rect().size
	menu.reset_size()
	menu.position = (vp - menu.size) / 2

func title_menu() -> void:
	_open_menu("Elemental Echo", "Versão 2 · demo de Alvorada\nAqua, Faísca e Vento contra o Lobo da Geada.")
	var has_save: bool = Game.save.checkpoint != "" or Game.save.doors.size() > 0
	var first := _btn("Continuar" if has_save else "Jogar", func(): _close_menu(); main.start_game(false))
	if has_save:
		_btn("Novo jogo", func(): main.start_game(true))
	_btn("Controles", controls_menu.bind(title_menu))
	first.grab_focus()
	_center_menu()

func pause_menu() -> void:
	if menu.visible or main.won and main.paused_game:
		return
	_open_menu("Pausa", "")
	var first := _btn("Continuar", func(): _close_menu(); main.paused_game = false)
	_btn("Música: %s" % ("ligada" if Game.music_on else "desligada"), func(): Game.music_on = not Game.music_on; Game.write_save(); pause_menu_refresh())
	_btn("Som: %s" % ("ligado" if Game.sound_on else "desligado"), func(): Game.sound_on = not Game.sound_on; Game.write_save(); pause_menu_refresh())
	_btn("Controles", controls_menu.bind(pause_menu))
	_btn("Voltar ao início", func(): get_tree().reload_current_scene())
	first.grab_focus()
	_center_menu()

func pause_menu_refresh() -> void:
	menu.visible = false
	pause_menu()

func controls_menu(back: Callable) -> void:
	var t := "Toque: arraste na metade esquerda para andar. o botão da espada ataca (3 toques seguidos = finalizador; segure e solte = golpe carregado). a estrela usa o dom do herói. a seta dupla esquiva. Toque nos retratos para trocar.\n\n" if Game.touch_mode else ""
	t += "Teclado e mouse: WASD anda, o mouse mira. Clique ou Espaço ataca (3 seguidos = finalizador; segure e solte = carregado). E usa o dom, Shift ou botão direito esquiva, 1/2/3 ou Q trocam de herói, Esc pausa.\n\nControle: analógico esquerdo anda, direito mira. A ataca, X usa o dom, B esquiva, LB/RB trocam.\n\nDons: Aqua anda sobre a água e desliza (Maré). Faísca salta abismos curtos. Vento plana sobre abismos longos.\n\nEcos: troque de herói em cima de um selo da cor dele e ele fica lá como eco."
	_open_menu("Controles", t)
	_btn("Voltar", func(): back.call())
	_center_menu()

func victory() -> void:
	var m := int(main.play_time) / 60
	_open_menu("Demo concluída!", "O Lobo da Geada foi derrotado e Alvorada está livre.\nTempo: %d min · Ouro: %d\n\nObrigado por testar a v2!" % [m, Game.save.gold])
	_btn("Continuar explorando", func(): _close_menu(); main.paused_game = false)
	_btn("Novo jogo", func(): main.start_game(true))
	_center_menu()

func _unhandled_input(e: InputEvent) -> void:
	if e.is_action_pressed("pause"):
		if menu.visible and not main.paused_game:
			return
		if menu.visible:
			_close_menu()
			main.paused_game = false
		else:
			pause_menu()

# --- Toque ---
func set_touch(on: bool) -> void:
	if on == Game.touch_mode:
		touch_layer.visible = on
		return
	Game.touch_mode = on
	touch_layer.visible = on
	# Evita que o toque emulado como mouse dispare golpes.
	for a in ["attack", "dodge"]:
		for ev in InputMap.action_get_events(a):
			if ev is InputEventMouseButton and on:
				InputMap.action_erase_event(a, ev)
	if not on:
		for pair in [["attack", MOUSE_BUTTON_LEFT], ["dodge", MOUSE_BUTTON_RIGHT]]:
			var has := false
			for ev in InputMap.action_get_events(pair[0]):
				has = has or ev is InputEventMouseButton
			if not has:
				var m := InputEventMouseButton.new()
				m.button_index = pair[1]
				InputMap.action_add_event(pair[0], m)

func _buttons() -> Dictionary:
	var vp := root.get_viewport_rect().size
	var base := Vector2(vp.x - 100, vp.y - 130)
	return {"attack": [base, 62.0, "⚔"], "dodge": [base + Vector2(-140, 40), 44.0, "»"], "skill": [base + Vector2(-20, -140), 46.0, "✦"]}

func _input(e: InputEvent) -> void:
	if e is InputEventScreenTouch and not Game.touch_mode:
		set_touch(true)
	elif Game.touch_mode and e.is_pressed() and (e is InputEventKey or e is InputEventJoypadButton):
		set_touch(false)
	if not Game.touch_mode or menu.visible:
		return
	var p: Player = main.player
	if e is InputEventScreenTouch:
		var pos: Vector2 = root.get_global_transform_with_canvas().affine_inverse() * e.position
		if e.pressed:
			var role := ""
			var btns := _buttons()
			for k in btns:
				if pos.distance_to(btns[k][0]) < btns[k][1] + 14:
					role = k
			var vp := root.get_viewport_rect().size
			if role == "" and pos.x < vp.x * 0.5 and pos.y > 90:
				role = "joy"
				joy_origin = pos
				joy_pos = pos
			if role != "":
				touches[e.index] = role
				match role:
					"attack": p.attack_press()
					"skill": p.use_skill()
					"dodge": p.dodge()
				get_viewport().set_input_as_handled()
		else:
			var r: String = touches.get(e.index, "")
			touches.erase(e.index)
			if r == "attack":
				p.attack_release()
			if r == "joy":
				p.touch_joy = Vector2.ZERO
	elif e is InputEventScreenDrag and touches.get(e.index, "") == "joy":
		joy_pos = root.get_global_transform_with_canvas().affine_inverse() * e.position

func _update_touch_player() -> void:
	if not touches.values().has("joy"):
		return
	var v := (joy_pos - joy_origin) / JOY_R
	main.player.touch_joy = v.limit_length(1.0)

static func heart_points(c: Vector2, r: float) -> PackedVector2Array:
	var pts := PackedVector2Array()
	for i in 24:
		var t := TAU * i / 24.0
		var x := 16.0 * pow(sin(t), 3)
		var y := -(13.0 * cos(t) - 5.0 * cos(2 * t) - 2.0 * cos(3 * t) - cos(4 * t))
		pts.append(c + Vector2(x, y) * r / 16.0)
	return pts

func _draw_hearts() -> void:
	var p: Player = main.player
	for i in Player.MAX_HP:
		var c := Vector2(9 + i * 19, 11)
		if i < p.hp:
			hp_bar.draw_colored_polygon(heart_points(c, 8.5), Color("ff6b7a"))
		else:
			hp_bar.draw_polyline(heart_points(c, 7.5) + PackedVector2Array([heart_points(c, 7.5)[0]]), Color(1, 0.55, 0.6, 0.45), 1.5)

func _draw_icon(k: String, c: Vector2, r: float) -> void:
	var w := Color.WHITE
	match k:
		"attack":  # espada inclinada
			var d := Vector2(1, -1).normalized()
			var n := Vector2(d.y, -d.x)
			var tip := c + d * r * 0.55
			var base := c - d * r * 0.25
			touch_layer.draw_colored_polygon(PackedVector2Array([tip, base + n * r * 0.1, base - n * r * 0.1]), w)
			touch_layer.draw_line(base + n * r * 0.26, base - n * r * 0.26, w, 5)
			touch_layer.draw_line(base, c - d * r * 0.5, w, 6)
		"skill":  # estrela de 4 pontas
			var pts := PackedVector2Array()
			for i in 8:
				var a := TAU * i / 8.0 - PI / 2
				pts.append(c + Vector2(cos(a), sin(a)) * (r * 0.5 if i % 2 == 0 else r * 0.16))
			touch_layer.draw_colored_polygon(pts, w)
		_:  # esquiva: dupla seta
			for o in [-0.18, 0.14]:
				var x: float = c.x + o * r
				touch_layer.draw_polyline(PackedVector2Array([Vector2(x - r * 0.12, c.y - r * 0.28), Vector2(x + r * 0.14, c.y), Vector2(x - r * 0.12, c.y + r * 0.28)]), w, 5)

func _draw_touch() -> void:
	var f := ThemeDB.fallback_font
	var p: Player = main.player
	var btns := _buttons()
	for k in btns:
		var c: Vector2 = btns[k][0]
		var r: float = btns[k][1]
		var pressed := touches.values().has(k)
		var col: Color = Game.HERO_COLORS[p.hero] if k != "dodge" else Color("9fb4d8")
		col.a = 0.55 if pressed else 0.32
		touch_layer.draw_circle(c, r, Color(0.05, 0.12, 0.21, 0.55))
		touch_layer.draw_circle(c, r - 4, col)
		touch_layer.draw_arc(c, r, 0, TAU, 40, Color(1, 0.9, 0.6, 0.8), 3)
		if k == "skill" and p.skill_cd[p.hero] > 0:
			var frac: float = p.skill_cd[p.hero] / Player.SKILL_CD[p.hero]
			touch_layer.draw_arc(c, r - 8, -PI / 2, -PI / 2 + TAU * frac, 32, Color(0, 0, 0, 0.6), 10)
		_draw_icon(k, c, r)
		if k == "skill":
			touch_layer.draw_string(f, c + Vector2(-60, r + 18), Player.SKILL_NAMES[p.hero], HORIZONTAL_ALIGNMENT_CENTER, 120, 14, Color(1, 1, 1, 0.85))
	if touches.values().has("joy"):
		touch_layer.draw_circle(joy_origin, JOY_R, Color(0.05, 0.12, 0.21, 0.35))
		touch_layer.draw_arc(joy_origin, JOY_R, 0, TAU, 40, Color(1, 1, 1, 0.5), 3)
		var k2: Vector2 = joy_origin + (joy_pos - joy_origin).limit_length(JOY_R)
		touch_layer.draw_circle(k2, 30, Color(1, 1, 1, 0.6))
