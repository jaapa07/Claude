class_name SculptorBoss
extends BigBoss
## Chefe do capítulo 26, o Escultor. Não usa as mãos: o cajado de cinzel e o martelo voam ao lado dele, movidos pelo olhar. É um martelo que para o tempo: três batidas, e na terceira só o Sakray se mexe (scripts/world/still_time.gd).
## Com o tempo andando, a casca de gelo segura quase tudo. No instante parado, cada golpe vira uma marca, e todas acontecem de uma vez quando o tempo volta.
## Este arquivo não conhece a sala, os amigos nem a história: quem os junta é scripts/story/sculptor_fight.gd. Assim ele luta em qualquer lugar.
## Também é ator nas cenas: SculptorBoss.atriz(...).

signal bateu(n: int)                           # cada batida do martelo (1, 2, 3)
signal parou(instante: StillTime)
signal tempo_voltou(dano: float)
const LEMBRA := [1.0, 0.66, 0.33]
const GUARDADO := 3.2                          # o golpe dado no instante parado chega inteiro, e por dentro da casca
const TETO := 0.11                             # e um instante só nunca tira mais do que isto da vida dele
const CASCA := 0.30                            # quanto do golpe passa pela casca com o tempo andando
const GELO := [Color("ffffff"), Color("cfeaff"), Color("7fc4f4")]
## Sem o modelo dele ainda, o corpo é o do Monge, com estes movimentos no lugar. Some sozinho quando assets/creatures/escultor.glb chegar.
const PROVISORIO := {"guarda": "parado", "arma": "palma", "batida1": "pisa", "batida2": "pisa", "batida3": "pisa", "guarda_martelo": "parado", "estoca": "palma", "talho": "palma", "crava": "pisa", "lasca": "palma", "tonto": "quebra", "ajoelha": "quebra", "devolve": "parado", "fios": "parado", "puxado": "dano"}
const DURA := {"arma": 0.9, "batida1": 0.8, "batida2": 0.8, "batida3": 1.3, "estoca": 1.5, "talho": 1.8, "crava": 2.0, "lasca": 1.6, "ajoelha": 2.2, "puxado": 1.9, "tonto": 2.4}
static var recomeco := 1.0                     # caiu lutando: ele volta da fase em que estava
var ator := false
var espinho := Vector3.INF                     # o chão que vai rasgar quando o tempo voltar
var _batidas := 0
var _sem_martelo := 0.0
var _emprestado := false
var _aviso_chao: Node3D

static func atriz(pai: Node, p: Vector3, l := -1.0, clip := "parado") -> SculptorBoss:
	var e := SculptorBoss.new(); e.tipo = "escultor"; e.ator = true; e.hostil = false; e.segura = true; pai.add_child(e); e.global_position = p; e.lado = l; e.estado = "cena"; e._some = 0.0; e.param("some", 0.0); e.toca(clip, 0.0); e.yaw = deg_to_rad(50.0) * l; e.rotation.y = e.yaw; return e

func _corpo() -> void:
	_emprestado = not ResourceLoader.exists("res://assets/creatures/escultor.glb")
	if _emprestado: BigBoss.fichas()[tipo]["modelo"] = "res://assets/creatures/monge"
	super()
	for m in InkMaterials.malhas(modelo):       # modelo pintado pelo autor: luz macia em tudo, para a sombra dura não apagar o bordado. A cabeça tem folha própria e a marca do pó (param "po", de 0 a 1)
		var mt := m.get_surface_override_material(0) as ShaderMaterial; if not mt or _emprestado: continue
		mt.shader = load("res://assets/creatures/escultor_rosto.gdshader")
		if String(m.name).begins_with("cabeca"): mt.set_shader_parameter("tex", load("res://assets/creatures/escultor_rosto.png")); mt.set_shader_parameter("tex_po", load("res://assets/creatures/escultor_po.png"))
		else: mt.set_shader_parameter("acende", 1.0)
func _ready() -> void:
	super(); if ator: return
	vida = vida_max * recomeco; while fase + 1 < d.fases.size() and vida <= vida_max * float(d.fases[fase + 1].ate): fase += 1
func cores(_c: Dictionary) -> void: super(HOSTIL)
func toca(n: String, fade := 0.2, v := 1.0) -> void:
	if ap.has_animation(n): super(n, fade, v); return
	var q: String = PROVISORIO.get(n, "parado"); super(q, fade, v * (ap.get_animation(q).length / float(DURA[n]) if DURA.has(n) else 1.0))
func tinta() -> Array: return GELO
func mao_do_martelo() -> Vector3: var i := skel.find_bone("martelo"); return osso("martelo") if i >= 0 else osso("hand_R")

func exposto() -> bool: return super()
func recebe(dano: float, dir: Vector3, forca: float) -> void:
	if _somando: dano = minf(dano * GUARDADO, maxf(vida_max * TETO - _soma, 0.0)); _soma += dano
	else: dano *= 1.0 if exposto() else CASCA
	super(dano, dir, forca)
	if not exposto() and not _somando and vivo(): Game.combate.fx.respingo(centro() + Vector3(-dir.x * 0.5, 0.2, 0.5), -dir + Vector3(0, 0.5, 0.2), 3.0, 5, GELO, 0.09, 0.4)
var _somando := false
var _soma := 0.0

func _entra(e: String) -> void:
	super(e)
	match e:
		"golpe":
			_batidas = 0; if _g.que == "martelo": vel = Vector3.ZERO; Sound.toca("cinzel", -2.0, 0.7)
			elif _g.has("ponto"): _risca_chao(float(_g.de) / _pr())
		"parou": toca("batida3", 0.0); golpe = ""; vel = Vector3.ZERO
		"larga": toca("guarda_martelo", 0.25)
		"tonto": _tira_aviso()

## O anel de tinta no chão mostra onde o cajado vai bater e se fecha na hora do golpe (uma malha só, sem partícula).
func _risca_chao(seg: float) -> void:
	var r := _k(float(_g.raio)); var tm := TorusMesh.new(); tm.inner_radius = r - 0.08; tm.outer_radius = r; tm.rings = 32; tm.ring_segments = 4; var a := MeshInstance3D.new(); a.mesh = tm; a.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; var mt := StandardMaterial3D.new(); mt.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; mt.albedo_color = Color("1f6bff"); a.material_override = mt
	Game.combate.add_child(a); var c := _onde(); c.y = chao() + 0.04; a.global_position = c; a.scale = Vector3(0.35, 0.2, 0.35); var tw := a.create_tween(); tw.tween_property(a, "scale", Vector3(1.0, 0.2, 0.8), seg).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_OUT); tw.tween_property(a, "scale", Vector3(0.05, 0.1, 0.05), 0.12); tw.tween_callback(a.queue_free)

func _ia(dt: float) -> void:
	_sem_martelo += dt; if _sem_martelo > float(d.cada) and estado in ["espera", "anda"]: _sem_martelo = 0.0; quer = "martelo"                 # o tempo para de tempos em tempos, nunca por sorteio só
	match estado:
		"parou": vel = Vector3.ZERO; return                                                 # no instante parado ele nem processa; isto é só o quadro da volta
		"larga": vel = Vector3.ZERO; if t > 0.9: muda("espera")
	var antes := fase; super(dt); if fase != antes: recomeco = LEMBRA[fase]
	global_position.z = move_toward(global_position.z, -1.5 if Game.jogador and absf(Game.jogador.global_position.x - global_position.x) < 1.9 else float(d.fundo), dt * 2.4)

func _golpeia(dt: float) -> void:
	if _g.que == "martelo": _martela(); return
	super(dt); if estado != "golpe": return
	var u := t * _pr(); if u < float(_g.de): param("energia", 1.0 + 2.4 * smoothstep(0.0, float(_g.de) * 0.7, u))                  # o brilho do aviso fica aceso até o golpe sair
	if _g.que != "lasca": return
	if u >= float(_g.de) and _feito == 0:
		_feito = 1; var n: int = 3 + fase; var o := osso("cajado") if skel.find_bone("cajado") >= 0 else centro(); o.y += 0.4; o = o.lerp(centro() + Vector3(lado * 0.9, 0.5, 0), 0.5); o.z = 0.2; var a := alvo_centro()
		for i in n: IceShard.lanca(o, o + (a - o).normalized().rotated(Vector3(0, 0, 1), (i - (n - 1) * 0.5) * 0.20), ficha.dano * float(_g.dano), 9.0 + fase, self)
		Sound.toca("racha_mascara", -4.0, 1.5); Game.combate.fx.respingo(o, Vector3(lado, 0.2, 0), 5.0, 14, GELO, 0.12)

# ---------------------------------------------------------------- as três batidas
func _martela() -> void:
	var q := [["arma", 0.0, 9.0], ["batida1", 0.9, 1.3], ["batida2", 1.7, 2.1], ["batida3", 2.5, 3.31]]; var u := t * _pr(); param("energia", 1.0 + 0.9 * u)
	for k in range(1, 4):
		if _batidas == k - 1 and u >= float(q[k][1]) and not _marcou.has(q[k][0]): _marcou[q[k][0]] = true; toca(q[k][0], 0.08, _pr())
		if _batidas == k - 1 and u >= float(q[k][2]): _batidas = k; _batida(k); if k == 3: _para_o_tempo(); return

static func toc(p: Vector3, k: int, db := 0.0) -> void:                                      # o som e o anel de uma batida (as missões usam de longe)
	Sound.toca("cinzel" if k < 3 else "pesado", db, 0.8 + 0.12 * k if k < 3 else 0.8); Sound.toca("laje", db - 3.0, 1.0 + 0.1 * k)
	Game.hud.palavras.diz(["toc", "toc", "TOC"][k - 1], p + Vector3(0, 0.5, 0), Color("cfeaff") if k < 3 else Color("ffe08a"), 54 + 12 * k)
func _batida(k: int) -> void:
	var o := mao_do_martelo(); o.z = 0.3; toc(o + Vector3(0, 1.0, 0), k); Game.cam.treme(0.25 + 0.2 * k); Game.combate.fx.onda(Vector3(global_position.x, chao() + 0.05, 0.2), 1.6 + k * 1.2, Color("9fd8ff"), 0.5, 0.16); Game.combate.fx.respingo(o, Vector3.UP, 4.0, 9, GELO, 0.10, 0.5); bateu.emit(k)

func _para_o_tempo() -> void:
	var a := Game.jogador.centro(); var lim := Vector2(arena.x + 1.0, arena.y - 1.0); var n: int = [3, 4, 5][fase]; var seg: float = d.parado[fase]; var s := signf(global_position.x - a.x); if s == 0.0: s = 1.0
	for i in n:                                                                            # lascas a meio caminho dele: quem ficar onde estava leva todas
		var ang := lerpf(0.35, PI - 0.35, i / float(n - 1)); var p := a + Vector3(cos(ang) * 3.1, sin(ang) * 1.9 + 0.1, 0.0); p.x = clampf(p.x, lim.x - 0.8, lim.y + 0.8); IceShard.lanca(p, a, ficha.dano * 0.8, 10.0, self)
	if fase > 0: espinho = Vector3(global_position.x, chao(), 0.2); _aviso_chao = Aviso.new(float(d.espinho)); Game.combate.add_child(_aviso_chao); _aviso_chao.global_position = espinho + Vector3(0, 0.05, 0)
	muda("parou"); modelo_para(); _sem_martelo = 0.0; var i := StillTime.para(seg); i.voltou.connect(_voltou); _somando = true; _soma = 0.0; parou.emit(i)
func modelo_para() -> void: if ap.current_animation != "": ap.seek(minf(0.81 if not _emprestado else ap.current_animation_length * 0.62, ap.current_animation_length), true)
func _tira_aviso() -> void:
	espinho = Vector3.INF; if is_instance_valid(_aviso_chao): _aviso_chao.queue_free()

func _voltou(dano: float, _n: int) -> void:
	_somando = false; if not vivo(): _tira_aviso(); return
	if espinho != Vector3.INF:
		var r := float(d.espinho); Sound.toca("racha_mascara", 1.0, 0.7); Game.cam.treme(0.8); Game.combate.fx.onda(espinho, r * 1.2, Color("cfeaff"), 0.5, 0.2); if is_instance_valid(_aviso_chao): (_aviso_chao as Aviso).rasga()
		var j := Game.jogador; if absf(j.global_position.x - espinho.x) < r and j.global_position.y < espinho.y + 1.1: j.recebe(ficha.dano * 1.3, espinho)
		espinho = Vector3.INF; _aviso_chao = null
	tempo_voltou.emit(dano); recomeco = LEMBRA[fase] if vida < vida_max * LEMBRA[fase] else recomeco
	if dano > vida_max * float(d.cai_com): _cai(float(d.tonto)); Game.combate.fx.respingo(centro(), Vector3.UP, 6.0, 26, GELO, 0.16, 0.8)
	else: muda("larga")
func derruba_agora(seg := 2.8) -> void: if vivo() and estado not in ["tonto", "parou"]: _cai(seg)

## O círculo de espinhos de gelo que nasce em volta dele enquanto o tempo está parado.
class Aviso extends Node3D:
	var r := 2.4
	var _l: Array[MeshInstance3D] = []
	func _init(raio: float) -> void: r = raio
	func _ready() -> void:
		var tm := TorusMesh.new(); tm.inner_radius = r - 0.07; tm.outer_radius = r; tm.rings = 40; tm.ring_segments = 5; var a := MeshInstance3D.new(); a.mesh = tm; a.scale.y = 0.2; var mt := StandardMaterial3D.new(); mt.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; mt.albedo_color = Color("ff4a7a"); a.material_override = mt; a.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; add_child(a); var g := Workshop.gelo()
		for i in 7:
			var m := MeshInstance3D.new(); m.mesh = WorldKit.malha("ge_cristais"); m.material_override = g; m.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; add_child(m); m.position = Vector3(lerpf(-r + 0.3, r - 0.3, i / 6.0), -0.12, -0.5 if i % 2 == 0 else 0.45); m.rotation.y = i * 1.3; m.scale = Vector3.ONE * 0.18; _l.append(m)
	func rasga() -> void:
		var tw := create_tween().set_parallel(); for m in _l: tw.tween_property(m, "scale", Vector3(0.9, 1.5, 0.9), 0.10)
		await get_tree().create_timer(0.55, false).timeout; var t2 := create_tween().set_parallel(); for m in _l: t2.tween_property(m, "scale", Vector3.ONE * 0.01, 0.25)
		await t2.finished; queue_free()

## Espinhos de gelo que correm pelo chão: pule.
func _passa_ondas(dt: float) -> void:
	for i in range(_ondas.size() - 1, -1, -1):
		var o: Dictionary = _ondas[i]; o.t += dt; if o.t < 0.09: continue
		o.t = 0.0; o.n += 1; o.x += float(o.s) * 0.85; var p := Vector3(o.x, 0, 0.3); p.y = Game.nivel.altura(p.x)
		if o.n > int(o.get("ate", 9)) or p.x < arena.x or p.x > arena.y: _ondas.remove_at(i); continue
		Game.combate.fx.respingo(p, Vector3(float(o.s) * 0.3, 1, 0), 5.0, 6, GELO, 0.15, 0.45, 0.2); var m := MeshInstance3D.new(); m.mesh = WorldKit.malha("ge_cristais"); m.material_override = _gelo_mat(); m.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; Game.combate.add_child(m); m.global_position = p - Vector3(0, 0.1, 0); m.rotation.y = randf() * TAU; m.scale = Vector3.ONE * 0.1; var tw := m.create_tween(); tw.tween_property(m, "scale", Vector3(0.45, 0.65, 0.45), 0.07); tw.tween_property(m, "scale", Vector3.ONE * 0.02, 0.35).set_delay(0.12); tw.tween_callback(m.queue_free)
		if Game.jogador.is_on_floor() and absf(Game.jogador.global_position.x - p.x) < 0.6: Game.jogador.recebe(ficha.dano * 0.6, p - Vector3(float(o.s), 0, 0))
static var _gm: ShaderMaterial
func _gelo_mat() -> ShaderMaterial:
	if _gm == null: _gm = Workshop.gelo()
	return _gm

func _vencido() -> void: recomeco = 1.0; _tira_aviso(); super(); param("some", 0.0); toca("ajoelha", 0.3)
func _exit_tree() -> void: _tira_aviso()
func _process(dt: float) -> void:
	if not ator: super(dt); return
	t += dt; global_position += vel * dt; global_position.y = chao(); param("pivo", global_position); rotation.y = lerp_angle(rotation.y, yaw, 1.0 - exp(-dt * 5.0))
