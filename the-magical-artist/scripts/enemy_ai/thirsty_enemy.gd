extends InkEnemy
## Sedento (id "sedento"): guerreiro de tinta do Deserto dos Papiros, enfaixado em páginas de nomes riscados. Sem rosto.
## O chapéu dele carrega a própria sombra. Com chapéu, ou debaixo de uma sombra, ele é perigoso; sem chapéu no sol, ele seca: anda encolhido, apanha mais e racha.
## O chapéu voa com um golpe que levanta, com uma aparada ou depois de apanhar bastante. Ele vai buscar o chapéu, e só ataca de novo na sombra.
## O cálamo estoca longe e varre em volta. Na sombra ele também crava o bico no chão e bebe a tinta: é a hora de bater.

const CORPO := {"borda": Color("6a2ad8"), "veio": Color("7a3cf0"), "plano": Color("2a1470"), "cor": Color("6426d8")}
const PASSO := 1.15                            # m/s do movimento "anda"
const DE_LADO := 58.0
const FUNDO := 1.20                            # quanto ele fica enterrado antes de sair: só o chapéu aparece
const BICO := 1.86
const TOMBO := 0.30                            # quanto da vida ele precisa perder para o chapéu voar (em fração: a vida dele cresce com o capítulo)
var espera_cena := false                       # a história (ou um teste) manda nele
var ap: AnimationPlayer
var skel: Skeleton3D
var chapeu := true
var solto: MeshInstance3D                      # o chapéu no chão
var _vchapeu := Vector3.ZERO
var _tchapeu := 0.0
var _peso := 0.0
var _bateu := false
var _folego := 0.6
var _seq := 0
var _duro := 0.0                               # depois de cambalear, segundos em que ele aguenta firme: ninguém o prende batendo sem parar
var _seca := 0.0                               # 0 molhado, 1 seco de rachar
var _marcou := {}
var _fita: InkTrail

func _corpo() -> void:
	modelo = (load("res://assets/creatures/sedento.glb") as PackedScene).instantiate(); add_child(modelo); modelo.scale = Vector3.ONE * escala; firme = 0.45; _some = 0.0
	for m in InkMaterials.malhas(modelo):
		m.extra_cull_margin = 3.0; var mt := _material(); m.material_override = mt; mats.append(mt)
	if ResourceLoader.exists("res://assets/creatures/sedento_sombra.glb"): ShadowKit.bicho(modelo, "res://assets/creatures/sedento", mats[-1])
	ap = modelo.find_children("*", "AnimationPlayer", true, false)[0]; skel = modelo.find_children("*", "Skeleton3D", true, false)[0]; ap.playback_default_blend_time = 0.18
	for n in ap.get_animation_list(): ap.get_animation(n).loop_mode = Animation.LOOP_LINEAR if n in ["parado", "anda", "seca"] else Animation.LOOP_NONE
	_fita = InkTrail.new(); var c: Color = CORPO.borda; _fita._cores(c.darkened(0.45), c, c.lerp(Color("d8b8ff"), 0.5), 1.0, 0.6); _fita.vida = 0.38; _fita.max_pontos = 40; _fita.entra = 0.3; add_child(_fita); param("alto", 2.4 * escala); param("solto", 0.02); alvejavel = false

func _material() -> ShaderMaterial:
	var mt := ShaderMaterial.new(); mt.shader = load("res://assets/creatures/raiva/corpo.gdshader"); mt.set_shader_parameter("tex", load("res://assets/creatures/sedento_cor.png")); var o := ShaderMaterial.new(); o.shader = load("res://assets/creatures/raiva/contorno.gdshader"); mt.next_pass = o
	for k: String in CORPO: InkMaterials.ajusta(mt, k, CORPO[k])
	return mt

func cores(_c: Dictionary) -> void: for k: String in CORPO: param(k, CORPO[k])
func toca(nome: String, fade := 0.18, vel_ := 1.0) -> void: ap.play(nome, fade); ap.seek(0.0, false); ap.speed_scale = vel_
func faz(e: String) -> void: muda(e)
func frente() -> Vector3: return Vector3(sin(yaw), 0, cos(yaw))
## Pontos da lança: 0 = a mão de trás, 1 = a ponta do bico.
func lanca(u := 1.0) -> Vector3: return skel.global_transform * (skel.get_bone_global_pose(skel.find_bone("arma")) * Vector3(0, -BICO * u, 0))
func _deserto() -> Node3D: return Game.nivel.deserto if Game.nivel else null
func na_sombra() -> bool: var d := _deserto(); return chapeu or d == null or d.na_sombra(global_position)

func _entra(e: String) -> void:
	_bateu = false; _marcou = {}
	match e:
		"nasce": toca("nasce", 0.0); ap.pause(); _lanca_a_vista(0.0001)
		"espera": toca("parado", 0.28); _folego = randf_range(0.25, 0.55); alvejavel = true
		"anda": toca("anda", 0.22, ficha.velocidade / PASSO)
		"estocada": toca("estocada", 0.12); Sound.toca("puxa_ar", -9.0, 0.9)
		"varre": toca("varre", 0.12); Sound.toca("puxa_ar", -8.0, 0.75)
		"bebe": toca("bebe", 0.12)
		"dano": toca("dano", 0.05)
		"seca": toca("seca", 0.16)

func vira_para(p: Vector3, dt: float, rap := 8.0) -> void:
	var d := p - global_position; if absf(d.x) > 0.05: lado = signf(d.x)
	yaw = lerp_angle(yaw, atan2(d.x, d.z) if estado in ["anda", "seca"] else deg_to_rad(DE_LADO) * lado, 1.0 - exp(-dt * rap)); rotation.y = yaw

func _ia(dt: float) -> void:
	_duro -= dt; var d := ate_jogador(); var l := Vector2(d.x, d.z).length(); var bom := na_sombra(); global_position.y = chao()
	_seca = move_toward(_seca, 0.0 if bom else 1.0, dt * (1.4 if bom else 0.6)); param("energia", lerpf(1.0, 0.12, _seca)); param("plano", (CORPO.plano as Color).lerp(Color("8a7a5c"), _seca * 0.85)); param("borda", (CORPO.borda as Color).lerp(Color("b79c74"), _seca * 0.7))
	if estado in ["espera", "anda"] or estado in ["estocada", "varre"] and t < 0.45: if not (espera_cena and estado == "anda"): vira_para(alvo_pos(), dt, 5.0)
	if not bom and estado in ["espera", "anda", "dano"] and (estado != "dano" or t > 0.5): muda("seca"); return
	match estado:
		"espera":
			vel = vel.move_toward(Vector3.ZERO, dt * 9.0); if espera_cena or Game.cena or t < _folego: return
			_seq += 1; muda("anda" if l > 2.5 else "bebe" if _seq % 4 == 0 else "varre" if l < 1.7 or _seq % 3 == 0 else "estocada")
		"anda":
			vel = frente() * ficha.velocidade * escala; if espera_cena: return
			if l < 2.6: muda("varre" if randf() < 0.35 else "estocada")
			elif t > 5.0: muda("espera")
		"estocada":                                                                        # recua, mostra o bico e entra com um passo comprido
			vel = vel.move_toward(frente() * 2.6 if t > 0.40 and t < 0.66 and l > 1.2 else Vector3.ZERO, dt * 22.0); _golpeia(0.60, 0.76, ficha.dano, [0.55, 0.8, 1.0], 0.34); if estado != "estocada": return
			if t > 1.2 and not _bateu and _seq % 2 == 0 and l < 2.6: muda("varre")                # errou de perto: emenda a varrida, com o mesmo aviso comprido
			elif t > 1.45: muda("espera")
		"varre":
			vel = vel.move_toward(Vector3.ZERO, dt * 12.0); _golpeia(0.66, 0.92, ficha.dano * 1.1, [0.5, 0.75, 0.95], 0.45); if estado == "varre" and t > 1.75: muda("espera")
		"bebe":                                                                            # bebe da sombra: a vida volta aos poucos, e ele fica parado
			vel = vel.move_toward(Vector3.ZERO, dt * 12.0)
			if t > 0.55 and not _marcou.has("crava"): _marcou.crava = true; Sound.toca("pancada", -8.0, 1.3); Game.cam.treme(0.18); var p := lanca(); Game.combate.golpe_em(Vector3(p.x, chao() + 0.5, p.z), 0.6, ficha.dano * 0.7, global_position); Game.combate.fx.mancha(Vector3(p.x, chao(), p.z), 1.7, InkFx.SOMBRA, 2.2)
			if t > 0.6 and t < 1.9: vida = minf(vida + vida_max * 0.10 * dt, vida_max); param("energia", 1.6 + 0.9 * sin(t * 9.0))
			if t > 2.5: muda("espera")
		"dano": vel = vel.move_toward(Vector3.ZERO, dt * 7.0); if t > 0.75: muda("espera")
		"seca":                                                                            # larga tudo e vai atrás do chapéu, ou da sombra mais perto
			if bom and _seca < 0.25: muda("espera"); return
			var q := _abrigo(); vira_para(q, dt, 5.0); var f := q - global_position; f.y = 0.0; vel = vel.move_toward(f.normalized() * 0.75 if f.length() > 0.35 and t > 1.0 and not espera_cena else Vector3.ZERO, dt * 4.0)
			if randf() < dt * 5.0: Game.combate.fx.respingo(centro() + Vector3(randf_range(-0.3, 0.3), 0.4, 0.1), Vector3.UP, 1.2, 2, InkFx.SOMBRA, 0.05, 0.8, 0.4)
			if is_instance_valid(solto) and _tchapeu > 1.2 and f.length() < 0.55 and not espera_cena: _veste()

func _abrigo() -> Vector3:
	if is_instance_valid(solto): return solto.global_position
	var m := alvo_pos(); var melhor := INF; for s: Dictionary in _deserto().sombras: var x := clampf(global_position.x, s.a + 0.5, lerpf(s.a, s.b, s.k) - 0.5); if s.k > 0.9 and absf(x - global_position.x) < melhor: melhor = absf(x - global_position.x); m = Vector3(x, 0, 0)
	return m

## O golpe acerta onde a lança está.
func _golpeia(de: float, ate: float, dano_: float, pontos: Array, r_: float) -> void:
	if t < de - 0.06 or t > ate + 0.08: return
	var a := lanca(0.72); var b := lanca(1.0); _fita.ponto(a.lerp(b, 0.5), a.distance_to(b) * 1.1, 1.0, (b - a).normalized())
	if not _marcou.has("som"): _marcou.som = true; Sound.toca("pincelada", -5.0, 0.95)
	if _bateu or t < de or t > ate: return
	for u: float in pontos:
		var r := Game.combate.golpe_em(lanca(u), r_ * escala, dano_, global_position)
		if r == "aparou": _bateu = true; derruba_chapeu(-lado); muda("seca" if not na_sombra() else "dano"); return
		if r != "longe": _bateu = true; return

func _apanhou(dano_: float) -> void:
	if not na_sombra(): vida -= dano_ * 0.35                                              # seco, ele racha
	_peso += dano_
	if _peso > TOMBO * vida_max and chapeu and estado != "nasce": _perde_chapeu(signf(global_position.x - Game.jogador.global_position.x))
	elif estado in ["espera", "anda", "bebe"] and dano_ > vida_max * 0.09 and _duro <= 0.0: _duro = 3.2; muda("dano")      # só um golpe pesado o faz cambalear
## O bote do Lobo vale muito, mas ele segura o chapéu no primeiro: só voa se já apanhou.
func derruba(_seg := 1.1) -> void:
	if not chapeu or estado == "nasce": return
	_peso += vida_max * 0.18
	if _peso > TOMBO * vida_max: _perde_chapeu(lado)
	elif _duro <= 0.0 and estado not in ["estocada", "varre"]: _duro = 3.2; muda("dano")
func _perde_chapeu(para: float) -> void:
	_peso = 0.0; derruba_chapeu(para)
	if estado not in ["estocada", "varre"]: muda("dano")                                   # o golpe já anunciado ele termina

func _lanca_a_vista(k: float) -> void: skel.set_bone_pose_scale(skel.find_bone("arma"), Vector3.ONE * k)      # enterrado, só o chapéu aparece
func _osso_chapeu(k: float) -> void: skel.set_bone_pose_scale(skel.find_bone("chapeu"), Vector3.ONE * k)
func derruba_chapeu(para := 1.0) -> void:
	if not chapeu: return
	var o := (skel.global_transform * skel.get_bone_global_pose(skel.find_bone("chapeu"))).origin; chapeu = false; _osso_chapeu(0.0001); _tchapeu = 0.0; Sound.toca("sopro", -4.0, 1.3)
	if not is_instance_valid(solto): var cena := (load("res://assets/creatures/sedento_chapeu.glb") as PackedScene).instantiate(); var m: MeshInstance3D = InkMaterials.malhas(cena)[0]; m.get_parent().remove_child(m); m.owner = null; cena.free(); solto = m; m.material_override = _material(); m.top_level = true; add_child(solto)
	solto.visible = true; solto.global_transform = Transform3D(Basis.from_scale(Vector3.ONE * escala), o); _vchapeu = Vector3(para * randf_range(2.4, 3.2), 4.6, randf_range(-0.5, 0.7))
func _veste() -> void: chapeu = true; _osso_chapeu(1.0); solto.visible = false; solto.queue_free(); solto = null; _peso = 0.0; muda("espera")

func _voa(dt: float) -> void:
	_tchapeu += dt; if _vchapeu == Vector3.ZERO: return
	var y := Game.nivel.altura(solto.global_position.x) + 0.10 * escala; _vchapeu.y -= 9.0 * dt; solto.global_position += _vchapeu * dt; solto.rotate_object_local(Vector3.UP, dt * 9.0); solto.rotation.x = 0.35 * sin(_tchapeu * 6.0) * exp(-_tchapeu)
	if solto.global_position.y < y and _vchapeu.y < 0.0: solto.global_position.y = y; solto.rotation.x = 0.0; solto.rotation.z = 0.12; _vchapeu = Vector3.ZERO; Sound.toca("passo_golem", -14.0, 1.8)
	InkMaterials.ajusta(solto.material_override, "pivo", solto.global_position - Vector3(0, 0.3, 0))

func _process(dt: float) -> void:
	if is_instance_valid(solto): _voa(dt)
	param("pivo", Vector3(global_position.x, chao(), global_position.z)); if _morto: _acaba(dt); return
	if estado != "nasce": super._process(dt); return
	t += dt; lado = signf(alvo_pos().x - global_position.x) if Game.jogador and not espera_cena else lado; yaw = deg_to_rad(DE_LADO) * lado; rotation.y = yaw; var q := t - nasce_t; global_position.y = chao() - FUNDO * escala * (1.0 - smoothstep(0.55, 0.98, q)); if q < 0.0: return
	if not _marcou.has("lanca") and q > 0.45: _marcou.lanca = true; _lanca_a_vista(1.0)
	if not ap.is_playing(): ap.play()
	if q > 0.05 and q < 0.55: modelo.position.x = 0.03 * sin(q * 60.0) * q                # o chapéu treme na areia: é o aviso
	if q > 0.55 and not _marcou.has("sai"): _marcou.sai = true; modelo.position.x = 0.0; Sound.toca("escorre", -2.0, 0.8); Game.cam.treme(0.25); for k in 3: Game.combate.fx.respingo(Vector3(global_position.x + 0.4 * (k - 1), chao(), global_position.z), Vector3.UP, 4.5, 12, [Color("c99a5e"), Color("f0d6a4")], 0.13, 0.8, 0.5)
	if q > 1.88: muda("espera")

func _desfaz() -> void: toca("morre", 0.08); alvejavel = false; param("flash", 0.0); Sound.toca("desfaz", -2.0, 0.9); Game.combate.fx.respingo(centro(), Vector3.UP, 4.5, 16, InkFx.SOMBRA, 0.11, 0.7)
## De joelhos, o azul sobe e ele escorre: as páginas voltam a ser papel.
func _acaba(dt: float) -> void:
	t += dt; vel = vel.move_toward(Vector3.ZERO, dt * 8.0); global_position += vel * dt; global_position.y = chao(); param("azul", clampf((t - 0.95) / 0.7, 0.0, 1.0)); param("derrete", clampf((t - 1.6) / 0.7, 0.0, 1.0)); if is_instance_valid(solto): solto.scale = Vector3.ONE * maxf(1.0 - maxf(t - 1.5, 0.0), 0.01)
	if t > 0.95 and not _marcou.has("azul"): _marcou.azul = true; Sound.toca("escorre", -4.0)
	if t > 2.25: Game.combate.fx.respingo(global_position + Vector3(0, 0.1, 0), Vector3.UP, 3.2, 14, InkFx.AZUL, 0.11, 0.6); queue_free()
