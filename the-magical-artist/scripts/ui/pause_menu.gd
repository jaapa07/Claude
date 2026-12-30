class_name PauseMenu
extends Control
## Pausa: continuar, voltar ao último ponto, volumes e os comandos.

signal pediu(o_que: String)
var _menu: BrushMenu
var margem := Vector4(20, 14, 20, 14)

func _init() -> void: UiKit.cheio(self); visible = false; process_mode = Node.PROCESS_MODE_ALWAYS

## Ligação, mensagem ou troca de aba no meio da luta: o jogo pausa e se cala sozinho, e espera a volta.
var _ouve: JavaScriptObject
func _ready() -> void:
	if not OS.has_feature("web"): return
	_ouve = JavaScriptBridge.create_callback(_mudou_a_aba); JavaScriptBridge.get_interface("document").addEventListener("visibilitychange", _ouve)

func _mudou_a_aba(_a: Array) -> void:
	var sumiu := bool(JavaScriptBridge.eval("document.hidden")); AudioServer.set_bus_mute(0, sumiu)
	if sumiu and not Game.auto: Game.hud.pede_pausa()

func abre() -> void:
	if visible: return
	for c in get_children(): remove_child(c); c.queue_free()
	get_tree().paused = true; visible = true; var f := ColorRect.new(); f.color = Color(0.03, 0.035, 0.09, 0.74); UiKit.cheio(f); add_child(f); f.mouse_filter = Control.MOUSE_FILTER_STOP; add_child(UiKit.figura(UiKit.tx("respingo.png"), Rect2(margem.x - 190, -210, 640, 640), Color(UiKit.TINTA, 0.85)))
	var t := UiKit.rotulo("Pausa", 78, UiKit.PAPEL, "titulo"); t.position = Vector2(margem.x + 60, margem.y + 40); add_child(t); _menu = BrushMenu.new([{"id": "continua", "texto": "Continuar"}, {"id": "ponto", "texto": "Voltar ao último ponto"}] + BrushMenu.ajustes() + [{"id": "menu", "texto": "Sair para o início"}], 560, 70, 38); _menu.position = Vector2(margem.x + 70, 166); add_child(_menu)
	_menu.escolheu.connect(_escolheu); _menu.ajustou.connect(func(id: String, v: float) -> void: Game.opcoes[id] = v; Game.aplica_opcoes(true)); _comandos(); Sound.toca("papel", -4.0); modulate.a = 0.0; create_tween().set_pause_mode(Tween.TWEEN_PAUSE_PROCESS).tween_property(self, "modulate:a", 1.0, 0.15)

func fecha() -> void: if visible: visible = false; get_tree().paused = false

func _escolheu(id: String) -> void: fecha(); if id != "continua": pediu.emit(id)

func _comandos() -> void:
	var w := 500.0; var x := size.x - margem.z - w - 40; var y := 120.0; add_child(UiKit.figura(UiKit.tx("papel_carta.webp"), Rect2(x - 30, y - 34, w + 60, 530))); var t := UiKit.rotulo("Comandos", 36, Color("8c2f22"), "titulo"); t.position = Vector2(x + 18, y - 4); add_child(t)
	var l := [["mover", "Andar", "polegar esquerdo"], ["atacar", "Invocar a %s (segure: guiar)" % ("arma" if Game.dados.paginas.has("espada") else "lança"), "o botão maior"], ["defender", "Defender (na hora certa: aparar)", "escudo"], ["pular", "Pular", "seta para cima"], ["esquivar", "Esquivar", "setas de lado"], ["pagina", "Chamar uma página", "toque na carta"], ["livro", "Abrir o livro (segure: se retocar)", "livro"], ["especial", "Portal das Luzes, com o círculo cheio", "sol"]]
	var d := Game.dados; var tem := {"defender": d.arma != "", "pagina": not d.paginas.is_empty(), "especial": d.especial}; l = l.filter(func(q: Array) -> bool: return tem.get(q[0], true))      # só o que ele já sabe fazer
	if d.arma == "": l[1] = ["atacar", "Bater com o pincel", "o botão maior"]
	for i in l.size():
		var yy := y + 56 + i * 50; add_child(UiKit.figura(UiKit.icone(Hud.icone_de(l[i][0])), Rect2(x + 14, yy + 1, 34, 34), Color("2450b8"))); var a := UiKit.rotulo(l[i][1], 22, UiKit.TINTA, "interface"); a.position = Vector2(x + 62, yy - 2); add_child(a); var b := UiKit.rotulo(l[i][2] if Game.toque else Game.tecla(l[i][0]), 22, UiKit.CINZA, "interface"); b.position = Vector2(x + 62, yy + 21); add_child(b)

func _input(e: InputEvent) -> void:
	if visible and e.is_action_pressed("pausa"): get_viewport().set_input_as_handled(); fecha()
