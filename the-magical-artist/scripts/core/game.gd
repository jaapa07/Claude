extends Node
## Autoload "Game": quem está em cena, o que já foi conquistado e as ações de teclado, mouse, controle e toque.

signal pagina_ganha(nome: String)
signal mudou                                   # vida, tinta, páginas: a tela confere de novo
signal aviso(texto: String)

const NOVO := {
	"parte": 1, "missao": 0, "passo": 0, "vida_max": 100.0, "tinta_max": 100.0,
	"paginas": [], "imagens": {}, "artefatos": [], "rostos": {}, "vestigios": [], "memorias": [], "feitas": [], "arma": "", "atalhos": [], "especial": false, "ensinos": [], "limpas": [], "estante": "", "danca": false,
	"tracos": [], "sorte": 0,                                                                 # os traços guardados e a semente das ofertas
	"gotas": [], "quebrados": [], "quebras": 0, "douradas": 0, "lacunas": [],                # o que já apanhou, quebrou e pintou pelo caminho
	"fechaduras": [], "vistas": [], "niveis": {}, "reforcos": {}, "penas": 0, "encontros": [],                # o que abriu, o que viu fechado, o nível de cada página, penas guardadas e os monstros que já encontrou
	"mapa": {},                                                                               # o que ele riscou no mapa da serra: id -> alturas, em centímetros
	"livre": false,                                                                           # terminou o capítulo e está andando pelo que ficou para trás
	"capitulo": 1, "tinteiros": [],                                                           # em que capítulo está (data/missoes) e as Primeiras Cores em que ele já sabe molhar o pincel
	"emprestado": {},                                                                         # o que é só de quem jogou no lugar dele (a mãe do Sakray, no capítulo 16): páginas, arma, vida e tinta dela
	"pesado": false,                                                                          # o golpe pesado, que o {bjorn} ensina no capítulo 21: segurar e soltar
	"entregue": "",                                                                           # a lembrança que ele deu no capítulo 29 (scripts/book/keepsakes.gd): "onca", "capa" ou "meninos"
	"matilha": false,                                                                         # o Lobo vem com mais dois (capítulo 28)
	"acordados": [],                                                                          # as cenas paradas que ele pôs para andar (capítulo 23), na ordem
	"pedidos": [],                                                                            # os pedidos atendidos (campo "pedidos" dos capítulos, scripts/progression/requests.gd)
	"tempo": 0.0, "quedas": 0, "marcas": {},                                                  # o quanto de cada luta ele já venceu antes de cair
}
const OPCOES := "user://opcoes.json"

var dados: Dictionary = NOVO.duplicate(true)
var ajuste: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://data/diversao.json"))     # combo, esquiva, volta rápida, fraquezas...
var jogador: PlayerController
var nivel: WorldLevel
var cam: CameraRig
var combate: CombatManager
var invocacoes: SummonManager
var missoes: MissionManager
var hud: Hud
var cena := false                              # a história está no comando: ninguém ataca
var menu := false                              # o livro aberto está no comando
var toque := false                             # celular ou tablet
var controle := false                          # o último comando veio de um controle
var toque_dir := Vector2.ZERO                  # direcional na tela
var tempo := 1.0                               # velocidade do mundo (o livro aberto quase para tudo)
var auto := false                              # robô de teste: as falas avançam sozinhas
var continuar := false                         # o menu pediu o jogo salvo
var do_zero := false                           # o menu pediu um jogo novo em outro cenário: monta de novo e começa pelo prólogo
var opcoes := {"musica": 0.8, "efeitos": 0.9, "visual": 0.0, "pincel": -1.0}      # visual: 0 automático, 1 leve, 2 equilibrado, 3 bonito; pincel: 1 suave, 0 firme, -1 conforme o aparelho
var quem := "heroi"                            # quem o jogador comanda: o papel em data/elenco.json (chave "quem_joga" do capítulo)
var _dele := {}                                # o que é do Sakray, guardado enquanto outra pessoa joga
var sem_livro := false                         # o livro não está com ele (capítulo 20): sem páginas, sem retoque e sem o Portal das Luzes; quem manda é a chave "sem_livro" do começo da missão
var molhado := 0.0                             # segundos que o pincel ainda fica molhado no Azul
var folga := 0.0                               # parte do dano que não pega nele, depois de cair na mesma luta
var _congela := 0.0
var _fixo := false                             # toque escolhido por argumento: não troca sozinho

func _ready() -> void:
	process_mode = Node.PROCESS_MODE_ALWAYS
	toque = DisplayServer.is_touchscreen_available() and (OS.has_feature("mobile") or OS.has_feature("web_ios") or OS.has_feature("web_android") or not OS.has_feature("web"))
	if pedido("toque"): toque = true; _fixo = true
	if pedido("teclado"): toque = false; _fixo = true                                         # testes: as fotos do robô mostram a tela do computador
	_acoes()
	_le_opcoes()

func _process(dt: float) -> void:
	if _congela > 0.0:                         # parada curtinha no impacto dos golpes
		_congela -= dt / maxf(Engine.time_scale, 0.001)
		if _congela <= 0.0: Engine.time_scale = tempo
	if molhado > 0.0 and not cena and not get_tree().paused: molhado = maxf(molhado - dt, 0.0); if molhado == 0.0: mudou.emit()
	if _congela <= 0.0 and missoes and not get_tree().paused: dados.tempo = float(dados.tempo) + dt / maxf(Engine.time_scale, 0.001)

## Algo foi pedido na linha de comando (--nome), no ambiente ou no endereço da página (?nome).
func pedido(nome: String) -> bool: return valor(nome) != ""

func valor(nome: String) -> String:
	for a in OS.get_cmdline_user_args():
		if a == "--" + nome: return "1"
		if a.begins_with("--%s=" % nome): return a.get_slice("=", 1)
	if OS.has_feature("web"):
		var v: Variant = JavaScriptBridge.eval("(new URLSearchParams(location.search)).has('%s')?((new URLSearchParams(location.search)).get('%s')||'1'):''" % [nome, nome])
		return str(v) if v != null else ""
	return OS.get_environment("JOGO_" + nome.to_upper())

## Quem toca na tela ganha os botões; quem mexe no mouse ou no teclado volta ao modo de mesa.
func _input(e: InputEvent) -> void:
	if _fixo: return
	if e is InputEventJoypadButton or (e is InputEventJoypadMotion and absf(e.axis_value) > 0.5): controle = true
	elif e is InputEventKey or e is InputEventMouseButton: controle = false
	if e is InputEventScreenTouch and not toque: toque = true; mudou.emit()
	elif toque and (e is InputEventKey or (e is InputEventMouseButton and e.device != InputEvent.DEVICE_ID_EMULATION and not DisplayServer.is_touchscreen_available())): toque = false; toque_dir = Vector2.ZERO; mudou.emit()

func muda_tempo(v: float) -> void:
	tempo = v
	if _congela <= 0.0: Engine.time_scale = v

func _le_opcoes() -> void:
	var j: Variant = JSON.parse_string(FileAccess.get_file_as_string(OPCOES)) if FileAccess.file_exists(OPCOES) else null
	if j is Dictionary:
		for k: String in opcoes:
			if typeof(j.get(k)) == typeof(opcoes[k]): opcoes[k] = j[k]
	aplica_opcoes.call_deferred()

## O pincel perdoa mais: sempre no celular, e em qualquer aparelho se o jogador pedir.
func suave() -> bool: return float(opcoes.pincel) > 0.5 or float(opcoes.pincel) < 0.0 and toque

## O mesmo número para cada mão: pincel suave, dedo com pincel firme, e mouse ou controle, que pedem mais capricho.
func mao(macio: float, firme: float, mesa: float) -> float: return macio if suave() else firme if toque else mesa

func aplica_opcoes(guarda := false) -> void:
	for p: Array in [["Musica", "musica"], ["Efeitos", "efeitos"]]:
		var i := AudioServer.get_bus_index(p[0])
		if i >= 0: AudioServer.set_bus_volume_db(i, linear_to_db(maxf(opcoes[p[1]], 0.0001))); AudioServer.set_bus_mute(i, opcoes[p[1]] < 0.02)
	Sound.geral(float(opcoes.musica)); if cam and cam.pos: cam.pos.escolhe()
	if guarda:
		var f := FileAccess.open(OPCOES, FileAccess.WRITE)
		if f: f.store_string(JSON.stringify(opcoes)); f.close()

## O tempo quase para por um instante (impacto, aparada perfeita).
func congela(seg: float, escala := 0.06) -> void:
	if _congela > seg: return
	_congela = seg
	Engine.time_scale = escala

func novo_jogo() -> void: dados = NOVO.duplicate(true)

# ---------------------------------------------------------------- outra pessoa no comando
## O que é de quem joga. O resto (onde a história está, o que se pintou, abriu e viveu) continua sendo do jogo.
const DE_QUEM_JOGA := ["vida_max", "tinta_max", "paginas", "imagens", "artefatos", "arma", "atalhos", "especial", "tracos", "tinteiros", "niveis", "reforcos", "penas"]

static func _copia(v: Variant) -> Variant: return v.duplicate(true) if v is Array or v is Dictionary else v
static func pele(d: Dictionary) -> Dictionary:
	var p := {}; for k: String in DE_QUEM_JOGA: p[k] = _copia(d[k])
	return p

## O que ela traz no começo do capítulo ("leva", no cabeçalho dele, muda qualquer um destes).
static func pele_nova(cap: int) -> Dictionary:
	var p := pele(NOVO); p.arma = "pincel"; p.merge(Chapters.le(cap).get("leva", {}), true); return p

## Antes de o capítulo andar: se ele pede outra pessoa, os dados passam a ser os dela e os do Sakray esperam em `_dele`, intactos.
func assume() -> void:
	_dele = {}; quem = Chapters.le(int(dados.capitulo)).get("quem_joga", "heroi"); if quem == "heroi": return
	_dele = pele(dados); var e: Dictionary = dados.emprestado; dados.merge(pele_nova(int(dados.capitulo)), true)
	if int(e.get("capitulo", 0)) == int(dados.capitulo): for k: String in DE_QUEM_JOGA: if e.has(k): dados[k] = type_convert(_copia(e[k]), typeof(NOVO[k]))

## O que vai para o arquivo: o Sakray como ele estava, e o dela à parte.
func para_guardar() -> Dictionary:
	if _dele.is_empty(): return dados
	var d := dados.duplicate(true); d.emprestado = pele(dados); d.emprestado.capitulo = d.capitulo; for k: String in _dele: d[k] = _copia(_dele[k])
	return d

## O capítulo dela acabou: tudo volta a ser do Sakray.
func devolve() -> void: dados = para_guardar(); dados.emprestado = {}; _dele = {}

## A cena vai ser remontada: ninguém fica apontando para quem já saiu.
func larga() -> void:
	jogador = null; nivel = null; cam = null; combate = null; invocacoes = null; missoes = null; hud = null; quem = "heroi"; _dele = {}; cena = false; menu = false; folga = 0.0; molhado = 0.0; toque_dir = Vector2.ZERO; _congela = 0.0; tempo = 1.0; Engine.time_scale = 1.0; get_tree().paused = false

## Tem a página. A lança não é página, é a arma dele: vale desde que nasceu.
func tem(pagina: String) -> bool: return pagina in dados.paginas and not sem_livro or pagina == "lanca" and dados.arma not in ["", "pincel"]

## O nível de uma página: 1 Esboço, 2 Tinta Viva, 3 Obra-prima.
func grau(pagina: String) -> int: return clampi(int(dados.niveis.get(pagina, 1)), 1, 3)
func nome_do_grau(n: int) -> String: return ajuste.niveis.nomes[clampi(n, 1, 3)]
func podem_subir() -> Array: return (dados.paginas as Array).filter(func(p: String) -> bool: return SummonManager.ficha(p) != null and pode_subir(p))
func pode_subir(p: String) -> bool: return quem == "heroi" and tem(p) and int(dados.penas) >= custo_da_pena(p) and (grau(p) < 3 or reforco(p) < int(SummonManager._niveis().reforco.max))
## Uma Obra-prima ainda aceita penas: cada uma deixa o desenho mais forte (data/niveis.json, "reforco").
func reforco(p: String) -> int: return int(dados.get("reforcos", {}).get(p, 0))
func custo_da_pena(p: String) -> int: return penas_para(grau(p) + 1) if grau(p) < 3 else int(SummonManager._niveis().reforco.penas)

## Quantas penas custa chegar a um nível (data/niveis.json, "penas").
var _penas: Array = []
func penas_para(n: int) -> int:
	if _penas.is_empty(): var a := "res://data/niveis.json"; _penas = JSON.parse_string(FileAccess.get_file_as_string(a)).penas if FileAccess.file_exists(a) else [0, 1, 2]
	return int(_penas[clampi(n, 1, 3) - 1])

## Já esteve na frente deste monstro ou já tem a página: o nome dele pode aparecer.
func conhece(pagina: String) -> bool: return tem(pagina) or pagina in dados.encontros or int(dados.imagens.get(pagina, 0)) > 0

## A Tinta explica uma novidade na primeira vez em que ela acontece, sem parar o jogo.
func ensina(o_que: String) -> void:
	if o_que in dados.ensinos or cena or hud == null or sem_livro: return                    # quem ensina é a Tinta, e ela mora no livro
	dados.ensinos.append(o_que); hud.voz.fala("tinta", ajuste.ensina[o_que])

## Quanto de uma pessoa já voltou: 0 só a sombra, 1 a voz, 2 o rosto e o nome.
func rosto(papel: String) -> int: return int(dados.rostos.get(papel, 0))
func poe_rosto(papel: String, n: int) -> void: if n > rosto(papel): dados.rostos[papel] = n; mudou.emit()

func ganha_pagina(nome: String) -> void:
	if tem(nome): return
	dados.paginas.append(nome)
	if SummonManager.ficha(nome) and dados.atalhos.size() < 4 and nome not in dados.atalhos: dados.atalhos.append(nome)
	elif nome == "lobo" and nome not in dados.atalhos: dados.atalhos[1] = nome          # quem acabou de entrar quer correr: a espada já sai no golpe normal
	elif nome == "lanterna": dados.atalhos[3] = nome                                     # de noite ela precisa estar à mão
	pagina_ganha.emit(nome)
	mudou.emit()

# ---------------------------------------------------------------- ações
func _acoes() -> void:
	var teclas := {
		"esquerda": [KEY_A, KEY_LEFT], "direita": [KEY_D, KEY_RIGHT], "fundo": [KEY_W, KEY_UP], "frente": [KEY_S, KEY_DOWN],
		"pular": [KEY_SPACE], "esquivar": [KEY_SHIFT], "atacar": [KEY_J], "defender": [KEY_K], "especial": [KEY_R, KEY_L],
		"livro": [KEY_Q, KEY_TAB], "pagina_1": [KEY_1], "pagina_2": [KEY_2], "pagina_3": [KEY_3], "pagina_4": [KEY_4],
		"usar": [KEY_E, KEY_ENTER], "tinteiro": [KEY_F], "pausa": [KEY_ESCAPE, KEY_P],
	}
	var botoes := {
		"pular": JOY_BUTTON_A, "esquivar": JOY_BUTTON_B, "atacar": JOY_BUTTON_X, "especial": JOY_BUTTON_Y, "defender": JOY_BUTTON_RIGHT_SHOULDER,
		"livro": JOY_BUTTON_LEFT_SHOULDER, "pagina_1": JOY_BUTTON_DPAD_LEFT, "pagina_2": JOY_BUTTON_DPAD_UP, "pagina_3": JOY_BUTTON_DPAD_RIGHT, "pagina_4": JOY_BUTTON_DPAD_DOWN,
		"usar": JOY_BUTTON_RIGHT_STICK, "tinteiro": JOY_BUTTON_LEFT_STICK, "pausa": JOY_BUTTON_START,
	}
	var eixos := {"esquerda": [JOY_AXIS_LEFT_X, -1.0], "direita": [JOY_AXIS_LEFT_X, 1.0], "fundo": [JOY_AXIS_LEFT_Y, -1.0], "frente": [JOY_AXIS_LEFT_Y, 1.0]}
	for a: String in teclas:
		if not InputMap.has_action(a): InputMap.add_action(a, 0.25)
		for k: int in teclas[a]:
			var e := InputEventKey.new(); e.physical_keycode = k; InputMap.action_add_event(a, e)
		if botoes.has(a):
			var b := InputEventJoypadButton.new(); b.button_index = botoes[a]; InputMap.action_add_event(a, b)
		if eixos.has(a):
			var m := InputEventJoypadMotion.new(); m.axis = eixos[a][0]; m.axis_value = eixos[a][1]; InputMap.action_add_event(a, m)
	for par: Array in [["atacar", MOUSE_BUTTON_LEFT], ["defender", MOUSE_BUTTON_RIGHT]]:
		var c := InputEventMouseButton.new(); c.button_index = par[1]; InputMap.action_add_event(par[0], c)

## Direção pedida (x = lado, y = profundidade), de -1 a 1.
func direcao() -> Vector2: return toque_dir if toque_dir != Vector2.ZERO else Input.get_vector("esquerda", "direita", "fundo", "frente")

## Como se pede uma ação: a tecla no computador, o nome do botão na tela do celular.
func tecla(acao: String) -> String:
	const TECLAS := {"mover": "A / D", "pular": "Espaço", "esquivar": "Shift", "atacar": "clique ou J", "defender": "botão direito ou K", "especial": "R", "livro": "Q", "retocar": "segure Q", "pagina": "1 a 4", "usar": "E", "tinteiro": "F"}
	return "" if toque else TECLAS.get(acao, "")
