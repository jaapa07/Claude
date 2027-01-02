class_name MissionManager
extends Node
## Toca a história: lê o capítulo (Chapters: data/missoes/mundo1.json, cap02.json...) e executa os passos um a um. Cada missão é um ponto de salvamento.
## Uma missão nova não pede código; cenas únicas ficam em scripts/story/ e entram pelo passo "cena".

signal passo(missao: String, n: int, tipo: String)
signal missao_feita(id: String)
signal acabou
signal abriu(id: String, premio: String)       # uma fechadura de tinta (premio vazio = não era baú)
signal explorou                                # depois do fim: ele quis encerrar a Parte 1

const CENA := ["fala", "camera", "pintar_pessoa", "papiro", "portao", "captura", "rostos", "memoria", "painel", "vestigio", "cena", "lembra"]
const JOGO := ["ir", "luta", "chefe", "dica", "livre", "lacuna", "perseguicao", "quebra", "defesa", "lampada", "rastro", "achado", "velas", "apanha", "pegadas", "trilhas", "amarra", "jogo", "mergulho"]
const ARENA_FOLGA := 0.6
const GESTOS_DA_FALA := preload("res://scripts/story/speech_acts.gd")
var roteiro := {}
var capitulo := 1
var noite := NightWatch.new()                  # a luz segura: lanternas, defesa e o que muda na luta depois que escurece
var pegadas := Footprints.new()                # rastros na neblina: pegadas que se pintam
var passeio := JaguarStroll.new()               # montar na Onça fora das corridas (depois do capítulo 6)
var bichos := Troupe.new()                    # o lobo e as sombras de gente
var festa := Party.new()                       # quem está na festa das máscaras, e o tambor
var quieto := false                            # agora o certo é ficar parado (o robô obedece)
var sustos := 0                                # quantas vezes ele assustou o lobo
var portas: StoryScene                         # a luta das portas de correr em andamento (scripts/story/door_fight.gd), para o robô
var guia := Vector3.INF                        # no meio de uma luta, o lugar aonde vale a pena ir (uma poça, quem precisa de abrigo): o robô obedece
var chuva: RainSheet                           # a chuva e o guarda-chuva que a luta do capítulo 9 deixa para a cena seguinte
var guarda_chuva: InkUmbrella
var convite_extra := ""                         # o que o botão "usar" oferece numa brincadeira (abrir uma porta)
var cerco: StoryScene                          # o cerco em andamento (scripts/story/wall_siege.gd), para o robô
var montado := false                           # vai em cima do lobo: só salta e morde
var mergulho: SandDive                         # nada por baixo da areia (scripts/world/sand_dive.gd)
var pede_salto := false                        # a hora certa, para o robô
var pede_golpe := false
var pede_giro := false
var pede_pesado := false                       # o golpe pesado: segurar até encher...
var hora_pesado := true                        # ...e soltar só quando a hora chegar
var pede := ""                                 # qualquer outro botão que a brincadeira espera agora (para o robô)
var fareja := false                            # há alguém escondido por perto: vale chamar o Lobo
var atual := -1
var mundo: WorldLevel
var sala: RoomLevel
var casa_escura: DarkRoom                      # a sala em que se está, quando só a luz dele mostra o que há nela
var gente := {}                                # papel -> Villager
var portoes := {}                              # marco -> {papiro, corpo}
var chefe_e: InkEnemy                          # o último chefe vencido, à espera da captura
var alvo_x := INF                              # para onde a história quer que ele vá (seta e robô)
var alvo_z := 0.0                              # e em que profundidade (só o robô usa)
var frente := -100.0                           # até onde o mundo tem cor
var em_luta := false
var rito := PaintRitual.new()
var _muro := INF
var _em_cena := false
var _dica_do_traco: Array = []                 # o comando do traço novo, para mostrar quando a cena acabar
var _tw_cor: Tween
var _pedras: Array[MeshInstance3D] = []
var _t := 0.0
var _volta_da_sala := {}
var _vivas: Array[StoryScene] = []             # cenas em andamento (sem isto a memória delas some no meio)
var folhas := {}                               # vestígios espalhados: id -> nó
var sobe := 0.0                                 # o passo "ir" pede esta altura do chão: é para subir
var _acesas: Array[String] = []                 # lacunas pintadas no meio desta luta
var _pintando := false                          # uma lacuna está sendo pintada: a história espera
var brindes := {}                              # gotas, vasos e caixotes do caminho (data/brindes)
var segredos: NightSigns                       # desenhos que só a luz mostra
var _lembrete := ""                            # a página nova abre algo que ficou para trás: a Tinta conta quando ele puder andar
var explorando := false
var pedidos := preload("res://scripts/progression/requests.gd").new()    # o que alguém pede no caminho, e ele faz se quiser

func _ready() -> void: Game.missoes = self; add_child(rito); add_child(noite); add_child(pegadas); add_child(bichos); add_child(festa); add_child(passeio); add_child(preload("res://scripts/progression/guide.gd").new()); add_child(pedidos); Game.pagina_ganha.connect(_tem_com_que)

func carrega(n: int) -> void:
	capitulo = n; roteiro = Chapters.le(n).duplicate(); brindes = Chapters.brindes(n); Game.combate.venceu.connect(_conta_imagem)
	for a: Dictionary in Chapters.antes_no_lugar(n): for k: String in ["lugares", "quedas", "depois", "prologo"]: if not roteiro.has(k) and a.has(k): roteiro[k] = a[k]
	for l: Dictionary in roteiro.get("lacunas", []): var g: Node3D = MapWork.new(l) if l.que in MapWork.QUE else PaintGap.new(l); mundo.lacunas[g.id] = g; mundo.add_child(g); g.visible = false      # as que só existem neste capítulo aparecem quando a história pede
	if roteiro.has("pistas"): mundo.pista = ForestRun.new(roteiro.pistas); mundo.add_child(mundo.pista)
	for l: Dictionary in roteiro.get("lampadas", []): var q := NightLamp.new(l); mundo.lampadas[q.id] = q; mundo.add_child(q)

func lista() -> Array: return roteiro.missoes
func em_cena() -> bool: return _em_cena
func no_escuro() -> bool: return sala == null or sala.escuridao > 0.5                 # vale a regra da luz? Um cômodo com a luz acesa é seguro.
signal nunca                                   # quem saiu para o menu no meio de uma espera não continua: a história morre com a cena
func espera(seg: float) -> void:
	if not is_inside_tree(): await nunca
	await get_tree().create_timer(seg * (0.25 if Game.auto else 1.0), false).timeout

# ---------------------------------------------------------------- começo e continuação
## Os dados de quem jogou até o começo da missão `n` sem tropeçar (testes que começam no meio).
func simula(n: int, cap := capitulo) -> Dictionary:
	var d: Dictionary = Game.NOVO.duplicate(true); var chefe := ""; var feitas: Array = []
	var deste: Array = Chapters.le(cap).missoes
	var na_mao := {}; var dela := {}; var real := {}                                                         # missões jogadas por outra pessoa: o que se ganha nelas não é do Sakray
	for k in range(1, cap): feitas.append_array(Chapters.le(k).missoes)
	for k in range(1, cap + 1): if Chapters.le(k).has("quem_joga"): for mi: Dictionary in Chapters.le(k).missoes: dela[mi.id] = k
	d.capitulo = cap; d.missao = mini(n, deste.size() - 1); d.livre = n >= deste.size(); feitas.append_array(deste.slice(0, n))
	for mi: Dictionary in feitas:
		if dela.has(mi.id) and real.is_empty(): real = Game.pele(d); d.merge(Game.pele_nova(dela[mi.id]), true)
		elif not dela.has(mi.id) and not real.is_empty(): d.merge(real, true); real = {}
		d.feitas.append(mi.id)
		for p: Dictionary in mi.passos:
			match p.tipo:
				"luta": for o: Array in p.ondas: for q: Array in o: if q[0] in BookScreen.ORDEM and q[0] not in d.encontros: d.encontros.append(q[0])
				"pintar_pessoa": d.rostos[p.quem] = maxi(int(d.rostos.get(p.quem, 0)), 1)
				"rostos": for q: Dictionary in p.pessoas: d.rostos[q.quem] = 2
				"papiro": d.arma = p.get("arma", d.arma)
				"pagina": d.paginas.append(p.nome)
				"tracos": if d.tracos.size() < int(p.vez): d.tracos.append(p.padrao)
				"chefe":
					chefe = p.quem; d.encontros.append(chefe)
					for c: Dictionary in p.get("cenas", []): if c.nome == "defender": d.paginas.append("defensor")
				"captura": d.paginas.append(load("res://data/enemies/%s.tres" % chefe).pagina)          # a página que ele dá, que nem sempre tem o nome dele (o capitão dá a âncora)
				"memoria": if p.has("resumo"): d.memorias.append(p.resumo)
				"vestigio": d.vestigios.append(p.id)
				"ganha":
					if p.que == "tinta": d.tinta_max += float(p.quanto)
					elif p.que == "vida": d.vida_max += float(p.quanto)
					elif p.que == "tinteiro": d.tinteiros.append(p.cor)
					elif p.que == "pesado": d.pesado = true
					elif p.que == "matilha": d.matilha = true
				"jogo" when p.get("nome", "") == "mirror_bridge": d.lacunas.append(p.id)
				"jogo": for q: String in p.get("simula", []): if q not in d.acordados: d.acordados.append(q)
				"cena":
					if p.nome == "memory_trade": d.entregue = p.get("simula", "capa")
					if p.nome == "wolf_page": d.paginas.append("lobo")
					elif p.nome == "cape_scrap": d.memorias.append(p.resumo)
					elif p.nome == "light_lesson": d.especial = true
					elif p.nome == "blue_house": d.vida_max += 20.0
					elif p.nome in ["first_blue", "first_red"]: d.artefatos.append(p.nome_dele)
					elif p.nome == "first_lantern": d.paginas.append("lanterna")
					elif p.nome in ["fox_caught", "wolf_leaves"]: d.rostos[p.quem] = maxi(int(d.rostos.get(p.quem, 0)), 1)
					elif p.nome == "learn_page":
						d.paginas.append(p.pagina)
						if p.has("na_mao"): na_mao[int(p.na_mao)] = p.pagina
					elif p.nome == "first_gold": d.artefatos.append(p.nome_dele); d.paginas.append("copia")
	if not real.is_empty():
		if dela.get(feitas[-1].id) == cap: d.atalhos = (d.paginas as Array).slice(0, 4); d.emprestado = Game.pele(d); d.emprestado.capitulo = cap
		d.merge(real, true)
	d.atalhos = (d.paginas as Array).slice(0, 4); if "lanterna" in d.paginas and "lanterna" not in d.atalhos: d.atalhos[3] = "lanterna"
	for k: int in na_mao: if d.atalhos.size() > k and na_mao[k] not in d.atalhos: d.atalhos[k] = na_mao[k]
	if "lobo" in d.paginas and "lobo" not in d.atalhos: d.atalhos[1] = "lobo"
	return d

## O texto de um vestígio guardado no diário.
func texto_do_vestigio(id: String) -> String:
	for k in range(1, capitulo + 1): for mi: Dictionary in Chapters.le(k).missoes:
		for p: Dictionary in mi.passos: if p.tipo == "vestigio" and p.id == id: return p.texto
	return id

## Deixa o mundo como estava no começo da missão `n` e a coloca para andar.
func comeca(n: int) -> void:
	n = clampi(n, 0, lista().size() - 1); prepara(n); roda(n)

func prepara(n: int) -> void:
	if Game.invocacoes: Game.invocacoes.visible = true                                    # se a missão recomeçou no meio de um traço
	if _pedras.is_empty():                                                                # a mobília da história entra uma vez só
		_pedras_do_rio(); for r: Dictionary in Chapters.antes_no_lugar(capitulo): for p: Array in r.get("portoes", []): _poe_portao(p[0], p[1])
		for p: Array in roteiro.get("portoes", []): _poe_portao(p[0], p[1])
		for g: Dictionary in roteiro.get("gente", []): _poe_gente(g)
		for f: Dictionary in roteiro.get("folhas", []): _poe_folha(f)
		_poe_brindes(); passeio.prepara(mundo)
	Game.sem_livro = (lista()[n].get("inicio", {}) if n < lista().size() else {}).get("sem_livro", false); Game.jogador.corpo.livro.visible = false; Game.invocacoes.ordens = capitulo > 7; Game.combate.coisas.refaz(); Game.combate.gotas.refaz(); segredos.refaz()
	for k: String in Game.dados.lacunas: if _lacunas().has(k): _lacunas()[k].ja(); _lacunas()[k].visible = true
	if mundo.get("espelho") and _lacunas().has("ponte_espelho") and "ponte_espelho" in Game.dados.lacunas: mundo.espelho.reflete(_lacunas().ponte_espelho)
	for k: String in Game.dados.fechaduras: if fechaduras().has(k): fechaduras()[k].ja()
	for k: String in gente: (gente[k] as Villager).poe_estado(Cast.estado(k))
	for k: String in folhas.keys(): if k in Game.dados.vestigios: (folhas[k] as Node).queue_free(); folhas.erase(k)
	frente = -100.0; _poe_cor(-100.0); Game.jogador.aura = 3.2; _muro = INF
	var ini: Dictionary = lista()[n].get("inicio", {}) if n < lista().size() else roteiro.get("depois", {})
	for r: Dictionary in Chapters.antes_no_lugar(capitulo): for mi: Dictionary in r.missoes: for p: Dictionary in mi.passos: _refaz(p)
	_muro = INF; _atras = -INF; if capitulo > 1: for g: Dictionary in roteiro.get("gente", []): _muda_gente([g.quem, g.x, g.z, g.lado, g.get("y", 0.0)])
	for i in n:
		for p: Dictionary in lista()[i].passos: _refaz(p)
	for g: Array in ini.get("gente", []): _muda_gente(g)
	for k: String in gente: (gente[k] as Villager).segue(0.0)
	for p: Dictionary in ini.get("segue", []): _segue(p)
	for k: String in mundo.portoes: mundo.portoes[k].abertura = float(ini.get("portoes", {}).get(k, 0.0))
	if mundo.portoes.size() > 0 and n > 0: load("res://scripts/story/wall_siege.gd").segura(); _aquece_rubro()
	var texto := JSON.stringify(roteiro); if mundo.portas.size() > 0 and n > 0 and "door_fight" in texto: _aquece_portas()
	if "mask_fight" in texto: _aquece_mestre()
	if mundo.portoes.is_empty(): for q: String in ["wall_siege", "door_fight", "mask_fight"]: if q not in texto: _esfria("res://scripts/story/%s.gd" % q)
	if ini.has("golem"): Game.invocacoes.planta("golem", Vector3(ini.golem[0], 0, ini.golem[1]), mundo.portoes.get(ini.golem[2]))
	Game.invocacoes.embaralha(ini.get("embaralha", false))
	quieto = false; fareja = false; montado = false; pede_pesado = false; hora_pesado = true; bichos.prepara(ini); festa.prepara(ini); if ini.has("aberto"): FogLight.esquece_caminho(); FogLight.caminho(ini.aberto[0], ini.aberto[1])
	noite.prepara(ini.get("noite", 0.0), ini.get("lampadas", {})); if ini.has("muro"): _muro = ini.muro
	_atras = ini.get("atras", -INF); for k: String in ini.get("caiu", []): (mundo.lacunas[k] as MapWork).some()
	var j := Game.jogador; var x: float = ini.get("x", -11.0); j.arma.equipa(Game.dados.arma); j.vida = Game.dados.vida_max; j.tinta.maximo = Game.dados.tinta_max; j.tinta.valor = Game.dados.tinta_max * 0.8; j.aparece(Vector3(x, mundo.altura(x) + 0.05, ini.get("z", 0.0)), ini.get("lado", 1.0)); _limites(); Game.cam.salta(); Game.mudou.emit()

## O que um passo já cumprido deixou no mundo.
func _refaz(p: Dictionary) -> void:
	match p.tipo:
		"cor": frente = p.ate; _poe_cor(frente); if p.has("aura"): Game.jogador.aura = p.aura
		"portao": _abre_portao(p.marco, true)
		"muro": _muro = p.get("x", INF)
		"papiro": if p.has("cor"): frente = p.cor; _poe_cor(frente); Game.jogador.aura = p.get("aura", 3.8)
		"lacuna": if _lacunas().has(p.id): _lacunas()[p.id].ja(); _lacunas()[p.id].visible = true
		"quebra": Game.combate.coisas.tira(p.grupo)
		"ganha": if p.que == "ordens": Game.invocacoes.ordens = true
		"amarra": pegadas.amarrado(p)
		"muda": for g: Array in p.get("gente", []): _muda_gente(g)
		"cena":
			if p.has("cor"): frente = p.cor; _poe_cor(frente); Game.jogador.aura = p.get("aura", Game.jogador.aura)
			if p.nome in ["chalk_sun", "red_end"]: load("res://scripts/story/%s.gd" % p.nome).ja(self, p)

func roda(n: int) -> void:
	while n < lista().size():
		atual = n; var mi: Dictionary = lista()[n]; Game.dados.missao = n
		if n > 0:                                                                            # ponto de salvamento: ele também recupera o fôlego
			Game.jogador.cura(999.0); Game.jogador.tinta.soma(40.0)
			if SaveManager.salva(Game.dados): Game.hud.salvou()
		for i in (mi.passos as Array).size():
			if not is_inside_tree(): return
			Game.dados.passo = i; var p: Dictionary = mi.passos[i]; passo.emit(mi.id, i, p.tipo); await _passo(p)
		if mi.id not in Game.dados.feitas: Game.dados.feitas.append(mi.id)
		missao_feita.emit(mi.id); n += 1
	Game.hud.acaba_pressa(); acabou.emit()

func cena_unica(nome: String, p: Dictionary) -> void:
	var c: StoryScene = load("res://scripts/story/%s.gd" % nome).new(); _vivas.append(c); _larga_a_fala(Game.hud.fala_.vez); await c.roda(self, p); _vivas.erase(c)

## Uma cena que começa sem ninguém falando não fica com a última fala parada na caixa.
func _larga_a_fala(vez: int) -> void:
	await get_tree().create_timer(0.35).timeout; if Game.hud and Game.hud.fala_.aberta() and Game.hud.fala_.vez == vez: Game.hud.cala()

## Um trecho jogado que só existe uma vez (scripts/story): como uma cena, mas com o comando na mão dele.
func joga(nome: String, p: Dictionary) -> void:
	var c: StoryScene = load("res://scripts/story/%s.gd" % nome).new(); _vivas.append(c); c.prende(self); await c._cena(p); _vivas.erase(c)

## Depois que a câmera está no lugar, ainda com a tela coberta.
## As lutas grandes dos capítulos 7, 8 e 9 seguram tudo o que usam. Passada a hora delas, isso sai da memória (eram uns 70 MB para o resto do jogo).
func _esfria(a: String) -> void: if ResourceLoader.has_cached(a): var g: GDScript = load(a); g.get("_seguro").clear(); if g.get("_quente") != null: g.set("_quente", false)
func _aquece_portas() -> void: await get_tree().process_frame; load("res://scripts/story/door_fight.gd").aquece(self)
func _aquece_mestre() -> void: await get_tree().process_frame; load("res://scripts/story/mask_fight.gd").aquece(self)
func _aquece_rubro() -> void: await get_tree().process_frame; load("res://scripts/story/red_debut.gd").aquece(self)

func _passo(p: Dictionary, de_pedido := false) -> void:
	while (_pintando or pedidos.fazendo and not de_pedido) and is_inside_tree(): await get_tree().process_frame                  # ninguém interrompe um desenho no meio
	if p.tipo in CENA and not _em_cena: entra_cena()
	elif p.tipo in JOGO and _em_cena: await sai_cena()
	_renova_objetivo(p)
	match p.tipo:
		"cor": pinta_mundo(p.ate, p.get("seg", 3.0), p.get("aura", 0.0)); if p.get("espera", false): await espera(p.get("seg", 3.0))
		"objetivo": Game.hud.objetivo(p.texto)
		"lugar": Game.hud.lugar(p.nome, p.get("linha", ""))
		"ir": await _ir(p)
		"fala": _quadro_da_fala(); await diz(p.quem, p.texto, p.get("cara", ""))
		"lembra": for f: Array in Keepsakes.falas(p): _quadro_da_fala(); await diz(f[0], f[1], f[2] if f.size() > 2 else "")
		"voz": GESTOS_DA_FALA.faz(self, p.texto); (Game.hud.voz.ja if p.get("ja", false) else Game.hud.voz.fala).call(p.quem, p.texto, p.get("seg", 0.0))
		"dica": Game.hud.dica(p.acao, p.get("toque", p.texto) if Game.toque else p.texto, p.get("pagina", ""))
		"camera": await _camera(p)
		"espera": await espera(p.seg)
		"gente": _poe_gente(p)
		"gesto": if gente.has(p.quem): var seg: float = (gente[p.quem] as Villager).gesto(p.gesto, p.get("seg", 0.0)); if p.get("espera", true): await espera(seg)      # um morador aponta, senta, se assusta... (Villager.gesto)
		"pintar_pessoa": await _pintar_pessoa(p)
		"papiro": Game.hud.acaba_pressa(); await _papiro(p)                                    # "Pular" passa as falas, nunca a pintura
		"portao": Game.hud.acaba_pressa(); await _portao(p)
		"lacuna": await _lacuna(p)
		"perseguicao": await _perseguicao(p)
		"quebra": await _quebra(p)
		"luta": await _luta(p)
		"defesa": await noite.defesa(p)
		"lampada": await noite.lampada(p)
		"noite": noite.anoitece(p.k, p.get("seg", 0.0)); if p.get("espera", false): await espera(p.seg)
		"rastro": await noite.rastro(p)
		"achado": await casa_escura.achado(p)
		"velas": await casa_escura.velas(p)
		"apanha": await _apanha(p)
		"pegadas": await pegadas.pegadas(p)
		"trilhas": await pegadas.trilhas(p)
		"amarra": await pegadas.amarra(p)
		"lobo": await bichos.passo_lobo(p)
		"vulto": await bichos.passo_vulto(p)
		"vultos": bichos.poe_vultos(p.l)
		"festa": await festa.passo(p)
		"neblina": mundo.neblina(p.k, p.get("seg", 0.0)); if p.get("espera", false): await espera(p.seg)
		"clareia": pegadas.clareia(bichos.ponto(p.x, p.get("z", 0.0)), p.get("raio", 5.0))
		"som": Sound.toca(p.nome, p.get("db", 0.0), p.get("tom", 1.0))
		"jogo": await joga(p.nome, p)
		"mergulho": await _mergulho(p)
		"breu_preso": casa_escura.tira_breu()
		"muda": await _muda(p)
		"segue": _segue(p)
		"uivo": Sound.toca("uivo", -3.0)
		"chefe": await _chefe(p)
		"interior": await _interior(p)
		"muro": _muro = p.get("x", INF); _atras = p.get("atras", _atras); _limites()       # `atras`: daqui não se volta mais (o que ficou lá já afundou)
		"musica": Sound.musica(p.nome, p.get("seg", 1.6))
		"pagina": Game.ganha_pagina(p.nome); if p.get("mostra", true): await _em_quadro(Game.hud.conquista.pagina.bind(p.nome))
		"ganha": _ganha(p)
		"salvar": if SaveManager.salva(Game.dados): Game.hud.salvou()
		"tracos": Game.hud.acaba_pressa(); await _tracos(p)
		"captura", "rostos", "memoria", "painel", "vestigio": await cena_unica({"captura": "capture", "rostos": "faces", "memoria": "memory", "painel": "memory", "vestigio": "vestige"}[p.tipo], p)
		"cena": await cena_unica(p.nome, p)
		"livre", "fim": pass
		_: push_error("passo desconhecido: " + str(p.tipo))
	if p.tipo in ["luta", "chefe", "jogo", "defesa", "perseguicao"]: _obj_gasto = true

## O alto da tela sempre diz o que fazer agora: "Lute no telhado" não fica escrito depois da luta, nem a tela fica sem nada para quem voltou por "Continuar".
const OBJ_DE_UMA_VEZ := ["Lute", "Olhe", "Acenda", "Ache o que", "Aguente", "Proteja", "Pinte", "Recupere", "Abra", "Acorde", "Risque", "Pegue o respingo", "Pegue a deixa", "Bata", "Toque", "Aperte", "Agora você", "Sua vez", "Ande", "Pare", "Tire as máscaras", "Desenhe", "Ouça"]
var _obj_gasto := false
func _renova_objetivo(p: Dictionary) -> void:
	if p.tipo == "objetivo": _obj_gasto = false; return
	if p.tipo not in ["ir", "apanha", "lampada", "lacuna", "mergulho"]: return
	var o := Game.hud.objetivo_atual(); if o != "" and not (_obj_gasto and OBJ_DE_UMA_VEZ.any(func(v: String) -> bool: return o.begins_with(v))): return
	var d: float = float(p.get("x", 0.0)) - Game.jogador.global_position.x if p.tipo == "ir" and sala == null else 9.0
	if p.tipo == "ir" and absf(d) < 2.5: return
	Game.hud.objetivo({"ir": "Siga em frente" if d > 0.0 else "Volte um pouco", "apanha": "Siga as gotas de cor", "lampada": "Acenda a fogueira" if String(p.get("id", "")).begins_with("fogo") else "Acenda a lanterna", "lacuna": "Pinte o que falta no caminho", "mergulho": "Mergulhe e saia do outro lado"}[p.tipo]); _obj_gasto = false

## Quem vai junto: {quem: papel, a: metros atrás (0 = fica)} ou {quem, vai: x}, para andar até um lugar.
func _segue(p: Dictionary) -> void:
	var v: Villager = gente[p.quem]; v.segue(p.get("a", 0.0)); if p.has("vai"): v.vai(p.vai)

## Uma pessoa troca de lugar: [quem, x, z, lado, altura]. O passo "muda" cobre a tela enquanto isso; `x` e `lado` levam o Sakray junto.
func _muda_gente(g: Array) -> void:
	if not gente.has(g[0]): return
	var v: Villager = gente[g[0]]; v._olha = null; v.poe(Vector3(g[1], mundo.altura(g[1]) + (float(g[4]) if g.size() > 4 else 0.0), g[2]), g[3] if g.size() > 3 else -1.0)

func _muda(p: Dictionary) -> void:
	var cobre: bool = p.get("cobre", true); var j := Game.jogador; if cobre: await Game.hud.pincel.cobre(p.get("seg", 0.5)); Game.hud.cala()                    # a última fala não volta com a cortina
	for g: Array in p.get("gente", []): _muda_gente(g)
	if p.has("muro"): _muro = p.muro; _atras = p.get("atras", -INF); _limites()                     # os muros andam junto, com a tela coberta
	if p.has("x"): j.aparece(Vector3(p.x, mundo.altura(p.x) + 0.05, p.get("z", 0.4)), p.get("lado", 1.0)); Game.cam.salta()
	if p.has("noite"): noite.anoitece(p.noite)
	if p.has("vultos"): bichos.prepara(p)
	if p.has("aberto"): FogLight.esquece_caminho(); FogLight.caminho(p.aberto[0], p.aberto[1])
	for k: String in p.get("lampadas", {}): noite.poe(k, p.lampadas[k])
	if cobre: await espera(p.get("escuro", 0.25)); await Game.hud.pincel.lava(p.get("seg", 0.5))

# ---------------------------------------------------------------- entrar e sair de cena
func recolhe() -> void:
	if Game.combate.vivos() == 0: for s: SummonAI in Game.invocacoes.ativos.duplicate(): if (casa_escura == null or s.pagina != "lanterna") and not s.fica: s.some()                                  # sem luta, os desenhos voltam para o livro

func entra_cena() -> void:
	passeio.desce()
	if _em_cena: return
	_em_cena = true; Game.jogador.recolhe_especial(); Game.jogador.entra_em_cena(); if Game.jogador.corpo.livro_solto.is_finite(): Game.jogador.corpo.livro_solto = Vector3.INF
	Game.jogador.corpo.alvo_livro = 0.0; Game.jogador.corpo.livro.alvo_luz = 0.0; Game.hud.tira_dica(); Game.hud.voz.encurta()
	recolhe()

func sai_cena(seg := 1.0) -> void:
	if not _em_cena: return
	_em_cena = false; Game.hud.cala()
	for v: Villager in gente.values(): v.fala(false)
	Game.cam.volta(seg); await espera(minf(seg, 0.35)); if Game.jogador.estado == PlayerController.CENA: Game.jogador.sai_da_cena()
	Game.hud.acaba_pressa(); if not _dica_do_traco.is_empty(): Game.hud.dica.callv(_dica_do_traco); _dica_do_traco = []
	if _lembrete != "": Game.hud.voz.fala("tinta", _lembrete); _lembrete = ""

func diz(quem: String, texto: String, cara := "") -> void:
	for k: String in gente: (gente[k] as Villager).fala(k == quem)
	var j := Game.jogador
	if quem in ["heroi", Game.quem]: j.corpo.rosto({"grito": "grito", "fechado": "fechado"}.get(cara, "normal"))
	if gente.has(quem) and (gente[quem] as Villager).estado > 0 and absf((gente[quem] as Villager).global_position.x - j.global_position.x) < 7.0: j.corpo.olhar = (gente[quem] as Villager).cabeca()
	festa.fala(quem, true); GESTOS_DA_FALA.faz(self, texto); await Game.hud.fala(quem, texto, cara); festa.fala(quem, false)
	if gente.has(quem): (gente[quem] as Villager).fala(false)

## A Tinta oferece três papiros e o Sakray fica com um. O mundo quase para enquanto ele escolhe; o que aprendeu a fazer aparece como dica assim que ele puder andar.
func _tracos(p: Dictionary) -> void:
	if Game.dados.tracos.size() >= int(p.vez): return                                     # recomeçou a missão depois de já ter escolhido
	var l := InkTraits.sorteia(); if l.is_empty(): return
	var antes := _em_cena; if not antes: entra_cena()
	for f: Array in p.get("antes", []): await diz(f[0], f[1])
	Game.hud.cala(); Game.muda_tempo(0.06); var id: String = await Game.hud.escolha.oferece(l, p.get("linha", "")); Game.muda_tempo(1.0); Game.combate.tracos.ganha(id); _dica_do_traco = InkTraits.ficha(id).get("dica", [])
	if not antes: await sai_cena(0.6)

## Uma tela por cima do jogo (página, carta, artefato): ninguém ataca enquanto ela está aberta.
func _em_quadro(c: Callable) -> void:
	var antes := _em_cena; if not antes: entra_cena()
	Game.hud.cala(); await c.call(); if not antes: await sai_cena(0.6)

# ---------------------------------------------------------------- lugar e limites
func _limites() -> void:
	var j := Game.jogador; var n := Game.nivel
	if sala: j.limite = Vector2(sala.limites.x + 0.8, sala.limites.y - 0.8); return
	j.limite = Vector2(maxf(n.limites.x + 5.0, _atras), minf(n.limites.y - 3.0, _muro)); Game.cam.limites = Vector2(n.limites.x + 9.0, n.limites.y - 8.0)

## O caminho para trás deixou de existir: ele não volta para antes de `x`.
var _atras := -INF
func _muro_atras(x: float) -> void: _atras = x; _limites()

func _ir(p: Dictionary) -> void:
	var j := Game.jogador; alvo_x = float(p.x) + (sala.origem.x if sala else 0.0); var r: float = p.get("raio", 0.5); var perto: bool = p.get("perto", false); sobe = p.get("alto", 0.0)
	while is_inside_tree():
		if pedidos.fazendo: await get_tree().physics_frame; continue
		var falta := alvo_x - j.global_position.x                                     # passar do ponto também vale, a não ser que seja "perto"
		if passeio.ativo and (absf(falta) if perto else falta) <= r: passeio.desce()                                                     # chegou montado: a história continua a pé
		if (absf(falta) if perto else falta) <= r and j.is_on_floor() and j.estado == PlayerController.LIVRE and j.global_position.y >= Game.nivel.altura(j.global_position.x) + sobe - 0.2: break
		await get_tree().physics_frame
	alvo_x = INF; sobe = 0.0

## Apanhar `n` gotas (ou vaga-lumes) de um grupo de data/brindes.
func _apanha(p: Dictionary) -> void:
	var g := Game.combate.gotas; var disse := {}
	while is_inside_tree() and g.apanhadas(int(p.grupo)) < int(p.n):
		await get_tree().physics_frame; if pedidos.fazendo: continue
		alvo_x = g.proxima(int(p.grupo), Game.jogador.global_position.x); var n := str(g.apanhadas(int(p.grupo))); if alvo_x == INF: break
		if p.get("falas", {}).has(n) and not disse.has(n): disse[n] = true; Game.hud.voz.fala(p.falas[n][0], p.falas[n][1])
	alvo_x = INF

func pinta_mundo(ate: float, seg := 3.0, aura := 0.0) -> void:
	if _tw_cor: _tw_cor.kill()
	if ate > 5000.0: frente = ate; _poe_cor(ate); return                                  # a cor está na frente e o branco vem atrás (capítulo 6)
	var de := frente if frente > -50.0 else Game.jogador.global_position.x - 8.0; if ate < de: de = frente
	frente = ate; _tw_cor = create_tween().set_parallel(); _tw_cor.tween_method(_poe_cor, de, minf(ate, 260.0), maxf(seg, 0.05)).set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_IN_OUT); _tw_cor.chain().tween_callback(_poe_cor.bind(ate))
	if aura > 0.0: _tw_cor.tween_property(Game.jogador, "aura", aura, maxf(seg, 0.05))

func _poe_cor(x: float) -> void: RenderingServer.global_shader_parameter_set("world_front", x)

func _camera(p: Dictionary) -> void:
	if p.get("volta", false): Game.cam.volta(p.get("seg", 1.0)); await espera(p.get("seg", 1.0)); return
	var o := sala.origem if sala else Vector3.ZERO; var de := Vector3(p.de[0], p.de[1], p.de[2]) + o; var para := Vector3(p.para[0], p.para[1], p.para[2]) + o
	if p.get("solo", true) and not sala: de.y += mundo.altura(de.x); para.y += mundo.altura(para.x)
	Game.cam.cena(de, para, p.get("seg", 1.2), p.get("fov", 38.0)); if p.get("espera", true): await espera(p.get("seg", 1.2) + p.get("para_ver", 0.0))

## Enquadra duas pessoas conversando. `lado_cam` inclina a câmera para um dos lados.
func conversa(a: Vector3, b: Vector3, seg := 1.2, perto := 4.4, sobe := 0.35, lado_cam := 0.0) -> void:
	var m := (a + b) / 2.0; var d := maxf(perto, a.distance_to(b) * 1.15 + 2.6); var k := maxf(1.0, 1.5 / (Game.hud.area.size.x / maxf(Game.hud.area.size.y, 1.0))); m.y -= 0.24; Game.cam.cena(m + Vector3(lado_cam, sobe, d * k), m + Vector3(0, 0, 0), seg, 34.0)

## Uma fala que a missão não enquadrou: a câmera do jogo deixa todos atrás da caixa de fala. Aqui ela sobe e mostra o Sakray com quem está perto (do capítulo 10 em diante).
func _quadro_da_fala() -> void:
	if capitulo < 10 or Game.cam.quer_cena or sala: return
	var x := Game.jogador.global_position.x; var a := x; var b := x
	for v: Villager in gente.values(): if v.visible and absf(v.global_position.x - x) < 6.0: a = minf(a, v.global_position.x); b = maxf(b, v.global_position.x)
	var m := (a + b) * 0.5; var y := mundo.altura(x); Game.cam.cena(Vector3(m, y + 1.85, maxf(6.4, (b - a) * 0.75 + 4.4)), Vector3(m, y + 1.05, -0.5), 0.8, 40.0)

# ---------------------------------------------------------------- gente
func _poe_gente(p: Dictionary) -> Villager:
	if gente.has(p.quem): return gente[p.quem]
	var v := Villager.new(p.quem); Game.combate.get_parent().add_child(v); var x: float = p.x; v.poe(Vector3(x, mundo.altura(x), p.get("z", -0.9)), p.get("lado", -1.0)); gente[p.quem] = v
	if p.get("giz", false):                                                               # o desenho que ela fazia no chão
		var g := StoryScene.quadro(UiKit.painel("giz"), Vector2(1.7, 1.7), 0.96); mundo.add_child(g); g.position = Vector3(x - 0.95, mundo.altura(x) + 0.035, float(p.z) + 0.85); g.rotation = Vector3(-PI / 2, 0.22, 0)
	v.poe_estado(Cast.estado(p.quem)); return v

## O que dá para apanhar, quebrar e cortar pelo caminho.
func _poe_brindes() -> void:
	var c := Game.combate; c.gotas = ColorDrops.new(); mundo.add_child(c.gotas); c.gotas.poe(brindes.get("gotas", [])); c.coisas = Breakables.new(); mundo.add_child(c.coisas); c.coisas.poe(brindes.get("coisas", []), mundo); c.capim = GrassCutter.new(); mundo.add_child(c.capim); c.capim.liga(mundo); segredos = NightSigns.new(); mundo.add_child(segredos); segredos.poe(brindes.get("segredos", []), mundo)
	for t: String in Breakables.TIPOS: Breakables.molde(t)                                  # corta os moldes agora, para o primeiro vaso não engasgar

func _poe_folha(f: Dictionary) -> void:
	var n := LooseSheet.new(); mundo.add_child(n); n.position = Vector3(f.x, mundo.altura(f.x) + float(f.alto), f.z); folhas[f.id] = n

## A sombra de alguém ganha voz e um pouco de cor. O rosto e o nome continuam presos.
func _pintar_pessoa(p: Dictionary) -> void:
	var v: Villager = gente[p.quem]; var j := Game.jogador; var l := signf(j.global_position.x - v.global_position.x); if l == 0.0: l = -1.0
	if p.has("lado_dele"): l = p.lado_dele
	var lugar := v.global_position + Vector3(l * 1.55, 0, 0.75); lugar.y = Game.nivel.altura(lugar.x); Game.hud.cala(); conversa(v.centro() + Vector3(0, 0.15, 0), lugar + Vector3(0, 0.95, 0), 1.3, 3.5, 0.25, l * 0.7); await j.vai_para(lugar, 2.4); j.vira(v.global_position); await espera(0.25)
	rito.sozinho = Game.auto; await rito.na_pessoa(v, v.alto, func(u: float) -> void: v.cor_de(u * 0.86)); rito.guarda(); Sound.toca("completo"); Game.combate.fx.clarao(v.centro() + Vector3(0, 0, 0.4), v.alto * 1.9, 0.5, 0.9, 1.2); Game.combate.fx.respingo(v.centro(), Vector3.UP, 4.4, 24, InkFx.AZUL, 0.10, 0.9); j.corpo.base("loco", 0.3); v.lado = l; await v.volta_voz(0.7); Game.poe_rosto(p.quem, 1)

# ---------------------------------------------------------------- papiros e portões
func _papiro(p: Dictionary) -> void:
	var s := PaintScroll.new(Vector2(p.tam[0], p.tam[1]), p.desenho); mundo.add_child(s); s.position = Vector3(p.pos[0], p.pos[1], p.pos[2]); s.rotation.y = deg_to_rad(p.get("giro", 0.0)); s._y = p.pos[1]; var j := Game.jogador; Game.hud.cala(); rito.sozinho = Game.auto; await rito.no_papiro(s, p.get("dist", 1.7)); rito.guarda()
	if p.has("arma"):                                                                         # a arma sai do papel, dá a volta nele e finca no chão: a cor do mundo volta a partir dali
		Game.dados.arma = p.arma; var b := WeaponBirth.new(); mundo.add_child(b); if p.has("cor"): b.fincou.connect(func(_o: Vector3) -> void: pinta_mundo(p.cor, 2.6, p.get("aura", 3.8)); rito.clareia(1.2))
		await b.nasce(s, p.arma, p.get("titulo", ""), p.get("linha", "")); s.enrola()
	else:
		var d := await s.solta_desenho(func() -> Vector3: return j.global_position + Vector3(1.5, 1.7, 0.4), 0.95); d.vira_volume(); Sound.toca("invoca"); Game.combate.fx.onda(j.global_position, 3.0); Game.combate.fx.clarao(j.global_position + Vector3(1.5, 1.7, 0.6), 2.6, 0.4, 1.1, 1.3); Game.cam.treme(0.3); s.enrola(); await espera(0.7)
	rito.clareia(); get_tree().create_timer(1.4, false).timeout.connect(s.queue_free)
	if p.has("pagina"): Game.ganha_pagina(p.pagina)

# ---------------------------------------------------------------- lacunas: o que falta no mundo e ele pinta (scripts/world/paint_gap.gd)
func _lacunas() -> Dictionary: var l: Variant = mundo.get("lacunas"); return l if l is Dictionary else {}

## A que a história pede: ele chega na beira e pinta.
func _lacuna(p: Dictionary) -> void:
	var g: Node3D = _lacunas().get(p.id); if g == null or g.feita: return
	g.visible = true
	var j := Game.jogador; var x := g.global_position.x; alvo_x = float(g.d.get("de", x)) - 0.8 if j.global_position.x < x else float(g.d.get("ate", x)) + 0.8
	while is_inside_tree() and not (g.perto(j.global_position) and j.is_on_floor() and j.estado == PlayerController.LIVRE): await get_tree().physics_frame
	alvo_x = INF; if p.has("voz"): Game.hud.voz.ja(p.voz[0], p.voz[1])
	await _pinta_lacuna(g)

## Atravessar um braço do mar de baixo. {id, itens (SandDive.enche), sai: 1 ou -1 (a boca que vale), conchas: quantas a história comenta (não prende), falas: {"entra": .., "1": .., "falta": ..}}
func _mergulho(p: Dictionary) -> void:
	var c: SandDive = _lacunas()[p.id]; var j := Game.jogador; var lado: float = p.get("sai", 1.0); c.enche(p.get("itens", [])); c.quer_sair = lado; if lado > 0.0 and _muro < c.b + 5.0: _muro = c.b + 5.0; _limites()
	var disse := {}; var falas: Dictionary = p.get("falas", {})
	var conta := func(n: int) -> void: var k := str(n); if falas.has(k) and not disse.has(k): disse[k] = true; Game.hud.voz.ja(falas[k][0], falas[k][1])
	c.pegou.connect(conta); var precisa: int = p.get("conchas", 0)
	while is_inside_tree():
		alvo_x = c.bocas()[0 if lado > 0.0 else 1]; while is_inside_tree() and not c.dentro: await get_tree().physics_frame
		alvo_x = INF; if falas.has("entra") and not disse.has("entra"): disse.entra = true; Game.hud.voz.ja(falas.entra[0], falas.entra[1])
		var s: float = await c.saiu; if s != lado: continue
		if c.acha_sozinho(): await get_tree().create_timer(1.2, false).timeout              # o achado da história vem junto: ninguém fica preso por não ter visto
		elif c.conchas < precisa and falas.has("falta"): Game.hud.voz.ja(falas.falta[0], falas.falta[1])
		break                                                                              # chegou do outro lado: a história segue, com ou sem conchas
	c.pegou.disconnect(conta); alvo_x = INF
	for q: Array in p.get("leva", []): _muda_gente([q[0], j.global_position.x - lado * float(q[1]), q[2], lado])

## Vai pintar em `p`: quem vem andando com ele sai da frente do traço (quem a história pôs num lugar fica). As páginas somem só enquanto o pincel trabalha.
func abre_vista(p: Vector3) -> void:
	Game.hud.tira_lugar(); Game.invocacoes.visible = false; var l := signf(Game.jogador.global_position.x - p.x); if l == 0.0: l = -1.0
	var k := 0
	for v: Villager in gente.values():
		var d := v.global_position.x - p.x; if not v.visible or v._atras <= 0.0 or v._vai_x != INF or absf(d) > 1.5 or absf(v.global_position.y - p.y) > 1.2: continue
		var x := p.x + (l * (2.7 + 0.8 * k) if d * l > -0.4 else -l * 2.1); if not Game.nivel.buraco_em(x).is_empty() or absf(Game.nivel.altura(x) - v.global_position.y) > 0.5: continue
		v.corre(x); k += 1
func fecha_vista() -> void: Game.invocacoes.visible = true

func _pinta_lacuna(g: Node3D) -> void:
	var luta := em_luta; _pintando = true; Game.hud.oferece(""); entra_cena(); Game.hud.cala(); rito.sozinho = Game.auto
	if luta: _para_tudo(true)                                                              # no meio da luta, o mundo espera a pincelada
	abre_vista(g.global_position); await g.pinta(rito); fecha_vista(); if g.id not in Game.dados.lacunas: Game.dados.lacunas.append(g.id)
	if luta: _para_tudo(false); _acesas.append(g.id)
	_premia(g); await sai_cena(0.5 if luta else 0.8); _pintando = false

## Um degrau se pinta de mais longe: quem está em cima do anterior não precisa ir até a beirada.
func _alcanca(g: Node3D, p: Vector3) -> bool: return g.perto(p) or g.que == "degrau" and absf(p.x - g.global_position.x) < 4.1 and absf(p.y - g.global_position.y) < 3.4

func _para_tudo(sim: bool) -> void:
	var c := Game.combate; if sim: c.limpa_orbes()
	for e: Node in c.inimigos + Game.invocacoes.ativos: e.process_mode = Node.PROCESS_MODE_DISABLED if sim else Node.PROCESS_MODE_INHERIT

## O que cada lacuna dá está em data/brindes, "lacunas": vida (máxima), cura, tinta, cheio, gotas, voz, prende (segundos em que o chefe olha a luz).
func _premia(g: Node3D) -> void:
	var q: Dictionary = brindes.get("lacunas", {}).get(g.id, {}); var j := Game.jogador; if q.is_empty(): return
	if q.has("vida"): Game.dados.vida_max = float(Game.dados.vida_max) + float(q.vida); Game.aviso.emit("Vida máxima +%d" % int(q.vida))
	j.cura(999.0 if q.get("cheio", false) else float(q.get("cura", 0.0))); j.tinta.soma(999.0 if q.get("cheio", false) else float(q.get("tinta", 0.0))); if int(q.get("gotas", 0)) > 0: Game.combate.gotas.solta(g.global_position + Vector3(0, 1.4, 0.7), int(q.gotas))
	var voz := Game.hud.voz; var olham := Game.combate.inimigos.filter(func(e: InkEnemy) -> bool: return e is GolemBoss and e.vivo()) if em_luta and q.has("prende") else []
	for e: GolemBoss in olham: e.olha_luz(g.global_position, q.prende)                     # o golem e os cacos dele foram feitos para vigiar a noite
	if q.has("voz") and em_luta and (not q.has("prende") or not olham.is_empty()): voz.ja(q.voz[0], q.voz[1])
	elif q.has("voz") and not em_luta and not q.get("na_luta", false) and (g.que == "lanterna" or not voz.ocupada()): voz.fala(q.voz[0], q.voz[1])
	Game.mudou.emit()

## A luta recomeçou: as lanternas acesas nela se apagam, para valerem outra vez.
func _apaga_acesas() -> void:
	for id: String in _acesas:
		var v: Node3D = _lacunas()[id]; var g := PaintGap.new(v.d); mundo.lacunas[id] = g; v.queue_free(); mundo.add_child(g); Game.dados.lacunas.erase(id)
	_acesas.clear()

## As outras estão pelo caminho: de perto aparece o convite, e só pinta (ou abre) quem quiser.
func _confere_ofertas() -> void:
	var j := Game.jogador; if passeio.ativo and alvo_x != INF and absf(j.global_position.x - alvo_x) < 0.9: passeio.desce()                       # a história o esperava aqui, a pé
	if j == null or mundo == null or passeio.ativo or mergulho: return
	var g: Node3D = null; var f: Node3D = null; var h := Game.hud; var l: Node3D = null; var r := pegadas.ao_alcance(j.global_position) if not _em_cena and not em_luta and j.livre() else {}
	if not _em_cena and sala == null and j.livre() and j.is_on_floor() and not (em_luta and is_instance_valid(chefe_e) and chefe_e.rendido):
		for q: Node3D in _lacunas().values(): if not q.feita and not q.d.get("historia", q.que == "ponte") and _alcanca(q, j.global_position) and (not em_luta or brindes.get("lacunas", {}).get(q.id, {}).get("na_luta", false)): g = q; break
		l = noite.ao_alcance(j.global_position)
		if g == null and l == null and not em_luta: for q: Node3D in fechaduras().values(): if not q.feita and q.perto(j.global_position): f = q; break
	var abre: bool = f != null and f.pode(); var sai := explorando and not _em_cena and g == null and f == null and absf(j.global_position.x - float(roteiro.depois.porta)) < 2.4; if f: _viu(f, abre)
	h.falta(noite.o_que_falta(l) if l else o_que_falta(f) if f and not abre else "", f.abre if f else ""); var mar: SandDive = mundo.deserto.canal_em(j.global_position) if mundo.deserto and not _em_cena and not em_luta and sala == null and j.livre() and j.is_on_floor() else null
	h.oferece(convite_extra if convite_extra != "" else "Mergulhar" if mar else noite.convite(l) if l else "Pintar" if g or not r.is_empty() else String(Game.ajuste.fechaduras.abre) if abre else String(roteiro.depois.sair) if sai else "Montar" if passeio.pode() and not Game.auto else "", f.abre if abre and f.abre != "pincel" else "")
	if _pintando or convite_extra != "" or not Input.is_action_just_pressed("usar"): return
	if mar: mar.mergulha()
	elif not r.is_empty(): pegadas.escolhe(r)
	elif l: noite.pinta(l)
	elif g: _pinta_lacuna(g)
	elif abre: _abre_fechadura(f)
	elif not sai and passeio.pode() and not Game.auto: passeio.monta()
	elif sai: explorando = false; h.oferece(""); h.objetivo(""); alvo_x = INF; entra_cena(); explorou.emit()

# ---------------------------------------------------------------- fechaduras: o que foi fechado com tinta (scripts/world/ink_lock.gd)
func fechaduras() -> Dictionary: var l: Variant = mundo.get("fechaduras") if mundo else null; return l if l is Dictionary else {}

## "Falta: ???" enquanto ele não sabe de quem é o desenho. Se já tem a página, falta o nível dela.
func o_que_falta(f: Node3D) -> String:
	var t: Dictionary = Game.ajuste.fechaduras; var n: String = UiKit.titulo_da(f.abre) if Game.conhece(f.abre) else t.desconhecida
	return String(t.falta) % (n if not Game.tem(f.abre) else "%s em %s" % [n, Game.nome_do_grau(f.nivel)])

## "Baú na vila": o nome de cada fechadura no diário.
func nome_da_fechadura(f: Node3D) -> String: return "%s %s" % [Game.ajuste.fechaduras.nomes.get(f.que, "Coisa"), lugar_de(f.global_position.x)]
func lugar_de(x: float) -> String:
	var n := ""; for l: Array in roteiro.get("lugares", []): if x >= float(l[0]): n = l[1]
	return n

## Passou perto: fica anotada no diário até ser aberta. Na primeira de cada tipo, a Tinta explica.
func _viu(f: Node3D, abre: bool) -> void:
	if montado or quieto: return
	if f.id not in Game.dados.vistas: Game.dados.vistas.append(f.id); if not abre and not Game.sem_livro: Sound.toca("pena", -6.0); Game.aviso.emit("Anotado no livro: " + nome_da_fechadura(f))
	var k: String = ("bau" if f.que == "bau" else "") if abre else "lacre_" + f.que; if k != "" and Game.ajuste.ensina.has(k): Game.ensina(k)

func _abre_fechadura(f: Node3D) -> void:
	_pintando = true; Game.hud.oferece(""); entra_cena(); Game.hud.cala(); rito.sozinho = Game.auto; Game.combate.gotas.visible = false; abre_vista(f.global_position); var r: Variant = await f.abre_com(rito); Game.combate.gotas.visible = true; fecha_vista(); var p: String = r.get("id", "") if r is Dictionary else ""
	if f.id not in Game.dados.fechaduras: Game.dados.fechaduras.append(f.id)
	Game.dados.vistas.erase(f.id); if p != "": await _da_premio(p, f.global_position + Vector3(0, 1.1, 0.4))
	abriu.emit(f.id, p); await sai_cena(0.8); _pintando = false; if explorando: _guarda_aqui()

## O que ele pintou dentro do baú já voou até ele: aqui vira força. Os números estão em data/diversao.json, "baus".
func _da_premio(id: String, onde: Vector3) -> void:
	var q: Dictionary = Game.ajuste.baus.get(id, {}); var j := Game.jogador; if q.is_empty(): push_error("prêmio desconhecido: " + id); return
	Game.aviso.emit(q.aviso)
	if q.has("tinta"): Game.dados.tinta_max = float(Game.dados.tinta_max) + float(q.tinta); j.tinta.maximo = Game.dados.tinta_max; j.tinta.soma(999.0); Sound.toca("cheio")
	if q.has("vida"): Game.dados.vida_max = float(Game.dados.vida_max) + float(q.vida); j.cura(999.0); Sound.toca("cheio")
	if q.has("gotas"): Game.combate.gotas.solta(onde, int(q.gotas))
	if q.has("brilho"): j.brilho = 100.0 if Game.dados.especial else j.brilho; j.tinta.soma(999.0); Sound.toca("cheio")
	Game.mudou.emit(); if q.has("penas"): Game.dados.penas = int(Game.dados.penas) + int(q.penas); await _usa_pena()

## O livro se abre para ele escolher qual desenho a pena termina. Sem nenhum desenho ainda, ela espera guardada.
func _usa_pena() -> void:
	Game.hud.acaba_pressa(); if Game.podem_subir().is_empty(): Game.hud.voz.fala("tinta", Game.ajuste.ensina.pena_falta if Game.dados.paginas.any(func(p: String) -> bool: return Game.grau(p) == 2) else Game.ajuste.ensina.pena_guardada); return
	await espera(0.25); await Game.hud.livro.usa_pena()

## Ganhou uma página: alguma coisa que ele viu fechada agora abre?
func _tem_com_que(p: String) -> void:
	var l: Array = Game.dados.vistas.map(func(id: String) -> Variant: return fechaduras().get(id)).filter(func(f: Variant) -> bool: return f != null and not f.feita and f.abre == p and f.pode()); if l.is_empty(): return
	var t: Dictionary = Game.ajuste.fechaduras; _lembrete = String(t.lembra) % nome_da_fechadura(l[0]) if l.size() == 1 else String(t.lembra_mais) % [nome_da_fechadura(l[0]), l.size() - 1]

# ---------------------------------------------------------------- depois do fim: voltar ao que ficou para trás
## O mundo inteiro com cor e sem luta. A seta aponta para a fechadura mais perto que ele já sabe abrir; a porta do castelo encerra a Parte 1.
func explora() -> void:
	prepara(lista().size()); atual = lista().size() - 1; explorando = true; _muro = INF; _limites(); var d: Dictionary = roteiro.depois; var disse := false; Sound.musica("exploracao", 1.6); if d.has("monta"): joga(d.monta.nome, d.monta)
	await espera(1.4); Game.hud.voz.fala(d.voz[0], d.voz[1])
	while is_inside_tree() and explorando:
		if pedidos.fazendo: await get_tree().physics_frame; continue
		var j := Game.jogador; var l := para_abrir(); l.sort_custom(func(a: Node3D, b: Node3D) -> bool: return absf(a.global_position.x - j.global_position.x) < absf(b.global_position.x - j.global_position.x))
		var pd := pedidos.proximo(j.global_position.x) if l.is_empty() else {}; alvo_x = l[0].global_position.x if not l.is_empty() else float(pd.x) if not pd.is_empty() else float(d.porta); Game.hud.objetivo(String(d.objetivo) % l.size() if not l.is_empty() else String(pd.objetivo) if not pd.is_empty() else d.acabou)
		if l.is_empty() and pd.is_empty() and not disse and not _pintando: disse = true; Game.hud.voz.fala(d.voz_fim[0], d.voz_fim[1])
		await get_tree().physics_frame

## As que ainda estão fechadas e ele já sabe abrir.
## O que falta abrir e dá para alcançar: até a porta do fim (a fase continua no capítulo seguinte) e depois de "desde", quando não há caminho de volta.
func para_abrir() -> Array: var dd: Dictionary = roteiro.get("depois", {}); var ate: float = float(dd.get("porta", INF)) + 4.0; var de := float(dd.get("desde", -INF)); return fechaduras().values().filter(func(f: Node3D) -> bool: return not f.feita and f.pode() and f.global_position.x < ate and f.global_position.x > de)

func _guarda_aqui() -> void: if SaveManager.salva(Game.dados): Game.hud.salvou()

func _poe_portao(marco: String, desenho: String) -> void:
	var m: Vector3 = mundo.marcos[marco]; var s := PaintScroll.new(Vector2(4.7, 4.6), desenho); s.flutua = false; mundo.add_child(s); s.position = m + Vector3(0, 5.35, 0); s.rotation.y = deg_to_rad(-56.0); s._abre(1.0); var c := StaticBody3D.new(); c.collision_layer = 1; var cs := CollisionShape3D.new(); var b := BoxShape3D.new(); b.size = Vector3(6.4, 7.0, 0.35); cs.shape = b; c.add_child(cs); mundo.add_child(c); c.position = m + Vector3(0, 3.4, 0); c.rotation.y = deg_to_rad(-56.0); portoes[marco] = {"papiro": s, "corpo": c}

func _abre_portao(marco: String, ja := false) -> void:
	if not portoes.has(marco): return
	var p: Dictionary = portoes[marco]; portoes.erase(marco); (p.corpo as Node).queue_free(); var s: PaintScroll = p.papiro
	if ja: s._abre(0.0); s.pinta_ate(1.1)
	else: await s.enrola(1.1)

func _portao(p: Dictionary) -> void:
	var s: PaintScroll = portoes[p.marco].papiro; var j := Game.jogador; Game.hud.cala(); rito.sozinho = Game.auto; await rito.no_papiro(s, 2.4); rito.guarda(); var alem := s.global_position + Vector3(5.5, -3.2, 0.2); var d := await s.solta_desenho(func() -> Vector3: return alem, 1.0, Vector3(0, 0.6, 0.5), 2.6); d.vira_volume(0.4); Sound.toca("portal"); Game.cam.treme(0.8); Game.combate.fx.clarao(s.centro(), 7.0, 0.6, 1.0, 1.2); Game.combate.fx.onda(Vector3(s.global_position.x, mundo.altura(s.global_position.x), 0.2), 5.0, Color("5fa8ff"), 0.9, 0.2); await _abre_portao(p.marco); Game.combate.fx.respingo(alem, Vector3.UP, 5.0, 26, InkFx.AZUL, 0.16, 0.9); await espera(0.3)
	if not s.nome in Game.dados.paginas: rito.clareia(); j.vira(alem); await rito.para_o_livro(s.nome, alem)               # o que ele pintou agora também mora no livro
	j.olha_para = null

# ---------------------------------------------------------------- lutas
func _arena(a: Vector2, dist: float) -> void:
	em_luta = true; Game.jogador.limite = a; Game.cam.luta = {"a": a.x, "b": a.y, "dist": dist}
	for e: InkEnemy in Game.combate.inimigos.duplicate():                                       # sobra de uma luta que já fechou (a mancha que se partiu no fim) não prende esta aqui
		if e.hostil and e.vivo() and not e.espera_cena and e.arena != a and (e.global_position.x < a.x - 4.0 or e.global_position.x > a.y + 4.0): Game.combate.tira(e); e.queue_free()

func _fim_arena(p: Dictionary) -> void:
	em_luta = false; Game.cam.luta = {}; _limites(); Game.hud.chefe(null); if p.get("depois", "exploracao") != "": Sound.musica(p.get("depois", "exploracao"), 2.4)

func _luta(p: Dictionary) -> void:
	var a := Vector2(p.arena[0], p.arena[1]); var j := Game.jogador; Game.folga = 0.0; var fora: OffStage = OffStage.new(self, p.alivia if p.alivia is Array else []) if p.has("alivia") else null; if fora: add_child(fora)
	while is_inside_tree():
		var lb := bichos.lobo if p.get("lobo", false) and is_instance_valid(bichos.lobo) else null; if lb: lb.luta_junto(true, Vector3(p.guarda, 0, 0) if p.has("guarda") else null)
		_arena(a, p.get("dist", 11.6)); Sound.musica(p.get("musica", "combate"), 0.8); var ok := true; var conta := Vector2i.ZERO; var quem := ""; for onda: Array in p.ondas: conta.y += onda.size()
		for onda: Array in p.ondas:
			var atraso := 0.0
			for q: Array in onda: var x: float = clampf(float(q[1]), a.x + 1.0, a.y - 1.0); Game.combate.cria(q[0], Vector3(x, Game.nivel.altura(x), q[2] if q.size() > 2 else 0.0), {"arena": a, "nasce_t": atraso}.merged(q[3] if q.size() > 3 else {})); atraso += 0.28
			if p.has("roda"): await _danca_antes(p)
			while is_inside_tree() and Game.combate.vivos() > 0 and j.estado != PlayerController.VENCIDO: await get_tree().process_frame
			if j.estado == PlayerController.VENCIDO: ok = false; conta.x += onda.size() - mini(Game.combate.vivos(), onda.size()); quem = onda[-1][0]; break
			conta.x += onda.size()
			await espera(0.5)
		if ok: break
		await _caiu(a, p, quem, float(conta.x) / maxf(conta.y, 1.0), conta)
	Game.dados.marcas.erase(_chave_da_luta())
	if j.estado == PlayerController.VENCIDO: j.levanta()
	if p.get("lobo", false) and is_instance_valid(bichos.lobo): bichos.lobo.luta_junto(false)
	if fora: fora.volta()
	Game.combate.limpa(); _fim_arena(p)

## Os Imitadores entram dançando em volta da roda; as lanternas trocam de cor e só então a luta começa. roda: [x, raio x, raio z, segundos]
func _danca_antes(p: Dictionary) -> void:
	var r: Array = p.roda; await espera(0.9); MimicEnemy.todos_na_roda(bichos.ponto(r[0]), r[1], r[2]); await espera(r[3]); MimicEnemy.todos_lutam()

func _chefe(p: Dictionary) -> void:
	var a := Vector2(p.arena[0], p.arena[1]); var j := Game.jogador; var feitas := {}; Game.folga = 0.0; var fora: OffStage = OffStage.new(self) if p.has("alivia") else null; if fora: fora.esconde = false; add_child(fora)
	while is_inside_tree():
		_arena(a, p.get("dist", 13.0)); var x: float = p.x; var e := Game.combate.cria(p.quem, Vector3(x, Game.nivel.altura(x), p.get("z", 0.0)), {"arena": a}); chefe_e = e
		if p.has("entrada") and not feitas.has("entrada"): feitas["entrada"] = true; await cena_unica("entrance", p); await sai_cena(0.8)
		Sound.musica(p.get("musica", "chefe"), 0.6); Game.hud.chefe(e, Game.dados.marcas.get(_chave_da_luta(), 0.0)); if p.has("objetivo"): Game.hud.objetivo(p.objetivo)
		var t0 := _t
		while is_inside_tree() and not e.rendido and j.estado != PlayerController.VENCIDO:
			await get_tree().process_frame
			for q: Dictionary in p.get("avisos", []): if not feitas.has(q.texto) and _t - t0 > float(q.seg) and not _em_cena: feitas[q.texto] = true; if q.get("ate", "") not in Game.dados.lacunas: Game.hud.voz.ja(q.quem, q.texto)
			for c: Dictionary in p.get("cenas", []):
				if not _pintando and not feitas.has(c.get("vez", c.nome)) and is_instance_valid(e) and not e.rendido and e.estado != "nasce" and e.vida <= e.vida_max * float(c.vida) and j.estado != PlayerController.VENCIDO: feitas[c.get("vez", c.nome)] = true; await cena_unica(c.nome, c); await sai_cena(0.7)
		while _pintando and is_inside_tree(): await get_tree().process_frame
		if e.rendido: break
		await _caiu(a, p, e.ficha.pagina, 1.0 - e.vida / maxf(e.vida_max, 1.0)); _apaga_acesas()
	Game.dados.marcas.erase(_chave_da_luta())
	if j.estado == PlayerController.VENCIDO: j.levanta()
	if fora: fora.volta()
	_acesas.clear(); Game.hud.chefe(null); em_luta = false; Game.cam.luta = {}; Sound.musica("", 1.6); Game.combate.limpa_orbes(); Game.invocacoes.limpa(); await espera(0.9); _limites()

## Um respingo fugiu com alguma coisa: ele provoca, corre e cansa. Três toques e devolve.
func _perseguicao(p: Dictionary) -> void:
	var a := Vector2(p.arena[0], p.arena[1]); var x: float = p.x; _arena(a, p.get("dist", 11.4)); Sound.musica(p.get("musica", "combate"), 0.6)
	var e := Game.combate.cria("ladrao", Vector3(x, Game.nivel.altura(x), p.get("z", 0.0)), {"arena": a, "rota": p.rota, "toques": int(p.get("toques", 3))})
	while is_inside_tree() and is_instance_valid(e) and e.vivo(): await get_tree().physics_frame
	await espera(0.9); Game.combate.limpa(); _fim_arena(p)

## Uma pilha no caminho: ele precisa quebrar tudo para seguir.
func _quebra(p: Dictionary) -> void:
	var c := Game.combate.coisas; c.destrava(p.grupo); var falta := c.do_grupo(p.grupo); var j := Game.jogador; var dica := false
	while is_inside_tree() and not falta.is_empty():
		alvo_x = falta[0].p.x; if not dica and p.has("dica") and absf(j.global_position.x - alvo_x) < 3.2: dica = true; Game.hud.dica("atacar", p.dica)
		await get_tree().physics_frame; falta = c.do_grupo(p.grupo)
	alvo_x = INF; if dica: Game.hud.tira_dica()
	var s := 0.0; await espera(0.5)
	while is_inside_tree() and Game.hud.voz.ocupada() and s < 3.6: await get_tree().process_frame; s += get_process_delta_time()     # deixa a fala dele terminar

## Caiu: a tinta o refaz e a luta recomeça, com vida cheia. Do golpe até jogar de novo passa um segundo e meio (diversao.json, "volta"), e qualquer botão adianta.
func _caiu(a: Vector2, p: Dictionary, desenho := "", feito := 0.0, conta := Vector2i.ZERO) -> void:
	var v: Dictionary = Game.ajuste.volta; var h := Game.hud; var j := Game.jogador; var k := _chave_da_luta(); var antes: float = Game.dados.marcas.get(k, 0.0); Game.folga = minf(Game.folga + 0.15, 0.45)      # quem cai volta um pouco mais resistente nessa luta, sem alarde
	Game.dados.quedas = int(Game.dados.quedas) + 1; if feito > antes: Game.dados.marcas[k] = feito
	h.livro.fecha(); Sound.abafa(true); h.quase.comeca(); await _ou_botao(v.cai); h.voz.limpa(); await h.pincel.cobre(v.cobre); h.quase.mostra(desenho, feito, antes, conta)
	Game.combate.limpa(); Game.invocacoes.limpa(); Game.invocacoes.descanso.zera(); h.chefe(null); var x: float = clampf(p.get("volta_x", a.x + 1.6), a.x, a.y); j.levanta(); j.tinta.valor = maxf(j.tinta.valor, j.tinta.maximo * 0.7); j.aparece(Vector3(x, Game.nivel.altura(x) + 0.05, 0)); Game.cam.salta()
	await _ou_botao(v.mostra); h.quase.some(v.resto); Sound.abafa(false, 0.5); h.pincel.lava(v.lava); var l: Array = roteiro.get("quedas", ["De novo."]); h.voz.fala(roteiro.get("quedas_de", "tinta"), l[(int(Game.dados.quedas) - 1) % l.size()])

func _chave_da_luta() -> String: return "%s:%d" % [lista()[atual].id if atual >= 0 else "prologo", int(Game.dados.passo)]

func _ou_botao(seg: float) -> void:
	var s := 0.0
	while is_inside_tree() and s < seg and not Game.hud.quase.pulou: await get_tree().process_frame; if not get_tree().paused: s += get_process_delta_time() / maxf(Engine.time_scale, 0.05)

## Monstros comuns: cada vitória é um traço do desenho deles no livro.
func _conta_imagem(e: InkEnemy) -> void:
	if e.ficha.imagens <= 0 or e.ficha.pagina == "" or Game.tem(e.ficha.pagina) or e.get("pequena") == true: return
	var n := int(Game.dados.imagens.get(e.tipo, 0)) + 1; Game.dados.imagens[e.tipo] = n
	if n < e.ficha.imagens: Game.aviso.emit("%s: %d de %d imagens" % [e.ficha.nome, n, e.ficha.imagens]); return
	Game.ganha_pagina(e.ficha.pagina); Sound.toca("completo"); Game.aviso.emit("Página completa: " + UiKit.titulo_da(e.ficha.pagina))

func _ganha(p: Dictionary) -> void:
	var j := Game.jogador
	match p.que:
		"tinta": Game.dados.tinta_max += float(p.quanto); j.tinta.maximo = Game.dados.tinta_max; j.tinta.valor = j.tinta.maximo; Game.aviso.emit("Tinta máxima +%d" % int(p.quanto)); Sound.toca("cheio")
		"vida": Game.dados.vida_max += float(p.quanto); j.cura(999.0); Game.aviso.emit("Vida máxima +%d" % int(p.quanto)); Sound.toca("cheio")
		"especial": Game.dados.especial = true; j.brilho = 100.0; Sound.toca("cheio"); Game.mudou.emit()
		"ordens": Game.invocacoes.ordens = true; Game.aviso.emit("As páginas agora obedecem ordens"); Sound.toca("cheio")
		"montaria": Game.aviso.emit("A Onça agora leva você"); Sound.toca("cheio")
		"pesado": Game.dados.pesado = true; Game.aviso.emit("Golpe pesado: segure e solte"); Sound.toca("cheio")
		"matilha": Game.dados.matilha = true; Game.aviso.emit("O Lobo agora traz a Matilha"); Sound.toca("cheio")
		"cura": j.cura(999.0); j.tinta.valor = j.tinta.maximo
		"tinteiro": if p.cor not in Game.dados.tinteiros: Game.dados.tinteiros.append(p.cor); Game.aviso.emit("Tinteiro novo: %s" % String(p.cor).capitalize()); Sound.toca("cheio")
	Game.mudou.emit()

# ---------------------------------------------------------------- interiores
func _interior(p: Dictionary) -> void:
	var j := Game.jogador; Game.hud.cala(); if not _em_cena: entra_cena()
	Sound.toca("porta"); await Game.hud.pincel.cobre(0.7)
	if p.get("sai", false):
		sala.get_parent().remove_child(sala); sala.queue_free(); sala = null; casa_escura = null; Game.invocacoes.limpa(); mundo.noite(mundo.hora); mundo.visible = true; mundo.process_mode = Node.PROCESS_MODE_INHERIT; Game.nivel = mundo; j.faixa = PlayerController.FAIXA; var v := _volta_da_sala; Game.cam.dist = v.dist; Game.cam.altura = v.altura; Game.cam.incl = v.incl; _poe_cor(frente); RenderingServer.set_default_clear_color(v.fundo); j.aparece(v.onde, -1.0 if p.get("vira", false) else 1.0)
		for g: Villager in gente.values(): g.visible = true
	else:
		_volta_da_sala = {"onde": Vector3(j.global_position.x, mundo.altura(j.global_position.x) + 0.05, 0.4), "dist": Game.cam.dist, "altura": Game.cam.altura, "incl": Game.cam.incl, "fundo": RenderingServer.get_default_clear_color()}; sala = RoomLevel.new(); Game.combate.get_parent().add_child(sala); sala.sala(p.peca, Vector3(p.get("longe", 600.0), 0, 0), p.meio); mundo.visible = false; mundo.process_mode = Node.PROCESS_MODE_DISABLED; Game.nivel = sala; RenderingServer.set_default_clear_color(Color("0b0a16")); j.faixa = Vector2(p.get("z0", -1.6), p.get("z1", 1.6)); j.aparece(sala.origem + Vector3(p.x, 0.05, p.get("z", 0.6)), p.get("lado", 1.0)); Game.cam.dist = p.get("dist", 7.4); Game.cam.altura = p.get("altura", 1.45); Game.cam.incl = p.get("incl", 6.0); var w: float = p.get("cam", 1.6); Game.cam.limites = Vector2(sala.origem.x - w, sala.origem.x + w); _poe_cor(10000.0 if p.get("cor", false) else -100.0)
		if p.has("luz"): sala.luz(p.luz, 0.0)
		if p.get("escura", false): sala.escura(1.0, 0.0); casa_escura = DarkRoom.new(self); sala.add_child(casa_escura); casa_escura.poe_vizinho()
		for g: Villager in gente.values(): g.visible = false
	_limites(); Game.cam.volta(0.0); Game.cam.salta(); await espera(0.35); await Game.hud.pincel.lava(0.8)

# ---------------------------------------------------------------- rio
func _pedras_do_rio() -> void:
	var c := StaticBody3D.new(); c.collision_layer = 1; mundo.add_child(c)
	for k: String in mundo.marcos:
		if not k.begins_with("pedra_"): continue
		var p := WorldKit.peca("pedra_tinta"); mundo.add_child(p); p.position = mundo.marcos[k]; _pedras.append(p); var cs := CollisionShape3D.new(); var b := BoxShape3D.new(); b.size = Vector3(2.5, 0.6, 1.8); cs.shape = b; cs.position = mundo.marcos[k] + Vector3(0, -0.2, 0); c.add_child(cs)
	c.collision_layer = 1

func _process(dt: float) -> void:
	_t += dt; var j := Game.jogador; if atual >= 0: _confere_ofertas()
	for i in _pedras.size(): var p := _pedras[i]; var em: bool = j != null and absf(j.global_position.x - p.position.x) < 1.3 and j.is_on_floor(); p.rotation.z = lerpf(p.rotation.z, 0.012 * sin(_t * 1.1 + i) + (0.02 * clampf(p.position.x - j.global_position.x, -1, 1) if em else 0.0), minf(dt * 5.0, 1.0))
