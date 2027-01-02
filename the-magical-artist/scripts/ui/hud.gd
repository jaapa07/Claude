class_name Hud
extends CanvasLayer
## A interface inteira: o que aparece no jogo e as telas da história. As missões só falam com esta classe.

const ICONES := {"mover": "mao", "defender": "escudo", "pular": "pulo", "esquivar": "esquiva", "pagina": "gota", "livro": "livro", "retocar": "livro", "especial": "sol", "ir": "seta", "usar": "pincel", "tinteiro": "gota"}
var area := Control.new()
var jogo := Control.new()
var heroi := HeroPanel.new()
var traco := ComboStroke.new()
var palavras := BrushWords.new()
var cartas: Array[PageCard] = []
var voz := VoiceBox.new()
var fala_ := DialogueBox.new()
var toque := TouchControls.new()
var livro := BookScreen.new()
var conquista := RevealCard.new()
var historia := StoryPanel.new()
var pincel := InkWipe.new()
var pausa := PauseMenu.new()
var menu := TitleMenu.new()
var fim := EndScreen.new()
var pular := SkipButton.new()
var veu := InkWipe.new()                       # cortina de quem pula uma cena
var quase := AlmostCard.new()                  # o quanto faltava, quando ele cai
var escolha := TraitOffer.new()                # os três papiros
var folha := PagePainting.new()                # a pena termina um desenho
var pressa := false
var _obj := Control.new()
var _obj_tx: Label
var _obj_f: TextureRect
var _chefe := Control.new()
var _chefe_nome: Label
var _chefe_vida: BrushBar
var _chefe_e: InkEnemy
var _aviso: Label
var _aviso_tw: Tween
var _dica := Control.new()
var _dica_acao := ""
var _dica_tw: Tween
var _faixas: Array[ColorRect] = []
var _rito := Control.new()
var oferta := ""                               # o que o botão "usar" faz agora
var oferta_de := ""                            # a página que faz isso (vazio = o pincel)
var _falta := Control.new()                    # a fechadura que ele ainda não sabe abrir
var _falta_tx := ""
var _falta_a := 0.0
var _rito_n := Vector2i.ZERO
var _escolhendo := false                       # três contornos no ar: o jogador diz qual vai pintar
var _rito_guia := false                        # o traço é conduzido com a mão (senão, um toque por pincelada)
var _rito_a := 1.0
var _seta: TextureRect
var vigia := NightClock.new()                  # a lua até o amanhecer e as lanternas da defesa
var cerco := SiegePanel.new()                  # os três portões da muralha e quem guarda cada um
var tinteiro := Inkwell.new()
var _parado := 0.0
var _salvo: Control
var _lugar := Control.new()
var _t := 0.0
var em_jogo := false                           # barras e botões à mostra
var m := Vector4(20, 14, 20, 14)

func _init() -> void: layer = 5

func _ready() -> void:
	Game.hud = self; add_child(UiKit.cheio(area)); area.add_child(UiKit.cheio(jogo)); jogo.modulate.a = 0.0; jogo.add_child(palavras); jogo.add_child(heroi); jogo.add_child(traco)
	for i in 4: var c := PageCard.new(); c.numero = i + 1; jogo.add_child(c); cartas.append(c)
	jogo.add_child(PageCard.Row.new(cartas))
	_obj_f = UiKit.figura(UiKit.tx("placa.png"), Rect2(), Color(UiKit.TINTA, 0.74)); _obj.add_child(_obj_f); _obj_tx = UiKit.rotulo("", 25, UiKit.PAPEL, "interface"); _obj.add_child(_obj_tx); _obj.mouse_filter = Control.MOUSE_FILTER_IGNORE; jogo.add_child(_obj); _obj.visible = false
	_chefe_nome = UiKit.rotulo("", 34, UiKit.PAPEL, "titulo", 10); _chefe.add_child(_chefe_nome); _chefe_vida = BrushBar.new(Vector2(600, 32), Color("5a1596"), Color("d646ff")); _chefe.add_child(_chefe_vida); _chefe.visible = false; _chefe.mouse_filter = Control.MOUSE_FILTER_IGNORE; jogo.add_child(_chefe); _seta = UiKit.figura(UiKit.icone("seta"), Rect2(0, 0, 84, 84), UiKit.PAPEL); _seta.modulate.a = 0.0; jogo.add_child(_seta); jogo.add_child(cerco); jogo.add_child(vigia); jogo.add_child(tinteiro)
	for i in 2: var f := ColorRect.new(); f.color = UiKit.TINTA; f.mouse_filter = Control.MOUSE_FILTER_IGNORE; f.size.y = 0.0; area.add_child(f); _faixas.append(f)
	_aviso = UiKit.rotulo("", 30, UiKit.PAPEL, "interface", 12); _aviso.modulate.a = 0.0; area.add_child(_aviso); area.add_child(_rito); _rito.mouse_filter = Control.MOUSE_FILTER_IGNORE; _rito.draw.connect(_pinta_rito); jogo.add_child(_falta); _falta.mouse_filter = Control.MOUSE_FILTER_IGNORE; _falta.modulate.a = 0.0; area.add_child(_dica); _dica.mouse_filter = Control.MOUSE_FILTER_IGNORE; _dica.modulate.a = 0.0; area.add_child(toque); area.add_child(_lugar); UiKit.cheio(_lugar)
	for c: Control in [voz, fala_, livro, folha, conquista, escolha, menu, historia, fim, pincel, quase, pular, veu, pausa]: area.add_child(c)
	pular.pediu.connect(pula_cena)
	toque.cartas = cartas; toque.apertou_livro.connect(func() -> void: Game.jogador.retoque.aperta()); toque.soltou_livro.connect(_solta_livro); toque.pediu_pausa.connect(pede_pausa); Game.aviso.connect(aviso); Game.mudou.connect(_cartas); get_viewport().size_changed.connect(_arruma); process_mode = Node.PROCESS_MODE_ALWAYS
	for c: Node in [jogo, voz, fala_, toque, livro, folha, conquista, escolha, menu, _rito, _dica]: c.process_mode = Node.PROCESS_MODE_PAUSABLE
	_arruma.call_deferred()

# ---------------------------------------------------------------- medidas
func _arruma() -> void:
	var s := area.size; if s.x < 10.0: return
	m = UiKit.margens(s); for c: Control in [fala_, toque, livro, folha, conquista, escolha, historia, pausa, menu, fim, pular]: c.set("margem", m)
	heroi.position = Vector2(m.x, m.y); traco.position = Vector2(m.x + 14, m.y + 172); toque.arruma(); var x := s.x - m.z - (92.0 if Game.toque else 0.0)
	for i in 4: cartas[i].position = Vector2(x - (4 - i) * 94.0 + 10.0, m.y)
	tinteiro.position = Vector2(m.x + 462, m.y + 26); vigia.position = Vector2(s.x / 2 - NightClock.TAM.x / 2, s.y - m.w - NightClock.TAM.y - 4); poe_cerco(); _chefe.position = Vector2(s.x / 2 - 300, s.y - m.w - 76); _chefe_nome.position.y = -7; _chefe_nome.size = Vector2(600, 40); _chefe_nome.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER; _chefe_vida.position = Vector2(0, 40); _faixas[0].position = Vector2.ZERO; _faixas[0].size.x = s.x; _faixas[1].size.x = s.x; _seta.position = Vector2(s.x - m.z - (560 if Game.toque else 120), s.y * 0.46); _objetivo_lugar(); _cartas()

## A faixa dos portões fica no pé da tela, entre os dois polegares.
func poe_cerco() -> void:
	var e := 0.74 if _chefe.visible else 1.0; cerco.scale = Vector2.ONE * e; var w := cerco.size.x * e                  # com um chefe em cena ela encolhe e sobe, para não tapar a luta
	cerco.position = Vector2(clampf(area.size.x / 2 - w / 2, m.x + 290.0 if Game.toque else 0.0, area.size.x - m.z - 480.0 - w if Game.toque else 9999.0), area.size.y - m.w - SiegePanel.CELA.y * e - (84 if _chefe.visible else 6))

var _era_toque := false
func _cartas() -> void:
	if _era_toque != Game.toque: _era_toque = Game.toque; _arruma()                          # do teclado para os dedos: as cartas dão lugar aos botões
	for i in 4: var p := Game.invocacoes.atalho(i) if Game.invocacoes else ""; if cartas[i].pagina != p: cartas[i].pagina = p
	for c in cartas: c.visible = not Game.dados.atalhos.is_empty() and not Game.sem_livro

# ---------------------------------------------------------------- quadro a quadro
func _process(dt: float) -> void:
	dt = minf(dt / maxf(Engine.time_scale, 0.05), 0.05); _t += dt; var riscando := Game.missoes != null and Game.missoes.pegadas.riscando; var joga := em_jogo and (not Game.cena or riscando) and not Game.menu
	pular.mostra(em_jogo and not pressa and not Game.auto and Game.missoes != null and Game.missoes.em_cena() and not pincel.coberta and not conquista.visible and not escolha.visible and not livro.aberto and not folha.visible and not _escolhendo)
	jogo.modulate.a = move_toward(jogo.modulate.a, 1.0 if joga else 0.0, dt * 5.0); jogo.visible = jogo.modulate.a > 0.0; toque.visible = Game.toque and em_jogo
	var alto := area.size.y * 0.062 if em_jogo and Game.cena and not riscando and not historia.visible else 0.0
	if _lugar.modulate.a > 0.0: _lugar.position.y = lerpf(_lugar.position.y, _lugar_desce(), 1.0 - exp(-dt * 9.0))
	for i in 2: _faixas[i].size.y = move_toward(_faixas[i].size.y, alto, dt * 170.0)
	_faixas[1].position.y = area.size.y - _faixas[1].size.y
	if _chefe.visible:
		if is_instance_valid(_chefe_e): _chefe_vida.poe((_chefe_e.vida if not _chefe_e.rendido else 0.0) / maxf(_chefe_e.vida_max, 1.0))
		else: _chefe.visible = false; poe_cerco()
		if _chefe_vida.marca > 0.0 and is_instance_valid(_chefe_e) and _chefe_e.vida / maxf(_chefe_e.vida_max, 1.0) < _chefe_vida.marca - 0.004: _chefe_vida.marca = 0.0; Sound.toca("nota_alta", -6.0, 1.5); palavras.diz("Nova marca!", _chefe_e.centro() + Vector3(0, _chefe_e.alto * 0.6, 0.4), Color("ffd873"), 48)
	var j := Game.jogador; _parado = _parado + dt if joga and j and Game.missoes and Game.missoes.alvo_x != INF and (j.velocity.length() < 0.4 or j.velocity.x * (Game.missoes.alvo_x - j.global_position.x) < -0.5) and Game.combate.vivos() == 0 else 0.0
	_seta.modulate.a = move_toward(_seta.modulate.a, (0.55 + 0.45 * sin(_t * 5.0)) if _parado > 4.0 else 0.0, dt * 3.0); if j and Game.missoes and Game.missoes.alvo_x != INF: _seta.flip_h = Game.missoes.alvo_x < j.global_position.x
	if _dica_acao != "": _confere_dica()
	_falta_a = move_toward(_falta_a, 1.0 if _falta_tx != "" else 0.0, dt * 5.0); _falta.modulate.a = _falta_a; _falta.position.y = lerpf(18.0, 0.0, _falta_a) - (88.0 if _dica.modulate.a > 0.1 else 0.0)
	if _rito_n.y > 0 or _escolhendo: _rito.queue_redraw()

func _unhandled_input(e: InputEvent) -> void:
	if fala_.aberta():
		if e is InputEventMouseButton and e.device == InputEvent.DEVICE_ID_EMULATION: return
		if (e is InputEventScreenTouch and e.pressed) or e.is_action_pressed("atacar") or e.is_action_pressed("usar") or e.is_action_pressed("pular"): get_viewport().set_input_as_handled(); fala_.avanca()
	elif e.is_action_pressed("livro") and em_jogo and not Game.cena and not get_tree().paused: get_viewport().set_input_as_handled(); Game.jogador.retoque.aperta()
	if e.is_action_released("livro"): _solta_livro(true)
	if e.is_action_pressed("pausa") and em_jogo and not pausa.visible: get_viewport().set_input_as_handled(); pede_pausa()

## Toque curto abre o livro; segurar é o retoque, e aí soltar não abre nada.
func _solta_livro(foi_o_dedo: bool) -> void: if Game.jogador and Game.jogador.retoque.solta() and foi_o_dedo and em_jogo and not Game.cena and not get_tree().paused: livro.abre()

func pede_pausa() -> void: if em_jogo and not livro.aberto and not historia.visible and not conquista.visible and not escolha.visible and not folha.visible and not pincel.coberta: toque.solta(); pausa.abre()

# ---------------------------------------------------------------- objetivo, avisos e dicas
func objetivo_atual() -> String: return _obj_tx.text if _obj.visible else ""
func objetivo(s: String) -> void:
	s = Cast.texto(s); if s == "": _obj.visible = false; return
	if s == _obj_tx.text and _obj.visible: return
	_obj_tx.text = s; _obj.visible = true; _objetivo_lugar(); _obj.modulate.a = 0.0; var tw := create_tween().set_parallel(); tw.tween_property(_obj, "modulate:a", 1.0, 0.5); tw.tween_property(_obj, "position:y", _obj.position.y, 0.5).from(_obj.position.y - 24).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT); Sound.toca("pena", -12.0)

## O objetivo fica no alto, entre o painel do Sakray e as cartas. Se não couber ali, desce para baixo das cartas.
func _objetivo_lugar() -> void:
	var w := UiKit.fonte("interface").get_string_size(_obj_tx.text, HORIZONTAL_ALIGNMENT_LEFT, -1, 25).x; var vao := _vao(); _obj_f.size = Vector2(w + 96, 54); _obj_tx.position = Vector2(34, 10); _obj_baixo = w + 96 > vao.y - vao.x
	_obj.position = Vector2(maxf(vao.w - w - 96, m.x), m.y + EMBAIXO) if _obj_baixo else Vector2(clampf(area.size.x / 2 - (w + 80) / 2, vao.x, vao.y - w - 96), m.y + 2)

const EMBAIXO := 124.0                         # logo abaixo das cartas
var _obj_baixo := false
## O que sobra livre no alto: na linha do objetivo (x a y) e na linha das vagas de invocação (z a w é onde termina a direita).
func _vao() -> Vector4:
	var d := Game.dados; var dir_ := area.size.x - m.z - (92.0 if Game.toque else 0.0); var ate := dir_ - (376.0 if not d.atalhos.is_empty() else 20.0)
	var esq: float = m.x + maxf((322.0 if not d.paginas.is_empty() else 126.0) + 56.0 * d.tracos.size(), 404.0); var gota: bool = "azul" in d.tinteiros and not Game.toque      # no computador o tinteiro mora ao lado da vida
	return Vector4(m.x + (530.0 if gota else 460.0), ate, maxf(esq, m.x + 530.0) if gota else esq, dir_)

## Onde cabe uma fala deste tamanho sem cobrir o painel, as cartas nem o objetivo.
func lugar_da_voz(w: float) -> Vector2:
	var v := _vao(); var meio := (area.size.x - w) / 2
	if Game.cena and not (Game.missoes and Game.missoes.pegadas.riscando): return Vector2(meio, maxf(maxf(m.y, area.size.y * 0.062) + 14.0, 6.0 - voz.position.y))      # numa cena o alto está livre, e o rosto de quem está em pé não some atrás da fala
	var fim := minf(v.y, _obj.position.x) if _obj.visible and _obj_baixo else v.y            # o objetivo desceu para a mesma linha: a fala fica à esquerda dele
	if w <= fim - v.z - 16.0: return Vector2(clampf(meio, v.z + 8.0, fim - w - 8.0), m.y + 74)
	return Vector2(meio, m.y + EMBAIXO + (66.0 if _obj.visible and _obj_baixo else 34.0))

func aviso(s: String) -> void:
	if s.begins_with("traco:") or s.begins_with("toque:"): _rito_guia = s.begins_with("traco:"); var p := s.substr(6).split("/"); _rito_n = Vector2i(int(p[0]), int(p[1])) if p.size() == 2 else Vector2i.ZERO; _rito.queue_redraw(); return
	if s.begins_with("premio:"): _escolhe_premio(s != "premio:"); return
	if s == "especial": dica("especial", "O Portal das Luzes está pronto"); return
	if s == "": return
	_aviso.text = Cast.texto(s); _aviso.size = Vector2(area.size.x, 40); _aviso.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER; _aviso.position = Vector2(0, area.size.y - m.w - (262 if (vigia.aberta or cerco.aberta) or Game.toque and UiKit.fonte("interface").get_string_size(_aviso.text, HORIZONTAL_ALIGNMENT_LEFT, -1, 30).x > 440.0 else 150)); if _aviso_tw: _aviso_tw.kill()
	_aviso_tw = create_tween(); _aviso_tw.tween_property(_aviso, "modulate:a", 1.0, 0.12); _aviso_tw.tween_interval(1.5); _aviso_tw.tween_property(_aviso, "modulate:a", 0.0, 0.5)

## Ensina um comando: ícone, tecla e uma frase. Some quando o jogador faz.
var dica_ult: Array = []                       # a última instrução: quem parou sem saber o que fazer a vê de novo (scripts/progression/guide.gd)
func dica(acao: String, texto: String, pagina := "") -> void:
	if acao != "usar": dica_ult = [acao, texto, pagina]
	for c in _dica.get_children(): _dica.remove_child(c); c.queue_free()
	texto = Cast.texto(texto); var k := Game.tecla(acao if acao != "segurar" else "atacar"); var f := UiKit.fonte("interface"); var w1 := f.get_string_size(k, HORIZONTAL_ALIGNMENT_LEFT, -1, 24).x + 44 if k != "" else 0.0; var w := f.get_string_size(texto, HORIZONTAL_ALIGNMENT_LEFT, -1, 27).x + 130 + w1; var x := (area.size.x - w) / 2; if Game.toque: x = maxf(minf(x, area.size.x - m.z - 474.0 - w), m.x + 250.0)      # sem entrar por baixo dos botões
	var y := area.size.y - m.w - (176 if _chefe.visible else 204 if (vigia.aberta or cerco.aberta) else 92)
	_dica.add_child(UiKit.figura(UiKit.tx("papel_nota.webp"), Rect2(x, y, w, 76))); if pagina != "": _dica.add_child(desenho(pagina, Rect2(x + 18, y + 8, 62, 60)))
	else: _dica.add_child(UiKit.figura(UiKit.icone(icone_de(acao)), Rect2(x + 24, y + 14, 48, 48), Color("2450b8")))
	if k != "": _dica.add_child(UiKit.figura(UiKit.tx("placa_b.png"), Rect2(x + 78, y + 17, w1 + 4, 42), UiKit.TINTA)); var a := UiKit.rotulo(k, 24, UiKit.PAPEL); a.position = Vector2(x + 96, y + 21); _dica.add_child(a)
	var b := UiKit.rotulo(texto, 27, UiKit.TINTA); b.position = Vector2(x + 90 + w1, y + 19); _dica.add_child(b); _dica_acao = acao; toque.destaque = {"segurar": "atacar", "retocar": "livro"}.get(acao, acao); if _dica_tw: _dica_tw.kill()
	_dica_tw = create_tween(); _dica_tw.tween_property(_dica, "modulate:a", 1.0, 0.25)
	if acao == "usar" and oferta != "": return                                              # o convite fica na tela enquanto ele estiver perto
	_dica_tw.tween_interval(9.0 if acao != "especial" else 6.0); _dica_tw.tween_callback(tira_dica)

## Enquanto nenhuma arma existe, quem bate é o pincel.
## O botão de golpe só mostra o que ele já sabe invocar: o pincel, depois a lança, depois a espada.
static func icone_de(acao: String) -> String:
	if acao in ["atacar", "segurar"]: return "pincel" if Game.dados.arma == "" else "espada" if Game.dados.paginas.has("espada") else "lanca"
	return ICONES.get(acao, "gota")

## Um convite que só vale aqui, perto de uma coisa do mundo. Texto vazio tira.
func oferece(texto: String, pagina := "") -> void:
	if texto == oferta and pagina == oferta_de: return
	oferta = texto; oferta_de = pagina; if texto != "": dica("usar", texto, pagina)
	elif _dica_acao == "usar": tira_dica()

## Fechado, e ainda sem o desenho que abre: mostra a sombra dele, apagada. Texto vazio tira.
func falta(texto: String, pagina := "") -> void:
	if texto == _falta_tx: return
	_falta_tx = texto; if texto == "": return
	for c in _falta.get_children(): _falta.remove_child(c); c.queue_free()
	var w := UiKit.fonte("interface").get_string_size(texto, HORIZONTAL_ALIGNMENT_LEFT, -1, 27).x + 136.0; var x := (area.size.x - w) / 2.0; var y := area.size.y - m.w - (204.0 if (vigia.aberta or cerco.aberta) else 92.0); _falta.add_child(UiKit.figura(UiKit.tx("papel_nota.webp"), Rect2(x, y, w, 76), Color(0.74, 0.72, 0.76, 0.92))); _falta.add_child(desenho(pagina, Rect2(x + 20, y + 8, 62, 60), Color(UiKit.TINTA, 0.62) if not Game.conhece(pagina) else Color(0.6, 0.6, 0.7, 0.85))); var l := UiKit.rotulo(texto, 27, Color(UiKit.TINTA, 0.78)); l.position = Vector2(x + 96, y + 19); _falta.add_child(l)

## O desenho de uma página dentro de um retângulo. `cor` escura deixa só a silhueta.
static func desenho(pagina: String, r: Rect2, cor := Color.WHITE) -> Control:
	var t: Texture2D = load("res://assets/parchment/%s.png" % pagina) if ResourceLoader.exists("res://assets/parchment/%s.png" % pagina) else UiKit.icone("pincel"); var k := minf(r.size.x / t.get_width(), r.size.y / t.get_height()); var s := t.get_size() * k; return UiKit.figura(t, Rect2(r.get_center() - s / 2.0, s), cor)

func tira_dica() -> void:
	if _dica_acao == "": return
	_dica_acao = ""; toque.destaque = ""; if _dica_tw: _dica_tw.kill()
	_dica_tw = create_tween(); _dica_tw.tween_property(_dica, "modulate:a", 0.0, 0.3)

func _confere_dica() -> void:
	var a := _dica_acao; var fez := false
	match a:
		"mover": fez = Game.direcao().length() > 0.3
		"segurar": fez = Game.jogador and Game.jogador.arma.estado == MindWeapon.GUIA
		"pagina": fez = Game.invocacoes and not Game.invocacoes.ativos.is_empty()
		"livro": fez = livro.aberto
		"retocar": fez = Game.jogador and Game.jogador.retoque.fazendo
		_: fez = InputMap.has_action(a) and Input.is_action_just_pressed(a)
	if not fez: return
	_dica_acao = "" ; toque.destaque = ""; if _dica_tw: _dica_tw.kill()
	_dica_tw = create_tween(); _dica_tw.tween_interval(0.6); _dica_tw.tween_property(_dica, "modulate:a", 0.0, 0.3)

## Quem pulou a cena também escolhe: a pressa acaba aqui.
func _escolhe_premio(sim: bool) -> void:
	_escolhendo = sim; _rito.queue_redraw(); if sim and pressa: acaba_pressa(); Game.missoes.rito.sozinho = false

func _pinta_rito() -> void:
	if _escolhendo: _rito.modulate.a = 1.0; _placa_do_rito(_pede_escolha(), 84.0); return
	if _rito_n.y <= 0: return
	var g: Node = Game.missoes.rito.get("_gesto") if Game.missoes else null; _rito_a = lerpf(_rito_a, 0.30 if g and g.get("tocando") else 1.0, 0.12); _rito.modulate.a = _rito_a; var c := _placa_do_rito(_pede_traco(), 112.0)
	for i in _rito_n.y: var p := Vector2(c.x + (i - (_rito_n.y - 1) / 2.0) * 44 - 15, c.y + 2); var ja := i < _rito_n.x - 1; _rito.draw_texture_rect(UiKit.icone("gota"), Rect2(p, Vector2(30, 30)).grow(3.0 + 3.0 * sin(_t * 6.0) if i == _rito_n.x - 1 else 0.0), false, Color("58b6ff") if ja else (UiKit.PAPEL if i == _rito_n.x - 1 else Color(UiKit.PAPEL, 0.35)))

## A placa do pé da tela com o que ele precisa fazer. Devolve o meio dela.
func _placa_do_rito(t: String, alto: float) -> Vector2:
	var c := Vector2(area.size.x / 2, area.size.y - m.w - 58); var f := UiKit.fonte("titulo"); var w := f.get_string_size(t, HORIZONTAL_ALIGNMENT_LEFT, -1, 34).x; var y := c.y - 62 + (112.0 - alto) * 0.7; _rito.draw_texture_rect(UiKit.tx("placa.png"), Rect2(c.x - maxf(w / 2 + 90, 270), y, maxf(w + 190, 560), alto), false, Color(UiKit.TINTA, 0.80))
	_rito.draw_string(f, Vector2(c.x - w / 2, y + 50.0), t, HORIZONTAL_ALIGNMENT_LEFT, -1, 34, Color(UiKit.PAPEL, 0.75 + 0.25 * sin(_t * 5.0))); return c

func _pede_escolha() -> String: return "Toque em um desenho e pinte" if Game.toque else "Escolha um desenho e pinte"

func _pede_traco() -> String:
	if not _rito_guia: return "Toque para pincelar" if Game.toque else "Clique para pincelar"
	if Game.toque: return "Siga o traço com o dedo"
	return "Siga o traço com o direcional" if Game.controle else "Segure o botão do mouse e siga o traço"

## Nome do lugar, pintado no meio da tela, sempre abaixo de onde alguém pode estar falando.
func lugar(nome: String, linha := "") -> void:
	for c in _lugar.get_children(): c.queue_free()
	var s := area.size; var f := UiKit.fonte("titulo"); var w := f.get_string_size(nome, HORIZONTAL_ALIGNMENT_LEFT, -1, 84).x; var y := s.y * 0.30; var b := UiKit.figura(UiKit.tx("placa.png"), Rect2(s.x / 2 - w / 2 - 90, y - 26, w + 210, 190), Color(UiKit.TINTA, 0.80)); b.pivot_offset = Vector2(0, 90); b.scale.x = 0.0; _lugar.add_child(b); var a := UiKit.rotulo(nome, 84, UiKit.PAPEL, "titulo"); a.position = Vector2(s.x / 2 - w / 2, y - 6); a.modulate.a = 0.0; _lugar.add_child(a); var c := UiKit.rotulo(linha, 28, UiKit.CLARO, "historia"); c.size.x = s.x; c.position = Vector2(0, y + 104); c.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER; c.modulate.a = 0.0; _lugar.add_child(c); _lugar.modulate.a = 1.0
	_lugar.position.y = _lugar_desce(); Sound.toca("pincelada"); if _lugar_tw: _lugar_tw.kill()
	_lugar.modulate.a = 1.0; var tw := create_tween().set_parallel(); _lugar_tw = tw; tw.tween_property(b, "scale:x", 1.0, 0.55).set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_OUT); tw.tween_property(a, "modulate:a", 1.0, 0.5).set_delay(0.30); tw.tween_property(c, "modulate:a", 1.0, 0.5).set_delay(0.65); tw.chain().tween_interval(1.9); tw.chain().tween_property(_lugar, "modulate:a", 0.0, 0.7)

var _lugar_tw: Tween
## Vai começar um traço: o nome do lugar dá licença.
func tira_lugar() -> void:
	if _lugar.get_child_count() == 0 or _lugar.modulate.a <= 0.0: return
	if _lugar_tw: _lugar_tw.kill()
	_lugar_tw = create_tween(); _lugar_tw.tween_property(_lugar, "modulate:a", 0.0, 0.25)

## O quanto o nome do lugar desce para ficar abaixo de quem fala no alto; com a caixa de fala aberta embaixo, ele dá licença e sobe.
func _lugar_desce() -> float: return maxf(0.0, lugar_da_voz(850.0).y + voz.position.y + 134.0 - area.size.y * 0.30) if not fala_.visible and (voz.ocupada() or not Game.cena) else 0.0

## `melhor`: o quanto dele já caiu na melhor tentativa. Fica um risco na barra, e passar dele vira festa.
func chefe(e: InkEnemy, melhor := 0.0) -> void:
	_chefe_e = e; _chefe.visible = e != null; poe_cerco(); _chefe_vida.marca = 1.0 - melhor if melhor > 0.0 else 0.0
	if e: _chefe_vida.cores(Color("8a1408") if e.tipo == "caligrafo" else Color("5a1596"), Color("ff5a26") if e.tipo == "caligrafo" else Color("d646ff")); _chefe_nome.text = e.ficha.nome; _chefe_vida.poe(0.0, true); _chefe_vida.poe(1.0)

func salvou() -> void:
	if _salvo: _salvo.queue_free()
	_salvo = Control.new(); area.add_child(_salvo); _salvo.mouse_filter = Control.MOUSE_FILTER_IGNORE; var g := UiKit.figura(UiKit.icone("gota"), Rect2(0, 0, 30, 30), UiKit.CLARO); _salvo.add_child(g); var l := UiKit.rotulo("Salvo", 22, UiKit.PAPEL, "interface", 8); l.position = Vector2(34, 0); _salvo.add_child(l); _salvo.position = Vector2(m.x + 8, area.size.y - m.w - 34); _salvo.modulate.a = 0.0; var n := _salvo; var tw := create_tween(); tw.tween_property(n, "modulate:a", 0.9, 0.3); tw.tween_interval(1.2); tw.tween_property(n, "modulate:a", 0.0, 0.5)

# ---------------------------------------------------------------- história
## Pular: as falas correm sozinhas e o tempo dispara até o jogador ter o comando de volta. Nada da história se perde.
func pula_cena() -> void:
	if pressa or Game.auto: return
	pressa = true; veu.cobre(0.25); await get_tree().create_timer(0.25, true, false, true).timeout
	if pressa: Game.auto = true; Game.missoes.rito.sozinho = true; Sound.mudo = true; Game.muda_tempo(5.0); var g: Node = Game.missoes.rito.get("_gesto"); if g: g.set("sozinho", true)

func acaba_pressa() -> void:
	if not pressa: return
	pressa = false; Game.auto = false; Sound.mudo = false; Game.muda_tempo(1.0); veu.lava(0.6)

func fala(quem: String, texto: String, cara := "") -> void: voz.limpa(); await fala_.fala(quem, texto, cara)
func cala() -> void: fala_.fecha()
