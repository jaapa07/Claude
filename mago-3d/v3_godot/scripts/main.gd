extends Node3D
## RPG Arcano — versão Godot. Monta o mundo, o mago, a câmera, as magias, os bonecos, as missões e o HUD,
## e trata entrada (teclado, mouse, controle e toque), estados (tela inicial / jogando), progressão de
## afinidades (origem → Linhagem no nível 3 → Tríade no nível 6), capítulos, criaturas, conquistas, combo,
## grimório, progresso salvo, nível, dano, derrota e renascimento.

const ARQUIVO := "user://rpg_arcano_progresso.json"
const ARQUIVO_OPCOES := "user://rpg_arcano_opcoes.json"
const CONQUISTAS := [
	{"id": "faisca", "nome": "Primeira Faísca", "desc": "Lance a primeira magia.", "xp": 5},
	{"id": "despertar", "nome": "Despertar", "desc": "Desperte a segunda afinidade e a sua Linhagem.", "xp": 20},
	{"id": "triade", "nome": "A Tríade", "desc": "Desperte a terceira afinidade.", "xp": 40},
	{"id": "alquimista", "nome": "Alquimista", "desc": "Descubra uma fusão.", "xp": 15},
	{"id": "fusoes4", "nome": "Mestre das Fusões", "desc": "Descubra 4 fusões diferentes.", "xp": 50},
	{"id": "fraqueza", "nome": "Ponto Fraco", "desc": "Acerte 10 criaturas com a fraqueza delas.", "xp": 25},
	{"id": "cacador", "nome": "Caçador do Véu", "desc": "Derrote 15 criaturas.", "xp": 40},
	{"id": "combo10", "nome": "Ritmo Arcano", "desc": "Chegue a um combo de 10.", "xp": 25},
	{"id": "esquivas", "nome": "Passo do Véu", "desc": "Faça 5 esquivas perfeitas.", "xp": 30},
	{"id": "convergencia", "nome": "Convergência", "desc": "Use a magia da Tríade.", "xp": 20},
	{"id": "guardiao", "nome": "Porta Fechada", "desc": "Vença o Guardião do Véu.", "xp": 80},
	{"id": "explorador", "nome": "Pés de Vento", "desc": "Visite as quatro regiões além da vila.", "xp": 40},
	{"id": "cristais", "nome": "Dez Notas", "desc": "Desperte os dez cristais do vale.", "xp": 80},
	{"id": "contratos", "nome": "Braço da Ordem", "desc": "Cumpra 5 contratos.", "xp": 60},
	{"id": "arauto", "nome": "Estrelas em Ordem", "desc": "Vença o Arauto do Vazio e feche a Fenda.", "xp": 150},
]
## Quem fala na abertura de cada capítulo: [retrato, nome, cor, falas].
const MESTRES := {
	1: ["arcanista", "Aurélio, o Arcanista", Color("7f9aff"), ["Então é você. A Ordem já teve sete círculos. Hoje, tem você.", "Aqueça as mãos na arena e ajude a horta do moinho. Depois conversamos."]],
	2: ["pyromante", "Ígnea, a Piromante", Color("ff7a2e"), ["Conheço fogo, aprendiz. Aquilo no lago não é fogo.", "Não o alimente. Apague tudo, e cuidado com as Fagulhas."]],
	3: ["tempestade", "Zéfira, da Tempestade", Color("ffe04a"), ["As pedras do leste cantam quando anoitece. Olhe a ordem das estrelas e repita.", "Silfos e Golens guardam o caminho. Não vão pedir licença."]],
	4: ["umbramante", "Noctis, o Umbramante", Color("c060ff"), ["Sinto um peso na clareira do sul. O Guardião atravessou.", "Ele troca de pele. Olhe a cor, use o elemento que a vence."]],
	5: ["geomante", "Brisa de Raiz, a Geomante", Color("7ad05a"), ["Você fechou o rasgo, mas a podridão ficou na terra. A Árvore-Mãe está adoecendo.", "Siga a trilha do oeste. Junte os Lumes e corte as raízes podres. O vento corta melhor."]],
	6: ["arcanista", "Aurélio, o Arcanista", Color("7f9aff"), ["A Árvore falou das Ruínas? Então ela confia em você.", "Gire os espelhos até a luz tocar o Primeiro Arquimago. E prepare-se: a luz acorda os guardas."]],
	7: ["criomante", "Nívea, a Criomante", Color("8fe0ff"), ["Quatro aprendizes meus foram ao vale do norte e não voltaram.", "Quebre o gelo sem medo. E leve a chama do arco: esse inverno precisa ouvir um não."]],
	8: ["umbramante", "Noctis, o Umbramante", Color("c060ff"), ["Eu menti para você. A Fenda nunca se fechou. Alguém a prendeu com quatro âncoras.", "Quebre-as. E, quando o Arauto vier, não o deixe terminar de falar."]],
	9: ["arcanista", "Aurélio, o Arcanista", Color("7f9aff"), ["A Fenda se fechou. Os sete círculos têm mestre outra vez, e não sou eu.", "Descanse no Santuário, se quiser. Mas sempre haverá contratos a cumprir."]],
}
const BRASOES := {"agua+fogo": "arcanista", "fogo+terra": "pyromante", "ar+fogo": "tempestade", "agua+terra": "geomante", "agua+ar": "criomante", "ar+terra": "umbramante"}

var mundo: Mundo
var jogador: Jogador
var camera: CameraJogo
var magias: Magias
var hud: Hud
var numeros: NumerosDano
var visual: VisualRPGArcano
var missoes: Missoes
var inimigos: Inimigos
var cenario: Cenario
var elementos: Array = []
var conquistas: Array = []
var stats := {"magias": 0, "fraquezas": 0, "abates": 0, "combo_max": 0}
var combo := 0
var _combo_t := 0.0
var _salvar_t := 60.0
var som: Som
var _perfeita := false
var _despertar_pendente := false
var continuando := false
## O que o mago já aprendeu: fusões feitas, reações do mundo e crônicas das missões.
var grimorio := {"fusoes": {}, "reacoes": [], "cronicas": []}
var _dedos := {}
var _toques := {}  # onde e quando cada dedo encostou
var _dedo_cam := Vector2.ZERO  # última posição do dedo da câmera
var jogando := false
var leve := false  # força o modo de celular (testes)
var _arrasto := {}
var _espera_renascer := 0.0


func _ready() -> void:
	som = Som.new()
	som.name = "Som"
	add_child(som)
	visual = VisualRPGArcano.new()
	visual.name = "Visual"
	visual.profundidade_de_campo = false  # em 3ª pessoa o desfoque atrapalha a leitura do mapa
	# celular: sombras em mapa menor e com 2 cascatas; navegador no computador: qualidade média
	if leve or OS.has_feature("web_android") or OS.has_feature("web_ios") or OS.has_feature("mobile"):
		visual.qualidade = VisualRPGArcano.Qualidade.BAIXA
	elif OS.has_feature("web"):
		visual.qualidade = VisualRPGArcano.Qualidade.MEDIA
	add_child(visual)
	_alinhar_sol()
	mundo = Mundo.new()
	mundo.name = "Mundo"
	add_child(mundo)
	mundo.carregar()
	jogador = Jogador.new()
	jogador.name = "Jogador"
	jogador.mundo = mundo
	add_child(jogador)
	var sp: Dictionary = mundo.info["spawn"]
	jogador.posicionar(Vector3(sp["x"], 0, sp["z"]), sp["yaw"])
	jogador.nivel_subiu.connect(_nivel_subiu)
	jogador.derrotado.connect(_derrotado)
	camera = CameraJogo.new()
	camera.mundo = mundo
	camera.alvo = jogador
	add_child(camera)
	camera.iniciar(jogador.global_position, jogador.yaw)
	som.ouvinte = jogador
	magias = Magias.new()
	magias.mundo = mundo
	magias.jogador = jogador
	magias.camera = camera
	add_child(magias)
	for b in mundo.info["bonecos"]:
		var bo := Boneco.new()
		add_child(bo)
		bo.global_position = Vector3(b["x"], b["y"], b["z"])
		bo.rotation.y = b["rot_y"]
		magias.bonecos.append(bo)
		magias.alvos.append(bo)
	magias.acertou.connect(_acertou)
	magias.dano_proprio.connect(func(n: int, de: Vector3): dano_no_jogador(n, de))
	magias.fusao.connect(_fusao)
	magias.curou.connect(_curar)
	cenario = Cenario.new()
	cenario.name = "CenarioNovo"
	cenario.mundo = mundo
	cenario.magias = magias
	cenario.jogador = jogador
	add_child(cenario)
	cenario.montar()
	missoes = Missoes.new()
	missoes.cenario = cenario
	missoes.name = "Missoes"
	missoes.mundo = mundo
	missoes.jogador = jogador
	missoes.magias = magias
	missoes.visual = visual
	add_child(missoes)
	missoes.montar()
	inimigos = Inimigos.new()
	inimigos.name = "Inimigos"
	inimigos.mundo = mundo
	inimigos.jogador = jogador
	inimigos.magias = magias
	inimigos.dano_jogador = dano_no_jogador
	add_child(inimigos)
	inimigos.derrotado.connect(_inimigo_derrotado)
	inimigos.mudou_fase.connect(func(_n: int):
		hud.aviso("O Arauto se enfurece e chama reforços!", Color("ff9ac0"))
		Som.tocar("guardiao_ruge", 2.0, 0.0))
	missoes.ato2.inimigos = inimigos
	missoes.ato2.cumpriu_contrato.connect(func(n: int):
		if n >= 5:
			_conquistar("contratos"))
	missoes.ato2.cristais_completos.connect(func(): _conquistar("cristais"))
	cenario.entrou.connect(_entrou_regiao)
	inimigos.troca_guardiao.connect(func(el: String): hud.aviso("%s agora é %s: use %s!" % ["O Arauto" if inimigos.guardiao and inimigos.guardiao.tipo == "arauto" else "O Guardião", Magias.ELEMENTOS[el]["elemento"], _quem_vence(el)], Magias.ELEMENTOS[el]["cor"]))
	numeros = NumerosDano.new()
	add_child(numeros)
	_particulas_ambiente()
	hud = Hud.new()
	add_child(hud)
	hud.montar(mundo.info)
	hud.jogar.connect(comecar)
	hud.magia_clicada.connect(lancar)
	hud.grimorio_pedido.connect(alternar_grimorio)
	hud.continuar.connect(continuar_jogo)
	hud.despertar.connect(despertar)
	hud.sensibilidade_mudou.connect(func(x: float):
		camera.sensibilidade = x
		_salvar_opcoes())
	hud.toque_mudou.connect(func(x: float):
		camera.sensibilidade_toque = x
		_salvar_opcoes())
	hud.volume_mudou.connect(func(musica: float, efeitos: float):
		som.vol_musica = musica
		som.vol_efeitos = efeitos
		_salvar_opcoes())
	hud.apagar_progresso.connect(func(): DirAccess.remove_absolute(ProjectSettings.globalize_path(ARQUIVO)))
	missoes.mudou.connect(_missoes_mudaram)
	missoes.capitulo_mudou.connect(_capitulo_mudou)
	missoes.aviso.connect(func(t: String, c: Color): hud.aviso(t, c))
	missoes.descoberta.connect(_descoberta)
	missoes.concluida.connect(_missao_concluida)
	_carregar_opcoes()
	var salvo := _ler_progresso()
	if not salvo.is_empty():
		var els: Array = salvo.get("elementos", [])
		var nome := "Afinidade: " + str(Magias.ELEMENTOS[els[0]]["elemento"])
		if els.size() == 2:
			nome = "Linhagem " + Hud._de(Magias.LINHAGENS[Magias.chave_de(els[0], els[1])]["nome"])
		elif els.size() == 3:
			nome = "Tríade " + str(Magias.TRIADES[Magias.chave_de(els[0], els[1], els[2])]["nome"])
		hud.mostrar_continuar("Continuar · %s · Nível %d" % [nome, int(salvo.get("nivel", 1))])


func _alinhar_sol() -> void:
	var sol := visual.get_node_or_null("SolEstilizado") as DirectionalLight3D
	if sol:
		var d: Array = [0.617, 0.669, 0.411]
		var dir := Vector3(d[0], d[1], d[2]).normalized()
		sol.global_transform = Transform3D(Basis.looking_at(-dir, Vector3.UP), Vector3.ZERO)


## Vagalumes e poeira de luz em volta do jogador.
func _particulas_ambiente() -> void:
	var p := magias._particulas(90, [Color("fff2b0"), Color("d8ffb0"), Color.WHITE], 0.06, 4.0)
	p.emission_shape = CPUParticles3D.EMISSION_SHAPE_BOX
	p.emission_box_extents = Vector3(24, 1.5, 24)
	p.direction = Vector3.UP
	p.spread = 60
	p.initial_velocity_min = 0.1
	p.initial_velocity_max = 0.3
	p.gravity = Vector3.ZERO
	# perto da câmera os vagalumes viravam manchas brancas grandes: somem abaixo de 6 m e ficam mais discretos
	var m := (p.material_override as StandardMaterial3D).duplicate() as StandardMaterial3D
	m.distance_fade_mode = BaseMaterial3D.DISTANCE_FADE_PIXEL_ALPHA
	m.distance_fade_min_distance = 3.0
	m.distance_fade_max_distance = 8.0
	m.albedo_color = Color(1, 1, 1, 0.55)
	p.material_override = m
	p.emitting = true
	jogador.add_child(p)
	p.position = Vector3(0, 1.8, 0)


## Começa com a afinidade de origem `el` (para testes e atalhos).
func escolher_origem(el: String) -> void:
	hud.escolher(el)
	comecar()


func comecar() -> void:
	if jogando:
		return
	if hud.escolhidos.is_empty():
		hud.lin_titulo.text = "Escolha uma afinidade para começar"
		return
	elementos = [hud.escolhidos[0]]
	_iniciar_partida()
	var e: Dictionary = Magias.ELEMENTOS[elementos[0]]
	hud.anunciar("Afinidade de origem", str(e["elemento"]), 3.0)
	missoes.abrir_capitulo(1)
	inimigos.definir_capitulo(1)
	salvar()


## Retoma o progresso salvo.
func continuar_jogo() -> void:
	if jogando:
		return
	var d := _ler_progresso()
	if d.is_empty():
		return
	continuando = true
	elementos = d["elementos"]
	jogador.nivel = int(d.get("nivel", 1))
	jogador.xp = int(d.get("xp", 0))
	grimorio = d.get("grimorio", grimorio)
	conquistas = d.get("conquistas", [])
	for k in d.get("stats", {}):
		stats[k] = d["stats"][k]
	missoes.restaurar(d.get("missoes", {}))
	_iniciar_partida()
	hud.anunciar("Bem-vindo de volta", str(Missoes.CAPITULOS[mini(missoes.capitulo, Missoes.CAPITULOS.size() - 1)]["titulo"]), 3.0)
	inimigos.definir_capitulo(missoes.capitulo)
	_checar_despertar()


func _iniciar_partida() -> void:
	_aplicar_elementos()
	jogando = true
	inimigos.ativo = true
	magias.marcar = true
	som.iniciar_musica()
	camera.vitrine = false
	camera.yaw = jogador.yaw + PI
	hud.comecar()


func _aplicar_elementos() -> void:
	magias.definir_elementos(elementos)
	hud.definir_magias(magias.dados)
	if not magias.triade.is_empty():
		hud.titulo_lbl.text = ("Tríade " + str(magias.triade["nome"])).to_upper()
	elif not magias.linhagem.is_empty():
		hud.linhagem_escolhida(magias.linhagem)
	else:
		hud.titulo_lbl.text = ("Aprendiz de " + str(Magias.ELEMENTOS[elementos[0]]["elemento"])).to_upper()
	hud.brasao.visible = not magias.linhagem.is_empty()
	if hud.brasao.visible:
		hud.brasao.texture = load("res://assets/kit/brasao_%s.png" % BRASOES[Magias.chave_de(elementos[0], elementos[1])])
	_atualizar_grimorio(false)


## Abre a escolha de afinidade se o nível já permite (nível 3: segunda; nível 6: terceira).
func _checar_despertar() -> void:
	if hud.despertar_aberto():
		return
	var n := jogador.nivel
	if (elementos.size() == 1 and n >= Magias.NIVEL_SEGUNDA) or (elementos.size() == 2 and n >= Magias.NIVEL_TERCEIRA):
		hud.mostrar_despertar(elementos, n)


func despertar(el: String) -> void:
	if el in elementos or elementos.size() >= 3:
		return
	hud.fechar_despertar()
	elementos.append(el)
	_aplicar_elementos()
	magias.efeito_nivel(jogador.global_position)
	magias.explosao(jogador.global_position + Vector3(0, 1, 0), 80, [Magias.ELEMENTOS[el]["cor"], Color.WHITE], 6.0, 0.3, 1.2, 0.0, 1.2)
	if elementos.size() == 2:
		hud.anunciar("Sua Linhagem despertou", "Linhagem " + Hud._de(magias.linhagem["nome"]), 3.5)
		_conquistar("despertar")
	else:
		hud.anunciar("A Tríade se completa", str(magias.triade["nome"]), 3.5)
		_conquistar("triade")
	salvar()
	_checar_despertar.call_deferred()


func lancar(i: int) -> void:
	if not jogando or hud.despertar_aberto():
		return
	if i >= magias.dados.size():
		return
	var d: Dictionary = magias.dados[i]
	if d.get("bloqueado", false):
		hud.aviso("%s: desperta no nível %d" % [d["nome"], d["nivel"]], Color("c8c8e0"))
		Som.tocar("negado")
		return
	var s := magias.lancar(i)
	if not s.is_empty():
		hud.mostrar_magia(s, i)
		stats["magias"] += 1
		_conquistar("faisca")
		if s["vis"] == "triade":
			_conquistar("convergencia")
	elif jogador.morto <= 0 and jogador.recargas[i] <= 0 and jogador.mp < d["custo"]:
		hud.aviso("Mana insuficiente. Derrote criaturas para recuperar mais rápido.", Color("8fd0ff"))
		Som.tocar("negado")


func esquivar() -> void:
	if not jogando or hud.despertar_aberto() or not jogador.esquivar():
		return
	_perfeita = false
	var c := jogador.global_position
	magias.choque(c + Vector3(0, 0.15, 0), Color("8fe9ff"), 1.4, 0.3)
	for k in 4:  # rastro de luz
		get_tree().create_timer(0.06 * k).timeout.connect(func(): magias.explosao(jogador.global_position + Vector3(0, 0.9, 0), 12, [Color("8fe9ff"), Color("b9a0ff"), Color.WHITE], 1.0, 0.28, 0.45, 0.0, 2.0))


## Um golpe passou pelo mago durante o arranco: recompensa e câmera lenta por um instante.
func _esquiva_perfeita() -> void:
	if _perfeita:
		return
	_perfeita = true
	jogador.mp = minf(100.0, jogador.mp + 15.0)
	jogador.esquiva_cd = minf(jogador.esquiva_cd, 0.5)
	numeros.mostrar(jogador.global_position + Vector3(0, 2.4, 0), "Esquiva perfeita! +15 mana", Color("8fe9ff"), true)
	Som.tocar("esquiva_perfeita")
	stats["esquivas"] = int(stats.get("esquivas", 0)) + 1
	if stats["esquivas"] >= 5:
		_conquistar("esquivas")
	camera_lenta(0.35, 0.3)


## Desacelera o jogo por `seg` segundos reais.
func camera_lenta(ritmo: float, seg: float) -> void:
	Engine.time_scale = ritmo
	await get_tree().create_timer(seg, true, false, true).timeout
	Engine.time_scale = 1.0


func _exit_tree() -> void:
	Engine.time_scale = 1.0


func _acertou(b: Node3D, dano: int, crit: bool, s: Dictionary, mult: float) -> void:
	var cor: Color = s["cor"]
	var texto := str(dano) + ("!" if crit else "")
	if b is Inimigo:
		if mult > 1.0:
			texto += " FRACO!"
			cor = Color("ffe08a")
			stats["fraquezas"] += 1
			if stats["fraquezas"] >= 10:
				_conquistar("fraqueza")
		elif mult < 1.0:
			texto += " resiste"
			cor = Color("9a9ab0")
	var y := 2.4 if b is Boneco else float((b as Inimigo).d["voo"]) * float((b as Inimigo).d.get("escala", 1.0)) + 1.4
	numeros.mostrar(b.global_position + Vector3(0, y, 0), texto, cor, crit or mult > 1.0)
	Som.tocar("fraco" if mult > 1.0 else "acerto", -4.0 if mult > 1.0 else -8.0, 0.08)
	# combo: acertos seguidos rendem mais experiência
	combo += 1
	_combo_t = 2.5
	stats["combo_max"] = maxi(stats["combo_max"], combo)
	hud.mostrar_combo(combo)
	if combo >= 10:
		_conquistar("combo10")
	var bonus := 1.0 + minf(combo, 20) * 0.05
	if b is Boneco:
		# bonecos só ensinam o básico: depois do nível 3 não rendem mais experiência
		if jogador.nivel < Magias.NIVEL_SEGUNDA:
			jogador.ganhar_xp(ceili(dano / 3.0 * bonus))
		missoes.contar("treino")
	else:
		jogador.ganhar_xp(ceili(dano / 5.0 * bonus))


func _inimigo_derrotado(i: Inimigo) -> void:
	stats["abates"] += 1
	jogador.ganhar_xp(int(i.d["xp"]))
	numeros.mostrar(i.global_position + Vector3(0, 3.0, 0), "+%d xp" % int(i.d["xp"]), Color("ffd36a"), true)
	if stats["abates"] >= 15:
		_conquistar("cacador")
	if not grimorio.has("bestiario"):
		grimorio["bestiario"] = []
	if not i.tipo in grimorio["bestiario"]:
		grimorio["bestiario"].append(i.tipo)
		_atualizar_grimorio(false)
	missoes.ato2.derrotou(i.tipo)
	match i.tipo:
		"arauto":
			camera_lenta(0.25, 1.4)
			camera.tremor = 1.0
			cenario.fechar_portal()
			missoes.contar("arauto")
			_conquistar("arauto")
		"fagulha":
			missoes.contar("fagulhas")
		"silfo", "golem":
			missoes.contar("guardas")
		"ondina":
			missoes.contar("ondinas")
		"guardiao":
			camera_lenta(0.25, 1.1)
			camera.tremor = 1.0
			missoes.contar("guardiao")
			_conquistar("guardiao")


func _quem_vence(el: String) -> String:
	for e in Inimigos.VENCE:
		if Inimigos.VENCE[e] == el:
			return Magias.ELEMENTOS[e]["elemento"]
	return "?"


func _conquistar(id: String) -> void:
	if id in conquistas:
		return
	for c in CONQUISTAS:
		if c["id"] == id:
			conquistas.append(id)
			hud.aviso("Conquista: %s (+%d xp)" % [c["nome"], c["xp"]], Color("ffd36a"))
			jogador.ganhar_xp(int(c["xp"]))
			_atualizar_grimorio(false)
			return


func _curar(n: int) -> void:
	jogador.hp = minf(100.0, jogador.hp + n)
	numeros.mostrar(jogador.global_position + Vector3(0, 2.2, 0), "+%d" % n, Color("7fe05a"))


func _fusao(chave: String, ordem: Array) -> void:
	var L: Dictionary = Magias.LINHAGENS[chave]
	var k := "%s>%s" % ordem
	if grimorio["fusoes"].has(k):
		hud.aviso("Fusão: " + str(L["hab"]), L["cor"])
		return
	grimorio["fusoes"][k] = true
	hud.anunciar("Fusão descoberta! %s › %s" % [Magias.ELEMENTOS[ordem[0]]["elemento"], Magias.ELEMENTOS[ordem[1]]["elemento"]], str(L["hab"]), 2.6)
	jogador.ganhar_xp(20)
	_conquistar("alquimista")
	if grimorio["fusoes"].size() >= 4:
		_conquistar("fusoes4")
	_atualizar_grimorio(false)


func _descoberta(_chave: String, titulo: String, texto: String) -> void:
	grimorio["reacoes"].append([titulo, texto])
	hud.aviso("Grimório: " + titulo, Color("e8d6a0"))
	_atualizar_grimorio(false)


func _missao_concluida(m: Dictionary) -> void:
	Som.tocar("missao", 0.0, 0.0)
	hud.anunciar("Missão concluída", str(m["titulo"]), 3.0)
	grimorio["cronicas"].append([m["titulo"], m["lore"]])
	jogador.ganhar_xp(60)
	magias.efeito_nivel(jogador.global_position)
	_atualizar_grimorio(false)
	salvar()


func _missoes_mudaram() -> void:
	hud.titulo_capitulo = "Cap. %d · %s" % [missoes.capitulo, Missoes.CAPITULOS[mini(missoes.capitulo, Missoes.CAPITULOS.size() - 1)]["titulo"]] if missoes.capitulo < Missoes.FIM else "Epílogo"
	hud.atualizar_missoes(missoes.atuais())


func _capitulo_mudou(n: int, titulo: String, texto: String) -> void:
	inimigos.definir_capitulo(n)
	hud.anunciar("Capítulo %d" % n if n < Missoes.FIM else "Fim do Segundo Ato", titulo, 4.0)
	get_tree().create_timer(4.2).timeout.connect(func(): hud.aviso(texto, Color("e8d6a0")))
	Som.tocar("capitulo", -4.0, 0.0)
	_mestre_fala(n)
	grimorio["cronicas"].append(["Capítulo %d · %s" % [n, titulo] if n < Missoes.FIM else titulo, texto])
	_atualizar_grimorio(false)
	salvar()


func _mestre_fala(n: int) -> void:
	if MESTRES.has(n):
		var m: Array = MESTRES[n]
		hud.falar(m[0], m[1], m[2], m[3])


func _entrou_regiao(_id: String, nome: String, texto: String) -> void:
	if not jogando:
		return
	hud.anunciar(texto, nome, 2.8)
	stats["regioes"] = maxi(int(stats.get("regioes", 0)), cenario.visitadas.size())
	if cenario.visitadas.size() >= 4:
		_conquistar("explorador")


## Santuário (cura e mana) e conversa com o Grão-Mestre na praça.
func _lugares(dt: float) -> void:
	var p := Vector2(jogador.global_position.x, jogador.global_position.z)
	var no_santuario := p.distance_to(Cenario.SANTUARIO) < 9.5
	som.mistico = no_santuario or cenario.regiao != ""
	if no_santuario and jogador.morto <= 0:
		jogador.hp = minf(100.0, jogador.hp + 12.0 * dt)
		jogador.mp = minf(100.0, jogador.mp + 12.0 * dt)
	if no_santuario != _no_santuario:
		_no_santuario = no_santuario
		if no_santuario:
			hud.anunciar("Descanse: vida e mana voltam aqui", "Santuário Arcano", 2.6)
	var perto := p.distance_to(Cenario.MESTRE) < 3.2
	if perto and not _com_mestre and not hud.fala.visible:
		_mestre_fala(missoes.capitulo)
	_com_mestre = perto


var _no_santuario := false
var _com_mestre := true


func alternar_grimorio() -> void:
	if not jogando:
		return
	if hud.grimorio.visible:
		hud.grimorio.visible = false
	else:
		_atualizar_grimorio(true)


func _cor(c: Color) -> String:
	return c.lightened(0.2).to_html(false)


func _atualizar_grimorio(abrir: bool) -> void:
	if magias.dados.is_empty():
		return
	var nomes: Array = []
	for e in elementos:
		nomes.append(Magias.ELEMENTOS[e]["elemento"])
	var t := ""
	if not magias.triade.is_empty():
		t += "[b][color=#ffe08a]Tríade %s[/color][/b]   [color=#aab3e8]%s[/color]\n%s\n\n" % [magias.triade["nome"], " + ".join(nomes), magias.triade["desc"]]
	if not magias.linhagem.is_empty():
		t += "[b][color=#ffe08a]Linhagem %s[/color][/b]   [color=#aab3e8]%s + %s[/color]\n%s\n\n" % [Hud._de(magias.linhagem["nome"]), nomes[0], nomes[1], magias.linhagem["desc"]]
	else:
		t += "[b][color=#ffe08a]Aprendiz de %s[/color][/b]\nNo nível %d desperta a segunda afinidade e a sua Linhagem.\n\n" % [nomes[0], Magias.NIVEL_SEGUNDA]
	t += "[b]Magias[/b]\n"
	for i in magias.dados.size():
		var s: Dictionary = magias.dados[i]
		if s.get("bloqueado", false):
			t += "  [color=#6a6a8a]%d · %s (nível %d)[/color]\n" % [i + 1, s["nome"], s["nivel"]]
		else:
			t += "  [color=#%s]%d · %s[/color]   custo %d · recarga %.1f s\n" % [_cor(s["cor"]), i + 1, s["nome"], s["custo"], s["cd"]]
	t += "\n[b]Roda dos elementos[/b]   [color=#aab3e8]Água › Fogo › Ar › Terra › Água (dobro de dano na fraqueza, metade no mesmo elemento)[/color]\n"
	if elementos.size() >= 2:
		t += "\n[b]Fusões[/b]   [color=#aab3e8]lance um elemento e outro em até 1,5 s[/color]\n"
		for x in elementos:
			for y in elementos:
				if x == y:
					continue
				var k := "%s>%s" % [x, y]
				var L: Dictionary = Magias.LINHAGENS[Magias.chave_de(x, y)]
				if grimorio["fusoes"].has(k):
					t += "  [color=#ffe08a]%s › %s[/color]: %s\n" % [Magias.ELEMENTOS[x]["elemento"], Magias.ELEMENTOS[y]["elemento"], L["hab"]]
				else:
					t += "  [color=#6a6a8a]%s › %s: ???[/color]\n" % [Magias.ELEMENTOS[x]["elemento"], Magias.ELEMENTOS[y]["elemento"]]
	t += "\n[b]Bestiário[/b]\n"
	var vistos: Array = grimorio.get("bestiario", [])
	if vistos.is_empty():
		t += "  [color=#6a6a8a]Nenhuma criatura derrotada ainda.[/color]\n"
	for tipo in vistos:
		var d: Dictionary = Inimigos.TIPOS[tipo]
		var fraq := "muda de elemento" if d["el"] == "ciclo" else "fraqueza: " + _quem_vence(d["el"])
		t += "  [color=#%s]%s[/color] (%s) — %s\n" % [_cor(d["cor"]), d["nome"], fraq, d["desc"]]
	t += "\n[b]Conquistas[/b]   [color=#aab3e8]%d de %d[/color]\n" % [conquistas.size(), CONQUISTAS.size()]
	for c in CONQUISTAS:
		if c["id"] in conquistas:
			t += "  [color=#ffd36a]%s[/color] — %s\n" % [c["nome"], c["desc"]]
		else:
			t += "  [color=#6a6a8a]%s — %s[/color]\n" % [c["nome"], c["desc"]]
	t += "\n[b]O que o mundo ensinou[/b]\n"
	if grimorio["reacoes"].is_empty():
		t += "  [color=#6a6a8a]Nada ainda. Experimente os elementos nas missões.[/color]\n"
	for r in grimorio["reacoes"]:
		t += "  [color=#e8d6a0]%s[/color] — %s\n" % r
	t += "\n[b]Crônicas[/b]\n"
	for c in grimorio["cronicas"]:
		t += "  [color=#b9a0ff]%s[/color] — %s\n" % c
	hud.mostrar_grimorio(t, abrir or hud.grimorio.visible)


func _nivel_subiu(n: int) -> void:
	Som.tocar("nivel", 0.0, 0.0)
	hud.anunciar("Subiu de nível!", "Nível %d" % n, 2.2)
	magias.efeito_nivel(jogador.global_position)
	if jogando:
		get_tree().create_timer(1.2).timeout.connect(_checar_despertar)
		salvar()


# ------------------------------------------------------------ progresso salvo
func salvar() -> void:
	if not jogando or elementos.is_empty():
		return
	var d := {"versao": 1, "elementos": elementos, "nivel": jogador.nivel, "xp": jogador.xp, "grimorio": grimorio,
		"conquistas": conquistas, "stats": stats, "missoes": missoes.estado()}
	var f := FileAccess.open(ARQUIVO, FileAccess.WRITE)
	if f:
		f.store_string(JSON.stringify(d))


func _ler_progresso() -> Dictionary:
	if not FileAccess.file_exists(ARQUIVO):
		return {}
	var d = JSON.parse_string(FileAccess.get_file_as_string(ARQUIVO))
	if d is Dictionary and d.get("elementos", []).size() > 0:
		# o JSON traz números como float e as fusões como dicionário
		d["grimorio"]["fusoes"] = d["grimorio"].get("fusoes", {})
		return d
	return {}


func _salvar_opcoes() -> void:
	var f := FileAccess.open(ARQUIVO_OPCOES, FileAccess.WRITE)
	if f:
		f.store_string(JSON.stringify({"sensibilidade": camera.sensibilidade, "toque": camera.sensibilidade_toque, "musica": som.vol_musica, "efeitos": som.vol_efeitos}))


func _carregar_opcoes() -> void:
	if FileAccess.file_exists(ARQUIVO_OPCOES):
		var d = JSON.parse_string(FileAccess.get_file_as_string(ARQUIVO_OPCOES))
		if d is Dictionary:
			camera.sensibilidade = clampf(float(d.get("sensibilidade", 1.0)), 0.3, 2.5)
			camera.sensibilidade_toque = clampf(float(d.get("toque", 1.0)), 0.3, 2.5)
			som.vol_musica = clampf(float(d.get("musica", som.vol_musica)), 0.0, 1.0)
			som.vol_efeitos = clampf(float(d.get("efeitos", som.vol_efeitos)), 0.0, 1.0)
	hud.definir_sensibilidade(camera.sensibilidade, camera.sensibilidade_toque)
	hud.definir_volumes(som.vol_musica, som.vol_efeitos)


## Ponto de integração para inimigos e armadilhas.
func dano_no_jogador(n: int, de: Vector3) -> void:
	if not jogando:
		return
	if jogador.invulneravel() and jogador.morto <= 0:
		_esquiva_perfeita()
		return
	if not jogador.receber_dano(n, de, magias.escudo_ativo()):
		magias.absorver()
		return
	if jogador.cd_dano > 0.45:  # dano aplicado agora
		numeros.mostrar(jogador.global_position + Vector3(0, 2.2, 0), "-%d" % n, Color("ff4a4a"))
		hud.ferido()
		Som.tocar("dano")
		camera.tremor = maxf(camera.tremor, 0.3)


func _derrotado() -> void:
	hud.derrota(true)
	Som.tocar("derrota", 0.0, 0.0)
	_espera_renascer = 3.6


func _renascer() -> void:
	var sp: Dictionary = mundo.info["spawn"]
	jogador.renascer(Vector3(sp["x"], 0, sp["z"]), sp["yaw"])
	hud.derrota(false)
	magias.efeito_renascer(jogador.global_position)


# ------------------------------------------------------------ entrada
func _unhandled_input(e: InputEvent) -> void:
	if e is InputEventKey and e.pressed and not e.echo:
		match e.physical_keycode:
			KEY_1, KEY_2, KEY_3, KEY_4, KEY_5:
				lancar(e.physical_keycode - KEY_1)
			KEY_ENTER, KEY_KP_ENTER:
				comecar()
			KEY_F, KEY_C:
				esquivar()
			KEY_P:
				hud.alternar_desempenho()
			KEY_G:
				alternar_grimorio()
			KEY_ESCAPE:
				hud.grimorio.visible = false
				hud.opcoes.visible = false
			KEY_SPACE:
				if jogando:
					jogador.pular()
	elif e is InputEventMouse and e.device == -1:
		return  # clique emulado a partir do toque: o toque é tratado em _input
	elif e is InputEventMouseButton:
		if e.button_index == MOUSE_BUTTON_LEFT:
			if e.pressed:
				_arrasto = {"pos": e.position, "mov": 0.0}
			elif not _arrasto.is_empty():
				if _arrasto["mov"] < 6:
					lancar(0)
				_arrasto = {}
		elif e.pressed and e.button_index == MOUSE_BUTTON_RIGHT:
			esquivar()
		elif e.pressed and jogando and e.button_index in [MOUSE_BUTTON_WHEEL_UP, MOUSE_BUTTON_WHEEL_DOWN]:
			camera.zoom(-1.0 if e.button_index == MOUSE_BUTTON_WHEEL_UP else 1.0)
	elif e is InputEventMouseMotion and not _arrasto.is_empty():
		_arrasto["mov"] += absf(e.relative.x) + absf(e.relative.y)
		if jogando:
			camera.girar(e.relative.x, e.relative.y)


## Toque (celular): joystick à esquerda, arrastar à direita gira a câmera, botões de magia/pulo/grimório.
func _input(e: InputEvent) -> void:
	if e is InputEventScreenTouch:
		hud.ativar_toque()
		if not jogando:
			return  # na tela inicial os botões recebem o clique emulado
		var tela := get_viewport().get_visible_rect().size
		if e.pressed:
			_toques[e.index] = [e.position, Time.get_ticks_msec()]
			var acao := hud.acao_toque(e.position)
			if acao != "":
				_dedos[e.index] = "botao"
				_acao_toque(acao)
			elif e.position.x < tela.x * 0.42 and not hud.toque.ativo:
				_dedos[e.index] = "joy"
				hud.toque.ativo = true
				hud.toque.base = e.position
				hud.toque.dedo = e.position
			elif not "cam" in _dedos.values():  # um dedo só gira a câmera
				_dedos[e.index] = "cam"
				_dedo_cam = e.position
		else:
			if _dedos.get(e.index, "") == "joy":
				hud.toque.ativo = false
			var ini: Array = _toques.get(e.index, [Vector2.INF, 0])
			if _dedos.get(e.index, "") in ["cam", "joy"] and Time.get_ticks_msec() - int(ini[1]) < 300 and e.position.distance_to(ini[0]) < 24.0:
				magias.travar_em(e.position)  # toque curto num bicho, em qualquer lado da tela: trava a mira nele
			_toques.erase(e.index)
			_dedos.erase(e.index)
	elif e is InputEventScreenDrag:
		match _dedos.get(e.index, ""):
			"joy":
				hud.toque.dedo = e.position
				var d: Vector2 = e.position - hud.toque.base
				if d.length() > ControlesToque.RAIO * 1.4:  # o joystick acompanha o dedo
					hud.toque.base = e.position - d.normalized() * ControlesToque.RAIO * 1.4
			"cam":
				# não usar e.relative: na web, com dois dedos na tela, o Godot 4.3 mede a partir do OUTRO dedo
				# e a câmera saltava enquanto o mago andava
				var passo: Vector2 = e.position - _dedo_cam
				_dedo_cam = e.position
				camera.girar_toque(passo.x, passo.y)


## Ao sair do jogo (central de controle, ligação, outra aba) nenhum dedo fica preso.
func _notification(o_que: int) -> void:
	if o_que in [NOTIFICATION_APPLICATION_FOCUS_OUT, NOTIFICATION_WM_WINDOW_FOCUS_OUT] and hud and hud.toque:
		_dedos.clear()
		hud.toque.ativo = false


func _acao_toque(acao: String) -> void:
	match acao:
		"pular":
			jogador.pular()
		"esquivar":
			esquivar()
		"grimorio":
			if not hud.grimorio.visible:
				alternar_grimorio()
		"fechar_grimorio":
			hud.grimorio.visible = false
		"opcoes":
			hud.opcoes.visible = true
		"fala":
			hud.passar_fala()
		"modal":
			pass
		_:
			if acao.begins_with("m"):
				lancar(int(acao.substr(1)))


func _process(dt: float) -> void:
	var x := 0.0
	var y := 0.0
	if jogando:
		if Input.is_physical_key_pressed(KEY_W) or Input.is_physical_key_pressed(KEY_UP): y += 1
		if Input.is_physical_key_pressed(KEY_S) or Input.is_physical_key_pressed(KEY_DOWN): y -= 1
		if Input.is_physical_key_pressed(KEY_A) or Input.is_physical_key_pressed(KEY_LEFT): x -= 1
		if Input.is_physical_key_pressed(KEY_D) or Input.is_physical_key_pressed(KEY_RIGHT): x += 1
		if Input.is_physical_key_pressed(KEY_Q): camera.yaw += dt * 2
		if Input.is_physical_key_pressed(KEY_E): camera.yaw -= dt * 2
		# controle (gamepad), se houver
		var eixo := Vector2(Input.get_joy_axis(0, JOY_AXIS_LEFT_X), -Input.get_joy_axis(0, JOY_AXIS_LEFT_Y))
		if eixo.length() > 0.2:
			x += eixo.x
			y += eixo.y
		var jv: Vector2 = hud.toque.comando()
		x += jv.x
		y -= jv.y
	jogador.entrada = Vector2(x, y).limit_length(1.0)
	jogador.correndo = Input.is_physical_key_pressed(KEY_SHIFT) or hud.toque.vetor().length() > 0.92
	_combo_t -= dt
	if _combo_t <= 0:
		combo = 0
	if jogando:
		_salvar_t -= dt
		if _salvar_t <= 0:
			_salvar_t = 60.0
			salvar()
	if _espera_renascer > 0:
		_espera_renascer -= dt
		if _espera_renascer <= 0:
			_renascer()
	if jogando:
		_lugares(dt)
	som.combate = jogando and jogador.morto <= 0 and inimigos.em_combate()
	camera.combate = som.combate
	hud.atualizar(jogador, magias.dados, camera.yaw, dt)
	var g := inimigos.guardiao
	if g and is_instance_valid(g) and not g.morto and g.visto and g.global_position.distance_to(jogador.global_position) < 45.0:
		hud.mostrar_chefe("%s · %s" % [g.d["nome"], Magias.ELEMENTOS[g.el]["elemento"]], g.hp / g.hp_max, Magias.ELEMENTOS[g.el]["cor"], "Fraqueza: " + _quem_vence(g.el), dt)
	else:
		hud.esconder_chefe()
