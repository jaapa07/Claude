class_name WarmUp
extends Node3D
## Esquenta os pincéis: no menu e com a tela coberta, cada efeito, bicho e arma é desenhado uma vez em uma telinha escondida.
## Sem isso o celular só prepara um efeito quando ele aparece, no meio do golpe, e o jogo trava. O que já foi preparado fica guardado até o jogo fechar.

const SOMBREADORES := "res://assets/shaders/"
const POR_QUADRO := 4                          # com a tela coberta; no menu é um só
const LOTES := ["mundo", "ink_outline", "chao", "recorte", "clarao_lote", "figura_lote"]      # os que o cenário desenha em lote, além dos que usam INSTANCE_CUSTOM
const CAMADA := 1 << 19                       # só o que está sendo esquentado aparece, para cada quadro custar pouco
## Texturas que só entram em cena junto com um poder.
const PINTURAS := ["res://assets/environments/veios.png", "res://assets/weapons/objetos_cor.png", "res://assets/weapons/armas_cor.png", "res://assets/vfx/selo.png", "res://assets/vfx/letras.png"]
static var _guarda := {}                       # caminho ou chave -> recurso: enquanto alguém segura, o motor não joga fora o que preparou
static var _prontos := {}                      # o que já foi desenhado: quem muda de capítulo só prepara o que falta
## Os passos de missão que têm um script só deles: sem isto ele é montado na hora em que o chefe entra.
const PASSOS := {"memoria": "story/memory", "chefe": "story/entrance", "captura": "story/capture", "rostos": "story/faces", "vestigio": "story/vestige", "painel": "story/memory"}
## Efeitos que só existem de um capítulo em diante.
const DESDE := {"festa_bandeira": 4, "festa_lanterna": 4, "festa_vulto": 4, "festeiro": 2, "povo_festa": 4, "povo_mascara": 4, "mascara": 4, "lobo_traco": 2, "porta": 8, "sombra": 8, "tela_sombras": 8, "chuva_tinta": 8, "pai_mascara": 9}

const MUNDO_2 := 10
const MUNDO_3 := 19                            # daqui em diante só vem quem mora no reino do gelo e as páginas que estão na mão
## Em que capítulo ele ganha cada página do deserto.
const PAGINAS_DO_DESERTO := {"escorpiao": 13, "arco": 14, "ancora": 14, "muralha": 15, "copia": 18, "raposa": 20, "sino": 21, "espadas": 25, "armadura": 26}
## O que o Deserto dos Papiros (capítulo 10) usa fora das pastas de sempre.
const DO_DESERTO := ["res://assets/environments/deserto/areia.webp", "res://assets/environments/deserto/mao.webp", "res://assets/creatures/sedento_cor.png", "res://assets/creatures/sedento_chapeu.glb", "res://scripts/world/desert.gd", "res://scripts/world/awning.gd", "res://scripts/story/sand_marks.gd"]

static func shader(nome: String) -> Shader:
	var a := SOMBREADORES + nome + ".gdshader"
	if not _guarda.has(a): _guarda[a] = load(a)
	return _guarda[a]

## O jogador trocou de página no livro: o desenho dela vem já, com o jogo parado, e não no meio do golpe.
static func pagina(p: String) -> void:
	for f: String in ["%s.glb", "%s_cor.png"]: var a := "res://assets/creatures/" + f % p; if not _guarda.has(a) and ResourceLoader.exists(a): _guarda[a] = load(a)

static func _nomes(pasta: String, fim: String) -> Array:
	var l := {}
	if not DirAccess.dir_exists_absolute(pasta): return []                                   # o pacote deste capítulo ainda não chegou
	for f in DirAccess.get_files_at(pasta):
		var n := f.trim_suffix(".remap").trim_suffix(".import")
		if n.ends_with(fim): l[pasta + n] = true
	return l.keys()

func _segura(a: String) -> Resource:
	if not _guarda.has(a) and ResourceLoader.exists(a): _guarda[a] = load(a)
	return _guarda.get(a)

## Os materiais simples das cenas: cada combinação é um efeito diferente para o aparelho.
## SO_EM: os que só um punhado de capítulos usa (tools/testes/estreias.gd mostra os que ficaram de fora). A onda do capítulo 11 travou quase meio segundo no iPhone por causa de um destes.
const SO_EM := {"btz": [11, 12, 18, 23], "ta": [11, 13, 16], "x": [17], "bl": [18], "btna": [19, 20, 21, 22, 23, 24, 25, 26, 27], "btl": [19, 21, 24, 26], "ble": [21], "tz": [26], "bt": [26]}
static func _simples(capitulo := 0) -> Dictionary:
	var l := {}
	for k: String in ["c", "", "cb", "b", "ct", "t", "ctz", "cn", "n", "nb", "tp", "cs"] + SO_EM.keys().filter(func(q: String) -> bool: return capitulo == 0 or capitulo in SO_EM[q]):                                             # c: cor nos vértices; b: some de costas; t: deixa ver através; z: na frente de tudo; n: sem névoa; p: brilho que olha para a câmera; s: cor da pintura; a: brilho parado; x: recortado; l: recebe luz; e: aceso por dentro
		var m := StandardMaterial3D.new(); m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; m.vertex_color_use_as_albedo = "c" in k; m.no_depth_test = "z" in k; m.disable_fog = "n" in k; m.vertex_color_is_srgb = "s" in k
		if "b" not in k: m.cull_mode = BaseMaterial3D.CULL_DISABLED
		if "t" in k: m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
		if "a" in k: m.blend_mode = BaseMaterial3D.BLEND_MODE_ADD
		if "x" in k: m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA_SCISSOR
		if "l" in k: m.shading_mode = BaseMaterial3D.SHADING_MODE_PER_PIXEL
		if "e" in k: m.emission_enabled = true
		if k == "btl": m.specular_mode = BaseMaterial3D.SPECULAR_DISABLED
		if "p" in k: m.blend_mode = BaseMaterial3D.BLEND_MODE_ADD; m.billboard_mode = BaseMaterial3D.BILLBOARD_ENABLED
		l[k] = m
	return l

## Os materiais que vêm dentro dos arquivos 3D nunca aparecem (o jogo troca pelos dele), mas o motor os prepara ao abrir cada arquivo: basta guardar um de cada.
static func _dos_arquivos() -> void:
	for c in 2: for q in 2: var m := StandardMaterial3D.new(); m.vertex_color_use_as_albedo = c == 1; m.cull_mode = BaseMaterial3D.CULL_DISABLED if q else BaseMaterial3D.CULL_BACK; _guarda["arquivo%d%d" % [c, q]] = m

## Os nomes escritos nos capítulos até o n: páginas, bichos e pinturas que este jogador pode encontrar. Os arquivos dos seguintes podem nem ter chegado.
static func _nomes_do_capitulo(n: int) -> Dictionary:
	var l := {}; var r := RegEx.create_from_string("[a-z_0-9]+")
	if n >= MUNDO_3: for p: String in Game.dados.get("atalhos", []): l[p] = true
	elif n >= MUNDO_2 and Game.quem == "heroi": for p: String in BookScreen.ORDEM: if n >= int(PAGINAS_DO_DESERTO.get(p, 1)) or p in Game.dados.paginas: l[p] = true                          # do mundo 1 ele só traz as páginas do livro: os bichos e a gente de lá não vêm junto
	for k in range(n if Game.quem != "heroi" else MUNDO_3 if n >= MUNDO_3 else MUNDO_2 if n >= MUNDO_2 else 1, n + 1): for m in r.search_all(JSON.stringify(Chapters.le(k)) + JSON.stringify(Chapters.brindes(k))): l[m.get_string()] = true
	for q: String in Chapters.le(n).get("nao_vem", []): l.erase(q)                              # palavras das falas ("a menina da bola") e bichos de outro capítulo que têm nome de pintura
	if not '["rascunho",' in JSON.stringify(Chapters.le(n)): for p: String in ["rascunho", "grind_ink", "light_bowls", "cape_sketch"]: l.erase(p)      # os desenhos da mãe são só do 16: os nomes de um capítulo valem até o fim do mundo dele
	return l

## Quem mora neste capítulo (e nos anteriores do mesmo lugar) e os fundos pintados do cenário. As pinturas deles são as maiores do jogo.
static func _gente(n: int) -> Array:
	var t := JSON.stringify(Chapters.le(n)) + JSON.stringify(Chapters.antes_no_lugar(n)) + JSON.stringify(Chapters.brindes(n)) + FileAccess.get_file_as_string("res://data/fases/%s.json" % Chapters.fase(n)); var usa := {}; var l: Array = []
	for m in RegEx.create_from_string("[a-z_0-9]+").search_all(t): usa[m.get_string()] = true; usa[Cast.modelo(m.get_string())] = true
	for q: String in Chapters.le(n).get("so_voz", []) + Chapters.le(n).get("nao_vem", []): usa.erase(q); usa.erase(Cast.modelo(q))      # quem só fala de longe: basta o retrato
	if not usa.has("mascareiro"): usa.erase("cor")                                          # "cor" é passo de missão; a pintura do mascareiro tem o mesmo nome e pesa 9 MB
	for p: String in ["moradores", "mascareiro", "festa"]:
		for a: String in _nomes("res://assets/characters/%s/" % p, ".glb") + _nomes("res://assets/characters/%s/" % p, ".png") + _nomes("res://assets/characters/%s/" % p, ".webp"):
			if usa.has(a.get_file().get_basename().trim_suffix("_cor").trim_suffix("_mapa").trim_suffix("_sombra")) or p == "festa" and (usa.has("festeiro") and "mascaras" in a or n >= 2 and a.ends_with(".glb") and "/festeir" in a) or p == "mascareiro" and n == 4 or p == "festa" and Chapters.fase(n) == "festa": l.append(a)
	for a: String in _nomes("res://assets/environments/fundos/", ".webp"): if usa.has(a.get_file().get_basename()) or n < MUNDO_3 and usa.has(a.get_file().get_basename().trim_prefix("bg_")): l.append(a)
	return l

static var _atual: WarmUp                      # quem está preparando agora
static var _pressa := Callable()               # alguém espera com a tela coberta: recebe de 0 a 1
static func ocupado() -> bool: return is_instance_valid(_atual) and _atual.is_inside_tree()

## Começa a preparar por trás, um efeito por quadro, enquanto ele está no menu ou no prólogo. Quem vai jogar chama antes `await WarmUp.termina(...)`.
func aquece(_cam: Camera3D, capitulo := 1) -> void:
	if DisplayServer.get_name() == "headless": queue_free(); return
	_atual = self; _js("window.jogoAquecido=false"); (Engine.get_main_loop() as SceneTree).current_scene.add_child(self); _prepara(capitulo)
	for k in 3: await _quadro()

## Com a tela coberta: o que falta vai depressa. `quanto` (opcional) recebe de 0 a 1.
static func termina(quanto := Callable()) -> void:
	_pressa = quanto if quanto.is_valid() else func(_u: float) -> void: pass
	if ocupado():
		var tela := (Engine.get_main_loop() as SceneTree).root; tela.disable_3d = true                # atrás da tinta ninguém vê o mundo: o aparelho fica só para isto
		while ocupado(): await (Engine.get_main_loop() as SceneTree).process_frame
		tela.disable_3d = false
	_pressa = Callable()

static func _js(c: String) -> void:
	if OS.has_feature("web"): JavaScriptBridge.eval(c)

func _prepara(capitulo: int) -> void:
	process_mode = Node.PROCESS_MODE_ALWAYS; position = Vector3(0, -600, 0); var t0 := Time.get_ticks_msec()
	var v := SubViewport.new(); v.size = Vector2i(128, 128); v.render_target_update_mode = SubViewport.UPDATE_ALWAYS; add_child(v)      # uma telinha que ninguém vê, no mesmo mundo e sob o mesmo sol
	var cam := Camera3D.new(); cam.cull_mask = CAMADA; v.add_child(cam); cam.global_position = position + Vector3(0, 0, 2.4)
	var usa := _nomes_do_capitulo(capitulo); for p: String in ["lanca", "espada", "escudo", "respingo", "ladrao", "coracao", "gota", "pena"] + ([] if capitulo >= MUNDO_3 or Game.quem != "heroi" else ["escudo2", "defensor"]): usa[p] = true
	var rubro := capitulo >= 7 and ResourceLoader.exists("res://assets/creatures/caligrafo.glb"); if rubro and capitulo < MUNDO_2: usa["caligrafo"] = true      # Skarde e a tinta vermelha
	var l := {}; var cl := CanvasLayer.new(); v.add_child(cl)                     # chave -> o que fazer
	for a: String in _nomes(SOMBREADORES, ".gdshader"):
		var n := a.get_file().get_basename()
		if int(DESDE.get(n, 1)) > capitulo or n in ["pos_final", "pos_fundo"] or n == "rascunho" and not usa.has("rascunho"): continue
		l[a] = _efeito.bind(cl, a)
	if rubro: for a: String in _nomes("res://assets/creatures/raiva/", ".gdshader"): l[a] = _efeito.bind(cl, a)
	if Chapters.fase(capitulo) in ["deserto", "dunas", "navio", "biblioteca", "mar"]:
		if Chapters.fase(capitulo) == "dunas": l["res://assets/environments/deserto/boca.gdshader"] = _efeito.bind(cl, "res://assets/environments/deserto/boca.gdshader")
		if '"mergulho"' in JSON.stringify(Chapters.le(capitulo)): l["o mar"] = _mar.bind(cl)          # o 12 usa as mesmas dunas e não mergulha: não leva as peças do mar
		l["res://assets/environments/deserto/areia.gdshader"] = _efeito.bind(cl, "res://assets/environments/deserto/areia.gdshader")
		for a: String in DO_DESERTO: l[a] = (_pintura.bind(cl, a) if a.ends_with("webp") or a.ends_with("png") else _segura.bind(a))
		l["pegadas"] = _pegadas; l["sedento em cena"] = _sedento
	if Chapters.fase(capitulo) == "planicie":      # a planície (capítulo 22): o chão que vira papel, e quem o apaga
		for a: String in ["neve_papel", "vazio"]: l["res://assets/environments/gelo/%s.gdshader" % a] = _efeito.bind(cl, "res://assets/environments/gelo/%s.gdshader" % a)
		for a: String in ["world/paper_floor", "enemy_ai/beast_boss"]: l[a] = _segura.bind("res://scripts/%s.gd" % a)
		usa["fera"] = true
	if Chapters.fase(capitulo) in ["gelo", "telhados", "planicie"]:          # o reino do gelo (capítulo 19): neve, peças nevadas, fogueira, gente parada e a borda de geada
		for a: String in ["neve", "mundo_neve", "casca"]: l["res://assets/environments/gelo/%s.gdshader" % a] = _efeito.bind(cl, "res://assets/environments/gelo/%s.gdshader" % a)
		for a: String in ["res://assets/environments/gelo/borda.webp", "res://assets/environments/deserto/areia.webp"]: l[a] = _pintura.bind(cl, a)
		for a: String in ["world/cold", "world/bonfire", "npc/frozen_person", "npc/white_fox", "story/sand_marks", "enemy_ai/icicle_enemy"]: l[a] = _segura.bind("res://scripts/%s.gd" % a)
		usa["lobo"] = true; l["pegadas"] = _pegadas
	if Chapters.fase(capitulo) == "cidade":        # a cidade dos momentos (capítulo 23): o inverno, a tela da Moldura, o som e a gente parada
		for a: String in ["neve", "mundo_neve", "casca", "som", "tela"]: l["res://assets/environments/gelo/%s.gdshader" % a] = _efeito.bind(cl, "res://assets/environments/gelo/%s.gdshader" % a)
		for a: String in ["res://assets/environments/gelo/borda.webp", "res://assets/environments/deserto/areia.webp"]: l[a] = _pintura.bind(cl, a)
		for a: String in ["world/cold", "world/bonfire", "world/sound_ring", "npc/frozen_person", "story/moment_stage", "enemy_ai/icicle_enemy", "enemy_ai/frame_enemy"]: l[a] = _segura.bind("res://scripts/%s.gd" % a)
	if Chapters.fase(capitulo) == "estrada":       # a estrada da neve (capítulo 24): o mesmo inverno, a ponte que não se vê, os monges, as molduras e os amigos de papel
		for a: String in ["neve", "mundo_neve", "casca", "neve_papel", "vazio", "tela", "amigo"]: if ResourceLoader.exists("res://assets/environments/gelo/%s.gdshader" % a): l["res://assets/environments/gelo/%s.gdshader" % a] = _efeito.bind(cl, "res://assets/environments/gelo/%s.gdshader" % a)
		for a: String in ["res://assets/environments/gelo/borda.webp", "res://assets/environments/deserto/areia.webp"]: l[a] = _pintura.bind(cl, a)
		for a: String in ["world/cold", "world/bonfire", "world/paper_floor", "world/pair_work", "npc/frozen_person", "npc/drawn_friend", "story/drawn_pair", "story/pair_blow", "enemy_ai/icicle_enemy", "enemy_ai/monk_enemy", "enemy_ai/frame_enemy"]: l[a] = _segura.bind("res://scripts/%s.gd" % a)
	if Chapters.fase(capitulo) == "oficina":       # a oficina (capítulo 26): o mesmo inverno, o relógio do instante parado, as estátuas, as lascas e o chefe
		for a: String in ["neve", "mundo_neve", "casca", "relogio", "tela"]: l["res://assets/environments/gelo/%s.gdshader" % a] = _efeito.bind(cl, "res://assets/environments/gelo/%s.gdshader" % a)
		for a: String in ["res://assets/environments/gelo/borda.webp", "res://assets/environments/deserto/areia.webp"]: l[a] = _pintura.bind(cl, a)
		for a: String in ["world/cold", "world/bonfire", "world/still_time", "world/workshop", "npc/frozen_person", "story/hammer_beat", "story/next_instant", "story/sculptor_fight", "story/moment_stage", "summoning/armor_summon", "enemy_ai/sculptor_boss", "enemy_ai/ice_shard", "enemy_ai/icicle_enemy", "enemy_ai/monk_enemy", "enemy_ai/frame_enemy"]: l[a] = _segura.bind("res://scripts/%s.gd" % a)
	if Chapters.fase(capitulo) == "degelo":        # o degelo (capítulo 27): a água gelada, a enxurrada, as placas soltas, a xícara e a gente que volta
		for a: String in ["neve", "mundo_neve", "casca", "degelo", "tela"]: l["res://assets/environments/gelo/%s.gdshader" % a] = _efeito.bind(cl, "res://assets/environments/gelo/%s.gdshader" % a)
		for a: String in ["res://assets/environments/gelo/borda.webp", "res://assets/environments/deserto/areia.webp"]: l[a] = _pintura.bind(cl, a)
		for a: String in ["world/cold", "world/bonfire", "world/thaw", "world/ice_floe", "npc/frozen_person", "story/moment_stage", "story/thaw_run", "story/thaw_rise", "story/warm_cup", "story/warm_walk", "story/city_wakes", "story/whole_turn", "story/last_tea", "story/pull_sled", "story/one_fire", "story/wave_ends", "story/ink_water", "summoning/armor_summon", "enemy_ai/icicle_enemy", "enemy_ai/monk_enemy", "enemy_ai/frame_enemy"]: l[a] = _segura.bind("res://scripts/%s.gd" % a)
	if Chapters.fase(capitulo) == "espelhos":      # o castelo de espelhos (capítulo 25): o vidro, as cópias do outro lado e o cavaleiro que só existe lá
		for a: String in ["neve", "mundo_neve", "casca", "vidro"]: l["res://assets/environments/gelo/%s.gdshader" % a] = _efeito.bind(cl, "res://assets/environments/gelo/%s.gdshader" % a)
		for a: String in ["res://assets/environments/gelo/borda.webp", "res://assets/environments/deserto/areia.webp"]: l[a] = _pintura.bind(cl, a)
		for a: String in ["world/cold", "world/bonfire", "world/mirror", "story/mirror_stroke", "enemy_ai/icicle_enemy", "enemy_ai/mirror_boss", "summoning/swords_summon"]: l[a] = _segura.bind("res://scripts/%s.gd" % a)
		usa["sincelo"] = true
	if Chapters.fase(capitulo) == "palafitas":     # a bruxa do orbe (capítulo 29): o escuro, o que só existe no círculo do orbe, os Afogados e a lembrança que se apaga
		for a: String in ["oculto", "folha", "pele", "ontem", "bolha", "mar_negro", "fio"]: l["res://assets/environments/abismo/%s.gdshader" % a] = _efeito.bind(cl, "res://assets/environments/abismo/%s.gdshader" % a)
		for a: String in ["res://assets/environments/abismo/ocultos.png", "res://assets/creatures/traca_cor.png"]: l[a] = _pintura.bind(cl, a)
		for a: String in ["world/deep_dark", "world/past_orb", "npc/wolf_hood", "npc/witch_hat", "enemy_ai/moth_body", "enemy_ai/moth_enemy", "enemy_ai/drowned_enemy", "enemy_ai/howl_enemy", "ui/memory_offer", "book/keepsakes", "story/memory_trade", "story/thread_down", "story/pays_two"]: l[a] = _segura.bind("res://scripts/%s.gd" % a)
	if Chapters.fase(capitulo) == "queda":         # a queda (capítulo 28): o escuro em que a luz é o traço dele, as traças e a Matilha
		for a: String in ["oculto", "folha", "pele"]: l["res://assets/environments/abismo/%s.gdshader" % a] = _efeito.bind(cl, "res://assets/environments/abismo/%s.gdshader" % a)
		for a: String in ["res://assets/environments/abismo/ocultos.png", "res://assets/creatures/traca_cor.png"]: l[a] = _pintura.bind(cl, a)
		for a: String in ["world/deep_dark", "npc/wolf_hood", "npc/wolf_actor", "story/pack_wall", "story/sniffed", "enemy_ai/moth_body", "enemy_ai/moth_enemy", "enemy_ai/moth_queen", "enemy_ai/howl_enemy"]: l[a] = _segura.bind("res://scripts/%s.gd" % a)
		usa["lobo"] = true
	if Chapters.fase(capitulo) == "mosteiro":      # o mosteiro (capítulo 21): o mesmo inverno, o círculo do som, as paredes de gelo e os monges
		for a: String in ["neve", "mundo_neve", "casca", "som"]: l["res://assets/environments/gelo/%s.gdshader" % a] = _efeito.bind(cl, "res://assets/environments/gelo/%s.gdshader" % a)
		for a: String in ["res://assets/environments/gelo/borda.webp", "res://assets/environments/deserto/areia.webp"]: l[a] = _pintura.bind(cl, a)
		for a: String in ["world/cold", "world/bonfire", "world/sound_ring", "world/ice_wall", "world/small_bell", "world/big_bell", "npc/frozen_person", "enemy_ai/icicle_enemy", "enemy_ai/monk_enemy"]: l[a] = _segura.bind("res://scripts/%s.gd" % a)
	if capitulo == 9:                              # o Mestre das Máscaras, na luta e depois dela
		var casa := "res://assets/characters/mestre/"
		for a: String in _nomes(casa, ".gdshader"): l[a] = _efeito.bind(cl, a)
		for a: String in _nomes(casa, ".glb") + _nomes(casa, ".png"): l[a] = _traz.bind(cl, a)
		for a: String in ["enemy_ai/mask_master_body", "npc/mask_father"]: l[a] = _segura.bind("res://scripts/%s.gd" % a)
		for h: String in ["riso", "furia", "choro", "vulto", "pai"]: l["mestre " + h] = _mestre.bind(h)
	if usa.has("interior") or usa.has("lume"):     # quem recebe a luz de uma lanterna de dentro de casa usa outra versão do efeito
		var lz := OmniLight3D.new(); lz.omni_range = 4.0; lz.position.z = 1.0; lz.layers = CAMADA; add_child(lz); LampReach.liga(lz)
		for n: String in ["ink_toon", "ink_outline", "mundo", "pagina", "ink_vivo", "ink_espirito", "respingo"] + (["chao", "festeiro", "povo_festa"] if usa.has("lume") else []): l["claro " + n] = _efeito.bind(cl, SOMBREADORES + n + ".gdshader", LampReach.CAMADA)
	var i := 0; _dos_arquivos(); var simples := _simples(capitulo)
	for k: String in simples: l["simples " + k] = _simples_um.bind(simples[k], k == "ct")
	for k: String in InkWeapon.TIPOS: if (k == "pincel") == (Game.quem != "heroi") and (k != "escudo2" or capitulo < MUNDO_3 or usa.has("defensor")): l["arma " + k] = _modelo.bind(InkWeapon.TIPOS[k].glb, InkWeapon.TIPOS[k].tex)
	for a: String in _nomes("res://assets/creatures/", ".glb"): if usa.has(a.get_file().get_basename()): l[a] = _modelo.bind(a, a.replace(".glb", "_cor.png"))
	for a: String in _nomes("res://assets/creatures/", "_sombra.glb"): if usa.has(a.get_file().trim_suffix("_sombra.glb")): l[a] = _segura.bind(a)
	if usa.has("rascunho"): l["res://assets/story/rascunhos.png"] = _pintura.bind(cl, "res://assets/story/rascunhos.png")
	if usa.has("marionete"): l["res://assets/creatures/palco_cor.png"] = _pintura.bind(cl, "res://assets/creatures/palco_cor.png")
	var novas: Array = PAGINAS_DO_DESERTO.keys().filter(func(p: String) -> bool: return usa.has(p) and (capitulo >= int(PAGINAS_DO_DESERTO[p]) or p in Game.dados.paginas))
	if not novas.is_empty(): for a: String in [BookBody.ATLAS_2, PageCard.NIVEIS_2]: l[a] = _pintura.bind(cl, a)
	for p: String in novas: l["pagina " + p] = _pagina_nova.bind(p)
	if novas.has("muralha"): l["papel da muralha"] = _pintura.bind(cl, "res://assets/parchment/muralha_cor.png")
	l["numeros"] = _numeros; if usa.has("lanterna"): for k: String in ["lanterna_mao", "lanterna_papel"]: l[k] = WorldKit.malha.bind(k)
	for a: String in PINTURAS + [WorldLevel.folhas()] + _nomes("res://assets/ui/", ".png") + _nomes("res://assets/ui/", ".webp").filter(func(a: String) -> bool: return "/logo_" not in a) + _nomes("res://assets/ui/icones/", ".png") + _nomes("res://assets/ui/tracos/", ".png"): l[a] = _pintura.bind(cl, a)
	for a: String in _nomes("res://assets/ui/retratos/", ".webp") + _nomes("res://assets/ui/veios/", ".png"):
		var n := a.get_file().get_basename(); if int(DESDE.get(n, 1)) > capitulo: continue
		if usa.has(n) or usa.has(n.get_slice("_", 0)) and capitulo > 1 or n.begins_with("heroi") or n.get_slice("_", 0) == Game.quem: l[a] = _pintura.bind(cl, a)
	for a: String in _nomes("res://assets/parchment/", ".png"): if usa.has(a.get_file().get_basename().trim_prefix("ordem_")): l[a] = _pintura.bind(cl, a)
	for k: String in SummonManager.IA: if k == "arma" or k == "mancha" or usa.has(k): l[SummonManager.IA[k]] = _segura.bind(SummonManager.IA[k])
	if usa.has("lobo") and ResourceLoader.exists(WolfBody.ARQ): l["lobo unido"] = WolfBody.unido
	for k: String in CombatManager.TIPOS: if usa.has(k): l[CombatManager.TIPOS[k]] = _segura.bind(CombatManager.TIPOS[k])
	for a: String in _nomes("res://audio/sfx/", ".ogg"): l[a] = _ouve.bind("sfx/" + a.get_file().get_basename())
	for k in 3: l["figura%d" % k] = _figura.bind(k)
	for a: String in _gente(capitulo): l[a] = _traz.bind(cl, a)
	for a: String in _nomes("res://scripts/story/", ".gd") + _nomes("res://scripts/story/", ".gdc"): if usa.has(a.get_file().get_basename()): l[a] = _segura.bind(a.replace(".gdc", ".gd"))
	for k: String in PASSOS: if usa.has(k): l["passo " + k] = _segura.bind("res://scripts/%s.gd" % PASSOS[k])
	var musicas := WarmMusic.quais(usa); for k: String in musicas: if ResourceLoader.exists("res://audio/musica/%s.ogg" % k): l["musica " + k] = _ouve.bind("musica/" + k)
	_larga_o_velho(l); for k: String in _prontos: l.erase(k)
	var chaves := l.keys(); i = 0
	while i < chaves.size():
		for q in mini(POR_QUADRO if _pressa.is_valid() else 1, chaves.size() - i): l[chaves[i]].call(); _prontos[chaves[i]] = true; i += 1
		if _pressa.is_valid(): _pressa.call(float(i) / chaves.size())
		await _quadro()
		if not is_inside_tree(): return            # escolheu outro capítulo no meio: a próxima cena continua daqui
	for k in 6: await _quadro()
	if not is_inside_tree(): return
	print("efeitos prontos: %d em %d ms" % [chaves.size(), Time.get_ticks_msec() - t0]); get_tree().current_scene.add_child(WarmMusic.new(musicas.filter(func(k: String) -> bool: return not _prontos.has("musica " + k)))); _js("window.jogoAquecido=true"); queue_free()

## Quem joga vários capítulos seguidos não carrega as pinturas de todos: o que este não usa sai da memória. Os efeitos ficam, porque prepará-los é que demora.
static func _larga_o_velho(l: Dictionary) -> void:
	var usa := {}; for k: String in l: usa[k] = true; for a: Variant in (l[k] as Callable).get_bound_arguments(): if a is String: usa[a] = true
	for k: Variant in _guarda.keys(): if k is String and k not in usa and (_guarda[k] is Texture2D or _guarda[k] is PackedScene): _guarda.erase(k); _prontos.erase(k)
	for k: String in UiKit._tx.keys(): if k not in usa and ("/retratos/" in k or "/veios/" in k or "/story/" in k): UiKit._tx.erase(k); _prontos.erase(k)
	for k: String in _prontos.keys(): if not l.has(k) and (k.begins_with("arma ") or k.begins_with("pagina ") or k.ends_with(".glb") or k.begins_with("mestre ") or k in ["sedento em cena", "papel da muralha", "lobo unido"]): _prontos.erase(k)

## As fichas dos bichos e das páginas são pequenas, mas no meio da luta cada arquivo aberto é um engasgo.
func _numeros() -> void:
	for a: String in _nomes("res://data/enemies/", ".tres") + _nomes("res://data/summons/", ".tres"): _segura(a)
	SummonManager._niveis(); PaintRitual.linhas("")

## No navegador o som é decodificado inteiro na primeira vez que toca: melhor agora do que no meio do golpe.
static func _ouve(nome: String) -> void:
	var s := Sound._som(nome)
	if s and OS.has_feature("web") and not AudioServer.is_stream_registered_as_sample(s): AudioServer.register_stream_as_sample(s)

func _traz(cl: CanvasLayer, a: String) -> void:
	if a.ends_with(".glb"): _segura(a)
	else: _pintura(cl, a)

func _efeito(cl: CanvasLayer, a: String, luz := 0) -> void:
	var s := _segura(a) as Shader; var m := ShaderMaterial.new(); m.shader = s
	if s.get_mode() == Shader.MODE_CANVAS_ITEM: _quadrinho(cl, m)
	else: _placa(m, s.code.contains("INSTANCE_CUSTOM") or a.get_file().get_basename() in LOTES, luz)

static func pronto() -> void: _js("window.jogoPronto&&window.jogoPronto(1)")

## Espera um quadro mesmo que a cena já tenha sido desmontada.
static func _quadro() -> void: await (Engine.get_main_loop() as SceneTree).process_frame

func _some(n: Node, quadros := 3) -> void:
	for k in quadros: await _quadro()
	if is_instance_valid(n): n.queue_free()

static var _malha: ArrayMesh
static func _quad() -> ArrayMesh:
	if _malha == null:
		var a := QuadMesh.new().get_mesh_arrays(); var c := PackedColorArray(); c.resize(4); c.fill(Color.WHITE); a[Mesh.ARRAY_COLOR] = c; a[Mesh.ARRAY_TEX_UV2] = a[Mesh.ARRAY_TEX_UV]
		_malha = ArrayMesh.new(); _malha.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, a)
	return _malha

## Uma plaquinha com o efeito: sozinha e, se o efeito for usado assim, em lote.
func _placa(m: Material, lote: bool, luz := 0) -> void:
	var n := Node3D.new(); add_child(n); n.position = Vector3(randf_range(-0.4, 0.4), randf_range(-0.2, 0.2), 0); n.scale = Vector3.ONE * 0.03
	var a := MeshInstance3D.new(); a.mesh = _quad(); a.material_override = m; a.extra_cull_margin = 8.0; a.layers = CAMADA | luz; n.add_child(a); _some(n, 3)
	if not lote: return
	var mm := MultiMesh.new(); mm.transform_format = MultiMesh.TRANSFORM_3D; mm.use_colors = true; mm.use_custom_data = true; mm.mesh = _quad(); mm.instance_count = 2
	for i in 2: mm.set_instance_transform(i, Transform3D.IDENTITY); mm.set_instance_color(i, Color.WHITE); mm.set_instance_custom_data(i, Color(0, 0, 0, 0))
	var b := MultiMeshInstance3D.new(); b.multimesh = mm; b.material_override = m; b.extra_cull_margin = 8.0; b.layers = CAMADA | luz; n.add_child(b)

## Os riscos do golpe, a gota da mancha e o letreiro das fechaduras: figuras soltas, sempre na frente de tudo.
func _figura(k: int) -> void:
	var n: Node3D
	if k == 2: var r := Label3D.new(); r.text = "Aa"; r.font = UiKit.fonte("titulo"); r.font_size = 42; r.outline_size = 14; r.no_depth_test = true; r.billboard = BaseMaterial3D.BILLBOARD_ENABLED; r.layers = CAMADA; n = r
	else: var s := Sprite3D.new(); s.texture = UiKit.tx("risco.png"); s.shaded = false; s.no_depth_test = true; s.pixel_size = 0.0004; s.billboard = BaseMaterial3D.BILLBOARD_ENABLED if k else BaseMaterial3D.BILLBOARD_DISABLED; s.layers = CAMADA; n = s
	add_child(n); _guarda["figura%d" % k] = n
	for q in 3: await _quadro()
	remove_child(n)                                # fica guardada, fora da cena

func _simples_um(m: Material, lote := false) -> void: _guarda[m] = m; _placa(m, lote)
func _quadrinho(cl: CanvasLayer, m: Material) -> void:
	var r := ColorRect.new(); r.size = Vector2(3, 3); r.material = m; cl.add_child(r); _some(r)

func _pintura(cl: CanvasLayer, a: String) -> void:
	var t := _segura(a) as Texture2D; if t == null: return
	var r := TextureRect.new(); r.texture = t; r.expand_mode = TextureRect.EXPAND_IGNORE_SIZE; r.size = Vector2(3, 3); cl.add_child(r); _some(r)

## O bicho ou a arma de verdade, com ossos e contorno, do tamanho de um grão.
func _modelo(a: String, cor: String) -> void:
	var c := _segura(a) as PackedScene; if c == null: return
	var o: Node3D = c.instantiate(); add_child(o); o.scale = Vector3.ONE * 0.02; var t := _segura(cor) as Texture2D
	for m in InkMaterials.malhas(o): m.material_override = InkMaterials.vivo(t); m.extra_cull_margin = 8.0; m.layers = CAMADA
	_some(o)

## As peças das páginas do deserto (sólidos montados na hora) com a tinta que elas usam, e a flecha e as chamas prontas para voar.
func _pagina_nova(p: String) -> void:
	var f: GDScript = load("res://scripts/vfx/page_shapes.gd"); var mats: Array[ShaderMaterial] = []; var l: Array = {"arco": ["arco", "flecha"], "ancora": ["ancora", "corrente"], "copia": ["gema"], "escorpiao": [] if ResourceLoader.exists("res://assets/creatures/escorpiao.glb") else ["esc_corpo", "esc_pinca", "esc_gomo", "esc_ferrao", "esc_pernas"]}.get(p, [])
	for n: String in l: var o: MeshInstance3D = f.peca(n, mats); add_child(o); o.scale = Vector3.ONE * 0.02; o.extra_cull_margin = 8.0; o.layers = CAMADA; _some(o)
	if p == "muralha":
		var s: GDScript = load("res://scripts/summoning/scroll_summon.gd")
		for n: String in ["folha", "rolo"]: var o := MeshInstance3D.new(); o.mesh = s.malha(n); o.material_override = InkMaterials.toon(load("res://assets/parchment/muralha_cor.png"), 2.6); add_child(o); o.scale = Vector3.ONE * 0.02; o.extra_cull_margin = 8.0; o.layers = CAMADA; _some(o)
	if p == "arco": for a: String in ["res://scripts/combat/ink_bow.gd", "res://scripts/combat/ink_arrow.gd", "res://scripts/combat/ink_glow.gd"]: _segura(a)

## As pegadas e a folha de sombra da areia: pintura com transparência, sozinha e em lote com cor.
func _pegadas() -> void: var s: GDScript = load("res://scripts/story/sand_marks.gd"); for v in 2: _placa(s._mat(UiKit.painel("pegada_gente"), Color.WHITE, v == 1), v == 1)
## O mar de baixo (capítulos 11 e 13): sombreadores, peças, bichos e letras, para o mergulho não parar.
func _mar(cl: CanvasLayer) -> void:
	for a: String in _nomes("res://assets/environments/mar/", ".gdshader"): _efeito(cl, a)
	for a: String in ["world/sea_place", "world/sea_scene", "world/sea_tasks", "world/sea_turtle", "world/sea_sting", "enemy_ai/sea_jelly", "enemy_ai/sea_blade", "enemy_ai/sea_eel"]: _segura("res://scripts/%s.gd" % a)
	var s: GDScript = load("res://scripts/world/sea_scene.gd"); for a: String in _nomes("res://assets/environments/mar/pecas/", ".res"): s.malha(a.get_file().get_basename())
	s.malha("ds_ferrao"); s.malha("ds_pilar_areia"); s.dados("braco_1"); _pintura(cl, "res://assets/ui/icones/seta.png")
	for n: GeometryInstance3D in s.amostras(): add_child(n); n.scale = Vector3.ONE * 0.02; n.extra_cull_margin = 8.0; n.layers = CAMADA; _some(n)
## O Sedento com o corpo e o contorno que ele usa de verdade (os da raiva, com a pintura dele).
func _sedento() -> void:
	var c := _segura("res://assets/creatures/sedento.glb") as PackedScene; if c == null: return
	var o: Node3D = c.instantiate(); add_child(o); o.scale = Vector3.ONE * 0.02; var mt := ShaderMaterial.new(); mt.shader = load("res://assets/creatures/raiva/corpo.gdshader"); mt.set_shader_parameter("tex", _segura("res://assets/creatures/sedento_cor.png")); var k := ShaderMaterial.new(); k.shader = load("res://assets/creatures/raiva/contorno.gdshader"); mt.next_pass = k
	for m in InkMaterials.malhas(o): m.material_override = mt; m.extra_cull_margin = 8.0; m.layers = CAMADA
	_some(o)

## Ele mesmo, em cada humor, como vulto e sem as máscaras da luta: cada um mostra peças que os outros escondem.
func _mestre(h: String) -> void:
	var c: Node3D = load("res://scripts/npc/mask_father.gd").new() if h == "pai" else load("res://scripts/enemy_ai/mask_master_body.gd").new("riso" if h == "vulto" else h); add_child(c); if h == "vulto": c.call("vulto", true)
	c.scale = Vector3.ONE * 0.02; for g: GeometryInstance3D in c.find_children("*", "GeometryInstance3D", true, false): g.layers = CAMADA; g.extra_cull_margin = 8.0
	_some(c, 4)

## As músicas chegam por último e decodificar uma leva uns 200 ms: cada uma é preparada com a tela coberta ou numa cena parada, antes de a luta pedir.
class WarmMusic extends Node:
	var _fila: Array = []
	var _folga := 0.6

	static func quais(usa: Dictionary) -> Array: return [] if Sound._pagina else (["combate", "exploracao", "triste"] + ["chefe", "cacada", "danca", "deserto", "festa", "festa_longe", "mata", "matilha", "noite", "noite_luta", "toca"].filter(func(k: String) -> bool: return usa.has(k))) if OS.has_feature("web") else []
	func _init(fila: Array) -> void: process_mode = Node.PROCESS_MODE_ALWAYS; _fila = fila

	func _process(dt: float) -> void:
		if _fila.is_empty(): queue_free(); return
		var calmo := Game.hud == null or Game.hud.pincel.coberta or Game.cena or Game.menu or get_tree().paused or (Game.combate != null and Game.combate.inimigos.is_empty())
		_folga = _folga - dt if calmo else 0.6
		if _folga > 0.0: return
		_folga = 0.6; var k: String = _fila.pop_front()
		if not ResourceLoader.exists("res://audio/musica/%s.ogg" % k): _fila.append(k); return
		WarmUp._ouve("musica/" + k)
