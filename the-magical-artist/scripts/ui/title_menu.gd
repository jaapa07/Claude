class_name TitleMenu
extends Control
## Abertura: o nome do jogo pintado sobre a vila e as opções.

signal escolheu(id: String)
var margem := Vector4(20, 14, 20, 14)
var _menu: BrushMenu
var _op: BrushMenu
var _capa := Control.new()
var _caps := ChapterBook.new()

const LOGO := 1024.0 / 700.0                    # tools/arte/logo.py
## O círculo se pinta sozinho, no sentido do gesto.
const PINTA := "shader_type canvas_item; uniform float p; void fragment(){ vec2 d = (UV - vec2(0.446, 0.494)) * vec2(1.463, 1.0); float a = mod(atan(d.y, d.x) + 0.96, 6.2832) / 6.2832; COLOR = texture(TEXTURE, UV); COLOR.a *= smoothstep(a - 0.02, a + 0.02, p * 1.05); }"

func _init() -> void: UiKit.cheio(self); visible = false

func abre() -> void:
	for c in get_children(): remove_child(c); if c != _caps: c.queue_free()
	visible = true; modulate.a = 1.0; var salvo := SaveManager.carrega(Game.NOVO) if SaveManager.existe() else Game.NOVO; var cap := maxi(int(salvo.capitulo), 1); var segue: bool = salvo.livre and Chapters.existe(cap + 1); _capa = Control.new(); UiKit.cheio(_capa); add_child(_capa); var cheio := segue; var x := margem.x + 56; var y := size.y * (0.02 if cheio else 0.07)
	var g := TextureRect.new(); var gt := GradientTexture2D.new(); var gr := Gradient.new(); gr.set_color(0, Color(0.035, 0.04, 0.11, 0.86)); gr.set_color(1, Color(0.035, 0.04, 0.11, 0.0)); gt.gradient = gr; gt.fill_from = Vector2(0, 0.5); gt.fill_to = Vector2(1, 0.5); gt.width = 256; gt.height = 4; g.texture = gt; g.expand_mode = TextureRect.EXPAND_IGNORE_SIZE; g.position = Vector2.ZERO; g.size = Vector2(size.x * 0.66, size.y); g.mouse_filter = Control.MOUSE_FILTER_IGNORE; _capa.add_child(g)
	var alt := size.y * (0.47 if cheio else 0.53); var r := Rect2(margem.x + 18, margem.y + size.y * (0.0 if cheio else 0.01), alt * LOGO, alt); var s := UiKit.figura(UiKit.tx("logo_fundo.webp"), r); var b := UiKit.figura(UiKit.tx("logo_nome.webp"), r); _capa.add_child(s); _capa.add_child(b)
	var m := ShaderMaterial.new(); m.shader = Shader.new(); m.shader.code = PINTA; m.set_shader_parameter("p", 0.0); s.material = m; b.pivot_offset = r.size * Vector2(0.44, 0.62); b.scale = Vector2.ONE * 1.16; b.modulate.a = 0.0
	var c := UiKit.rotulo("Capítulo %d: %s" % [cap, Chapters.titulo(cap)], 25, UiKit.PAPEL, "historia", 9); c.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER; c.size.x = 520.0; c.position = r.position + Vector2(r.size.x * 0.446 - 260.0, r.size.y * 0.815); c.modulate.a = 0.0; _capa.add_child(c)
	var tw := create_tween().set_parallel().set_ease(Tween.EASE_OUT); tw.tween_method(func(v: float) -> void: m.set_shader_parameter("p", v), 0.0, 1.0, 0.95).set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_IN_OUT); tw.tween_property(b, "modulate:a", 1.0, 0.30).set_delay(0.60); tw.tween_property(b, "scale", Vector2.ONE, 0.55).set_delay(0.60).set_trans(Tween.TRANS_BACK); tw.tween_property(c, "modulate:a", 1.0, 0.5).set_delay(1.15); tw.chain().tween_callback(func() -> void: s.material = null)
	var it: Array = []; if segue: it.append({"id": "segue", "texto": "Capítulo %d" % (cap + 1)})
	if SaveManager.existe(): it.append({"id": "continuar", "texto": "Explorar a vila" if segue else "Continuar"})
	it.append({"id": "novo", "texto": "Novo jogo"}); it.append({"id": "capitulos", "texto": "Capítulos"}); it.append({"id": "opcoes", "texto": "Opções"}); var al := 70 if cheio else 76; _menu = BrushMenu.new(it, 380, al, 42 if cheio else 44); _menu.position = Vector2(x + 16, size.y - margem.w - al * it.size() - (4 if cheio else 14)); add_child(_menu); _menu.escolheu.connect(_toca)
	_op = BrushMenu.new(BrushMenu.ajustes() + [{"id": "volta", "texto": "Voltar"}], 560, 67, 40); _op.position = Vector2(x + 16, size.y - margem.w - 67 * 5 - 2); _op.visible = false; add_child(_op); _op.escolheu.connect(func(_i: String) -> void: _op.visible = false; _menu.visible = true); _op.ajustou.connect(func(id: String, v: float) -> void: Game.opcoes[id] = v; Game.aplica_opcoes(true))
	_caps.margem = margem; add_child(_caps)
	if not _caps.voltou.is_connected(_fechou_caps): _caps.voltou.connect(_fechou_caps); _caps.escolheu.connect(func(n: int, continua: bool) -> void: escolheu.emit("capitulo:%d%s" % [n, ":segue" if continua else ""]))

func _toca(id: String) -> void:
	if id == "opcoes": _menu.visible = false; _op.visible = true; return
	_menu.ativo = false
	if id == "capitulos": _menu.visible = false; _caps.abre(); return
	escolheu.emit(id)

func _fechou_caps() -> void: _menu.visible = true; _menu.ativo = true

func fecha(seg := 0.4) -> void: var tw := create_tween(); tw.tween_property(self, "modulate:a", 0.0, seg); await tw.finished; visible = false
