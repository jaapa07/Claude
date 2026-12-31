class_name Main
extends Node3D
## Do menu ao fim: monta o mundo, abre sobre a vila em branco, conta o prólogo e entrega o comando às missões.

var hud: Hud
var mundo: WorldLevel
var missoes: MissionManager
var heroi: PlayerController
var cam: CameraRig

func _ready() -> void:
	Game.larga(); RenderingServer.global_shader_parameter_set("world_front", -100.0); RenderingServer.global_shader_parameter_set("penumbra", 0.0); RenderingServer.set_default_clear_color(Color("efe2c8")); var robo := Game.pedido("robo"); Game.auto = robo
	if not Game.continuar and not Game.do_zero: SaveManager.usa_o_principal()                  # de volta ao menu: o jogo guardado é o principal
	hud = Hud.new(); add_child(hud); hud.pincel.ja(true); hud.pausa.pediu.connect(_saiu); await get_tree().process_frame; await get_tree().process_frame; await Packs.garante(_capitulo(), hud.pincel.espera); hud.pincel.diz("Preparando as tintas…")
	_monta(); await WarmUp.new().aquece(cam.cam, _capitulo()); WarmUp.pronto(); add_child(FrameLog.new())
	if robo: add_child(load("res://scripts/progression/playtest_bot.gd").new())
	var pulo := Game.valor("missao") if Game.pedido("missao") else "0" if Game.pedido("capitulo") else ""                                                         # testes: começa direto em uma missão
	if Game.do_zero: Game.do_zero = false; Game.novo_jogo(); await _prologo(); await _joga(); return
	if Game.continuar: Game.continuar = false; _carrega(); await _joga(); return
	if Game.pedido("livre"): Game.dados = missoes.simula(missoes.lista().size()); await _joga(); return      # testes: depois do fim, com tudo por abrir
	if pulo != "": Game.dados = missoes.simula(int(pulo)); await _joga(); return
	await _abertura()

func _monta() -> void:
	Game.quem = Chapters.le(_capitulo()).get("quem_joga", "heroi"); mundo = WorldLevel.new(); add_child(mundo); mundo.monta(Chapters.fase(_capitulo())); Game.nivel = mundo; var c := CombatManager.new(); add_child(c); c.sem_mouse = Game.auto; hud.traco.liga(c.traco); add_child(SummonManager.new()); heroi = PlayerController.new(); add_child(heroi); cam = CameraRig.new(); add_child(cam); cam.alvo = heroi; Game.cam = cam; missoes = MissionManager.new(); add_child(missoes); missoes.mundo = mundo; missoes.carrega(_capitulo()); missoes.acabou.connect(_fim); missoes.explorou.connect(_fim)

## Em que capítulo montar o mundo: o que o teste pediu, o do jogo salvo ou o primeiro.
func _capitulo() -> int:
	if Game.do_zero: return 1
	if not Game.continuar and (Game.pedido("capitulo") or Game.pedido("missao") or Game.pedido("livre")): return maxi(int(Game.valor("capitulo")), 1)
	var n := int(SaveManager.carrega(Game.NOVO).get("capitulo", 1)); return n if Chapters.existe(n) else 1

func _espera(seg: float) -> void: await get_tree().create_timer(seg * (0.1 if Game.auto else 1.0), true, false, true).timeout

# ---------------------------------------------------------------- abertura
func _abertura() -> void:
	if missoes.capitulo > 1: _carrega()                                                    # a vila de quem já passou do primeiro capítulo tem gente e cor
	missoes.prepara(0); var h := Vector3(-8.6, mundo.altura(-8.6) + 0.05, 0.2); heroi.aparece(h, 1.0); heroi.entra_em_cena(); heroi.olha_para = deg_to_rad(118.0); heroi.aura = 3.6; cam.cena(h + Vector3(-3.0, 1.55, 6.4), h + Vector3(-1.75, 1.75, -3.0), 0.0, 42.0); Sound.musica("exploracao", 2.0); await _espera(0.35); hud.pincel.lava(1.3); hud.menu.abre(); cam.cena(h + Vector3(-2.2, 1.75, 5.7), h + Vector3(-1.45, 1.85, -3.0), 34.0, 40.0)
	var id: String = await hud.menu.escolheu; await hud.pincel.cobre(0.8); hud.menu.fecha(0.0)
	if id == "segue": _carrega(); Chapters.avanca(Game.dados); SaveManager.salva(Game.dados); _remonta(true)
	elif id == "continuar": _carrega(); await _joga()
	elif id.begins_with("capitulo:"): _capitulo_solto(int(id.get_slice(":", 1)), id.ends_with(":segue"))
	elif missoes.capitulo > 1: Game.novo_jogo(); Game.do_zero = true; _remonta(false)
	else: Game.novo_jogo(); await _prologo(); await _joga()

## Começou pela tela de capítulos: o capítulo n com o que ele teria na mão, guardado à parte. Sem jogo guardado ainda, este passa a ser o principal.
func _capitulo_solto(n: int, segue: bool) -> void:
	if SaveManager.existe_o_principal() or segue: SaveManager.usa(n)
	if segue: _remonta(true); return
	SaveManager.apaga()
	if n == 1: Game.novo_jogo(); Game.do_zero = true; _remonta(false); return
	Game.dados = missoes.simula(0, n); SaveManager.salva(Game.dados); _remonta(true)

func _carrega() -> void: Game.dados = SaveManager.carrega(Game.NOVO)

func _prologo() -> void:
	Sound.musica("triste", 1.5); hud.historia.abre(true); hud.pincel.lava(0.9)
	for q: Dictionary in missoes.roteiro.prologo: await hud.historia.mostra(q.pintura, q.falas, q)
	await hud.pincel.cobre(1.0); hud.historia.fecha(0.0); await _espera(0.5)

# ---------------------------------------------------------------- jogo
func _joga() -> void:
	if not hud.pincel.coberta: await hud.pincel.cobre(0.6)
	await WarmUp.termina(func(u: float) -> void: hud.pincel.diz("Preparando as tintas… %d%%" % int(u * 100.0)))
	Game.assume(); hud.menu.visible = false; heroi.sai_da_cena(); cam.volta(0.0); hud.em_jogo = true; hud._arruma(); Sound.musica("exploracao", 2.5); (missoes.explora if Game.dados.livre else missoes.comeca.bind(int(Game.dados.missao))).call(); await _espera(0.4); hud.pincel.lava(1.1)

func _fim() -> void:
	hud.em_jogo = false; Game.dados.passo = 0; Game.dados.livre = true; SaveManager.salva(Game.dados); hud.historia.cala(); hud.cala(); var id: String = await hud.fim.mostra(); await hud.pincel.cobre(0.8)
	if id == "segue": Game.devolve(); Chapters.avanca(Game.dados); SaveManager.salva(Game.dados)
	_remonta(id != "volta")                                                               # segue para o próximo capítulo ou volta ao que ficou fechado neste

func _saiu(o_que: String) -> void: await hud.pincel.cobre(0.6); _remonta(o_que == "ponto" and SaveManager.existe())

func _remonta(continua: bool) -> void:
	Game.larga(); Game.continuar = continua
	if not continua: Game.novo_jogo()
	get_tree().reload_current_scene()
