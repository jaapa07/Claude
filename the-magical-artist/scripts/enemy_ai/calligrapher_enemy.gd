class_name CalligrapherEnemy
extends InkEnemy
## Skarde, o Berserker Rubro (id "caligrafo"): o guerreiro da tinta da raiva, sem rosto, com pincéis no lugar da cabeça e das mãos. Só existe um.
## Nasce de uma pincelada, anda arrastando as cerdas, urra e investe de longe, risca o chão de lado a lado ou de cima para baixo, e onde o pincel bate fica uma poça que arde (rage_pool.gd).
## Vencido, cai de joelhos, o azul sobe por ele e sobra uma poça que ajuda.

const TOM := {"borda": Color("dc1f12"), "veio": Color("8a1008"), "plano": Color("5a0d14"), "cor": Color("c41a10")}
const RAIVA := [Color("4a0a0a"), Color("e4301a")]
const PASSO := 1.05                            # m/s do movimento "anda": o pé no chão recua nesta velocidade
const CORRE := 3.6                            # m/s do movimento "corre"
const URRO := 1.05                             # segundos de aviso antes da investida
const DE_LADO := 64.0                          # graus: vira quase de perfil, mas deixa ver a espiral do peito
const RISCA := 0.78                            # segundos da pincelada que o desenha
const PONTA := Vector3(0, -0.23, 0)            # do último osso das cerdas até a ponta
var espera_cena := false                       # a história (ou um teste) manda nele
var ap: AnimationPlayer
var skel: Skeleton3D
var _bateu := false
var _pos := false                              # a poça deste golpe já caiu
var _folego := 0.8
var _seq := 0
var _peso := 0.0                               # o que já levou desde o último tranco
var _riscos: Array[InkTrail] = []              # o que as cerdas deixam no chão (esquerda, direita)
var _fita: InkTrail                            # o ar que o golpe pinta
var _rasto: Array[Vector3] = []
var _marcou := {}
var _sobe := 0.0                               # quanto o chão sobe por metro, onde ele pisa
var _de_onde := Vector3.ZERO                    # de onde partiu a investida

func _corpo() -> void:
	modelo = (load("res://assets/creatures/caligrafo.glb") as PackedScene).instantiate(); add_child(modelo); modelo.scale = Vector3.ONE * escala; firme = 0.25; _some = 0.0
	for m in InkMaterials.malhas(modelo):
		m.extra_cull_margin = 3.0; var mt := ShaderMaterial.new(); mt.shader = preload("res://assets/creatures/raiva/corpo.gdshader"); mt.set_shader_parameter("tex", load("res://assets/creatures/caligrafo_cor.png")); var o := ShaderMaterial.new(); o.shader = preload("res://assets/creatures/raiva/contorno.gdshader"); mt.next_pass = o; m.material_override = mt; mats.append(mt)
	ShadowKit.bicho(modelo, "res://assets/creatures/caligrafo", mats[-1])
	ap = modelo.find_children("*", "AnimationPlayer", true, false)[0]; skel = modelo.find_children("*", "Skeleton3D", true, false)[0]; ap.playback_default_blend_time = 0.2
	for n in ap.get_animation_list(): ap.get_animation(n).loop_mode = Animation.LOOP_LINEAR if n in ["parado", "anda", "corre"] else Animation.LOOP_NONE
	for k in 2: _riscos.append(_tinta_no_chao())
	_fita = InkTrail.new(); _cor_da_fita(_fita); _fita.vida = 0.80; _fita.max_pontos = 60; _fita.entra = 0.35; add_child(_fita); param("alto", 3.12 * escala); param("solto", 0.018); alvejavel = false

func cores(_c: Dictionary) -> void: for k: String in TOM: param(k, TOM[k])
func tinta() -> Array: return RAIVA
func _cor_da_fita(f: InkTrail) -> void: var c: Color = TOM.borda; f._cores(c.darkened(0.18), c, c.lerp(Color("ff8a6a"), 0.5), 1.0, 0.60)
func _tinta_no_chao() -> InkTrail: var f := InkTrail.new(); _cor_da_fita(f); f.vida = 1.9; f.max_pontos = 60; f.entra = 0.4; add_child(f); return f

## Pontos das cerdas: 0 = virola, 1 = ponta.
func cerda(l: String, u := 1.0) -> Vector3:
	var a := skel.global_transform * skel.get_bone_global_pose(skel.find_bone("cerda_%s_0" % l)).origin; var b := skel.global_transform * (skel.get_bone_global_pose(skel.find_bone("cerda_%s_2" % l)) * PONTA); return a.lerp(b, u)
func pe(l: String) -> Vector3: return skel.global_transform * (skel.get_bone_global_pose(skel.find_bone("pe_" + l)) * Vector3(0, -0.13, 0.15))
func frente() -> Vector3: return Vector3(sin(yaw), 0, cos(yaw))
func toca(nome: String, fade := 0.2, vel_ := 1.0) -> void: ap.play(nome, fade); ap.seek(0.0, false); ap.speed_scale = vel_
func faz(e: String) -> void: muda(e)           # para cenas e testes

func _entra(e: String) -> void:
	_bateu = false; _pos = false; _marcou = {}; _rasto.clear()
	match e:
		"nasce": toca("nasce", 0.0); ap.pause(); param("risca", 0.0); param("volume", 0.0)
		"espera": toca("parado", 0.3); _folego = randf_range(0.45, 0.95); alvejavel = true; param("energia", 1.0)
		"anda": toca("anda", 0.25, ficha.velocidade / PASSO)
		"investida": toca("urra", 0.14); Sound.toca("ruge", -3.0, 0.62); vel = Vector3.ZERO
		"golpe": toca("golpe", 0.14); Sound.toca("puxa_ar", -7.0, 0.7)
		"cima": toca("cima", 0.14); Sound.toca("puxa_ar", -5.0, 0.55)
		"dano": toca("dano", 0.05); param("energia", 0.6)
		"tonto": toca("tonto", 0.08); param("energia", 0.4)

func vira_para(p: Vector3, dt: float, rap := 8.0) -> void:
	var d := p - global_position; if absf(d.x) > 0.05: lado = signf(d.x)
	var a := deg_to_rad(DE_LADO) * lado if not (estado in ["anda", "investida"]) or estado == "investida" and t < URRO - 0.3 else atan2(d.x, d.z); yaw = lerp_angle(yaw, a, 1.0 - exp(-dt * rap)); rotation.y = yaw

func _ia(dt: float) -> void:
	var d := ate_jogador(); var l := Vector2(d.x, d.z).length(); global_position.y = chao()
	if not (estado in ["golpe", "cima", "dano", "tonto", "investida"]) or estado == "investida" and t < URRO + 0.15 or estado == "golpe" and t < 0.35 or estado == "cima" and t < 0.6:
		if not espera_cena or estado != "anda": vira_para(alvo_pos(), dt, 5.0 if estado != "anda" else 4.0)
	match estado:
		"espera":
			vel = vel.move_toward(Vector3.ZERO, dt * 9.0)
			if espera_cena or Game.cena: return
			if t > _folego: _seq += 1; muda("investida" if l > 4.2 and _seq % 2 == 1 else "anda" if l > 2.1 else "cima" if _seq % 3 == 0 else "golpe")
		"anda":                                                                                # vai para onde está virado, na velocidade do passo: o pé não escorrega
			vel = frente() * ficha.velocidade * escala; _arrasta()
			if espera_cena: return
			if l < 2.0: muda("cima" if randf() < 0.35 else "golpe")
			elif t > 5.0: muda("espera")
		"investida":                                                                           # escolhe a direção e vai reto: quem pula ou esquiva o deixa passar
			param("energia", 1.0 + 2.4 * smoothstep(0.1, 0.5, t))
			if t < URRO: vel = Vector3.ZERO
			else:
				if not _marcou.has("corre"): _marcou.corre = true; _de_onde = global_position; toca("corre", 0.12); Sound.toca("sopro", -4.0, 0.7)
				vel = frente() * CORRE * escala; _arrasta(); if fmod(t, 0.32) < dt: Game.cam.treme(0.12); Sound.toca("passo_golem", -10.0, 1.3)
				if not _bateu:
					var r := Game.combate.golpe_em(centro() + frente() * 0.55 * escala, 0.70 * escala, ficha.dano * 1.2, global_position); if r != "longe": _bateu = true; Game.cam.treme(0.5)
					if r == "aparou": muda("tonto"); return
				if global_position.distance_to(_de_onde) > 6.5 or _bateu and t > URRO + 0.5 or arena.x > -1e8 and (global_position.x < arena.x + raio + 0.1 or global_position.x > arena.y - raio - 0.1): vel *= 0.3; muda("espera")
		"golpe":
			vel = vel.move_toward(Vector3.ZERO, dt * 12.0); param("energia", 1.0 + 2.0 * smoothstep(0.15, 0.55, t) * (1.0 - smoothstep(0.80, 1.05, t)))
			if t > 0.56 and t < 0.92: _pinta("R"); _fere("R", 0.60, 0.88, ficha.dano)
			if t > 0.86 and not _pos: _pos = true; _deixa_poca()
			if estado == "golpe" and t > 1.68: muda("espera")
		"cima":
			vel = vel.move_toward(Vector3.ZERO, dt * 12.0); param("energia", 1.0 + 2.6 * smoothstep(0.2, 0.85, t) * (1.0 - smoothstep(1.05, 1.5, t)))
			if t > 0.86 and t < 1.10: _pinta("R"); _fere("R", 0.92, 1.08, ficha.dano * 1.6, 0.85)
			if t > 1.02 and not _pos:
				_pos = true; var p := (cerda("L", 0.8) + cerda("R", 0.8)) * 0.5; p.y = Game.nivel.altura(p.x); Game.cam.treme(0.85); Game.congela(0.07); Sound.toca("pancada", -1.0, 0.9); Sound.toca("pincelada", 0.0, 0.6); var fx := Game.combate.fx; fx.respingo(p + Vector3(0, 0.15, 0), Vector3.UP, 6.5, 26, RAIVA, 0.12, 0.8); RagePool.onda(p, 3.2, 0.6, 0.15); poca(p, Vector2(3.1, 2.3), -yaw)
			if estado == "cima" and t > 2.18: muda("espera")
		"dano":
			vel = vel.move_toward(Vector3.ZERO, dt * 7.0); if t > 0.78: muda("espera")
		"tonto":
			vel = vel.move_toward(Vector3.ZERO, dt * 7.0); if t > 2.38: muda("espera")

## Deixa uma poça no chão. Devolve ela, para quem quiser mandar nela.
func poca(p: Vector3, tam: Vector2, giro := 0.0) -> RagePool: return RagePool.nova(get_parent(), p, tam, giro)

func _arrasta() -> void:
	for k in 2:
		var p := cerda("LR"[k], 0.92); var y := Game.nivel.altura(p.x); if p.y - y < 0.22: _riscos[k].ponto(Vector3(p.x, y + 0.025, p.z), 0.30, 0.8, frente().cross(Vector3.UP))

func _pinta(l: String) -> void:
	var a := cerda(l, 0.1); var b := cerda(l); _fita.ponto(a.lerp(b, 0.62), a.distance_to(b) * 1.15, 1.0, (b - a).normalized()); _rasto.append(b)
	if not _marcou.has("som"): _marcou.som = true; Sound.toca("pincelada", -1.0, 0.72)
	if Game.combate.fx and randf() < 0.35: Game.combate.fx.respingo(b, frente(), 3.0, 4, RAIVA, 0.07, 0.5)

## O golpe acerta onde as cerdas estão, não um círculo na frente dele.
func _fere(l: String, de: float, ate: float, dano_: float, r_ := 0.62) -> void:
	if _bateu or t < de or t > ate: return
	for u: float in [0.35, 0.9]:
		var r := Game.combate.golpe_em(cerda(l, u) + Vector3(0, 0.1, 0), r_ * escala, dano_, global_position); if r != "longe": _bateu = true
		if r == "aparou": muda("tonto"); return
		if _bateu: return

func _deixa_poca() -> void:
	var q := _rasto.filter(func(p: Vector3) -> bool: return p.y - Game.nivel.altura(p.x) < 0.75); if q.size() < 2: q = _rasto
	if q.size() < 2: return
	var a: Vector3 = q[0]; var b: Vector3 = q[-1]; var m := Vector3.ZERO; for p: Vector3 in q: m += p / q.size()
	poca(m, Vector2(clampf(a.distance_to(b) + 0.9, 2.2, 3.4), 1.45), -atan2(b.z - a.z, b.x - a.x)); Game.combate.fx.respingo(Vector3(m.x, Game.nivel.altura(m.x) + 0.1, m.z), Vector3.UP, 4.2, 18, RAIVA, 0.10, 0.7)

func _apanhou(dano_: float) -> void:
	_peso += dano_; if _peso > 38.0 and estado in ["espera", "anda", "dano"] or _peso > 70.0 and not (estado in ["nasce", "tonto", "investida"]): _peso = 0.0; muda("dano")

func _desfaz() -> void: toca("morre", 0.08); alvejavel = false; param("flash", 0.0); param("energia", 0.5); Sound.toca("desfaz", -2.0, 0.7); Game.combate.fx.respingo(centro(), Vector3.UP, 5.0, 20, RAIVA, 0.11, 0.7)

## Num declive o corpo continua em pé, mas cada pedaço dele sobe ou desce com o chão que tem embaixo: os pés e as cerdas não afundam.
func _inclina(dt: float) -> void:
	var x := global_position.x; var m := clampf((Game.nivel.altura(x + 0.4) - Game.nivel.altura(x - 0.4)) / 0.8, -0.5, 0.5); _sobe = lerpf(_sobe, m, 1.0 - exp(-dt * 12.0)) if t > 0.05 or estado != "nasce" else m
	modelo.basis = Basis(Vector3(1, _sobe * cos(rotation.y), 0), Vector3.UP, Vector3(0, _sobe * sin(rotation.y), 1)) * Basis.from_scale(Vector3.ONE * escala); param("ladeira", _sobe)

func _process(dt: float) -> void:
	_vive(dt); global_position.y = chao(); param("pivo", global_position)
	if not is_zero_approx(_sobe) or absf(Game.nivel.altura(global_position.x + 0.4) - Game.nivel.altura(global_position.x - 0.4)) > 0.004: _inclina(dt)

func _vive(dt: float) -> void:
	if _morto: _acaba(dt); return
	if estado != "nasce": super._process(dt); return
	t += dt; global_position.y = chao(); lado = signf(alvo_pos().x - global_position.x) if Game.jogador and not espera_cena else lado; yaw = deg_to_rad(DE_LADO) * lado; rotation.y = yaw; var q := t - nasce_t
	if q < 0.0: return
	if not _marcou.has("a"): _marcou.a = true; Sound.toca("pincelada", 0.0, 0.62); Game.combate.fx.respingo(global_position + Vector3(0, 2.9, 0), Vector3.DOWN, 3.0, 12, RAIVA, 0.08, 0.6)
	param("risca", clampf(q / RISCA, 0.0, 1.0)); param("volume", smoothstep(RISCA + 0.02, RISCA + 0.36, q)); if q > 0.0 and not ap.is_playing(): ap.play()
	if q > 1.28 and not _bateu: _bateu = true; Game.cam.treme(0.5); Sound.toca("passo_golem", -3.0, 1.1); RagePool.onda(global_position, 2.4, 0.5, 0.12); Game.combate.fx.respingo(global_position, Vector3.UP, 4.5, 20, RAIVA, 0.10, 0.7, 0.5)
	if q > 2.08: muda("espera")

## Joelhos no chão, o azul sobe, e o que era raiva vira uma poça que ajuda.
func _acaba(dt: float) -> void:
	t += dt; vel = vel.move_toward(Vector3.ZERO, dt * 8.0); global_position += vel * dt; global_position.y = chao(); param("azul", clampf((t - 0.95) / 0.85, 0.0, 1.0)); param("derrete", clampf((t - 1.65) / 0.80, 0.0, 1.0)); param("energia", 0.5 + smoothstep(1.0, 1.7, t))
	if t > 0.95 and not _marcou.has("azul"): _marcou.azul = true; Sound.toca("escorre", -3.0)
	if t > 1.75 and not _pos: _pos = true; RagePool.nova(get_parent(), global_position + Vector3(0, 0, 0.05), Vector2(3.0, 1.9), 0.0, true)
	if t > 2.35: Game.combate.fx.respingo(global_position + Vector3(0, 0.1, 0), Vector3.UP, 3.4, 16, InkFx.AZUL, 0.12, 0.6); queue_free()
