extends InkEnemy
## Sincelo (id "sincelo"): o guerreiro de tinta do reino do gelo, dentro de uma casca que o frio fez. Sem rosto: uma fresta roxa debaixo do chapéu.
## Com a casca, os golpes escorregam (35% do dano). Ela derrete em pouco mais de um segundo perto de uma fogueira, racha com três golpes fortes e estoura quando a lança é aparada.
## Sem casca ele apanha de verdade e anda encolhido. Longe do fogo, e sem ninguém batendo, o gelo cresce de novo.
## A lança estoca longe, varre em volta e, de longe, entra no chão: os pingentes sobem onde o aviso apareceu.

const CORPO := {"borda": Color("4f8cf0"), "veio": Color("9a5cff"), "plano": Color("182a6e"), "cor": Color("3a78e0")}
const GELO := [Color("eaf7ff"), Color("9fd4f4"), Color("5aa8e6")]
const PASSO := 1.05                            # m/s do movimento "anda"
const DE_LADO := 56.0
const FUNDO := 2.1                             # de onde ele sobe ao nascer
const PONTA := 1.16                            # da mão até o bico da lança
const ABAFA := 0.35                            # quanto do golpe passa pela casca
const GOLPES := 3                              # golpes fortes que a casca aguenta
const DERRETE := 1.2                           # segundos perto do fogo
const CRESCE := 9.0                            # segundos no frio até a casca voltar
var espera_cena := false
var ap: AnimationPlayer
var skel: Skeleton3D
var casca: MeshInstance3D
var inteira := true
var _mat_casca: ShaderMaterial
var _rachas := 0
var _calor := 0.0
var _frio := 0.0
var _quieto := 0.0
var _bateu := false
var _marcou := {}
var _folego := 0.6
var _seq := 0
var _duro := 0.0
var _pinga := 0.0
var _fita: InkTrail
var _alvos: Array[Vector3] = []

func _corpo() -> void:
	modelo = (load("res://assets/creatures/sincelo.glb") as PackedScene).instantiate(); add_child(modelo); modelo.scale = Vector3.ONE * escala; firme = 0.40; _some = 0.0
	for m in InkMaterials.malhas(modelo):
		m.extra_cull_margin = 3.0
		if m.name == "casca": casca = m; _mat_casca = gelo(); m.material_override = _mat_casca; m.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		else: var mt := _material(); m.material_override = mt; mats.append(mt)
	if ResourceLoader.exists("res://assets/creatures/sincelo_sombra.glb"): ShadowKit.bicho(modelo, "res://assets/creatures/sincelo", mats[-1])
	ap = modelo.find_children("*", "AnimationPlayer", true, false)[0]; skel = modelo.find_children("*", "Skeleton3D", true, false)[0]; ap.playback_default_blend_time = 0.18
	for n in ap.get_animation_list(): ap.get_animation(n).loop_mode = Animation.LOOP_LINEAR if n in ["parado", "anda", "nu"] else Animation.LOOP_NONE
	_fita = InkTrail.new(); var c := Color("6fb4f4"); _fita._cores(c.darkened(0.45), c, Color("eaf7ff"), 1.0, 0.6); _fita.vida = 0.34; _fita.max_pontos = 40; _fita.entra = 0.3; add_child(_fita); param("alto", 2.2 * escala); param("solto", 0.02); alvejavel = false

func _material() -> ShaderMaterial:
	var mt := ShaderMaterial.new(); mt.shader = load("res://assets/creatures/raiva/corpo.gdshader"); mt.set_shader_parameter("tex", load("res://assets/creatures/sincelo_cor.png")); var o := ShaderMaterial.new(); o.shader = load("res://assets/creatures/raiva/contorno.gdshader"); mt.next_pass = o
	for k: String in CORPO: InkMaterials.ajusta(mt, k, CORPO[k])
	return mt
static func gelo() -> ShaderMaterial: var m := ShaderMaterial.new(); m.shader = load("res://assets/environments/gelo/casca.gdshader"); return m

func cores(_c: Dictionary) -> void: for k: String in CORPO: param(k, CORPO[k])
func toca(nome: String, fade := 0.18, vel_ := 1.0) -> void: ap.play(nome, fade); ap.seek(0.0, false); ap.speed_scale = vel_
func faz(e: String) -> void: muda(e)
func tinta() -> Array: return GELO if inteira else InkFx.SOMBRA
func frente() -> Vector3: return Vector3(sin(yaw), 0, cos(yaw))
## Pontos da lança: 0 = a mão, 1 = a ponta.
func lanca(u := 1.0) -> Vector3: return skel.global_transform * (skel.get_bone_global_pose(skel.find_bone("arma")) * Vector3(0, PONTA * u, 0))
func no_calor() -> bool: return Game.nivel != null and Game.nivel.gelo != null and Game.nivel.gelo.no_calor(global_position)

func _entra(e: String) -> void:
	_bateu = false; _marcou = {}
	match e:
		"nasce": toca("nasce", 0.0); ap.pause()
		"espera": toca("parado" if inteira else "nu", 0.28); _folego = randf_range(0.35, 0.7) if inteira else randf_range(0.7, 1.1); alvejavel = true
		"anda": toca("anda", 0.22, _pressa() / PASSO)
		"estocada": toca("estocada", 0.12); Sound.toca("puxa_ar", -9.0, 1.15)
		"varre": toca("varre", 0.12); Sound.toca("puxa_ar", -8.0, 0.95)
		"crava": toca("crava", 0.14); Sound.toca("puxa_ar", -7.0, 0.8)
		"dano": toca("dano", 0.05)
		"quebra": toca("quebra", 0.06)
		"refaz": toca("refaz", 0.2); Sound.toca("seca", -6.0, 1.6)

func _pressa() -> float: return ficha.velocidade * (1.0 if inteira else 0.72)
func vira_para(p: Vector3, dt: float, rap := 8.0) -> void:
	var d := p - global_position; if absf(d.x) > 0.05: lado = signf(d.x)
	yaw = lerp_angle(yaw, atan2(d.x, d.z) if estado == "anda" else deg_to_rad(DE_LADO) * lado, 1.0 - exp(-dt * rap)); rotation.y = yaw

func _ia(dt: float) -> void:
	_duro -= dt; _quieto += dt; var d := ate_jogador(); var l := Vector2(d.x, d.z).length(); global_position.y = chao(); _casca(dt)
	if estado in ["espera", "anda"] or estado in ["estocada", "varre", "crava"] and t < 0.40: if not (espera_cena and estado == "anda"): vira_para(alvo_pos(), dt, 5.0)
	match estado:
		"espera":
			vel = vel.move_toward(Vector3.ZERO, dt * 9.0); if espera_cena or Game.cena or t < _folego: return
			_seq += 1; muda("crava" if l > 3.4 and inteira and _seq % 2 == 0 else "anda" if l > 2.6 else "varre" if l < 1.6 or _seq % 3 == 0 else "estocada")
		"anda":
			vel = frente() * _pressa() * escala; if espera_cena: return
			if l < 2.5: muda("varre" if randf() < 0.3 else "estocada")
			elif t > 4.0: muda("espera")
		"estocada":                                                                        # recua, mostra a ponta e entra com um passo
			vel = vel.move_toward(frente() * 2.3 if t > 0.48 and t < 0.72 and l > 1.2 else Vector3.ZERO, dt * 22.0); _golpeia(0.66, 0.80, ficha.dano, [0.5, 0.75, 1.0], 0.32); if estado == "estocada" and t > 1.5: muda("espera")
		"varre": vel = vel.move_toward(Vector3.ZERO, dt * 12.0); _golpeia(0.68, 0.92, ficha.dano * 1.05, [0.5, 0.75, 0.95], 0.42); if estado == "varre" and t > 1.75: muda("espera")
		"crava": vel = vel.move_toward(Vector3.ZERO, dt * 12.0); _pingentes(); if t > 2.0: muda("espera")
		"dano": vel = vel.move_toward(Vector3.ZERO, dt * 7.0); if t > 0.65: muda("espera")
		"quebra": vel = vel.move_toward(Vector3.ZERO, dt * 5.0); if t > 1.5: muda("espera")
		"refaz":
			vel = vel.move_toward(Vector3.ZERO, dt * 9.0); var k := clampf(t / 1.3, 0.0, 1.0); _mostra(k); if randf() < dt * 20.0: Game.combate.fx.respingo(centro() + Vector3(randf_range(-0.5, 0.5), randf_range(-0.8, 0.5), 0.3), Vector3.UP, 0.8, 2, GELO, 0.06, 0.6)
			if t > 1.5: inteira = true; _rachas = 0; _calor = 0.0; _mostra(1.0); Sound.toca("junta", -6.0, 1.4); muda("espera")

# ---------------------------------------------------------------- a casca
func _casca(dt: float) -> void:
	var quente := no_calor()
	if inteira:
		_calor = clampf(_calor + (dt / DERRETE if quente else -dt * 0.6), 0.0, 1.0); _mat_casca.set_shader_parameter("derrete", _calor)
		if quente: _pinga -= dt; if _pinga <= 0.0: _pinga = 0.09; Game.combate.fx.respingo(centro() + Vector3(randf_range(-0.5, 0.5), randf_range(-0.2, 0.7), 0.3), Vector3.DOWN, 1.0, 2, GELO, 0.06, 0.6)
		if _calor >= 1.0 and estado != "nasce": quebra_casca(true)
	else:
		_frio = 0.0 if quente else _frio + dt; if _frio > CRESCE and _quieto > 1.6 and estado in ["espera", "anda"] and not espera_cena: muda("refaz")
func _mostra(k: float) -> void: casca.visible = k > 0.01; _mat_casca.set_shader_parameter("cresce", k); if k >= 1.0: _mat_casca.set_shader_parameter("derrete", 0.0); _mat_casca.set_shader_parameter("racha", 0.0)
## A casca vai embora: derretida ou em pedaços.
func quebra_casca(derretida := false) -> void:
	if not inteira: return
	inteira = false; _frio = 0.0; casca.visible = false; var fx := Game.combate.fx; var o := centro(); Sound.toca("racha_mascara", -1.0, 1.3); Game.cam.treme(0.35); fx.onda(global_position, 2.0, Color("bfe6ff"), 0.5, 0.12)
	for k in 5: fx.respingo(o + Vector3(randf_range(-0.4, 0.4), -0.8 + 0.4 * k, 0.2), Vector3(randf_range(-1, 1), 0.8 if not derretida else -0.2, 0.4), 4.2 if not derretida else 1.6, 9, GELO, 0.15, 0.8)
	if estado != "nasce": muda("quebra")

func recebe(dano: float, dir: Vector3, forca: float) -> void:
	if inteira and estado != "nasce":
		_quieto = 0.0; if dano >= vida_max * 0.06: _rachas += 1; _mat_casca.set_shader_parameter("racha", float(_rachas) / GOLPES); Sound.toca("bloqueio", -7.0, 1.5)
		if _rachas >= GOLPES:
			super.recebe(dano * 0.7, dir, forca); if vivo(): quebra_casca()
		else: super.recebe(dano * ABAFA, dir, forca * 0.5)
		return
	super.recebe(dano, dir, forca)
func _apanhou(dano_: float) -> void: _quieto = 0.0; if not inteira and estado in ["espera", "anda", "refaz"] and dano_ > vida_max * 0.08 and _duro <= 0.0: _duro = 2.6; casca.visible = false; _frio = 0.0; muda("dano")
func derruba(_seg := 1.1) -> void:
	if estado == "nasce": return
	if inteira:
		_rachas += 1; _mat_casca.set_shader_parameter("racha", float(_rachas) / GOLPES); if _rachas >= GOLPES: quebra_casca()
	elif _duro <= 0.0: _duro = 2.6; muda("dano")

# ---------------------------------------------------------------- os golpes
func _golpeia(de: float, ate: float, dano_: float, pontos: Array, r_: float) -> void:
	if t < de - 0.06 or t > ate + 0.08: return
	var a := lanca(0.70); var b := lanca(1.0); _fita.ponto(a.lerp(b, 0.5), a.distance_to(b) * 1.1, 1.0, (b - a).normalized())
	if not _marcou.has("som"): _marcou.som = true; Sound.toca("pincelada", -5.0, 1.15)
	if _bateu or t < de or t > ate: return
	for u: float in pontos:
		var r := Game.combate.golpe_em(lanca(u), r_ * escala, dano_, global_position)
		if r == "aparou":
			_bateu = true; if not inteira: muda("dano"); return
			quebra_casca(); return
		if r != "longe": _bateu = true; return

## Crava a lança: três marcas aparecem no chão, a do meio embaixo dele, e 0,75 s depois o gelo sobe.
func _pingentes() -> void:
	var fx := Game.combate.fx
	if t > 0.55 and not _marcou.has("crava"):
		_marcou.crava = true; Sound.toca("pancada", -6.0, 1.4); Game.cam.treme(0.2); var p := alvo_pos(); _alvos.clear()
		for k in 3: var x := clampf(p.x + (k - 1) * 1.15, arena.x + 0.4, arena.y - 0.4) if not is_inf(arena.x) else p.x + (k - 1) * 1.15; var q := Vector3(x, Game.nivel.altura(x), p.z); _alvos.append(q); fx.onda(q, 0.62, Color("9fe0ff"), 0.75, 0.10)
	if t > 1.30 and not _marcou.has("sobe"):
		_marcou.sobe = true; Sound.toca("racha_mascara", -4.0, 1.7)
		for q in _alvos: _estaca(q); Game.combate.golpe_em(q + Vector3(0, 0.5, 0), 0.52, ficha.dano * 0.8, global_position)
static func _estaca(q: Vector3) -> void:
	var m := WorldKit.peca("ge_cristais"); m.set_surface_override_material(0, WorldKit.nevado("ge_cristais")); Game.nivel.add_child(m); m.global_position = q; m.rotation.y = randf() * TAU; m.scale = Vector3(0.7, 0.05, 0.7); m.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; Game.combate.fx.respingo(q, Vector3.UP, 3.4, 8, GELO, 0.10, 0.7)
	var tw := m.create_tween(); tw.tween_property(m, "scale", Vector3(0.7, 0.85, 0.7), 0.10).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT); tw.tween_interval(0.55); tw.tween_property(m, "scale", Vector3(0.5, 0.02, 0.5), 0.35); tw.tween_callback(m.queue_free)

func _process(dt: float) -> void:
	param("pivo", Vector3(global_position.x, chao(), global_position.z)); if _morto: _acaba(dt); return
	if estado != "nasce": super._process(dt); return
	t += dt; lado = signf(alvo_pos().x - global_position.x) if Game.jogador and not espera_cena else lado; yaw = deg_to_rad(DE_LADO) * lado; rotation.y = yaw; var q := t - nasce_t; global_position.y = chao() - FUNDO * escala * (1.0 - smoothstep(0.35, 0.85, q)); if q < 0.0: return
	if not ap.is_playing(): ap.play()
	if q > 0.05 and not _marcou.has("avisa"): _marcou.avisa = true; Sound.toca("racha_mascara", -9.0, 1.9); Game.combate.fx.onda(Vector3(global_position.x, chao(), global_position.z), 1.1, Color("bfe6ff"), 0.5, 0.10)      # o gelo estala antes de ele sair
	if q > 0.35 and not _marcou.has("sai"): _marcou.sai = true; param("some", 0.0); Sound.toca("pancada", -6.0, 1.3); Game.cam.treme(0.25); for k in 3: Game.combate.fx.respingo(Vector3(global_position.x + 0.4 * (k - 1), chao(), global_position.z), Vector3.UP, 4.2, 11, GELO, 0.13, 0.8, 0.5)
	if q > 1.35: muda("espera")

func _desfaz() -> void: toca("morre", 0.08); alvejavel = false; param("flash", 0.0); casca.visible = false; Sound.toca("desfaz", -2.0, 1.1); Game.combate.fx.respingo(centro(), Vector3.UP, 4.5, 16, GELO, 0.12, 0.7)
func _acaba(dt: float) -> void:
	t += dt; vel = vel.move_toward(Vector3.ZERO, dt * 8.0); global_position += vel * dt; global_position.y = chao(); param("azul", clampf((t - 0.85) / 0.6, 0.0, 1.0)); param("derrete", clampf((t - 1.4) / 0.7, 0.0, 1.0))
	if t > 0.85 and not _marcou.has("azul"): _marcou.azul = true; Sound.toca("escorre", -4.0)
	if t > 2.05: Game.combate.fx.respingo(global_position + Vector3(0, 0.1, 0), Vector3.UP, 3.2, 14, InkFx.AZUL, 0.11, 0.6); queue_free()
