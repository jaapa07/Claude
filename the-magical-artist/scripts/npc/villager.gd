class_name Villager
extends Node3D
## Um morador da vila. Aqui ficou só a sombra dele, uma alma em cacos, parada no meio de um gesto: a pessoa está presa do outro lado.
## A tinta do Sakray segura os cacos e devolve a voz; o rosto e o nome só voltam quando cai o monstro que os guarda.

const ASPECTO := [[1.0, 1.0], [0.45, 1.0], [0.0, 0.0]]      # sombra e sem_rosto de cada estado
const RECORTE := 0.30                          # o sol na beirada: com a força do Sakray, estourava em riscos brancos na pele clara e nos panos deles
const BEIRA := Color(0.75, 0.85, 1.0, 0.22)
const TRACO := [1.6, 2.2]                      # contorno da pessoa inteira e o da sombra
var papel := ""
var estado := 0                                # 0 sombra, 1 voz, 2 rosto
var alto := 1.2
var lado := -1.0
var modelo: Node3D
var ap: AnimationPlayer
var skel: Skeleton3D
var mats: Array[ShaderMaterial] = []
var corpo_sombra: MeshInstance3D                # faz a sombra dele depois que os cacos se juntam (ShadowKit)
var _passada := 1.0
var _clip := ""
var _olha: Variant = null
var _yaw := 0.0
var _sombra := 1.0
var _vazio := 1.0
var _falando := false
var _t := 0.0
var na_garupa := false                          # vai montado: quem o leva é a Onça

## ---- movimentos (tools/arte/movimentos.py). Os braços do desenho e os que gesticulam moram no mesmo modelo; o osso com tamanho zero esconde o par que não está em uso.
const BRACOS_DO_DESENHO := ["parado", "ouve", "vira", "acorda", "garupa", "garupa_ri"]
const DESENHO_TAMBEM := {"mapeiro": ["anda"]}      # o mapeiro anda lendo o mapa do desenho
const VAIVEM := ["parado", "fala", "feliz", "comemora", "anda", "corre", "ouve", "medo", "triste", "sentado", "le", "aquece"]
const FALAS := ["fala1", "fala2", "fala3"]
const OCIOSO := {"kellan": ["parado2", "le"], "menino": ["parado2", "parado2", "pula", "soca"], "menina": ["parado2", "ajeita", "inclina", "pinta"], "mapeiro": ["parado2", "parado2", "oculos", "coca", "mochila"], "guardiao": ["parado2", "parado2", "bate"]}      # o jeito de cada um quando ninguém pede nada
const OUTRO_NOME := {"feliz": "comemora", "comemora": "feliz"}
const CARAS := ["pisca", "ri", "fala_a", "fala_b", "triste"]
const CARA_DO_GESTO := {"comemora": ["ri", "fala_b"], "pula": ["ri", ""], "triste": ["", "triste"], "medo": ["", "triste"], "susto": ["", "fala_a"], "soca": ["", "fala_a"], "garupa_ri": ["ri", "fala_b"], "ri": ["ri", "fala_b"], "vende": ["", ""], "coca": ["", "triste"], "bate": ["", ""]}
const CORRE := {"kellan": 3.15, "guardiao": 2.0}                 # m/s em que o pé da corrida não escorrega; os outros, 2,94
const RECUO := 0.10                             # m/s dos passinhos de quem está com medo
var _ossos := {}                                # "cruz", "solto" e as caras: nome -> osso
var _cara := ["-", "-"]                         # olhos e boca à mostra
var _troca := -1.0                              # segundos até voltarem os braços do desenho
var _gesto := ""
var _gesto_t := 0.0
var _sentado := false
var _pressa := false
var _recuou := 0.0
var _pisca := 2.0
var _boca_t := 0.0
var _calmo := 5.0
var _ult := ""

func _init(quem: String) -> void:
	papel = quem; name = "morador_" + quem; var base := "res://assets/characters/moradores/%s" % Cast.modelo(quem); modelo = (load(base + ".glb") as PackedScene).instantiate(); add_child(modelo); var cor: Texture2D = load(base + "_cor.png") if ResourceLoader.exists(base + "_cor.png") else null; var caixa := AABB()
	for m in InkMaterials.malhas(modelo):
		m.extra_cull_margin = 1.0; m.lod_bias = 0.6 if PostFx.celular() else 1.0; caixa = m.get_aabb() if caixa.size == Vector3.ZERO else caixa.merge(m.get_aabb())
		for s in m.mesh.get_surface_count():
			var tx := cor
			if tx == null: var o := m.mesh.surface_get_material(s); tx = (o as BaseMaterial3D).albedo_texture if o is BaseMaterial3D else null
			var mt := InkMaterials.toon(tx, TRACO[1]); mt.set_shader_parameter("recorte", RECORTE); mt.set_shader_parameter("rim", BEIRA); m.set_surface_override_material(s, mt); mats.append(mt)
	alto = maxf(caixa.end.y, 0.6); var aps := modelo.find_children("*", "AnimationPlayer", true, false); var sks := modelo.find_children("*", "Skeleton3D", true, false); if not sks.is_empty(): skel = sks[0]
	if not aps.is_empty():
		ap = aps[0]; _passada = PASSO.get(Cast.modelo(quem), 1.0); ap.playback_default_blend_time = 0.25; ap.deterministic = ap.has_animation("anda")      # quem tem pernas: o gesto que não mexe nelas as devolve ao lugar
		for c in ap.get_animation_list(): ap.get_animation(c).loop_mode = Animation.LOOP_LINEAR if c in VAIVEM else Animation.LOOP_NONE
		ap.animation_finished.connect(_acabou)
	if skel:
		for c: String in ["cruz", "solto"] + CARAS.map(func(c: String) -> String: return "r_" + c): var i := skel.find_bone(c); if i >= 0: _ossos[c] = i
	_poe_bracos(true); _poe_cara("", "")
	corpo_sombra = ShadowKit.corpo(modelo, base); _pinta(1.0, 1.0)

func _ready() -> void:
	if estado == 0: _congela()
	else: toca("parado")

func _pinta(sombra: float, vazio: float) -> void:
	_sombra = sombra; _vazio = vazio
	if corpo_sombra: poe_sombra(not na_garupa)
	for m in mats: InkMaterials.ajusta(m, "sombra", sombra); InkMaterials.ajusta(m, "sem_rosto", vazio); _acaba(m, sombra)

## Em cacos, a sombra é a dos cacos; inteiro (e sempre no celular), a do corpo simples.
func poe_sombra(sim: bool) -> void:
	var inteiro := corpo_sombra != null and (_sombra < 0.3 or PostFx.celular()); if corpo_sombra: corpo_sombra.visible = sim and inteiro
	for m in InkMaterials.malhas(modelo): if m != corpo_sombra: m.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON if sim and not inteiro else GeometryInstance3D.SHADOW_CASTING_SETTING_OFF

## A sombra guarda o traço grosso e escuro dela; quem volta ganha contorno fino da cor da peça, como o Sakray.
func _acaba(m: ShaderMaterial, sombra: float) -> void:
	var o := m.next_pass as ShaderMaterial
	if o: o.set_shader_parameter("largura", lerpf(TRACO[0], TRACO[1], sombra)); o.set_shader_parameter("cor_da_peca", 0.5 * (1.0 - sombra))

## Enquanto o Sakray pinta: de 0 (sombra) a 1 (voz).
func cor_de(v: float) -> void: _pinta(lerpf(1.0, ASPECTO[1][0], v), 1.0)

## Enquanto o Sakray devolve o rosto: de 0 (só a voz) a 1 (a pessoa inteira).
func rosto_de(v: float) -> void: _pinta(lerpf(ASPECTO[1][0], 0.0, v), 1.0 - smoothstep(0.10, 1.0, v))

func _congela() -> void:
	if ap and ap.has_animation("acorda"): ap.play("acorda", 0.0); ap.seek(0.0, true); ap.pause(); _clip = ""

func toca(nome: String, fade := 0.25) -> void:
	if ap == null or _clip == nome or not ap.has_animation(nome): return
	_clip = nome; ap.speed_scale = 1.0; ap.play(nome, fade)
	if not nome in BRACOS_DO_DESENHO and not nome in DESENHO_TAMBEM.get(Cast.modelo(papel), []): _troca = -1.0; _poe_bracos(false)
	elif fade <= 0.0 or nome == "acorda" or na_garupa: _troca = -1.0; _poe_bracos(true)
	elif _soltos: _troca = fade                                                                 # os soltos primeiro chegam à pose do desenho

var _soltos := false
func _poe_bracos(desenho: bool) -> void:
	_soltos = not desenho; if not _ossos.has("solto"): return
	skel.set_bone_pose_scale(_ossos.cruz, Vector3.ONE * (1.0 if desenho else 1e-4)); skel.set_bone_pose_scale(_ossos.solto, Vector3.ONE * (1e-4 if desenho else 1.0))

## Olhos ("", "pisca", "ri") e boca ("", "fala_a", "fala_b", "triste").
func _poe_cara(olhos: String, boca: String) -> void:
	if not _ossos.has("r_pisca") or _cara[0] == olhos and _cara[1] == boca: return
	_cara = [olhos, boca]; for c: String in CARAS: skel.set_bone_pose_scale(_ossos["r_" + c], Vector3.ONE * (1.0 if c == olhos or c == boca else 1e-4))

## Um movimento pedido pela história: senta, levanta, aponta, susto, medo, triste, comemora, pinta... `seg`: quanto dura o que se repete. Devolve a duração.
func gesto(nome: String, seg := 0.0, fade := 0.2) -> float:
	if ap == null or estado == 0 or na_garupa: return 0.0
	if not ap.has_animation(nome): nome = OUTRO_NOME.get(nome, "")
	if not ap.has_animation(nome): return 0.0
	if nome == "senta": senta(); return ap.get_animation(nome).length
	if nome == "levanta": return levanta()
	if nome == "parado": _gesto = ""; _volta(); return 0.0
	_sentado = false; _gesto = nome; _recuou = 0.0; _clip = ""; toca(nome, fade); _gesto_t = INF; if nome in VAIVEM: _gesto_t = seg if seg > 0.0 else 2.4
	return _gesto_t if nome in VAIVEM else ap.get_animation(nome).length
func senta() -> void: if not _sentado and estado > 0 and ap and ap.has_animation("senta"): _sentado = true; _gesto = ""; toca("senta", 0.2)
func levanta() -> float:
	if not _sentado: return 0.0
	_sentado = false; _gesto = "levanta"; _gesto_t = INF; toca("levanta", 0.15); return ap.get_animation("levanta").length

func _acabou(nome: StringName) -> void:
	if nome != _clip or na_garupa or nome == &"acorda": return
	_gesto = ""; _volta()

## O que a pessoa faz quando ninguém pede nada: fica sentada, fala (nunca o mesmo gesto duas vezes), escuta ou espera do jeito dela.
func _volta(fade := 0.25) -> void:
	if _sentado: toca("sentado", 0.2)
	elif _falando: _outra_fala(fade)
	else: toca("ouve" if _escuta() and ap and ap.has_animation("ouve") else "parado", maxf(fade, 0.3))
func _outra_fala(fade := 0.22) -> void:
	if ap == null or not ap.has_animation("fala1"): toca("fala", fade); return
	var l := FALAS.filter(func(c: String) -> bool: return c != _ult); _ult = l[randi() % l.size()]; _clip = ""; toca(_ult, fade)
func _escuta() -> bool: return not _falando and Game.hud != null and Game.jogador != null and Game.hud.fala_.aberta() and absf(Game.jogador.global_position.x - global_position.x) < 7.0

## Jogo carregado: aparece do jeito que estava, sem cena.
func poe_estado(n: int) -> void:
	if n <= estado and n > 0: return
	estado = n; _pinta(ASPECTO[n][0], ASPECTO[n][1]); if n > 0 and is_inside_tree(): toca("parado", 0.0)

## Primeiro as fendas começam a fechar; um instante depois os cacos do rosto voam de volta para o lugar.
func _anima(n: int, seg: float) -> void:
	estado = n; var tw := create_tween().set_parallel().set_trans(Tween.TRANS_SINE); tw.tween_method(func(v: float) -> void: _pinta(v, _vazio), _sombra, ASPECTO[n][0], seg); tw.tween_method(func(v: float) -> void: _pinta(_sombra, v), _vazio, ASPECTO[n][1], seg).set_delay(0.3 if _vazio != ASPECTO[n][1] else 0.0); await tw.finished

## A voz volta e a pessoa termina o gesto que deixou no meio.
func volta_voz(seg := 1.0) -> void: await _anima(1, seg); await acorda()
## O rosto volta.
func volta_rosto(seg := 1.8) -> void: await _anima(2, seg)

func acorda() -> void:
	if ap and ap.has_animation("acorda"): _clip = ""; toca("acorda", 0.1); await get_tree().create_timer(ap.get_animation("acorda").length * 0.92, false).timeout
	toca("parado", 0.35)

func fala(v: bool) -> void:
	var antes := _falando; _falando = v
	if estado == 0 or na_garupa or _gesto != "" or _sentado or _passo > 0.0 or v == antes and v: return
	if v: _outra_fala()
	elif not _clip in FALAS: _volta(0.22)                                                       # o gesto de fala começado termina sozinho

func feliz(seg := 2.2) -> void: gesto("comemora", seg, 0.18)
func olha(p: Vector3) -> void: _olha = p
func centro() -> Vector3: return global_position + Vector3(0, alto * 0.6, 0)
func cabeca() -> Vector3: return global_position + Vector3(0, alto * 0.86, 0)

## Quem tem o movimento de andar pisa de verdade; os outros ainda vão balançando o corpo.
const PASSO := {"kellan": 1.12, "menino": 1.13, "menina": 1.13, "mapeiro": 1.04, "guardiao": 0.69}     # m/s em que o pé não escorrega (tools/arte/movimentos.py, passo)
func _balanca(v: float) -> void:
	if ap and ap.has_animation("anda"):
		var qual := "corre" if v > _passada * (1.42 if _clip == "corre" else 1.70) and ap.has_animation("corre") else "anda"; _sentado = false; _gesto = ""
		if _clip != qual: var u := fposmod(ap.current_animation_position / maxf(ap.current_animation_length, 0.01), 1.0) if _clip in ["anda", "corre"] else 0.0; toca(qual, 0.16); ap.seek(u * ap.get_animation(qual).length)      # troca de passo com o mesmo pé no chão
		ap.speed_scale = clampf(v / CORRE.get(Cast.modelo(papel), 2.94), 0.6, 2.0) if qual == "corre" else clampf(v / _passada, 0.9, 2.7); return
	modelo.rotation.z = 0.085 * sin(_passo); modelo.position.y = 0.07 * absf(sin(_passo))
func _para() -> void:
	_vai_x = INF; _pressa = false; _passo = 0.0; modelo.rotation.z = lerpf(modelo.rotation.z, 0.0, 0.2); modelo.position.y = lerpf(modelo.position.y, 0.0, 0.2)
	if _clip == "corre" and not _falando and ap.has_animation("freia"): toca("freia", 0.14)
	elif _clip in ["anda", "corre"]: _volta(0.2)

## Vai com o Sakray, `atras` metros atrás dele (0 = para de seguir). Nas lutas, fica onde está.
var _atras := 0.0
var _passo := 0.0
func segue(atras: float) -> void: _atras = atras
## Anda sozinho até `x`.
var _vai_x := INF
func vai(x: float) -> void: _vai_x = x
## O mesmo, correndo.
func corre(x: float) -> void: _vai_x = x; _pressa = true

func _anda(dt: float) -> void:
	var j := Game.jogador; if j == null or Game.missoes == null: return
	var x := _vai_x if _vai_x != INF else j.global_position.x - _atras * j.lado if _atras > 0.0 and not Game.missoes.em_luta and not Game.cena else global_position.x
	if _vai_x == INF: x = minf(x, maxf(j.global_position.x - 0.9, global_position.x))               # nunca passa na frente: é ele quem conhece o chão
	var d := x - global_position.x; if absf(d) < (0.08 if _vai_x != INF or _passo > 0.0 else 1.0): _para(); return
	var v := clampf(absf(d) * 1.6, 3.2 if _pressa else 1.4, 5.6); _passo += dt * (5.0 + v * 1.7); global_position.x += signf(d) * minf(v * dt, absf(d)); global_position.y = lerpf(global_position.y, Game.nivel.altura(global_position.x), minf(dt * 14.0, 1.0)); lado = signf(d); _olha = null; _balanca(v)

func poe(p: Vector3, l := -1.0) -> void: _para(); global_position = p; lado = l; _yaw = deg_to_rad(38.0) * l; rotation.y = _yaw

func _process(dt: float) -> void:
	_t += dt; if estado > 0: _rosto(dt)
	if _troca >= 0.0: _troca -= dt; if _troca < 0.0: _poe_bracos(true)
	if na_garupa: return
	if estado == 0: return
	if _gesto != "" and _gesto_t != INF: _gesto_t -= dt; if _gesto_t <= 0.0: _gesto = ""; _volta()
	if _clip == "medo" and _recuou < 0.6: _recuou += RECUO * dt; global_position.x -= signf(sin(_yaw)) * RECUO * dt
	_vive(dt)
	if _atras > 0.0 or _vai_x != INF or _passo > 0.0: _anda(dt)
	var quer := deg_to_rad(38.0 if _passo <= 0.0 else 68.0) * lado
	if _olha != null: var d: Vector3 = _olha - global_position; quer = clampf(atan2(d.x, d.z), -1.15, 1.15)
	elif _passo <= 0.0 and Game.jogador and absf(Game.jogador.global_position.x - global_position.x) < 6.0: quer = deg_to_rad(44.0) * signf(Game.jogador.global_position.x - global_position.x)
	if _clip in ["parado", "ouve"] and absf(angle_difference(_yaw, quer)) > 0.6: toca("vira", 0.12)      # quem se vira dá um passo com cada pé
	_yaw = lerp_angle(_yaw, quer, 1.0 - exp(-dt * 4.0)); rotation.y = _yaw

## Parado: escuta quem fala e, de vez em quando, faz uma coisa só sua. Nunca no meio de uma luta.
func _vive(dt: float) -> void:
	if _gesto != "" or _passo > 0.0 or _sentado: return
	if _clip == "parado" and _escuta() and ap.has_animation("ouve"): toca("ouve", 0.35)
	elif _clip == "ouve" and not _escuta(): toca("parado", 0.35)
	if _clip != "parado" or Game.cena or Game.missoes != null and Game.missoes.em_luta: _calmo = maxf(_calmo, 3.0); return
	_calmo -= dt; if _calmo > 0.0: return
	_calmo = randf_range(6.0, 11.0); var l: Array = OCIOSO.get(Cast.modelo(papel), []).filter(func(c: String) -> bool: return c != _ult); if l.is_empty(): return
	_ult = l[randi() % l.size()]; toca(_ult, 0.25)

## Pisca, mexe a boca enquanto as letras aparecem e faz a cara do gesto. Conta por tempo e por quadro: a 5 quadros por segundo a piscada ainda aparece, e só por um quadro.
func _rosto(dt: float) -> void:
	if not _ossos.has("r_pisca"): return
	if _vazio > 0.02: _poe_cara("", ""); return
	var c: Array = CARA_DO_GESTO.get(_clip, ["", ""]); var olhos: String = c[0]; var boca: String = c[1]
	if olhos == "":
		var fechado: bool = _cara[0] == "pisca"; _pisca -= dt
		if _pisca <= 0.0: fechado = not fechado; _pisca = 0.12 if fechado else randf_range(1.8, 5.0) if randf() > 0.18 else 0.16
		if fechado: olhos = "pisca"
	if _falando and Game.hud != null and Game.hud.fala_._escreve:
		_boca_t -= dt; boca = _cara[1]
		if _boca_t <= 0.0: _boca_t = randf_range(0.08, 0.15); boca = ["fala_a", "fala_b", ""].filter(func(q: String) -> bool: return q != _cara[1]).pick_random()
	_poe_cara(olhos, boca)
