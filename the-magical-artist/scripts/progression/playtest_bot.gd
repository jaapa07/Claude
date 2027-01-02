class_name PlaytestBot
extends Node
## Robô de teste: joga um capítulo (--capitulo=N, o padrão é o 1) do menu ao fim usando só as ações do jogador e imprime cada passo.
## godot --headless --path . --fixed-fps 60 -- --robo [--missao=N] [--ate=id] [--continua] [--cai] [--pula] [--dedos] [--ritmo] [--baus] [--premio=N]
## --cai: perde de propósito a primeira luta. --pula: aperta "Pular" em toda cena. --continua: escolhe "Continuar" no menu.
## Aceita todo convite de pintar ou abrir que aparece no caminho, menos com --pula. --premio=0, 1 ou 2: o contorno que ele escolhe em todo baú (com --dedos, um de cada vez).
## --baus: no fim escolhe "Continuar explorando", abre o que ficou para trás e sai pela porta do castelo. --livre: começa já nessa parte.
## --dedos: joga só com toques na tela (direcional, botões, cartas, falas e pinceladas) e acusa toque que vire outro comando.
## --ritmo: joga no passo de uma pessoa (lê as falas, pinta com a mão) e conta quanto tempo fica sem fazer nada com as mãos.
## --maluco: além de jogar, aperta qualquer coisa a toda hora, anda para o lado errado e toca em "Pular" no meio das cenas. --nada=N: fica N segundos sem fazer nada no começo de cada passo.
## --morre: perde uma vez cada luta. --volta=N: nos primeiros N segundos de cada passo anda para trás.
## --sem_esquiva: nunca defende nem esquiva. --lento=0.45: só reage a um golpe depois desses segundos, como quem está aprendendo. Todo chefe vencido ou perdido imprime quanto durou e quanta vida custou.
## Fotos (com tela): --fotos=pasta --passos=menina:7@1.5+3,onca:6@2  (missão:passo@segundos depois do começo do passo; "menu" e "fim" também valem)
## Telas (com tela): --fotos=pasta --missao=11 --telas=livro0,livro1,livro2,pausa,jogo

var _t := 0.0                                  # tempo de jogo
var _t_passo := 0.0
var _x_passo := 0.0
var _parado := 0.0
var _toque := {}                               # ação -> quadros que faltam segurando
var _pausa := {}                               # ação -> tempo até poder repetir
var _descanso_ui := 0.6
var _quedas := 0
var _pulos := 0
var _chamou := {}
var _especiais := 0
var _limite := 150.0                           # segundos de jogo sem mudar de passo
var _fotos := {}                               # "missão:passo" -> [tempos]
var _pasta := ""
var _faltam := 0
var _espera_ui := 0.0
var _pula := false
var _cenas_puladas := 0
var _dedos := false
var _maluco := false
var _nada := 0.0
var _teimoso := 0.0                            # segundos que o maluco ainda anda para onde não devia
var _rumo := 0.0
var _na_tela := {}                             # comando -> dedo que o segura
var _soltos := {}                              # acabou de soltar: o jogo só fica sabendo no próximo quadro
var _toques := 0
var _errados := 0
var _perigos := 0
var _em_perigo := false
var _por_um_fio := 0
var _ritmo := false
var _comecou := -1.0                           # quando apertou Novo jogo
var _mao_t := 0.0                              # última vez que as mãos fizeram alguma coisa
var _mao_onde := "menu"
var _mao_n := 0
var _primeira := -1.0
var _luta_t := -1.0
var _vazios: Array[Array] = []                 # [segundos sem ação, quando começou, de onde, até o quê]
var _s_folha := -1.0                           # quanto da folha da história ela já percorreu
var _s_traco := -1.0                           # metros do traço em que a mão do robô está
var _teima := {}                               # vaso -> golpes que o robô já deu nele
var _quebrou := 0
var _gotas := 0
var _agiram := {}                              # traço -> vezes em que fez alguma coisa
var _acabou := false
var _abertas: Array[String] = []               # "fechadura:prêmio"
var _escolheu_em := -1.0
var _acendeu := 0
var _no_vazio := 0

func _ready() -> void:
	process_mode = Node.PROCESS_MODE_ALWAYS
	if Game.pedido("criterios"): set_physics_process(false); RenderingServer.render_loop_enabled = false; add_child(load(Game.valor("criterios") if Game.valor("criterios").ends_with(".gd") else "res://tools/testes/criterios.gd").new()); return
	var m := Game.missoes; m.passo.connect(_passo); m.missao_feita.connect(func(id: String) -> void: diz("missão feita: " + id); if Game.valor("ate") == id: _fecha(0)); m.abriu.connect(_abriu); m.explorou.connect(_fim_da_volta); m.acabou.connect(_fim_da_parte)
	Game.combate.tracos.ganhou.connect(func(id: String) -> void: _mao("escolha"); diz("  traço: %s" % InkTraits.ficha(id).nome)); Game.combate.tracos.agiu.connect(func(id: String) -> void: _agiram[id] = int(_agiram.get(id, 0)) + 1); Game.pagina_ganha.connect(func(p: String) -> void: diz("  página: " + p)); Game.aviso.connect(func(s: String) -> void: if s != "" and not s.begins_with("traco") and not s.begins_with("toque") and not s.begins_with("premio") and s != "Falta tinta": diz("  aviso: " + s)); Game.invocacoes.invocou.connect(func(p: String) -> void: _chamou[p] = int(_chamou.get(p, 0)) + 1); Game.jogador.caiu.connect(_caiu); Game.jogador.por_um_fio.connect(func(_de: Vector3) -> void: _por_um_fio += 1); Game.combate.venceu.connect(func(e: InkEnemy) -> void: diz("  venceu %s em %.1f" % [e.tipo, e.global_position.x]))
	if Game.pedido("estreias"): add_child(load("res://tools/testes/estreias.gd").new())
	if Game.pedido("peso"): add_child(load("res://tools/testes/peso.gd").new())
	if Game.pedido("limite"): _limite = float(Game.valor("limite"))
	_pula = Game.pedido("pula"); _dedos = Game.pedido("dedos"); _ritmo = Game.pedido("ritmo"); _maluco = Game.pedido("maluco"); _nada = float(Game.valor("nada")) if Game.pedido("nada") else 0.0; if _pula or _dedos or _ritmo or _maluco or _nada > 0.0: Game.auto = false
	m.rito.pincelada.connect(func(_n: int) -> void: _mao("pincelada"))
	_pasta = Game.valor("fotos")
	if _pasta != "":
		DirAccess.make_dir_recursive_absolute(_pasta); Game.auto = false; RenderingServer.render_loop_enabled = false
		for p in Game.valor("passos").split(",", false): var q := p.split("@"); _fotos[q[0]] = Array(q[1].split("+")).map(func(v: String) -> float: return float(v)); _faltam += q[1].split("+").size()
		_marca_fotos("menu")
		if Game.pedido("telas"): _faltam += 1000; _telas(Game.valor("telas").split(","))

func _abriu(id: String, p: String) -> void: _t_passo = 0.0; _abertas.append("%s:%s" % [id, p]); _mao("baú"); diz("  abriu %s: %s" % [id, p])

func _fim_da_parte() -> void:
	_acabou = true; diz("FIM DA PARTE 1" if Game.missoes.capitulo == 1 else "FIM DO CAPÍTULO %d" % Game.missoes.capitulo); print("noite: %d lanternas pintadas, %d golpes no vazio, %d recomeços sem luz" % [_acendeu, _no_vazio, Game.missoes.noite.sem_luz]); if Game.pedido("segue") and Chapters.existe(Game.missoes.capitulo + 1): _segue_viagem(); return
	if Game.pedido("baus") and (not Game.missoes.para_abrir().is_empty() or Game.missoes.pedidos.faltam() > 0): _volta_aos_baus(); return
	await get_tree().create_timer(30.0 if "fim@" in Game.valor("passos") else 2.0, true, false, true).timeout; _fecha(0)

## "Continuar" na tela de fim: o próximo capítulo é montado e outro robô assume.
func _segue_viagem() -> void:
	var h := Game.hud; while not h.fim.visible or h.fim._menu == null or not h.fim._menu.ativo: await get_tree().process_frame
	await get_tree().create_timer(0.5, true, false, true).timeout; diz("segue para o capítulo seguinte")
	for v in [true, false]: var e := InputEventAction.new(); e.action = "usar"; e.pressed = v; Input.parse_input_event(e)

func _fim_da_volta() -> void:
	_acabou = true; diz("EXPLORAÇÃO FEITA: %d de %d abertas" % [Game.dados.fechaduras.size(), Game.missoes.fechaduras().size()]); if not Game.missoes.para_abrir().is_empty(): diz("DEFEITO: sobrou fechadura que ele já sabia abrir")
	await get_tree().create_timer(1.5, true, false, true).timeout; _fecha(0)

## Depois de uma queda ele precisa voltar inteiro, no mesmo passo da história.
func _caiu() -> void:
	_quedas += 1; _caiu_em = _passo_n; var antes := Game.missoes.atual; var t0 := _t; diz("  caiu em luta (vida %d)" % Game.jogador.vida)
	while Game.jogador and (Game.jogador.estado == PlayerController.VENCIDO or Game.hud.pincel.coberta): await get_tree().physics_frame
	if Game.jogador == null: return
	diz("  %s | %s | de volta em %.1f s" % [Game.hud.quase._titulo.text, Game.hud.quase._sub.text, _t - t0]); if _t - t0 > 2.2: diz("DEFEITO: a volta demorou demais")
	diz("  levantou com %d de %d de vida, na missão %d" % [Game.jogador.vida, Game.dados.vida_max, Game.missoes.atual])
	if Game.jogador.vida < Game.dados.vida_max - 0.5 or Game.missoes.atual != antes: diz("DEFEITO: a luta não recomeçou com vida cheia"); _fecha(1)

func diz(s: String) -> void:
	var j := Game.jogador; print("[%6.1f s] %s   (x %.1f, vida %d, tinta %d)" % [_t, s, j.global_position.x, j.vida, j.tinta.valor])

## As fotos de um momento: liga o desenho um instante antes, guarda a tela e desliga de novo.
func _marca_fotos(chave: String) -> void:
	if not _fotos.has(chave): return
	for seg: float in _fotos[chave]: _foto(chave.replace(":", "_"), seg)
	_fotos.erase(chave)

func _foto(nome: String, seg: float) -> void:
	await get_tree().create_timer(maxf(seg - 0.12, 0.01), true, false, true).timeout; RenderingServer.render_loop_enabled = true
	await get_tree().create_timer(0.12, true, false, true).timeout; await RenderingServer.frame_post_draw
	get_viewport().get_texture().get_image().save_png("%s/%s_%04d.png" % [_pasta, nome, roundi(seg * 100)]); print("    peso %s: %d mil triângulos, %d chamadas" % [nome, Performance.get_monitor(Performance.RENDER_TOTAL_PRIMITIVES_IN_FRAME) / 1000.0, Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME)]); RenderingServer.render_loop_enabled = false; _faltam -= 1
	if _faltam <= 0: await get_tree().process_frame; _fecha(0)

## Abre cada tela pedida assim que o jogador tem o comando e fotografa.
func _telas(l: PackedStringArray) -> void:
	while Game.hud == null or not Game.hud.em_jogo or Game.cena or Game.missoes.alvo_x == INF: await get_tree().physics_frame
	await get_tree().create_timer(1.2, true, false, true).timeout; var h := Game.hud
	for t in l:
		if t.begins_with("livro"): h.livro.abre(); h.livro._muda_aba(int(t.right(1)))
		elif t == "pausa": h.pausa.abre()
		await get_tree().create_timer(0.7, true, false, true).timeout; RenderingServer.render_loop_enabled = true; for i in 3: await RenderingServer.frame_post_draw
		get_viewport().get_texture().get_image().save_png("%s/tela_%s.png" % [_pasta, t]); RenderingServer.render_loop_enabled = false
		if h.livro.aberto: h.livro.fecha()
		if h.pausa.visible: h.pausa.fecha()
		await get_tree().create_timer(0.4, true, false, true).timeout
	_fecha(0)

func _passo(id: String, n: int, tipo: String) -> void:
	if n == 0 and Game.missoes.atual >= 0: _liga_brindes()
	_passo_n += 1; _marca_fotos("%s:%d" % [id, n]); _t_passo = 0.0; _x_passo = Game.jogador.global_position.x; diz("%s %d %s" % [id, n, tipo])

func _fecha(cod: int) -> void:
	for a: String in _toque: _solta(a)
	var d := Game.dados; if _dedos: print("toques na tela: %d | toques que viraram outro comando: %d" % [_toques, _errados])
	if _pula: print("cenas puladas: %d" % _cenas_puladas)
	if _ritmo: _conta_ritmo()
	print("pelo caminho: %d coisas quebradas, %d gotas de cor (%d douradas), %d tufos cortados, %d desenhos: %s" % [_quebrou, _gotas, d.douradas, Game.combate.capim.cortados if Game.combate and Game.combate.capim else 0, d.lacunas.size(), d.lacunas])
	print("fechaduras: %d de %d | %s | vistas e fechadas: %s | níveis: %s | penas guardadas: %d" % [d.fechaduras.size(), Game.missoes.fechaduras().size() if Game.missoes else 0, _abertas, d.vistas, d.niveis, d.penas])
	print("traços: %s | agiram: %s | manchas estouradas: %d" % [d.tracos, _agiram, Game.combate.tracos.estouros if Game.combate else 0])
	if Game.combate and Game.combate.fraquezas: print("golpes em cheio: %d | mal arranhou: %d" % [Game.combate.fraquezas.cheios, Game.combate.fraquezas.arranhoes])
	print("traço vivo: x%d no melhor momento | esquivas por um fio: %d | retoques: %d" % [Game.combate.traco.melhor if Game.combate else 0, _por_um_fio, Game.jogador.retoque.vezes if Game.jogador else 0]); print("RESUMO tempo %.0f s | quedas %d | pulos %d | chamadas %s | especiais %d | páginas %s | rostos %s | artefatos %s | vestígios %s | memórias %d | imagens %s" % [_t, _quedas, _pulos, _chamou, _especiais, d.paginas, d.rostos, d.artefatos, d.vestigios, d.memorias.size(), d.imagens]); get_tree().quit(cod)

# ---------------------------------------------------------------- ritmo: quanto tempo as mãos ficam paradas
func _liga_brindes() -> void:
	var c := Game.combate; if c.coisas == null or c.coisas.quebrou.is_connected(_um_quebrou): return
	c.coisas.quebrou.connect(_um_quebrou); c.gotas.pegou.connect(func(_n: int, _o: bool) -> void: _gotas += 1; _mao("gota"))

func _um_quebrou(_t1: String) -> void: _quebrou += 1; _mao("quebrou")

func _mao(oque: String) -> void:
	if _comecou < 0.0: return
	if _primeira < 0.0: _primeira = _t - _comecou
	var vazio := _t - _mao_t; if vazio > 5.0: _vazios.append([vazio, _mao_t - _comecou, _mao_onde, oque])
	_mao_t = _t; _mao_n += 1; var m := Game.missoes; _mao_onde = "%s:%d" % [m.lista()[m.atual].id if m.atual >= 0 else "prologo", Game.dados.get("passo", 0)]

func _conta_ritmo() -> void:
	_vazios.sort_custom(func(a: Array, b: Array) -> bool: return a[0] > b[0]); var n := _vazios.filter(func(v: Array) -> bool: return v[0] > 20.0).size()
	print("RITMO: primeira ação aos %.0f s, primeira luta aos %.0f s, %d ações em %.0f s | maior intervalo %.0f s, acima de 20 s: %d" % [_primeira, _luta_t, _mao_n, _t - _comecou, _vazios[0][0] if not _vazios.is_empty() else 0.0, n])
	for v: Array in _vazios.slice(0, 14): print("   %5.1f s sem as mãos, a partir de %5.0f s: de %s até %s" % [v[0], v[1], v[2], v[3]])

# ---------------------------------------------------------------- dedos do robô
func _aperta(a: String, quadros := 3) -> void:
	if _toque.has(a) or float(_pausa.get(a, 0.0)) > 0.0: return
	_toque[a] = quadros; _pausa[a] = 0.10; _poe(a); _mao(a)

func _segura(a: String, sim: bool) -> void:
	if _toque.has(a): return
	var ja: bool = _na_tela.has(a) if _dedos else Input.is_action_pressed(a)
	if sim and not ja:
		_poe(a); if a in ["defender", "atacar"]: _mao(a)
	elif not sim and ja: _solta(a)

func _poe(a: String) -> void:
	if _dedos: var n := 1 + ["atacar", "pular", "esquivar", "defender", "especial"].find(a) if not a.begins_with("pagina") else 6 + int(a.right(1)); n = 11 if a == "usar" else 14 if a == "livro" else 15 if a == "tinteiro" else n; _na_tela[a] = n; _dedo(n, _lugar_de(a), true)
	elif a == "livro": _tecla(true)                                                      # o livro escuta o aperto e o soltar, não o estado
	else: Input.action_press(a)

## A tecla do livro de verdade (uma ação inventada soltaria a direção que ele segura).
func _tecla(v: bool) -> void: var e := InputEventKey.new(); e.keycode = KEY_Q; e.physical_keycode = KEY_Q; e.pressed = v; Input.parse_input_event(e)

func _solta(a: String) -> void:
	if not _dedos and a == "livro": _tecla(false)
	elif not _dedos: Input.action_release(a)
	elif _na_tela.has(a): _dedo(_na_tela[a], _lugar_de(a), false); _na_tela.erase(a); _soltos[a] = true

func _lugar_de(a: String) -> Vector2: var h := Game.hud; return h.cartas[int(a.right(1)) - 1].get_global_rect().get_center() if a.begins_with("pagina") else h.toque._bot[a].c

## A mão que pinta: encosta no começo do traço e segue por ele, no passo de uma pessoa.
func _pincela(dt: float) -> bool:
	var f: FingerPaint = Game.hud.historia.dedo                                        # a folha inteira, nos painéis da história
	if f.ativo and Game.hud.historia.visible:
		if Game.pedido("parado"): return true                                          # ninguém toca: o pincel tem de se virar sozinho
		if _s_folha < 0.0: _s_folha = 0.0; _dedo(13, f.guia(0.0), true); return true
		_s_folha = minf(_s_folha + dt * 0.30, 1.0); _arrasta(13, f.guia(_s_folha)); _mao("folha"); return true
	if _s_folha >= 0.0: _dedo(13, f.guia(_s_folha), false); _s_folha = -1.0
	if _na_pena(dt) or _no_bau(): return true
	if _no_mapa(dt) or _na_corrida(): return true
	var g: Node3D = Game.missoes.rito.get("_gesto")
	if g == null or g.sozinho or not g._ativo:
		if _s_traco >= 0.0: _dedo(13, _na_guia(g, g._total) if g != null else get_viewport().get_visible_rect().get_center(), false)
		_s_traco = -1.0; return g != null
	if _s_traco < 0.0: _s_traco = 0.0; _dedo(13, _na_guia(g, 0.0), true); return true
	_s_traco = minf(_s_traco + dt * 2.6 * g.escala, g._total); _arrasta(13, _na_guia(g, _s_traco)); _mao("traço"); return true

## O mapa da serra: o dedo encosta na bolinha azul e vai riscando até a dourada.
var _s_mapa := -1.0
func _no_mapa(dt: float) -> bool:
	var f := MapSheet.viva
	if not is_instance_valid(f) or not f.ativo or f.sozinho:
		if _s_mapa >= 0.0: _dedo(14, get_viewport().get_visible_rect().size * Vector2(0.5, 0.8), false); _s_mapa = -1.0
		return false
	if _s_mapa < 0.0: _s_mapa = 0.0; _dedo(14, f.guia_tela(0.0), true); return true
	_s_mapa = minf(_s_mapa + dt * 2.9 / maxf(f.w.ate - f.w.de, 1.0), 1.06); _arrasta(14, f.guia_tela(_s_mapa)); _mao("mapa"); return true

## Cavalgando: quando a corrida pede um traço, o dedo vai um pouco à frente dele.
var _s_corrida := false
func _na_corrida() -> bool:
	var f := RidePen.viva; var quer := is_instance_valid(f) and f.pede and f.guia != Vector3.INF
	if quer: if not _s_corrida: _s_corrida = true; _dedo(15, f.guia_tela(), true)
	if quer: _arrasta(15, f.guia_tela()); _mao("corrida"); return true
	if _s_corrida: _s_corrida = false; _dedo(15, get_viewport().get_visible_rect().size * 0.5, false)
	return false

## A folha que a pena termina: o dedo passa por cima do desenho.
var _s_pena := -1.0
func _na_pena(dt: float) -> bool:
	var h := Game.hud; var f: FingerPaint = h.folha.dedo
	if h.livro.aberto and h.livro._pena:                                                 # escolhe uma página qualquer e manda terminar
		_espera_ui += dt; if _espera_ui < 0.9: return true
		_espera_ui = 0.0; if not _dedos: _evento("usar"); return true
		for a: Array in h.livro._areas: if (a[2] as Callable).get_method() == "_termina": _tapa((a[0] as Control).get_global_transform() * (a[1] as Rect2).get_center())
		return true
	if f.ativo and h.folha.visible:
		if _s_pena < 0.0: _s_pena = 0.0; _dedo(13, f.guia(0.0), true); return true
		_s_pena = minf(_s_pena + dt * 0.42, 1.0); _arrasta(13, f.guia(_s_pena)); _mao("pena"); return true
	if _s_pena >= 0.0: _dedo(13, f.guia(_s_pena), false); _s_pena = -1.0
	return h.folha.visible

## Os três contornos do baú: cada vez ele toca em um diferente.
func _no_bau() -> bool:
	if not Game.hud._escolhendo: _escolheu_em = -1.0; return false
	if _escolheu_em < 0.0: _escolheu_em = _t
	if _t - _escolheu_em < 0.8: return true
	_escolheu_em = _t; var f: Node3D = null
	for q: Node3D in Game.missoes.fechaduras().values(): if q.get("_pronto"): f = q
	if f == null: return true
	var l: Array = f._ops; var k := int(Game.valor("premio")) if Game.pedido("premio") else _abertas.size() % l.size(); _tapa(f.get_viewport().get_camera_3d().unproject_position(l[k].global_position)); _mao("contorno"); return true

## O fim da Parte 1 com baús para trás: ele escolhe "Continuar explorando". A cena é montada de novo e outro robô assume.
func _volta_aos_baus() -> void:
	var h := Game.hud; while not h.fim.visible or h.fim._menu == null or not h.fim._menu.ativo: await get_tree().process_frame
	await get_tree().create_timer(0.5, true, false, true).timeout; diz("vai explorar o que ficou para trás: %s" % [Game.missoes.para_abrir().map(func(f: Node3D) -> String: return f.id)])
	var i: int = h.fim._menu.itens.map(func(o: Dictionary) -> String: return o.texto).find("Continuar explorando"); if i < 0: diz("DEFEITO: o fim não oferece explorar"); _fecha(1); return
	h.fim._menu._marca(i)
	if _dedos: _tapa(h.fim._menu.get_global_transform() * h.fim._menu._retangulo(i).get_center())
	else: for v in [true, false]: var e := InputEventAction.new(); e.action = "usar"; e.pressed = v; Input.parse_input_event(e)

func _arrasta(i: int, p: Vector2) -> void: var e := InputEventScreenDrag.new(); e.index = i; e.position = get_tree().root.get_final_transform() * p; e.relative = Vector2(6, 0); Input.parse_input_event(e)

func _na_guia(g: Node3D, s: float) -> Vector2: var q: Vector2 = g.em(s); return g.get_viewport().get_camera_3d().unproject_position(g.global_transform * Vector3(q.x, q.y, 0.0))

func _dedo(i: int, p: Vector2, v: bool) -> void: var e := InputEventScreenTouch.new(); e.index = i; e.position = get_tree().root.get_final_transform() * p; e.pressed = v; Input.parse_input_event(e); _toques += int(v)

## Um toque curto em um ponto da tela.
func _tapa(p: Vector2) -> void: _dedo(12, p, true); await get_tree().physics_frame; _dedo(12, p, false)

## O polegar esquerdo: encosta no direcional e arrasta.
func _polegar(v: Vector2) -> void:
	var b := Vector2(Game.hud.toque.margem.x + 150, Game.hud.area.size.y - Game.hud.toque.margem.w - 150)
	if v == Vector2.ZERO:
		if _na_tela.has("dir"): _na_tela.erase("dir"); _dedo(0, b, false)
	else:
		if not _na_tela.has("dir"): _na_tela.dir = 0; _dedo(0, b, true)
		var e := InputEventScreenDrag.new(); e.index = 0; e.position = get_tree().root.get_final_transform() * (b + v.limit_length(1.0) * 92.0); e.relative = v.limit_length(1.0) * 92.0; Input.parse_input_event(e)

func _evento(a: String) -> void:
	if _dedos: _toca_na_tela(); return
	for v in [true, false]: var e := InputEventAction.new(); e.action = a; e.pressed = v; Input.parse_input_event(e)

## Onde a pessoa tocaria agora: a opção do menu ou o meio da tela.
func _toca_na_tela() -> void:
	var h := Game.hud; var s := h.area.size
	if h.menu.visible and h.menu._menu.ativo: var i := 1 if not Game.pedido("continua") and SaveManager.existe() else 0; _tapa(h.menu._menu.get_global_transform() * h.menu._menu._retangulo(i).get_center())
	elif h.fim.visible or h.menu.visible: return
	elif h.escolha.visible: _tapa(h.escolha._cartas[Game.dados.tracos.size() % h.escolha._cartas.size()].get_global_rect().get_center())      # o primeiro toque levanta o papiro, o segundo fica com ele
	else: _tapa(s * Vector2(0.5, 0.45))

func _anda(x: float, z := 0.0) -> void:
	if _dedos: _polegar(Vector2(x, z)); return
	_segura("direita", x > 0.0); _segura("esquerda", x < 0.0); _segura("frente", z > 0.0); _segura("fundo", z < 0.0)

# ---------------------------------------------------------------- o que fazer
func _physics_process(dt: float) -> void:
	_t += dt; _t_passo += dt; var hud := Game.hud
	if Game.cam and Game.cam.cam and not Game.cam.cam.global_transform.is_finite(): diz("DEFEITO: câmera sem lugar (NaN)"); _fecha(1); return
	if Game.pedido("traca") and int(_t) != int(_t - dt) and Game.jogador: diz("traça: %s, vel %s, alvo %.1f, toques %s, cena %s" % [Game.jogador.global_position, Game.jogador.velocity, Game.missoes.alvo_x if Game.missoes else 0.0, _na_tela.keys(), Game.cena])
	if Game.missoes and not Game.missoes.noite.passou.is_connected(_furou): Game.missoes.noite.passou.connect(_furou)
	for a: String in _pausa: _pausa[a] = maxf(float(_pausa[a]) - dt, 0.0)
	for a: String in _toque.keys(): _toque[a] -= 1; if _toque[a] <= 0: _toque.erase(a); _solta(a)
	if _dedos:
		for a: String in ["atacar", "defender", "pular", "esquivar", "especial"]:
			if Input.is_action_pressed(a) and not _na_tela.has(a) and not _soltos.has(a): _errados += 1; if _errados < 6: diz("DEFEITO: um toque virou " + a)
		_soltos.clear()
	if hud == null or Game.jogador == null: return
	_mede_chefe(dt)
	if _ritmo and _comecou < 0.0 and (hud.historia.visible or hud.em_jogo): _comecou = _t; _mao_t = _t
	if _ritmo and _luta_t < 0.0 and Game.missoes.em_luta: _luta_t = _t - _comecou
	if _nada > 0.0 and not _acabou and hud.em_jogo and _t_passo < _nada: _anda(0); _segura("defender", false); _segura("livro", false); return
	if _maluco and not _acabou and hud.em_jogo and not hud.escolha.visible: if _bagunca(dt): return
	if not _acabou and (_pasta != "" or _pula or _dedos or _ritmo or _maluco or _nada > 0.0): if not _pincela(dt): _le_historia(dt)
	if _pula and hud.historia.visible and hud.historia.pode_pular: hud.historia.pula()
	if _pula and hud.pular.visible and not hud.pressa: _cenas_puladas += 1; hud.pula_cena()
	if _acabou:                                                                          # no fim ele não aperta mais nada: "Voltar ao menu" recomeçaria tudo
		if hud.fim.visible: _marca_fotos("fim")
		return
	if hud.historia.visible and Game.missoes.atual < 0: _marca_fotos("prologo")
	if (hud.menu.visible or hud.fim.visible) and _pasta == "" or (hud.menu.visible and _t > 6.0):
		_descanso_ui -= dt
		if _descanso_ui <= 0.0: _descanso_ui = 1.0; if not Game.pedido("continua") and SaveManager.existe(): _evento("frente")
		if _descanso_ui == 1.0: _evento("usar")
		return
	if _t_passo > _limite:
		diz("TRAVADO: vivos %d, alvo %.1f, cena %s, estado %d" % [Game.combate.vivos(), Game.missoes.alvo_x, Game.cena, Game.jogador.estado])
		print("   em luta: %s, pintando: %s, em cena: %s, convite: %s, tempo: %.2f, pausa: %s, fala: %s" % [Game.missoes.em_luta, Game.missoes._pintando, Game.missoes.em_cena(), Game.missoes.convite_extra, Engine.time_scale, get_tree().paused, Game.hud.fala_.aberta()])
		print("   livre: %s, menu: %s, limite: %s, no chão: %s, livro: %s, teclas: %s" % [Game.jogador.livre(), Game.menu, Game.jogador.limite, Game.jogador.is_on_floor(), Game.hud.livro.aberto, ["direita", "esquerda", "frente", "fundo", "defender"].filter(func(t: String) -> bool: return Input.is_action_pressed(t))])
		var gs: Variant = Game.missoes.rito.get("_gesto"); print("   auto %s, pincel: %s" % [Game.auto, "nenhum" if gs == null else "sozinho %s, ativo %s, feito %.2f de %.2f" % [gs.sozinho, gs._ativo, gs._feito, gs._total]])
		for q: InkEnemy in Game.combate.inimigos: print("   %s %s há %.1f s em (%.1f, %.1f), dá para acertar: %s" % [q.tipo, q.estado, q.t, q.global_position.x, q.global_position.z, q.alvejavel])
		_fecha(1); return
	if Game.cena or not hud.em_jogo or Game.jogador.estado == PlayerController.VENCIDO: _anda(0); _segura("defender", false); _segura("atacar", false); _segura("livro", false); return
	if Game.pedido("volta") and _t_passo < float(Game.valor("volta")) and not Game.missoes.em_luta: 
		_anda(-1.0); _aperta("pular", 12)
	elif Game.missoes.em_luta: _luta_(dt)
	elif (Game.pedido("rumo") or Game.pedido("desvia")) and _perdido(dt): pass
	else: _segue(dt)

## --rumo: cada vez que o jogo passa a esperar outra coisa, fica parado uns segundos e anota o que a tela diz. --desvia: em vez de parar, vai para o lado errado, passa do ponto e recusa o que é opcional.
var _rumo_em := ""
var _rumo_t := 0.0
var _rumo_visto := {}
var _rumo_lado := 1.0
func _perdido(dt: float) -> bool:
	var m := Game.missoes; var h := Game.hud; var j := Game.jogador; var desvia := Game.pedido("desvia")
	if m.mergulho and desvia:                                                                # direto para a boca do outro lado, sem apanhar nada
		var c: Node3D = m.mergulho; var v := Vector2(float(c.b if c.quer_sair > 0.0 else c.a) - j.global_position.x - c.quer_sair * 1.6, 0.0); if absf(v.x) < 1.2: v.y = -1.0
		_anda(signf(v.x) if absf(v.x) > 0.6 else 0.0, v.y); if m.mergulho.pede_arrancada(): _aperta("esquivar", 4)
		return true
	if m.montado or m.quieto or m.mergulho or not j.livre(): return false
	var em := "%d|%s|%s|%s" % [_passo_n, h._obj_tx.text if h._obj.visible else "", "-" if m.alvo_x == INF else str(roundi(m.alvo_x / 4.0)), m.convite_extra]
	if em != _rumo_em:
		_rumo_em = em; if _rumo_visto.get(_passo_n, 0) < 7: _rumo_visto[_passo_n] = int(_rumo_visto.get(_passo_n, 0)) + 1; _rumo_t = maxf(float(Game.valor("rumo")), 9.0); _rumo_lado = -1.0 if m.alvo_x == INF else -signf(m.alvo_x - j.global_position.x)
	if _rumo_t <= 0.0: return false
	_rumo_t -= dt; _t_passo = 0.0; _segura("defender", false); _segura("livro", false)
	if not desvia: _anda(0)
	else:
		_anda(_rumo_lado if _rumo_t > 4.0 else -_rumo_lado); if absf(j.velocity.x) < 0.6: _aperta("pular", 20)
	if _rumo_t <= 0.0:
		var mi: Dictionary = m.lista()[m.atual]; var p: Dictionary = mi.passos[int(Game.dados.passo)]; var x := j.global_position.x
		print("RUMO %d %s:%d %s %s x %.1f | alvo %s | obj: %s | dica: %s | pode: %s | voz: %s | seta %.0f%s" % [m.capitulo, mi.id, int(Game.dados.passo), p.tipo, p.get("nome", p.get("id", "")), x, "nenhum" if m.alvo_x == INF else "%+.1f" % (m.alvo_x - x), h._obj_tx.text if h._obj.visible else "(nada)", h._dica_acao, h.oferta, h.voz._texto.text, h._parado, "" if m.alvo_x != INF or h._dica_acao != "" else " | MUDO"])
	return true

## Um jogador impaciente: aperta o que não foi pedido. Devolve true quando ele teima em andar para o lado errado.
func _bagunca(dt: float) -> bool:
	if hud_pula() and randf() < 0.004: _cenas_puladas += 1; Game.hud.pula_cena()
	if randf() < 0.10: _aperta(["atacar", "atacar", "usar", "pular", "esquivar", "defender", "especial", "tinteiro", "pagina_1", "pagina_2", "pagina_3", "pagina_4"].pick_random(), randi_range(2, 9))
	_teimoso -= dt; if _teimoso <= 0.0 and randf() < 0.003: _teimoso = randf_range(0.4, 2.0); _rumo = [-1.0, -1.0, 1.0, 0.0].pick_random()
	if _teimoso > 0.0 and not Game.cena: _anda(_rumo, randf_range(-1.0, 1.0)); return true
	return false
func hud_pula() -> bool: return Game.hud.pular.visible and not Game.hud.pressa

## No modo de fotos as falas correm no tempo de quem lê.
func _le_historia(dt: float) -> void:
	var h := Game.hud; var pronto := (h.fala_.aberta() and not h.fala_._escreve) or (h.conquista.visible and h.conquista._pronto) or (h.historia.visible and h.historia._gota.visible) or h.escolha.pronto
	if _dedos: pronto = pronto or h.fala_.aberta() or Game.missoes.rito._ativa                     # sem esperar o texto: o primeiro toque completa, o segundo avança
	var pinta: bool = Game.missoes.rito._ativa and not _dedos; if pinta: pronto = true
	_espera_ui = _espera_ui + dt if pronto else 0.0; var letras := float(h.fala_._texto.text.length() if h.fala_.aberta() else h.historia._texto.text.length()); var le := 7.0 if h.escolha.pronto and _ritmo else 0.35 + letras * 0.037 if _ritmo and not h.conquista.visible else 1.6
	if _espera_ui > (0.4 if _dedos or pinta else le): _espera_ui = 0.0; _evento("usar")

## Um desenho opcional ao alcance: aperta "Pintar".
func _convite() -> bool:
	if _pula and Game.missoes.pegadas._opcoes.is_empty() and Game.missoes.convite_extra == "" and Game.hud.oferta != "Mergulhar" and not (Game.missoes.alvo_x != INF and Game.missoes.noite.ao_alcance(Game.jogador.global_position) != null) or Game.hud.oferta == "" or Game.pedido("telas") or Game.missoes.explorando and Game.hud.oferta == Game.missoes.roteiro.depois.sair and not Game.missoes.para_abrir().is_empty(): return false
	var k := roundi(Game.jogador.global_position.x / 4.0); if int(_teima.get(k, 0)) > 3: return false
	_anda(0); _segura("defender", false); if not _toque.has("usar") and float(_pausa.get("usar", 0.0)) <= 0.0: _aperta("usar", 4); _pausa["usar"] = 0.8; _teima[k] = int(_teima.get(k, 0)) + int(Game.jogador.livre() and Game.missoes.noite.ao_alcance(Game.jogador.global_position) == null and Game.missoes.convite_extra == "" and Game.missoes.portas == null); if _teima[k] == 4: diz("DEFEITO: apertou %s e nada aconteceu" % Game.hud.oferta)
	return true

## Ferido e com o monstro longe: segura o livro até ficar inteiro.
var _em_vao := 0.0                             # segundos segurando o livro sem nada acontecer
func _retoca(j: PlayerController, longe: bool) -> bool:
	var r := j.retoque; var quer: bool = longe and j.is_on_floor() and r.pode() and j.vida < Game.dados.vida_max * (0.95 if r.fazendo else 0.55)
	_segura("livro", quer); if quer: _anda(0); _mao("retoque")
	_em_vao = _em_vao + get_physics_process_delta_time() if quer and not r.fazendo else 0.0
	if _em_vao > 1.8: _em_vao = 0.0; _segura("livro", false); diz("DEFEITO: segurou o livro e o retoque não veio")
	return quer

func _furou(_e: InkEnemy) -> void: _no_vazio += 1

## De noite: lanterna que pede alguma coisa vem antes de tudo; depois, lutar onde há luz. Devolve true quando já decidiu o que fazer neste quadro.
var _lampada_t := 0.0
var _quer_l: Node3D
func _de_noite(p: Vector3, luta: bool) -> bool:
	var n := Game.missoes.noite; if not n.ativa or not Game.missoes.no_escuro(): return false
	var l := n.ao_alcance(p); if l and l.estado == "quebrada" and Game.molhado <= 0.0 and "azul" not in Game.dados.tinteiros: l = null
	_lampada_t -= get_physics_process_delta_time()
	if l and (luta or absf(Game.missoes.alvo_x - l.global_position.x) < 0.1) and (l.estado != "acesa" or l.carga < 0.35):
		_anda(0); _segura("defender", false); _segura("livro", false); if _lampada_t > 0.0: return true
		_lampada_t = 0.5; if n.convite(l) != "": _aperta("usar", 4); _acendeu += 1
		else: _aperta("tinteiro", 4)
		return true
	if not luta:
		if n.procurando and Game.invocacoes.impede("lanterna") == "" and Game.nivel.luz_em(Vector3(Game.missoes.alvo_x, p.y + 0.3, p.z)) < 0.45: _aperta("pagina_%d" % (Game.dados.atalhos.find("lanterna") + 1))
		return false
	var quer: Node3D = null; var lim := Game.jogador.limite; var fixa: Node3D = _quer_l; _quer_l = null
	for q: Node3D in (n.postes if n.defendendo else [] if Game.tem("lanterna") or _luz_perto(p.x) != INF else n.lampadas().values().filter(func(o: Node3D) -> bool: return o.global_position.x > lim.x + 0.5 and o.global_position.x < lim.y - 0.5)):
		if (q.estado != "acesa" or not q.de_azul and q.carga < 0.30) and (quer == null or absf(q.global_position.x - p.x) < absf(quer.global_position.x - p.x)): quer = q
	if is_instance_valid(fixa) and quer and fixa.estado != "acesa" and fixa.global_position.x > lim.x and fixa.global_position.x < lim.y: quer = fixa                    # no meio de duas ele não fica em dúvida
	_quer_l = quer
	if quer and not n.lampadas().values().any(func(o: Node3D) -> bool: return n.soprada(o)): _segura("defender", false); _anda(signf(quer.global_position.x - p.x)); _anda(signf(quer.global_position.x - p.x), 0.0); return true
	return false

## Onde esperar um monstro que está no escuro: no meio da luz mais perto dele.
func _luz_perto(x: float) -> float:
	var melhor := INF; for q: Node3D in Game.missoes.noite.lampadas().values(): if q.estado == "acesa" and absf(q.global_position.x - x) < absf(melhor - x) and q.global_position.x > Game.jogador.limite.x and q.global_position.x < Game.jogador.limite.y: melhor = q.global_position.x
	return melhor

## Segura atacar até a arma encher e solta na hora: contra o Monge de casca inteira, as paredes de gelo e quando a história pede.
func _pesa(e: InkEnemy = null) -> bool:
	var j := Game.jogador; var a := j.arma; var mm := Game.missoes; if a.estado == MindWeapon.PESADO: _segura("atacar", false); _anda(0); return true
	var quer: bool = Game.dados.get("pesado", false) and j.livre() and j.is_on_floor() and (mm.pede_pesado and a._gelo_perto() != null or e != null and e.tipo == "monge" and e.get("inteira") == true and e.alvejavel and absf(e.global_position.x - j.global_position.x) < 4.2)
	if a.estado != MindWeapon.GUIA and j.tinta.valor < 14.0: quer = false
	if not quer: if _carrega: _carrega = false; _segura("atacar", false)
	if not quer: return false
	_segura("defender", false); _carrega = true; var w := a._gelo_perto(); var d: float = (w.global_position.x if w else e.global_position.x) - j.global_position.x; _anda(signf(d) if signf(d) != j.lado else 0.0); _segura("atacar", not (a.carga >= 1.0 and mm.hora_pesado)); return true
var _carrega := false

func _segue(dt: float) -> void:
	if Game.missoes.quieto: _anda(0); return
	if Game.missoes.mergulho: var r := Game.missoes.mergulho.rumo(); _anda(r.x if absf(r.x) > 0.25 else 0.0, r.y if absf(r.y) > 0.25 else 0.0); if Game.missoes.mergulho.pede_arrancada(): _aperta("esquivar", 4)
	if Game.missoes.mergulho: if Game.missoes.mergulho.pede_golpe() and Engine.get_physics_frames() % 22 == 0: _aperta("atacar", 3)
	if Game.missoes.mergulho: return
	if Game.missoes.montado:
		_anda(0); _segura("defender", false); if Game.missoes.pede_salto: _aperta("pular", 4)
		if Game.missoes.pede_golpe: _aperta("atacar", 4)
		if Game.missoes.pede_giro: _aperta("esquivar", 4)
		if Game.missoes.pede != "": _aperta(Game.missoes.pede, 4)
		return
	if Game.missoes.pede != "" and Game.combate.vivos() == 0: _aperta(Game.missoes.pede, 4)
	if Game.missoes.fareja and Game.invocacoes.impede("lobo") == "" and Game.invocacoes.ativa("lobo") == null and "lobo" in Game.dados.atalhos: _aperta("pagina_%d" % (Game.dados.atalhos.find("lobo") + 1)); return
	if _de_noite(Game.jogador.global_position, false): return
	if (not Game.pedido("desvia") or Game.missoes.alvo_x != INF and Game.missoes.noite.ao_alcance(Game.jogador.global_position) != null or Game.missoes.convite_extra != "" or Game.hud.oferta == "Mergulhar" or Game.missoes.noite.procurando or not Game.missoes.pegadas._opcoes.is_empty()) and _convite(): return
	if _pesa(): return
	_segura("defender", false); var j := Game.jogador; if _retoca(j, true): return
	if Game.missoes.pede_salto and j.is_on_floor(): _anda(0); _aperta("pular", 4); return
	var x := Game.missoes.alvo_x; var p := j.global_position
	if x == INF: _anda(0); return
	if Game.missoes.explorando and absf(x - p.x) < 0.8 and x < float(Game.missoes.roteiro.depois.porta): _anda(0, -1.0); return      # a laje fica no fundo: chega perto dela
	if Game.missoes.sobe > 0.0: _escala(j, p); return
	var d := x - p.x; var s := signf(d); var z0 := Game.missoes.alvo_z; _anda(s if absf(d) > 0.25 else 0.0, signf(z0 - p.z) if absf(z0 - p.z) > 0.35 else 0.0)
	if not Game.nivel.rolos.is_empty() and absf(d) > 0.4 and not Game.nivel.rolo_deixa(p, s): _anda(0); _parado = 0.0; return
	if not j.is_on_floor(): _parado = 0.0; return
	if _quebra(j, p, s): return
	_parado = _parado + dt if absf(j.velocity.x) < 0.6 and absf(d) > 0.4 else 0.0
	if _parado > 0.12 or not _tem_chao(p + Vector3(s * 0.55, 0, 0)): _parado = -0.3; _pulos += 1; _aperta("pular", 26)

## Sobe pelos degraus de tinta: do chão para o primeiro, e de um para o outro.
var _degrau: Node3D                             # o degrau escolhido no chão: no ar ele não troca de ideia
func _escala(j: PlayerController, p: Vector3) -> void:
	var y := p.y - Game.nivel.altura(p.x); var l: Array = Game.nivel.lacunas.values().filter(func(g: Node3D) -> bool: return g.que == "degrau" and g.feita and g.visible and absf(g.position.x - Game.missoes.alvo_x) < 5.0 and float(g.d.y) > y + 0.5); l.sort_custom(func(a: Node3D, b: Node3D) -> bool: return float(a.d.y) < float(b.d.y))
	if j.is_on_floor() or not is_instance_valid(_degrau): _degrau = null if l.is_empty() else l[0]
	if _degrau == null: _anda(signf(Game.missoes.alvo_x - p.x) if absf(Game.missoes.alvo_x - p.x) > 0.3 else 0.0); return
	var o: Vector3 = _degrau.position; var s := signf(o.x - p.x); var z := signf(o.z - p.z) if absf(o.z - p.z) > 0.25 else 0.0
	if not j.is_on_floor(): _anda(s if absf(o.x - p.x) > 0.25 else 0.0, z); return
	if y < 0.4 and absf(absf(o.x - p.x) - 2.3) > 0.35: _anda(signf(o.x - s * 2.3 - p.x), z); return                     # toma distância
	if y < 0.4 and z != 0.0: _anda(0.0, z); return
	_anda(s, z); if y < 0.4 or absf(o.x - p.x) < 2.6: _pulos += 1; _aperta("pular", 26)

## Vaso, barril ou caixote ao alcance da mão: quebra.
var _preso := 0.0
func _quebra(j: PlayerController, p: Vector3, s: float) -> bool:
	var c := Game.combate.coisas; if c == null: return false
	var d := c.perto(p, s, 1.6); if d.is_empty() or int(_teima.get(d.id, 0)) > 7: return false
	var q: Vector3 = d.no.position - p; if absf(q.z) > 2.2 or d.no.position.z < -3.0: return false
	_anda(s if absf(q.x) > 1.2 else 0.0, signf(q.z) if absf(q.z) > 1.0 else 0.0)
	_preso = _preso + get_physics_process_delta_time() if absf(j.velocity.x) + absf(j.velocity.z) < 0.2 and absf(q.z) >= 1.3 else 0.0; if _preso > 1.0: _preso = 0.0; _teima[d.id] = 9; return false      # tem gente ou móvel na frente: desiste dele
	if absf(q.z) < 1.3 and not _toque.has("atacar") and float(_pausa.get("atacar", 0.0)) <= 0.0: _aperta("atacar", 3); _pausa["atacar"] = 0.34; _teima[d.id] = int(_teima.get(d.id, 0)) + 1; if _teima[d.id] == 8: diz("  não conseguiu quebrar %s %s em %.1f, %.1f" % [d.tipo, d.id, d.p.x, d.p.z])
	_parado = 0.0; return true

func _tem_chao(p: Vector3) -> bool:
	var q := PhysicsRayQueryParameters3D.create(p + Vector3(0, 0.6, 0), p + Vector3(0, -1.0, 0), 1); return not Game.jogador.get_world_3d().direct_space_state.intersect_ray(q).is_empty()

var _livros := 0                              # quantas vezes o livro se abriu no meio de uma luta
## No cerco: aprende as ordens, pinta de novo o portão que caiu e manda uma página para o que está sozinho.
var _mandou := 0.0
func _no_cerco(j: PlayerController) -> bool:
	var h := Game.hud; var inv := Game.invocacoes; _mandou -= get_physics_process_delta_time(); var g: WallGate = Game.missoes.cerco.call("no_chao")
	if g:
		var d := g.global_position.x - j.global_position.x; if absf(d) > 1.6: _anda(signf(d)); return true
		_anda(0, -1.0 if j.global_position.z > 0.4 else 0.0); if h.oferta != "" and not _toque.has("usar") and float(_pausa.get("usar", 0.0)) <= 0.0: _aperta("usar", 4); _pausa["usar"] = 0.8
		return true
	if _mandou > 0.0: return false
	var l := inv.ativos.filter(func(a: SummonAI) -> bool: return not a.fica); _mandou = 0.9
	if Game.missoes.cerco.get("ensinando") and l.is_empty(): _aperta("pagina_1"); _mandou = 1.8; return false
	if h._dica_acao == "ordem" and h.cerco.quer == null and not l.is_empty(): _aperta("pagina_%d" % (Game.dados.atalhos.find(l[-1].pagina) + 1)); _mandou = 1.6; return false
	for i in h.cerco.portoes.size():
		var q: WallGate = h.cerco.portoes[i]; if q.caido or h.cerco.quer != null and q != h.cerco.quer: continue
		if not l.any(func(a: SummonAI) -> bool: return a.ordem == "comigo"): break
		if h.cerco.quer == q or q.cerca < 2.0 and absf(q.global_position.x - j.global_position.x) > 7.0 and not inv.ativos.any(func(a: SummonAI) -> bool: return a.portao == q):
			_ordens += 1; _mandou = 3.0; if _dedos: _tapa(h.cerco.global_position + h.cerco.scale * SiegePanel.CELA * Vector2(i + 0.5, 0.45))
			else: h.cerco.toca(i)
			break
	return false
var _ordens := 0
## Nas portas do castelo: quando há gente de pé e uma porta com desenho, vai pintá-la.
func _nas_portas(j: PlayerController) -> bool:
	var h := Game.hud; var q: SlideDoor = Game.missoes.portas.call("a_pintar"); if q == null or j.vida < 25.0 and Game.combate.vivos() > 3: return false
	var d := q.global_position.x - j.global_position.x; if absf(d) > 7.0: return false
	if absf(d) > 1.1: _anda(signf(d)); return true
	_anda(0); if h.oferta != "" and not _toque.has("usar") and float(_pausa.get("usar", 0.0)) <= 0.0: _aperta("usar", 4); _pausa["usar"] = 0.8
	return true

## Quanto cada chefe custou: segundos de luta, vida perdida (soma), a menor vida e quedas.
var _susto := 0.0
var _chefe := ""
var _ch := [0.0, 0.0, 999.0, 0, 0]
var _vida_antes := 0.0
var _ch_e := ""
func _mede_chefe(dt: float) -> void:
	var j := Game.jogador; var b := Game.combate.inimigos.filter(func(e: InkEnemy) -> bool: return e is BigBoss and e.hostil and e.vivo() and not e.rendido); var q := j.vida; var perdeu := maxf(_vida_antes - q, 0.0); _vida_antes = q
	if not b.is_empty():
		if _chefe == "": _ch = [0.0, 0.0, 999.0, _quedas, 0]; _chefe = b[0].tipo; diz("  chefe: %s com %d de vida" % [_chefe, b[0].vida])
		if not Game.cena: _ch[0] += dt
		if Game.pedido("traca") and _ch_e != b[0].estado: _ch_e = b[0].estado; print("    %.1f %s %s (fase %d, vida %.0f, longe %.1f)" % [_ch[0], _ch_e, b[0].golpe, b[0].fase, b[0].vida, absf(b[0].global_position.x - j.global_position.x)])
		_ch[1] += perdeu; _ch[2] = minf(_ch[2], q); if perdeu > 0.0: _ch[4] += 1
	elif _chefe != "" and j.estado != PlayerController.VENCIDO and not Game.missoes.em_luta: print("CHEFE %s: %.0f s | vida perdida %.0f em %d golpes | menor vida %.0f de %.0f | quedas %d" % [_chefe, _ch[0], _ch[1], _ch[4], _ch[2], Game.dados.vida_max, _quedas - int(_ch[3])]); _chefe = ""

var _passo_n := 0
var _caiu_em := -1

func _luta_(dt: float) -> void:
	var j := Game.jogador; var c := Game.combate; var p := j.global_position; var e := c.alvo_de(p, j.lado, 60.0)
	if (Game.pedido("cai") and _quedas == 0 or Game.pedido("morre") and _caiu_em != _passo_n) and c.inimigos.any(func(q: InkEnemy) -> bool: return q.vivo() and q.tipo not in ["ladrao", "breu"]):           # de propósito: apanha sem se defender (o ladrão e o breu não batem: desses ele cuida)
		j.vida = minf(j.vida, 5.0); _anda(signf(e.global_position.x - p.x) if e and absf(e.global_position.x - p.x) > 1.0 else 0.0); return
	if Game.hud.livro.aberto and not Game.hud.livro._pena: _livros += 1; Game.hud.livro.fecha(); return        # um toque curto no livro abre a tela, e com ela aberta ele não se mexe
	if _de_noite(p, true): return
	if Game.missoes.cerco:
		if _no_cerco(j): return
		var u: InkEnemy = Game.missoes.cerco.call("urgente"); if u: e = u
	if Game.missoes.portas and _nas_portas(j): return
	if e == null and Game.missoes.guia != Vector3.INF and Game.missoes.pede_golpe:           # o chefe está onde a arma não chega: vai fazer o que o traz para baixo
		var g := Game.missoes.guia - p; _segura("defender", false); _anda(signf(g.x) if absf(g.x) > 1.2 else 0.0, 0.0); if absf(g.x) < 1.6 and not _toque.has("atacar") and float(_pausa.get("atacar", 0.0)) <= 0.0: _aperta("atacar", 3); _pausa["atacar"] = 0.24
		return
	if e == null and Game.missoes.guia != Vector3.INF:                                         # só sobrou quem espera o traço dele (os desenhos do capítulo 16)
		if _convite(): return
		var g0 := Game.missoes.guia - p; _segura("defender", false); _anda(signf(g0.x) if absf(g0.x) > 0.9 else 0.0, signf(g0.z) if absf(g0.z) > 0.5 else 0.0); return
	if e == null: _anda(0); return
	var claro := e.clara > 0.5 or not Game.missoes.noite.ativa
	for q: InkEnemy in c.inimigos: if q.vivo() and q.estado == "sopra": e = q; claro = true
	var d := e.global_position - p; var l := absf(d.x) - e.raio; var perigo := e.estado in ["golpe", "salto", "avisa_corre", "corre", "esmaga", "varre", "arma", "bote", "mira"] and l < 4.2
	for o in c.orbes: if StillTime.agora == null and o.hostil and o.global_position.distance_to(j.centro()) < 2.6: perigo = true
	if perigo and not _em_perigo: _perigos += 1
	_susto = _susto + dt if perigo else 0.0; if Game.pedido("sem_esquiva") or Game.pedido("lento") and _susto < float(Game.valor("lento")): _em_perigo = perigo; perigo = false
	else: _em_perigo = perigo
	if perigo and _perigos % 4 == 0: _segura("defender", false); _aperta("esquivar"); return      # às vezes ele prefere esquivar
	if perigo and _carrega: _carrega = false; _segura("atacar", false)
	_segura("defender", perigo); if perigo: _segura("livro", false); _anda(0); return
	if _pesa(e): return
	if _convite() or _retoca(j, l > 3.6 and not perigo): return
	if Game.missoes.pede_salto: _aperta("pular", 20)
	if Game.missoes.guia != Vector3.INF:                                                 # a poça para repintar, ou quem está na chuva
		var g := Game.missoes.guia - p; _anda(signf(g.x) if absf(g.x) > 0.9 or signf(g.x) != j.lado and absf(g.x) > 0.2 else 0.0, signf(g.z) if absf(g.z) > 0.6 else 0.0)
		if Game.missoes.pede_golpe and absf(g.x) < 1.6 and not _toque.has("atacar") and float(_pausa.get("atacar", 0.0)) <= 0.0: _aperta("atacar", 3); _pausa["atacar"] = 0.24
		return
	if j.brilho >= 100.0 and l < 9.0 and j.is_on_floor(): if not _toque.has("especial") and float(_pausa.get("especial", 0.0)) <= 0.0: _especiais += 1; _aperta("especial")
	if _toque.has("especial"): return
	if e.get("leve") == true and float(e.get("agua")) <= 0.0 and Game.molhado <= 0.0: _segura("defender", false); if not _toque.has("tinteiro") and float(_pausa.get("tinteiro", 0.0)) <= 0.0: _aperta("tinteiro", 4); _pausa["tinteiro"] = 1.0
	var qual := -1; var nota := -9
	for i in 4:                                                                          # entre as páginas prontas, a que o monstro mais teme
		var pg := Game.invocacoes.atalho(i); if pg == "" or Game.invocacoes.impede(pg) != "" or _t_passo <= 1.5: continue
		var v := Weakness.quanto(e.tipo, pg); if v > nota: nota = v; qual = i
	if not claro and Game.tem("lanterna") and Game.invocacoes.ativa("lanterna") == null: qual = Game.dados.atalhos.find("lanterna"); if Game.invocacoes.impede("lanterna") != "": qual = -1
	if qual >= 0: _aperta("pagina_%d" % (qual + 1))
	if not claro:                                                                         # bater no escuro não adianta: espera na luz, ou leva a luz até ele
		var fica := _luz_perto(e.global_position.x); if Game.invocacoes.ativa("lanterna") if Game.tem("lanterna") else false: fica = e.global_position.x
		if fica == INF: fica = p.x - signf(d.x) * 2.0
		_anda(signf(fica - p.x) if absf(fica - p.x) > 1.2 else 0.0, -signf(p.z) if absf(p.z) > 0.5 else 0.0); return
	if l > 2.3: _anda(signf(d.x), signf(d.z) if absf(d.z) > 0.6 else 0.0)
	else:
		_anda(0.0 if signf(d.x) == j.lado else signf(d.x), signf(d.z) if absf(d.z) > 0.6 else 0.0)
		if not _toque.has("atacar") and float(_pausa.get("atacar", 0.0)) <= 0.0: _aperta("atacar", 3); _pausa["atacar"] = 0.20
