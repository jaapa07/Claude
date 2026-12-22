extends Control
class_name Hud
## HUD compacto, caixa de diálogo com retrato, barra de chefão, avisos com ícone e transição — montados com nós e arte autoral.

var ui: Node
var world: Node
var font: Font
## Avisos: os visíveis e os que esperam a vez. {"t", "life", "node", "kind", "shown", "out"}
var toasts: Array = []
const TOAST_MAX_VIS := 3
const TOAST_LIFE := 3.2
var banner_t := 0.0
var banner_dur := 2.8
var boss: Node = null
var dlg_lines: Array = []
var dlg_i := 0
var dlg_page := 0
var dlg_pages: Array = []
var dlg_chars := 0.0
var dlg_cb: Callable = Callable()
var dlg_active := false
var dlg_speaker := ""
var hud_hidden := false
var fade_a := 0.0:
	set(v):
		fade_a = v
		if _fade:
			_fade.color.a = v
			if _fade_mat:
				_fade_mat.set_shader_parameter("level", v)

var _fade: ColorRect
var _fade_mat: ShaderMaterial
## Transição em pontilhado: a matriz 4x4 desenhada à mão (fx_bayer.png) decide quando cada bloco de 2x2 pixels
## escurece; um leve gradiente diagonal faz a cortina varrer a tela em vez de um corte seco.
const FADE_SHADER := """
shader_type canvas_item;
uniform float level = 0.0;
uniform sampler2D bayer : filter_nearest, repeat_enable;
void fragment() {
	vec2 px = floor(FRAGCOORD.xy / 2.0);
	float th = texture(bayer, (mod(px, 4.0) + 0.5) / 4.0).r;
	float diag = (SCREEN_UV.x + SCREEN_UV.y) * 0.5;
	float l = level * 1.4 - diag * 0.4;
	float a = l >= 0.999 ? 1.0 : step(th + 0.03, l);
	COLOR = vec4(0.05, 0.04, 0.08, a);
}
"""
var _mem: ColorRect
var memory_tint := false
var _root: Control
var _top: CanvasLayer
var _toast_layer: Control
var _hp_panel: NinePatchRect
var _hp: TextureProgressBar
var _vig: TextureProgressBar
var _en: TextureProgressBar
var _hp_lab: Label
var _hero_lab: Label
var _cr_panel: NinePatchRect
var _cr_icon: TextureRect
var _cr_icon_sp := ""
var _cr_name: Label          # "Nv12", ou a mensagem "Nenhuma criatura"
var _cr_hp: TextureProgressBar
var _cr_skill: Label         # tecla da habilidade / segundos de recarga
var _cr_star: TextureRect    # estrela acesa: habilidade pronta (toque ou tecla de nome comprido)
var _cr_cd: TextureProgressBar
var _cr_beh: TextureRect     # ícone do modo da criatura
var _note: NinePatchRect     # nome da criatura ou "Modo: ..." por alguns segundos, só quando muda
var _note_lab: Label
var _note_t := 0.0
var _note_uuid := ""
var _note_beh := ""
var _res: Array = []
var _rp: NinePatchRect
var _r_icons: Array = []
var _frag_lab: Label
var _seal_lab: Label
var _ton_lab: Label
var _ecos: Array = []
var _boss_panel: NinePatchRect
var _boss_name: Label
var _boss_bar: TextureProgressBar
var _prompt: NinePatchRect
var _prompt_lab: Label
var _obj: NinePatchRect
var _obj_lab: Label
var _obj_text := ""
var _obj_map := ""
var _obj_t := 0.0
var _idle_t := 0.0
const OBJ_SECS := 7.0        # objetivo na tela ao mudar ou ao entrar no mapa
const OBJ_IDLE := 5.0        # parado por este tempo, o objetivo volta
const NOTE_SECS := 3.0
var _hint: NinePatchRect
var _hint_lab: Label
var _hint_icon: TextureRect
var _cap: NinePatchRect
var _cap_lab: Label
var _cap_bar: TextureProgressBar
var _banner: NinePatchRect
var _banner_lab: Label
var _dlg: NinePatchRect
var _dlg_tab: NinePatchRect
var _dlg_name: Label
var _dlg_body: Label
var _dlg_more: TextureRect
var _dlg_page_lab: Label
var _dlg_pt_box: NinePatchRect
var _dlg_pt: TextureRect
var _time := 0.0

# ---- geometria do diálogo (normal / texto grande)
const DLG_X := 8.0
const DLG_W := 464.0

func _ready() -> void:
	process_mode = Node.PROCESS_MODE_ALWAYS
	size = Vector2(480, 270)
	mouse_filter = Control.MOUSE_FILTER_IGNORE
	Game.toast.connect(func(t): add_toast(t))
	_root = Control.new()
	_root.size = size
	_root.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(_root)
	# herói: nível à esquerda, vida com o número por cima, vigor e energia finos
	_hp_panel = UIKit.thin(Vector2(4, 4), Vector2(106, 26))
	_root.add_child(_hp_panel)
	_hero_lab = Fonts.label("", 8, Color(1, 0.9, 0.6)); _hero_lab.position = Vector2(5, 4); _hero_lab.size = Vector2(16, 18)
	_hero_lab.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER; _hp_panel.add_child(_hero_lab)
	_hp = Art.bar(1, 77); _hp.position = Vector2(25, 4); _hp.size = Vector2(77, 9); _hp_panel.add_child(_hp)
	_hp_lab = Fonts.label("", 8); _hp_lab.position = Vector2(25, 5); _hp_lab.size = Vector2(77, 8); _hp_lab.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER; _hp_panel.add_child(_hp_lab)
	_vig = Art.bar(2, 77); _vig.position = Vector2(25, 14); _hp_panel.add_child(_vig)
	_en = Art.bar(3, 77); _en.position = Vector2(25, 19); _hp_panel.add_child(_en)
	# criatura ativa: retrato, nível, modo (ícone), habilidade, vida e recarga
	_cr_panel = UIKit.thin(Vector2(4, 32), Vector2(106, 28))
	_root.add_child(_cr_panel)
	_cr_name = Fonts.label("", 8, Color(0.75, 1.0, 0.8)); _cr_panel.add_child(_cr_name)
	_cr_beh = UIKit.mini(0); _cr_beh.position = Vector2(65, 3); _cr_panel.add_child(_cr_beh)
	_cr_skill = Fonts.label("", 8, Color(1, 1, 0.7)); _cr_panel.add_child(_cr_skill)
	_cr_star = UIKit.mini(UIKit.MI_ESTRELA); _cr_star.position = Vector2(91, 3); _cr_panel.add_child(_cr_star)
	_cr_hp = Art.bar(4, 72); _cr_hp.position = Vector2(30, 14); _cr_hp.size = Vector2(72, 6); _cr_panel.add_child(_cr_hp)
	_cr_cd = Art.bar(3, 72); _cr_cd.position = Vector2(30, 21); _cr_panel.add_child(_cr_cd)
	for i in 2:
		var p := UIKit.thin(Vector2(112 + i * 26, 32), Vector2(24, 28))
		p.visible = false
		_root.add_child(p)
		var bar := Art.bar(4, 18); bar.position = Vector2(3, 21); p.add_child(bar)
		var cdl := Fonts.label("", 8, Color(0.7, 0.85, 1)); cdl.position = Vector2(0, 8); cdl.size = Vector2(24, 8)
		cdl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER; p.add_child(cdl)
		_res.append({"panel": p, "bar": bar, "icon": null, "sp": "", "cd": cdl})
	_note = UIKit.thin(Vector2(4, 62), Vector2(80, 16)); _note.visible = false; _root.add_child(_note)
	_note_lab = Fonts.label("", 8, Color(0.85, 0.88, 1.0)); _note_lab.position = Vector2(5, 4); _note.add_child(_note_lab)
	# recursos (direita): uma linha só; a largura acompanha os números
	_rp = UIKit.thin(Vector2(376, 4), Vector2(100, 18))
	_root.add_child(_rp)
	for ic in [UIKit.MI_FRAG, UIKit.MI_SELO, UIKit.MI_TONICO]:
		var t := UIKit.mini(ic); t.position.y = 4; _rp.add_child(t); _r_icons.append(t)
	_frag_lab = Fonts.label("0", 8, Color(0.7, 0.95, 1)); _rp.add_child(_frag_lab)
	_seal_lab = Fonts.label("0", 8); _rp.add_child(_seal_lab)
	_ton_lab = Fonts.label("0", 8); _rp.add_child(_ton_lab)
	# Ecos nos atalhos 1 e 2, só ícone (à esquerda do ícone do clima, que fica em weather_fx.gd)
	for i in 2:
		var ep := UIKit.thin(Vector2(410 + i * 22, 24), Vector2(20, 20)); ep.visible = false; _root.add_child(ep)
		var ei := UIKit.mini(UIKit.MI_ECO); ei.position = Vector2(5, 5); ep.add_child(ei)
		var el := Fonts.label("", 8); el.position = Vector2(0, 7); el.size = Vector2(20, 8); el.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER; ep.add_child(el)
		_ecos.append({"panel": ep, "icon": ei, "cd": el})
	# chefão: moldura carmim própria, entre os dois cantos
	_boss_panel = UIKit.panel(Vector2(138, 2), Vector2(204, 27), UIKit.FR_BOSS); _boss_panel.visible = false; _root.add_child(_boss_panel)
	_boss_name = Fonts.label("", 8, Color(1, 0.85, 0.5)); _boss_name.position = Vector2(6, 6); _boss_name.size = Vector2(192, 8)
	_boss_name.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER; _boss_panel.add_child(_boss_name)
	_boss_bar = Art.bar(1, 184); _boss_bar.position = Vector2(10, 16); _boss_bar.size = Vector2(184, 6); _boss_panel.add_child(_boss_bar)
	# dica, captura, prompt, objetivo: posições em _layout_bottom()
	_hint = UIKit.panel(Vector2(10, 204), Vector2(460, 28), UIKit.FR_HUD); _hint.visible = false; _root.add_child(_hint)
	_hint_icon = UIKit.toast_icon(UIKit.IC_INFO); _hint_icon.position = Vector2(6, 6); _hint.add_child(_hint_icon)
	_hint_lab = Fonts.label("", 8, Color(0.85, 1.0, 0.85)); _hint_lab.position = Vector2(26, 6); _hint.add_child(_hint_lab)
	_cap = UIKit.panel(Vector2(40, 160), Vector2(400, 40), UIKit.FR_HUD); _cap.visible = false; _root.add_child(_cap)
	_cap_lab = Fonts.label("", 8, Color(0.75, 1, 1)); _cap_lab.position = Vector2(6, 6)
	_cap_lab.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER; _cap.add_child(_cap_lab)
	_cap_bar = Art.bar(3, 300); _cap.add_child(_cap_bar)
	_prompt = UIKit.panel(Vector2(190, 248), Vector2(100, 18), UIKit.FR_MENU); _prompt.visible = false; _root.add_child(_prompt)
	_prompt_lab = Fonts.label("", 8); _prompt_lab.position = Vector2(8, 5); _prompt.add_child(_prompt_lab)
	_obj = UIKit.thin(Vector2(4, 248), Vector2(100, 18)); _obj.visible = false; _root.add_child(_obj)
	var oi := UIKit.toast_icon(UIKit.IC_MISSAO); oi.position = Vector2(3, 1); _obj.add_child(oi)
	_obj_lab = Fonts.label("", 8, Color(1, 0.95, 0.75)); _obj_lab.position = Vector2(22, 6); _obj.add_child(_obj_lab)
	# tom de lembrança (sépia), abaixo da faixa e do diálogo: o passado aparece por trás do texto
	_mem = ColorRect.new(); _mem.size = size; _mem.color = Color(0.32, 0.22, 0.1, 0.0); _mem.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(_mem)
	# faixa com o nome do mapa: estreita, no alto, entre os dois cantos do HUD
	_banner = UIKit.thin(Vector2(140, 6), Vector2(200, 18)); _banner.visible = false; add_child(_banner)
	_banner_lab = Fonts.label("", 8, Color(1, 0.9, 0.55)); _banner_lab.position = Vector2(0, 6)
	_banner_lab.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER; _banner.add_child(_banner_lab)
	# diálogo: caixa, aba com o nome, retrato emoldurado, seta "continuar" e contador de páginas
	_dlg = UIKit.panel(Vector2(DLG_X, 184), Vector2(DLG_W, 82), UIKit.FR_DLG); _dlg.visible = false; add_child(_dlg)
	_dlg_pt_box = UIKit.panel(Vector2(6, 9), Vector2(42, 42), UIKit.FR_MENU); _dlg.add_child(_dlg_pt_box)
	_dlg_pt = TextureRect.new(); _dlg_pt.position = Vector2(5, 5); _dlg_pt.size = Vector2(32, 32); _dlg_pt.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_dlg_pt_box.add_child(_dlg_pt)
	_dlg_body = Fonts.label("", 10); _dlg.add_child(_dlg_body)
	_dlg_more = TextureRect.new(); _dlg_more.texture = Art.sprite_tex("ui2_more"); _dlg_more.mouse_filter = Control.MOUSE_FILTER_IGNORE; _dlg.add_child(_dlg_more)
	_dlg_page_lab = Fonts.label("", 7, Color(0.7, 0.78, 1.0)); _dlg.add_child(_dlg_page_lab)
	_dlg_tab = UIKit.panel(Vector2(DLG_X + 8, 172), Vector2(80, 18), UIKit.FR_TAB); _dlg_tab.visible = false; add_child(_dlg_tab)
	_dlg_name = Fonts.label("", 10, Color(1, 0.85, 0.4)); _dlg_name.position = Vector2(8, 5); _dlg_tab.add_child(_dlg_name)
	# transição
	_fade = ColorRect.new(); _fade.size = size; _fade.color = Color(0, 0, 0, 0); _fade.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var fsh := Shader.new()
	fsh.code = FADE_SHADER
	_fade_mat = ShaderMaterial.new()
	_fade_mat.shader = fsh
	_fade_mat.set_shader_parameter("bayer", Art.sprite_tex("fx_bayer"))
	_fade_mat.set_shader_parameter("level", fade_a)
	_fade.material = _fade_mat
	add_child(_fade)
	# avisos: camada própria acima dos menus (uma compra na loja também avisa)
	_top = CanvasLayer.new(); _top.layer = 12; _top.process_mode = Node.PROCESS_MODE_ALWAYS; add_child(_top)
	_toast_layer = Control.new(); _toast_layer.size = size; _toast_layer.mouse_filter = Control.MOUSE_FILTER_IGNORE; _top.add_child(_toast_layer)

## Lembranças do herói: a tela ganha um tom sépia por trás do diálogo (scripts/historia.gd).
func set_memory_tint(on: bool) -> void:
	memory_tint = on
	if _mem:
		_mem.color.a = 0.5 if on else 0.0

# =============================================================== AVISOS (fila com ícone por tipo)
## Tipo do aviso pelo texto: decide o ícone e a moldura. Ordem importa (um aviso de falha vence "selo").
static func toast_kind(t: String) -> int:
	var l := t.to_lower()
	for w in ["não é possível", "não dá", "insuficiente", "precisa ", "falha", "cheia", "sem vigor", "sem tônico", "sem pontos", "em recarga", "recarrega", "indisponível", "escapou", "exausta", "só fora", "não se move", "termine o", "afaste-se", "cuidado"]:
		if l.find(w) >= 0:
			return UIKit.IC_AVISO
	for w2 in ["capturad", "vínculo formado", "vínculo fortalecido"]:
		if l.find(w2) >= 0:
			return UIKit.IC_CAPTURA
	for w3 in ["nível", "evolu", "nova técnica", "talento", "aprendeu"]:
		if l.find(w3) >= 0:
			return UIKit.IC_NIVEL
	for w4 in ["eco obtido", "lembrança", "memória", "artefato", "ecos dos guardiões"]:
		if l.find(w4) >= 0:
			return UIKit.IC_ECO
	for w5 in ["missão", "contrato", "diário", "objetivo", "caçada", "concluí", "jornada"]:
		if l.find(w5) >= 0:
			return UIKit.IC_MISSAO
	for w6 in ["salvo", "autosave", "retorno gravado", "recuperados", "santuário"]:
		if l.find(w6) >= 0:
			return UIKit.IC_CRISTAL
	if t.begins_with("+") or l.begins_with("pegou") or l.begins_with("comprou") or l.begins_with("obteve") or l.begins_with("recebeu") or l.find("fragmentos") >= 0 or l.find(" x") >= 0 and l.find("material") >= 0 or l.begins_with("você pegou") or l.find("equipou") >= 0:
		return UIKit.IC_ITEM
	return UIKit.IC_INFO

func _toast_maxw() -> float:
	return 330.0 if TouchControls.active else 420.0

## Centro da coluna de avisos: no toque, à esquerda dos botões de jogo; nos menus, entre as setas dos dois lados.
func _toast_cx() -> float:
	return 176.0 if TouchControls.active and not (ui != null and ui.has_screen()) else 240.0

func add_toast(t: String) -> void:
	t = Game.k(t)
	for x in toasts:
		if x["t"] == t and not x["out"]:
			x["life"] = TOAST_LIFE
			return
	var kind := toast_kind(t)
	var frame: int = UIKit.FR_WARN if kind == UIKit.IC_AVISO else (UIKit.FR_BOSS if (boss != null and is_instance_valid(boss) and t.ends_with("!")) else UIKit.FR_MENU)
	var p := UIKit.panel(Vector2.ZERO, Vector2(10, 22), frame)
	var ic := UIKit.toast_icon(kind)
	ic.position = Vector2(5, 3)
	p.add_child(ic)
	var col: Color = {UIKit.IC_AVISO: Color(1, 0.86, 0.7), UIKit.IC_CAPTURA: Color(0.75, 1, 1), UIKit.IC_NIVEL: Color(1, 0.95, 0.6), UIKit.IC_ECO: Color(0.8, 0.88, 1), UIKit.IC_MISSAO: Color(1, 0.92, 0.78), UIKit.IC_CRISTAL: Color(0.75, 0.95, 1), UIKit.IC_ITEM: Color(1, 0.95, 0.82)}.get(kind, Color.WHITE)
	var l := Fonts.label(t, 8, col)
	l.position = Vector2(24, 7)
	p.add_child(l)
	var maxw := _toast_maxw()
	# fonte monoespaçada de 8 px: largura medida por letra (o rótulo ainda está fora da árvore, onde a medida falha)
	var w: float = t.length() * 8.0 + 34.0
	var hgt := 22.0
	if w > maxw:
		# aviso longo: quebra própria em linhas dentro da área livre (no toque, sem passar sob os botões)
		var cols := int((maxw - 34.0) / 8.0)
		var lines := wrap_lines(t, cols)
		var longest := 0
		for ln in lines:
			longest = max(longest, str(ln).length())
		l.text = "\n".join(lines)
		w = longest * 8.0 + 34.0
		hgt = max(22.0, lines.size() * 10.0 + 12.0)
		l.position.y = 6
		ic.position.y = (hgt - 16.0) / 2.0
	p.size = Vector2(w, hgt)
	p.visible = false
	_toast_layer.add_child(p)
	toasts.append({"t": t, "life": TOAST_LIFE, "node": p, "kind": kind, "shown": false, "out": false})
	# fila limitada: os mais antigos saem primeiro
	while toasts.size() > 8:
		var old: Dictionary = toasts.pop_front()
		old["node"].queue_free()
	_toast_layout()

## Base da pilha de avisos: acima do diálogo ou de tudo o que estiver na parte de baixo da tela.
var _toast_at := Vector2.ZERO
func _toast_bottom() -> float:
	if dlg_active:
		return _dlg.position.y - 16.0
	var b := 226.0 if TouchControls.active else 240.0
	if _root.visible:
		for n in [_cap, _hint, _prompt, _obj]:
			if n.visible:
				b = min(b, n.position.y - 4.0)
	return b

func _toast_layout() -> void:
	var bottom := _toast_bottom()
	var vis: Array = []
	var top := 64.0
	if banner_t > 0.0 and _boss_on():
		top = 80.0 + _banner.size.y + 2.0
	var room := bottom - top      # não sobe até os quadros do alto: o que não cabe espera a vez
	for x in toasts:
		if x["out"]:
			continue
		if not x["shown"] and (vis.size() >= TOAST_MAX_VIS or (vis.size() > 0 and x["node"].size.y + 2.0 > room)):
			break
		room -= x["node"].size.y + 2.0
		vis.append(x)
	# empilha de baixo para cima, acima da caixa de dica/diálogo
	_toast_at = Vector2(_toast_cx(), bottom)
	var y := bottom
	for k in range(vis.size() - 1, -1, -1):
		var x: Dictionary = vis[k]
		var p: NinePatchRect = x["node"]
		y -= p.size.y + 2.0
		var target := Vector2(round(_toast_cx() - p.size.x / 2.0), y)
		if not x["shown"]:
			x["shown"] = true
			p.visible = true
			p.position = target + Vector2(-14, 0)
			p.modulate.a = 0.0
			var tw := p.create_tween().set_parallel(true)
			x["to"] = target
			x["tw"] = tw
			tw.tween_property(p, "position", target, 0.18).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_OUT)
			tw.tween_property(p, "modulate:a", 1.0, 0.18)
			if x["kind"] in [UIKit.IC_NIVEL, UIKit.IC_CAPTURA, UIKit.IC_ECO]:
				Audio.play("ui_ok", -14.0)
		elif target.distance_to(x["to"]) > 0.5:
			# um movimento por vez: o anterior para antes (dois ao mesmo tempo deixavam avisos um sobre o outro)
			if x["tw"].is_valid():
				x["tw"].kill()
			p.modulate.a = 1.0
			var tw2 := p.create_tween()
			x["to"] = target
			x["tw"] = tw2
			tw2.tween_property(p, "position", target, 0.15).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_OUT)

func _toast_tick(delta: float) -> void:
	var waiting := 0
	for x in toasts:
		if not x["shown"]:
			waiting += 1
	var changed := false
	for x in toasts.duplicate():
		if not x["shown"] or x["out"]:
			continue
		x["life"] -= delta * (2.0 if waiting >= 2 else 1.0)
		if x["life"] <= 0.0:
			x["out"] = true
			changed = true
			var p: NinePatchRect = x["node"]
			if x["tw"].is_valid():
				x["tw"].kill()
			var tw := p.create_tween().set_parallel(true)
			tw.tween_property(p, "modulate:a", 0.0, 0.22)
			tw.tween_property(p, "position:y", p.position.y - 6.0, 0.22)
			tw.chain().tween_callback(func():
				toasts.erase(x)
				p.queue_free())
	if changed or waiting > 0 or (not toasts.is_empty() and _toast_at.distance_to(Vector2(_toast_cx(), _toast_bottom())) > 0.5):
		_toast_layout()

# =============================================================== FAIXA DO MAPA
## Nome do mapa em letra comum, no alto, por pouco tempo. "Lugar — Sala" vira duas linhas.
func show_banner(t: String) -> void:
	var lines: Array = []
	for part in t.split(" — "):
		lines.append_array(wrap_lines(part, 24))
	var longest := 0
	for ln in lines:
		longest = maxi(longest, str(ln).length())
	_banner_lab.text = "\n".join(lines)
	var w := longest * 8.0 + 20.0
	_banner.size = Vector2(w, lines.size() * 10.0 + 9.0)
	_banner_lab.size = Vector2(w, lines.size() * 10.0)
	_banner.position = Vector2(round(240.0 - w / 2.0), _banner_y())
	banner_t = banner_dur

## Altura da faixa: no alto da tela; durante um chefão, abaixo da barra dele e dos quadros do canto.
func _banner_y() -> float:
	if _boss_on():
		return 80.0
	return 6.0 if _banner.size.y < 24.0 else 2.0      # duas linhas: termina antes das reservas (y 32)

# =============================================================== DIÁLOGO
## Falantes de nome composto reconhecidos como "Nome: fala" (os simples são uma palavra só).
const SPEAKERS_MULTI := ["Dona Corvelo", "Memória do Eco", "Eco de Ione", "Voz antiga", "Inscrição revelada", "Inscrição riscada",
	"Pedra da dica", "Eco obtido", "Sra. Ruivo", "Capitã Ilse", "Placa gasta", "Placa do Refúgio", "Placa (riscada a faca)",
	"Estante da Anciã", "Mestra Ione", "Mestra Ilda", "Anciã Maru", "Arquivista Sena", "Eco de Ivar"]

## Separa "Nome: fala" em [nome, fala]; sem falante, nome vazio.
static func split_speaker(line: String) -> Array:
	var ci := line.find(":")
	if ci > 0 and ci <= 24 and ci + 1 < line.length() and line[ci + 1] == " ":
		var nm := line.substr(0, ci)
		if nm.find(" ") < 0 or nm in SPEAKERS_MULTI or nm.begins_with("Dona ") or nm.begins_with("Mestra ") or nm.begins_with("Capitã "):
			if nm.find("\"") < 0 and nm.find("(") < 0 or nm in SPEAKERS_MULTI:
				return [nm, line.substr(ci + 2)]
	return ["", line]

## Retrato (coluna em ui2_portraits.png) de quem fala; -1 sem retrato.
static func speaker_portrait(nm: String) -> int:
	if nm == "":
		return -1
	var m := {"Você": 0, "Maru": 1, "Anciã Maru": 1, "Ione": 2, "Mestra Ione": 2, "Bruna": 3, "Ravi": 4, "Vesna": 5,
		"Arauto": 6, "Ilda": 7, "Mestra Ilda": 7, "Doran": 8, "Ilse": 9, "Capitã Ilse": 9, "Sena": 10, "Arquivista Sena": 10,
		"Arão": 11, "Ysa": 12, "Eco de Ione": 15, "Tobi": 16}
	if m.has(nm):
		return int(m[nm])
	for w in ["Placa", "Inscrição", "Pedra", "Estante"]:
		if nm.begins_with(w):
			return 13
	for w2 in ["Memória", "Voz", "Lembrança", "Eco"]:
		if nm.begins_with(w2):
			return 14
	return -1

## Quebra o texto em páginas que cabem na caixa (fonte monoespaçada: cada letra ocupa a mesma largura).
static func paginate(text: String, cols: int, rows: int, first_n := 0, first_cols := 0) -> Array:
	var lines := wrap_lines(text, cols, first_n, first_cols)
	var pages: Array = []
	var i := 0
	while i < lines.size():
		pages.append("\n".join(lines.slice(i, i + rows)))
		i += rows
	if pages.is_empty():
		pages.append("")
	return pages

## Quebra em linhas de até `cols` letras; as `first_n` primeiras podem ser mais curtas (ícone no canto).
static func wrap_lines(text: String, cols: int, first_n := 0, first_cols := 0) -> Array:
	var lines: Array = []
	for para in text.split("\n"):
		var cur := ""
		for word in para.split(" ", false):
			var wd: String = word
			var lim: int = first_cols if lines.size() < first_n else cols
			while wd.length() > lim:
				# palavra maior que a linha: corta à força
				if cur != "":
					lines.append(cur); cur = ""
				lines.append(wd.substr(0, lim)); wd = wd.substr(lim)
				lim = first_cols if lines.size() < first_n else cols
			if cur == "":
				cur = wd
			elif cur.length() + 1 + wd.length() <= lim:
				cur += " " + wd
			else:
				lines.append(cur)
				cur = wd
		lines.append(cur)
	return lines

func _dlg_big() -> bool:
	return bool(Game.pref("texto_grande"))

func start_dialog(lines: Array, cb: Callable) -> void:
	dlg_lines = lines
	dlg_i = 0
	dlg_page = 0
	dlg_chars = 0.0
	dlg_cb = cb
	dlg_active = true
	_show_line()

## Monta a caixa para a fala atual: nome, retrato, tamanho do texto e páginas.
func _show_line() -> void:
	var line: String = Game.k(str(dlg_lines[dlg_i]))
	var sp := split_speaker(line)
	dlg_speaker = sp[0]
	var body: String = sp[1]
	var big := _dlg_big()
	var fs := 16 if big else 8
	var lh := float(fs + 4)
	var h := 116.0 if big else 88.0
	var y0 := 270.0 - 4.0 - h
	_dlg.position = Vector2(DLG_X, y0)
	_dlg.size = Vector2(DLG_W, h)
	var pi := speaker_portrait(dlg_speaker)
	_dlg_pt_box.visible = pi >= 0
	if pi >= 0:
		_dlg_pt.texture = Art.region("ui2_portraits", pi * 32, 0, 32, 32)
	var tx := 56.0 if pi >= 0 else 12.0
	var right := DLG_W - 12.0
	if TouchControls.active:
		right = 418.0 - DLG_X      # o botão OK fica no canto inferior direito
	var cols := int((right - tx) / float(fs))
	var rows := int((h - 22.0) / lh)
	dlg_pages = paginate(body, cols, rows)
	dlg_page = 0
	_dlg_body.add_theme_font_size_override("font_size", fs)
	_dlg_body.add_theme_constant_override("line_spacing", 4)
	_dlg_body.autowrap_mode = TextServer.AUTOWRAP_OFF
	_dlg_body.position = Vector2(tx, 10.0)
	_dlg_body.size = Vector2(right - tx, h - 18.0)
	_dlg_tab.visible = dlg_speaker != ""
	_dlg_name.text = dlg_speaker
	_dlg_name.add_theme_font_size_override("font_size", 16 if big else 8)
	_dlg_tab.size = Vector2(dlg_speaker.length() * (16 if big else 8) + 18, 26 if big else 18)
	_dlg_tab.position = Vector2(DLG_X + 8, y0 - _dlg_tab.size.y + 6)
	_dlg_name.position = Vector2(9, 5)
	_dlg_more.position = Vector2(right - 6.0, h - 14.0)
	_dlg_page_lab.position = Vector2(right - 44.0, h - 14.0)
	_set_page()

func _set_page() -> void:
	_dlg_body.text = dlg_pages[dlg_page]
	dlg_chars = 0.0
	_dlg_body.visible_characters = 0 if Game.text_speed() > 0.0 else -1
	_dlg_page_lab.text = ("%d/%d" % [dlg_page + 1, dlg_pages.size()]) if dlg_pages.size() > 1 else ""

func _typing_done() -> bool:
	return _dlg_body.visible_characters < 0 or _dlg_body.visible_characters >= _dlg_body.text.length()

func _process(delta: float) -> void:
	_time += delta
	_toast_tick(delta)
	banner_t = max(0.0, banner_t - delta)
	_banner.visible = banner_t > 0.0 and Game.in_game
	if _banner.visible:
		# desce suave do alto e some no fim
		var age := banner_dur - banner_t
		_banner.modulate.a = clamp(min(age / 0.3, banner_t / 0.6), 0.0, 1.0)
		_banner.position.y = _banner_y() - 5.0 * (1.0 - clamp(age / 0.3, 0.0, 1.0))
	_dlg.visible = dlg_active
	_dlg_tab.visible = dlg_active and dlg_speaker != ""
	if dlg_active:
		var spd := Game.text_speed()
		if spd > 0.0 and _dlg_body.visible_characters >= 0:
			dlg_chars += delta * spd
			_dlg_body.visible_characters = int(dlg_chars)
			if _dlg_body.visible_characters >= _dlg_body.text.length():
				_dlg_body.visible_characters = -1
		var done := _typing_done()
		_dlg_more.visible = done
		_dlg_more.position.y = _dlg.size.y - 14.0 + (1.0 if fmod(_time, 0.8) < 0.4 else 0.0)
	_root.visible = world != null and Game.in_game and world.player != null and not hud_hidden
	if _root.visible:
		_update_hud()

func _input(event: InputEvent) -> void:
	if not dlg_active:
		return
	var adv = event.is_action_pressed("ui_accept") or event.is_action_pressed("interact") or (event is InputEventMouseButton and event.pressed and event.button_index == MOUSE_BUTTON_LEFT)
	if event is InputEventKey and event.pressed and not event.echo and event.keycode == KEY_ENTER:
		adv = true
	if event is InputEventKey and event.echo:
		adv = false
	if not adv:
		return
	get_viewport().set_input_as_handled()
	if not _typing_done():
		dlg_chars = 9999.0
		_dlg_body.visible_characters = -1
		return
	Audio.play("ui_move", -10.0)
	if dlg_page + 1 < dlg_pages.size():
		dlg_page += 1
		_set_page()
		return
	dlg_i += 1
	dlg_chars = 0.0
	if dlg_i >= dlg_lines.size():
		dlg_active = false
		_dlg.visible = false
		_dlg_tab.visible = false
		var cb := dlg_cb
		ui.dialog_closed()
		if cb.is_valid():
			cb.call()
	else:
		_show_line()

func _beh_name() -> String:
	return {"acompanhar": "Acompanhar", "atacar": "Atacar alvo", "proteger": "Proteger", "preservar": "Preservar"}.get(Game.behavior, "")

## Recorta o retrato no desenho (sem a margem vazia do quadro) e encolhe só se passar de `mx`.
static var _crop := {}
static func portrait_fit(species_id: String, mx: float) -> TextureRect:
	var t := UIKit.portrait(species_id)
	if not _crop.has(species_id):
		var full := Rect2i(Vector2i.ZERO, Vector2i(t.size))
		var img := t.texture.get_image()
		_crop[species_id] = img.get_used_rect() if img != null and img.get_used_rect().size.x > 0 else full
	var r: Rect2i = _crop[species_id]
	t.texture = Art.region(Data.sp(species_id)["sprite"], r.position.x, r.position.y, r.size.x, r.size.y)
	t.size = Vector2(r.size)
	t.scale = Vector2.ONE * minf(1.0, mx / float(maxi(r.size.x, r.size.y)))
	return t

func _boss_on() -> bool:
	return boss != null and is_instance_valid(boss) and boss.alive_flag

func _show_note(t: String) -> void:
	_note_lab.text = t
	_note.size.x = t.length() * 8.0 + 10.0
	_note_t = NOTE_SECS

const BEH_ICON := {"acompanhar": 0, "atacar": 1, "proteger": 2, "preservar": 3}
const ECO_ICON := {"raiz_viva": 8, "ruptura_ignea": 9, "olhar_velado": 10, "passo_umbral": 11}

func _update_hud() -> void:
	var dt := get_process_delta_time()
	var p: Player = world.player
	var maxhp := Game.hero_max_hp()
	var hp := float(Game.hero["hp"])
	_hero_lab.text = "Nv\n%d" % Game.hero_level()
	_hp_lab.text = "%d/%d" % [int(hp), int(maxhp)]
	_hp.value = hp / maxhp * 1000.0
	_vig.value = p.vigor / Player.VIGOR_MAX * 1000.0
	_en.value = p.energy / Player.ENERGY_MAX * 1000.0
	var ac := Game.active_ind()
	var has := not ac.is_empty()
	for n in [_cr_hp, _cr_cd, _cr_beh]:
		n.visible = has
	_cr_panel.size.x = 106.0 if has else 138.0
	if has:
		if _cr_icon_sp != ac["species_id"]:
			if _cr_icon:
				_cr_icon.queue_free()
			_cr_icon = portrait_fit(ac["species_id"], 24.0)
			_cr_icon.position = (Vector2(15, 14) - _cr_icon.size * _cr_icon.scale / 2.0).round()
			_cr_panel.add_child(_cr_icon)
			_cr_icon_sp = ac["species_id"]
		_cr_name.position = Vector2(30, 4)
		_cr_name.text = "Nv%d" % ac["nivel"]
		_cr_hp.value = float(ac["hp"]) / Game.creature_hp_max(ac) * 1000.0
		var sk: Dictionary = Data.skills[Game.hab_active(ac)]
		var cd: float = float(Game.skill_cd.get(ac["uuid"], 0.0))
		# pronta: a tecla (ou a estrela, no toque); em recarga: os segundos
		var qk: String = "" if Game.touch_labels() else Game.key_label("skill")
		_cr_star.visible = cd <= 0.0 and (qk == "" or qk.length() > 3)
		_cr_skill.text = ("%d" % ceili(cd)) if cd > 0.0 else ("" if _cr_star.visible else qk)
		_cr_skill.position = Vector2(102.0 - _cr_skill.text.length() * 8.0, 4)
		_cr_cd.value = (1.0 - cd / float(sk["recarga"])) * 1000.0
		_cr_beh.texture = UIKit.mini_tex(int(BEH_ICON.get(Game.behavior, 0)))
		if _note_uuid != ac["uuid"]:
			_show_note(Game.creature_name(ac))
		elif _note_beh != Game.behavior:
			_show_note("Modo: " + _beh_name())
		_note_uuid = ac["uuid"]
	else:
		if _cr_icon:
			_cr_icon.queue_free(); _cr_icon = null; _cr_icon_sp = ""
		# sem criatura: duas linhas alinhadas à esquerda, com a dica do que fazer
		_cr_star.visible = false
		_cr_name.position = Vector2(5, 5); _cr_skill.position = Vector2(5, 16)
		_cr_name.text = "Nenhuma criatura"
		var ck := Game.key_label("capture")
		_cr_skill.text = "Capture: Selo" if Game.touch_labels() else ("Capture: tecla %s" % ck if ck.length() == 1 and not Pad.active else "Capture: %s" % ck)
		_note_uuid = ""
	_note_beh = Game.behavior
	_note_t = maxf(0.0, _note_t - dt)
	_note.visible = _note_t > 0.0 and has
	_note.modulate.a = clampf(_note_t / 0.4, 0.0, 1.0)
	var k := 0
	for i in Game.team.size():
		if i == Game.active_idx:
			continue
		if k >= 2:
			break
		var r: Dictionary = Game.individuals[Game.team[i]]
		var slot: Dictionary = _res[k]
		slot["panel"].visible = has
		if slot["sp"] != r["species_id"]:
			if slot["icon"]:
				slot["icon"].queue_free()
			var ic := portrait_fit(r["species_id"], 18.0)
			ic.position = (Vector2(12, 11) - ic.size * ic.scale / 2.0).round()
			slot["panel"].add_child(ic)
			slot["cd"].move_to_front()      # os segundos ficam por cima do retrato
			slot["icon"] = ic
			slot["sp"] = r["species_id"]
		var wait: bool = Game.swap_cd > 0.0
		slot["icon"].modulate = Color(0.5, 0.4, 0.4) if r.get("exausta", false) else (Color(0.55, 0.55, 0.65) if wait else Color.WHITE)
		slot["cd"].text = ("%d" % ceili(Game.swap_cd)) if wait else ""
		slot["bar"].value = float(r["hp"]) / Game.creature_hp_max(r) * 1000.0
		k += 1
	for j in range(k, 2):
		_res[j]["panel"].visible = false
	# recursos: ícone + número, encostados à direita
	_frag_lab.text = str(Game.fragments)
	_seal_lab.text = str(Game.item_count("selo_basico") + Game.item_count("selo_refinado"))
	_ton_lab.text = str(Game.item_count("pocao"))
	var rx := 4.0
	var labs := [_frag_lab, _seal_lab, _ton_lab]
	for i in 3:
		_r_icons[i].position.x = rx
		labs[i].position = Vector2(rx + 12.0, 5)
		rx += 12.0 + labs[i].text.length() * 8.0 + 5.0
	_rp.size.x = rx
	_rp.position.x = 476.0 - rx
	var clima: bool = Weather.fx != null and Weather.fx.icon_panel.visible
	var ex := 454.0 if clima else 476.0
	for i in [1, 0]:
		var eid: String = Game.eco_slots[i]
		var es: Dictionary = _ecos[i]
		es["panel"].visible = eid != ""
		if eid == "":
			continue
		ex -= 20.0
		es["panel"].position.x = ex
		ex -= 2.0
		es["icon"].texture = UIKit.mini_tex(int(ECO_ICON.get(eid, UIKit.MI_ECO)))
		var ecd: float = p.eco_cd[i]
		es["icon"].modulate = Color.WHITE if ecd <= 0.0 else Color(0.45, 0.45, 0.55)
		es["cd"].text = ("%d" % ceili(ecd)) if ecd > 0.0 else ""
	# chefão
	var b_ok := _boss_on()
	_boss_panel.visible = b_ok
	if b_ok:
		_boss_name.text = str(boss.shown_name).left(24)
		_boss_bar.value = boss.hp / boss.max_hp * 1000.0
	_update_cap(p)
	# prompt
	var busy: bool = dlg_active or (ui != null and ui.has_screen())
	_prompt.visible = world.current_prompt != "" and not busy
	if _prompt.visible:
		_prompt_lab.text = "%s  %s" % ["E" if Game.touch_labels() else Game.key_label("interact"), world.current_prompt]
		_prompt.size.x = _prompt_lab.text.length() * 8.0 + 16.0
	_update_objective(p, dt, busy)
	var hint := Game.k(Game.tutorial_hint()) if bool(Game.pref("dicas")) else ""
	_hint.visible = hint != "" and not dlg_active and not _cap.visible     # mirando, o quadro da captura já explica
	if _hint.visible:
		# dica longa: a caixa cresce para cima em vez de cortar o texto
		var hw := _bottom_w(460.0)
		var hl := wrap_lines(hint, int((hw - 34.0) / 8.0))
		_hint_lab.text = "\n".join(hl)
		_hint.size = Vector2(hw, maxf(28.0, hl.size() * 10.0 + 10.0))
		_hint_lab.position.y = roundf((_hint.size.y - hl.size() * 10.0) / 2.0) + 1.0
		_hint_icon.position.y = roundf((_hint.size.y - 16.0) / 2.0)
	_layout_bottom()

func _update_cap(p: Player) -> void:
	_cap.visible = (p.aiming or p.cap_state != "") and not dlg_active
	if not _cap.visible:
		return
	var txt := ""
	var opts: Array = []       # "Selo: lançar" etc.: cada um fica inteiro numa linha
	if p.cap_state == "voo":
		txt = "Selo em voo..."
	elif p.cap_state == "canal":
		txt = "Canalizando vínculo... chance %d%%" % int(p.cap_chance * 100.0 + 0.5)
		_cap_bar.value = p.cap_timer / Player.CAPTURE_CHANNEL * 1000.0
	elif p.cap_target != null and is_instance_valid(p.cap_target):
		var t: Node = p.cap_target
		txt = "%s — vida %d%%\n" % [t.shown_name, int(t.hp / t.max_hp * 100.0)]
		if p.cap_msg == "":
			opts = ["Chance %d%%" % int(p.chance_for(t) * 100.0 + 0.5), Game.k("{capturar}: lançar"), Game.k("{trocar}: outro alvo"), Game.k("{cancelar}: cancelar")]
		else:
			txt += p.cap_msg
	else:
		txt = p.cap_msg if p.cap_msg != "" else "Mirando..."
	var cw := _bottom_w(400.0)
	var cols := int((cw - 16.0) / 8.0)
	var cl := wrap_lines(txt.strip_edges(), cols)
	var cur := ""
	for o in opts:
		if cur != "" and cur.length() + 3 + str(o).length() > cols:
			cl.append(cur)
			cur = ""
		cur += (" • " if cur != "" else "") + str(o)
	if cur != "":
		cl.append(cur)
	_cap_lab.text = "\n".join(cl)
	_cap_lab.size = Vector2(cw - 12.0, cl.size() * 10.0)
	_cap_bar.visible = p.cap_state == "canal"
	_cap.size = Vector2(cw, cl.size() * 10.0 + (19.0 if _cap_bar.visible else 11.0))
	_cap_bar.size.x = cw - 40.0
	_cap_bar.position = Vector2(20, _cap.size.y - 11.0)

## Objetivo: aparece ao mudar e ao entrar no mapa, recolhe sozinho e volta por um tempo quando o herói fica parado.
func _update_objective(p: Player, dt: float, busy: bool) -> void:
	var obj := Game.objective_text()
	var ct := Game.contract_progress_text()
	if ct != "":
		obj = "[Contrato] " + ct
	obj = Game.k(obj)
	if obj != _obj_text or str(world.map_id) != _obj_map:
		_obj_text = obj
		_obj_map = str(world.map_id)
		_obj_t = OBJ_SECS
		_idle_t = 0.0
	if busy or _cap.visible:
		_obj.visible = false
		return
	if p.move_input != Vector2.ZERO or p.state != Player.S.FREE or p.aiming or world.in_combat():
		_idle_t = 0.0
	else:
		var before := _idle_t
		_idle_t += dt
		if before < OBJ_IDLE and _idle_t >= OBJ_IDLE:
			_obj_t = maxf(_obj_t, OBJ_SECS)
	_obj_t = maxf(0.0, _obj_t - dt)
	_obj.visible = _obj_t > 0.0 and obj != ""
	if not _obj.visible:
		return
	_obj.modulate.a = clampf(_obj_t / 0.4, 0.0, 1.0)
	var cols := int((_bottom_w(472.0) - 28.0) / 8.0)
	var ol := wrap_lines(obj, cols)
	if ol.size() > 3:
		ol = ol.slice(0, 3)
		ol[2] = str(ol[2]).left(cols - 1) + "…"
	var longest := 0
	for ln in ol:
		longest = maxi(longest, str(ln).length())
	_obj_lab.text = "\n".join(ol)
	_obj.size = Vector2(longest * 8.0 + 28.0, ol.size() * 10.0 + 9.0)

## Largura livre na parte de baixo: no toque, os botões da direita (até o tamanho máximo) ficam fora.
func _bottom_w(full: float) -> float:
	return 334.0 if TouchControls.active else full

## Empilha de baixo para cima, sem sobrepor: objetivo, prompt, dica, captura (e os avisos por cima, em _toast_layout).
func _layout_bottom() -> void:
	var cx := 171.0 if TouchControls.active else 240.0
	var y := 266.0
	if _obj.visible:
		y -= _obj.size.y
		_obj.position = Vector2(4, y)
		y -= 2.0
	for n in [_prompt, _hint, _cap]:
		if n.visible:
			y -= n.size.y
			n.position = Vector2(roundf(cx - n.size.x / 2.0), y)
			y -= 2.0

## Quadros visíveis agora, para os testes conferirem que nada se sobrepõe.
func visible_rects() -> Dictionary:
	var out := {}
	if _root.visible:
		var named := {"herói": _hp_panel, "criatura": _cr_panel, "reserva 1": _res[0]["panel"], "reserva 2": _res[1]["panel"], "nota": _note,
			"recursos": _rp, "eco 1": _ecos[0]["panel"], "eco 2": _ecos[1]["panel"], "chefe": _boss_panel, "prompt": _prompt, "objetivo": _obj, "dica": _hint, "captura": _cap}
		if Weather.fx != null:
			named["clima"] = Weather.fx.icon_panel
			named["nome do clima"] = Weather.fx.name_panel
		for k in named:
			if named[k].visible:
				out[k] = Rect2(named[k].position, named[k].size)
	if _banner.visible:
		out["faixa"] = Rect2(_banner.position, _banner.size)
	if dlg_active:
		out["diálogo"] = Rect2(_dlg.position, _dlg.size)
	for i in toasts.size():
		if toasts[i]["shown"] and not toasts[i]["out"]:
			out["aviso %d" % i] = Rect2(toasts[i]["node"].position, toasts[i]["node"].size)
	return out
