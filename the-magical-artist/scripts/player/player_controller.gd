class_name PlayerController
extends CharacterBody3D
## Sakray sob o controle do jogador: corre, pula, esquiva, apanha, defende e comanda a arma com a mente.

signal feriu
signal caiu
signal por_um_fio(de: Vector3)                 # esquivou bem na hora do golpe

enum {LIVRE, ESQUIVA, DANO, CENA, VENCIDO}
const CORRE := 5.4
const FUNDO := 3.4
const PULO := 8.4
const SOBE := 20.0
const DESCE := 31.0
const FAIXA := Vector2(-2.7, 2.5)              # profundidade por onde se anda
const PARADO := 48.0                           # graus que ele vira para o lado quando está parado: daí ainda se vê o rosto

var corpo := HeroBody.new()
var arma := MindWeapon.new()
var pincel := BrushStrike.new()                # o que ele tem antes da primeira arma
var ag: Node3D:                                # com o que ele bate agora
	get: return arco if arco and arco.ativo and arma.parada() else arma if arma.arma else pincel
var arco: Node3D                               # o da página Arco Ilustrado (scripts/combat/ink_bow.gd), feito na primeira vez
var retoque := Retouch.new()                   # segurar o livro: a tinta fecha as feridas
var tinta: InkResource
var estado := LIVRE
var lado := 1.0
var vida := 100.0
var brilho := 0.0                              # 0 a 100: o Portal das Luzes
var aura := 3.2                                # raio da cor em volta dele
var faixa := FAIXA
var limite := Vector2(-INF, INF)               # paredes invisíveis da arena
var especial: LightArsenal
var _tw_esp: Tween
var inv := 0.0
var _coyote := 0.0
var _fila_pulo := 0.0
var _t := 0.0
var _esq := Vector3.ZERO
var _pausa_esq := 0.0
var _caindo := 0.0
var _pouso := 0.0
var _correu := 0.0                               # há quanto tempo corre de verdade
var _quieto := 0.0                               # há quanto tempo está parado, sem nada para fazer
var _mania := 0
var _seguro := Vector3.ZERO
var _t_seguro := 0.0
var _vai: Variant = null                       # destino de uma cena
var _vai_vel := 1.6
var _yaw := 1.2
var _pisca := 0.0
var olha_para: Variant = null                  # ângulo fixo durante cenas
var _perfeita := false                         # esta esquiva já foi comemorada
var vulto: InkGhost                            # a silhueta que fica para trás
var _pinga := 0.0
var _sai := 0.0                                # quanto um corpo grande o empurra neste passo

func _ready() -> void:
	collision_layer = 2
	collision_mask = 1
	floor_snap_length = 0.35
	floor_max_angle = deg_to_rad(52)
	var c := CollisionShape3D.new(); var s := CapsuleShape3D.new(); s.radius = 0.27; s.height = 1.45; c.shape = s; c.position.y = 0.725; add_child(c)
	add_child(corpo); add_child(preload("res://scripts/player/port_step.gd").new())
	corpo.base("loco", 0.01)
	arma.dono = self
	add_child(arma); pincel.dono = self; add_child(pincel)
	vulto = InkGhost.new(); add_child(vulto); retoque.dono = self; add_child(retoque)
	tinta = InkResource.new(Game.dados.tinta_max)
	vida = Game.dados.vida_max
	Game.jogador = self

func o_arco() -> Node3D:
	if arco == null: arco = load("res://scripts/combat/ink_bow.gd").new(); arco.dono = self; add_child(arco)
	return arco

func centro() -> Vector3: return global_position + Vector3(0, 0.85, 0)
func livre() -> bool: return estado == LIVRE and not Game.cena and not Game.menu

## Põe o Sakray em um lugar, sem rastro do caminho.
func aparece(p: Vector3, l := 1.0) -> void:
	global_position = p; velocity = Vector3.ZERO; lado = l; _seguro = p; _yaw = deg_to_rad(PARADO) * l; corpo.rotation.y = _yaw
	reset_physics_interpolation(); corpo.reinicia_molas(); arma.reinicia(); pincel.reinicia(); if arco: arco.reinicia()

# ---------------------------------------------------------------- cenas
func entra_em_cena() -> void:
	if arco: arco.solta()
	estado = CENA; Game.cena = true; arma.solta(); pincel.solta(); corpo.solta_gesto(); corpo.mix.alvo_corpo = 0.0

func sai_da_cena() -> void:
	estado = LIVRE; Game.cena = false; _vai = null; olha_para = null; corpo.olhar = Vector3.INF; corpo.solta_gesto(); corpo.mix.alvo_corpo = 0.0; corpo.alvo_pena = 0.0; corpo.alvo_livro = 0.0; corpo.rosto("normal"); corpo.base("loco", 0.2)

## Anda sozinho até um ponto (cenas). Termina mesmo se algo travar o caminho.
func vai_para(p: Vector3, vel := 1.6) -> void:
	_vai = p; _vai_vel = vel; corpo.base("loco", 0.2); olha_para = null; var t := 0.0
	var max_t := Vector2(p.x - global_position.x, p.z - global_position.z).length() / vel + 1.2
	while _vai != null and t < max_t: await get_tree().physics_frame; t += get_physics_process_delta_time()
	_vai = null

## Quem está dentro do corpo de um chefe é posto para fora aos poucos. A esquiva atravessa.
func afasta(p: Vector3, r: float, alto: float) -> void:
	var d := global_position.x - p.x
	if estado == ESQUIVA or estado == CENA or absf(d) > r or absf(global_position.z - p.z) > r or global_position.y > p.y + alto * 0.7 or p.y > global_position.y + 0.8: return
	_sai = (signf(d) if absf(d) > 0.05 else -lado) * minf((r - absf(d)) * 0.25 + 0.01, 0.12)

func vira(p: Vector3) -> void:
	var d := p - global_position; olha_para = atan2(d.x, d.z)
	if absf(d.x) > 0.1: lado = signf(d.x)

# ---------------------------------------------------------------- física
func _physics_process(dt: float) -> void:
	_t += dt; inv = maxf(inv - dt, 0.0); _pausa_esq = maxf(_pausa_esq - dt, 0.0); _fila_pulo = maxf(_fila_pulo - dt, 0.0); _pouso = maxf(_pouso - dt, 0.0)
	var chao := is_on_floor(); _coyote = 0.11 if chao else maxf(_coyote - dt, 0.0)
	var quer := Vector2.ZERO; var vmax := CORRE
	if _vai != null:
		var d: Vector3 = _vai - global_position; d.y = 0.0
		if d.length() < 0.08: _vai = null
		else: quer = Vector2(d.x, d.z).normalized() * minf(d.length() * 4.0, 1.0); vmax = _vai_vel
	elif livre():
		quer = Game.direcao()
		if Input.is_action_just_pressed("pular"): _fila_pulo = 0.13
		if Input.is_action_just_pressed("esquivar") and _pausa_esq <= 0.0: _esquiva(quer)
		vmax *= ag.freio() * retoque.freio()
	match estado:
		ESQUIVA:
			var u := _t / 0.42; velocity.x = _esq.x * (1.0 - 0.55 * u * u); velocity.z = _esq.z * (1.0 - 0.55 * u * u)
			if _t >= 0.42: estado = LIVRE; corpo.base("loco", 0.14)
		DANO:
			velocity.x = move_toward(velocity.x, 0.0, dt * 14.0); velocity.z = move_toward(velocity.z, 0.0, dt * 14.0)
			if _t >= 0.34: estado = LIVRE; corpo.base("loco", 0.16); corpo.rosto("normal")
		VENCIDO: velocity.x = move_toward(velocity.x, 0.0, dt * 9.0); velocity.z = 0.0
		_:
			var ac := (46.0 if chao else 24.0) * dt; var alvo: Vector3 = Vector3(quer.x * vmax, 0, quer.y * vmax * (FUNDO / CORRE if _vai == null else 1.0)) + ag.avanco
			velocity.x = move_toward(velocity.x, alvo.x, ac); velocity.z = move_toward(velocity.z, alvo.z, ac)
			if absf(quer.x) > 0.2 and not ag.trava_lado(): lado = signf(quer.x)
	velocity.y -= (SOBE if velocity.y > 0.0 and (Input.is_action_pressed("pular") or estado != LIVRE) else DESCE) * dt
	velocity.y = maxf(velocity.y, -19.0)
	if _fila_pulo > 0.0 and _coyote > 0.0 and estado == LIVRE:
		velocity.y = PULO; _coyote = 0.0; _fila_pulo = 0.0; corpo.base("pular", 0.05); Sound.toca("pulo"); Game.combate.fx.respingo(global_position, Vector3.UP, 2.2, 7, InkFx.BRANCO, 0.08, 0.35)
	if not chao: _caindo = minf(_caindo, velocity.y)
	if _desvio != INF: velocity.z = clampf((_desvio - global_position.z) / dt, -3.2, 3.2)
	move_and_slide()
	_contorna(dt, quer)
	if _sai != 0.0: move_and_collide(Vector3(_sai, 0, 0)); _sai = 0.0
	var z := clampf(global_position.z, faixa.x, faixa.y); var x := clampf(global_position.x, limite.x, limite.y)
	if z != global_position.z: velocity.z = 0.0
	if x != global_position.x: velocity.x = 0.0
	global_position = Vector3(x, global_position.y, z)
	if is_on_floor() and not chao: _pousa()
	_solta_preso(dt, quer)
	_guarda_lugar(dt)
	if estado != VENCIDO and Game.nivel and global_position.y < Game.nivel.altura(global_position.x) - 3.6: _resgata()
	_anima(dt, quer)

func _pousa() -> void:
	if _caindo < -4.0: corpo.peso.pousa(-_caindo)
	if _caindo < -7.0:
		Game.combate.fx.respingo(global_position, Vector3.UP, 2.6, 9, InkFx.BRANCO, 0.09, 0.4); Sound.toca("pouso")
		if estado == LIVRE and Game.direcao().length() < 0.2 and ag.parada(): corpo.base("pousar", 0.05); _pouso = 0.34
	_caindo = 0.0

## Andou contra um baú, um barril, um pilar: em vez de parar na quina, passa pelo lado mais curto. Parede sem lado livre continua parede.
## Olha se ele saiu do lugar, e não is_on_wall(): numa quina o motor às vezes só conta o chão.
var _encosto := 0.0
var _encosto_x := 0.0
var _desvio := INF                              # a profundidade por onde ele passa, enquanto contorna
func _contorna(dt: float, quer: Vector2) -> void:
	var s := signf(quer.x); var andou := (global_position.x - _encosto_x) * s; _encosto_x = global_position.x
	if estado != LIVRE or absf(quer.x) < 0.3 or ag.avanco != Vector3.ZERO or not is_on_floor() or andou > 0.4 * dt: _encosto = 0.0; _desvio = INF; return
	_encosto += dt
	if _desvio != INF and _encosto < 0.8: return
	_desvio = INF; if _encosto < 0.10: return                                                # só depois de encostar mesmo
	var t := global_transform.translated(Vector3(0, 0.04, 0)); var frente := Vector3(s * 0.35, 0, 0)
	if not test_move(t, frente): global_position.y += 0.04; return                            # só o chão segurava
	var meio := signf(quer.y) if absf(quer.y) > 0.3 else 1.0 if global_position.z <= 0.0 else -1.0
	for k in range(1, 13):
		for l: float in [meio, -meio]:
			var d := Vector3(0, 0, l * k * 0.15); if global_position.z + d.z < faixa.x or global_position.z + d.z > faixa.y: continue
			if test_move(t, d) or test_move(t.translated(d), frente): continue
			global_position.y += 0.02; _encosto = 0.10; _desvio = global_position.z + d.z; return

## Rede de segurança: quer andar e não sai do lugar há mais de um segundo. Larga o que o prende e o leva um passo para o meio do caminho.
var _preso_t := 0.0
var _preso_em := Vector3.ZERO
func _solta_preso(dt: float, quer: Vector2) -> void:
	var fim := limite.x + 0.1 > global_position.x and quer.x < 0.0 or limite.y - 0.1 < global_position.x and quer.x > 0.0
	if quer.length() < 0.5 or absf(quer.x) < 0.3 or estado != LIVRE or fim or retoque.fazendo or Vector2(global_position.x - _preso_em.x, global_position.z - _preso_em.z).length() > 0.25: _preso_t = 0.0; _preso_em = global_position; return
	_preso_t += dt; if _preso_t < 1.1: return
	_preso_t = 0.0; var c := []; for i in get_slide_collision_count(): c.append([get_slide_collision(i).get_collider().get_parent().name, get_slide_collision(i).get_normal()])
	print("solto: em %s, vel %s, avanço %s, freio %.2f, vai %s, corpo livre %s, encosta em %s" % [global_position, velocity, ag.avanco, ag.freio(), _vai, not test_move(global_transform, Vector3(signf(quer.x) * 0.2, 0, 0)), c])
	_vai = null; ag.solta(); var z := clampf(-global_position.z, -1.0, 1.0) if absf(global_position.z) > 0.3 else 0.6
	for passo: Vector3 in [Vector3(0, 0.05, z), Vector3(0, 0.05, -z), Vector3(0, 0.9, z)]:
		if not test_move(global_transform.translated(passo), Vector3.ZERO): global_position += passo; velocity = Vector3.ZERO; break

func _guarda_lugar(dt: float) -> void:
	_t_seguro -= dt
	if _t_seguro > 0.0 or not is_on_floor() or Game.nivel == null: return
	_t_seguro = 0.25; var x := global_position.x
	if Game.nivel.buraco_em(x - 1.0).is_empty() and Game.nivel.buraco_em(x + 1.0).is_empty(): _seguro = global_position

## Caiu na tinta ou no abismo: volta ao último chão firme.
func _resgata() -> void:
	Sound.toca("mergulho"); Game.combate.fx.respingo(global_position + Vector3(0, 1.4, 0), Vector3.UP, 8.0, 26, InkFx.AZUL, 0.2, 0.9, 0.5)
	vida = maxf(vida - (0.0 if Game.nivel.rolo_em(global_position.x) else 8.0), 1.0); inv = 1.6; _pisca = 1.2; velocity = Vector3.ZERO; global_position = _seguro + Vector3(0, 0.1, 0); corpo.reinicia_molas(); arma.reinicia(); feriu.emit(); Game.mudou.emit()
	Game.combate.fx.respingo(global_position + Vector3(0, 0.6, 0), Vector3.UP, 4.0, 20, InkFx.AZUL, 0.14)

func _esquiva(quer: Vector2) -> void:
	estado = ESQUIVA; _t = 0.0; _perfeita = false; _pausa_esq = 0.62; inv = maxf(inv, 0.30); ag.solta()
	var d := Vector3(quer.x, 0, quer.y); if d.length() < 0.2: d = Vector3(lado, 0, 0)
	_esq = d.normalized() * 8.2; if absf(d.x) > 0.1: lado = signf(d.x)
	if velocity.y < 0.0: velocity.y = 0.0
	corpo.base("esquivar", 0.04, 1.15); corpo.solta_gesto(); Sound.toca("esquiva"); Game.combate.fx.respingo(centro(), -_esq, 3.5, 12, InkFx.AZUL, 0.12, 0.4)

# ---------------------------------------------------------------- dano e defesa
## Um golpe chega nele. Devolve o que aconteceu: "nada", "aparou", "defendeu" ou "feriu".
func recebe(dano: float, de: Vector3) -> String:
	if estado == CENA or estado == VENCIDO or Game.cena: return "nada"
	if inv > 0.0:
		if estado == ESQUIVA and not _perfeita and _t < float(Game.ajuste.esquiva.janela): _por_um_fio(de)
		return "nada"
	if Game.missoes: var f: Dictionary = Game.missoes.roteiro.get("forca", {}); dano *= float(f.get("dano", 1.0)) * (1.0 if Game.toque else float(f.get("dano_pc", 1.0)))          # no computador dói um pouco mais
	if Game.invocacoes and Game.invocacoes.protege(dano, de): return "defendeu"
	if especial and is_instance_valid(especial) and (especial.guarda > 0.0 or especial.t < 3.0): Game.combate.fx.clarao(centro() + Vector3(signf(de.x - global_position.x) * 0.9, 0.3, 0.3), 1.6); Sound.toca("bloqueio"); return "defendeu"
	if arma.guardando():
		var pt := arma.global_position
		if arma.t < 0.24:                      # aparou na hora certa
			tinta.soma(17.0 if Game.quem == "heroi" and "marcas_na_pedra" in Game.dados.pedidos else 12.0); soma_brilho(16.0); Game.congela(0.11); Game.cam.treme(0.35); Game.combate.fx.clarao(pt, 2.8, 0.3, 1.5, 1.6); Game.combate.fx.onda(global_position, 1.8); Sound.toca("aparada"); inv = 0.35; Game.combate.traco.conta("aparada")
			return "aparou"
		Game.combate.fx.clarao(pt, 1.5, 0.18); Sound.toca("bloqueio"); dano *= 0.22; tinta.soma(-6.0); velocity.x += signf(global_position.x - de.x) * 2.5
		_perde(dano); return "defendeu"
	estado = DANO; _t = 0.0; inv = 0.95; _pisca = 0.95; ag.solta(); corpo.base("dano", 0.05); corpo.solta_gesto(); corpo.rosto("grito")
	var d := signf(global_position.x - de.x); if d == 0.0: d = -lado
	velocity.x = d * 5.2; velocity.y = maxf(velocity.y, 2.6); lado = -d
	Game.combate.traco.quebra(); Game.congela(0.08); Game.cam.treme(0.6); Game.combate.fx.respingo(centro(), Vector3(d, 0.6, 0.3), 5.0, 18, InkFx.SOMBRA, 0.13); Sound.toca("dano")
	_perde(dano)
	return "feriu"

## Esquiva perfeita: o mundo quase para, a silhueta leva o golpe no lugar dele e a tinta volta. Uma por esquiva.
func _por_um_fio(de: Vector3) -> void:
	var e: Dictionary = Game.ajuste.esquiva; _perfeita = true; inv = maxf(inv, e.folego); _pausa_esq = minf(_pausa_esq, 0.30); tinta.soma(e.tinta); soma_brilho(e.brilho); vulto.deixa(corpo, 0.10, 0.62)
	var p := centro(); var d := Vector3(signf(global_position.x - de.x), 0.5, 0.2); var fx := Game.combate.fx; fx.clarao(p + Vector3(0, 0.1, 0.4), 3.4, 0.34, 1.25, 1.5); fx.onda(global_position, 2.6, Color("7fd8ff"), 0.5, 0.14); fx.respingo(p, d, 4.5, 20, InkFx.AZUL, 0.13, 0.7); fx.flui(p, func() -> Vector3: return corpo.mao("L"), 4, 0.6, "luz", 0.08, 0.7)
	Sound.toca("perfeita"); Game.congela(e.lento, e.ritmo); Game.cam.treme(0.22); Game.combate.traco.conta("esquiva"); if Game.hud: Game.hud.palavras.diz(e.palavra, p + Vector3(0, 1.1, 0), Color("8fe6ff"), 54)
	Game.ensina("esquiva"); por_um_fio.emit(de)

func _perde(d: float) -> void:
	vida = maxf(vida - d * (1.0 - Game.folga), 0.0); feriu.emit(); Game.mudou.emit()
	if Game.hud and Game.hud.livro.aberto: Game.hud.livro.fecha()                             # com o livro aberto ele não se mexe: um golpe devolve o comando
	if vida <= 0.0 and estado != VENCIDO:
		estado = VENCIDO; _t = 0.0; ag.solta(); corpo.base("cair_vencido", 0.1); corpo.rosto("fechado"); caiu.emit()

func levanta() -> void:
	estado = LIVRE; vida = Game.dados.vida_max; tinta.soma(40.0); inv = 1.5; corpo.rosto("normal"); corpo.base("loco", 0.2); Game.mudou.emit()

func cura(v: float) -> void: vida = minf(vida + v, Game.dados.vida_max); Game.mudou.emit()

func soma_brilho(v: float) -> void:
	if not Game.dados.get("especial", false) or Game.sem_livro: return
	if Game.missoes: v *= float(Game.missoes.roteiro.get("forca", {}).get("brilho", 1.0))
	var antes := brilho; brilho = clampf(brilho + v, 0.0, 100.0)
	if antes < 100.0 and brilho >= 100.0: Sound.toca("cheio"); Game.aviso.emit("especial")

# ---------------------------------------------------------------- quadro a quadro
## A arma voa longe dele e podia passar por cima do vaso que está aos pés: sem inimigo por perto, o golpe procura o que dá para quebrar.
func _visa_coisa() -> void:
	var c := Game.combate; if c.coisas == null or c.alvo_de(global_position, lado, 4.5): return
	var d := c.coisas.perto(global_position, lado, 2.4); if d.is_empty(): return
	var x: float = d.no.position.x - global_position.x; if absf(x) > 0.3: lado = signf(x)
	var espera := arma.demora()
	get_tree().create_timer(espera, false).timeout.connect(func() -> void: if d.vivo and is_instance_valid(d.no) and global_position.distance_to(d.no.position) < 3.2: c.coisas.quebra(d, global_position))

func _process(dt: float) -> void:
	tinta.passa(dt)
	RenderingServer.global_shader_parameter_set("aura", Vector4(global_position.x, global_position.y + 0.9, global_position.z, aura))
	if livre():
		if ag == arma and Input.is_action_just_pressed("atacar"): _visa_coisa()
		ag.comanda(Input.is_action_just_pressed("atacar"), Input.is_action_pressed("atacar"), Input.is_action_pressed("defender"))
		if Input.is_action_just_pressed("especial"): usa_especial()
		if Input.is_action_just_pressed("tinteiro"): molha()
		for i in 4:
			if Input.is_action_just_pressed("pagina_%d" % (i + 1)): Game.invocacoes.pede(i)
	if Game.molhado > 0.0: _pinga -= dt; if _pinga <= 0.0: _pinga = 0.16; Game.combate.fx.respingo(corpo.mao("R"), Vector3.DOWN, 0.6, 2, InkFx.AZUL, 0.07, 0.5)
	_pisca = maxf(_pisca - dt, 0.0); corpo.visible = _pisca <= 0.0 or fmod(_pisca, 0.14) > 0.05 or Game.cena

## Uma cena da história interrompe o especial, se ele ainda estiver aberto.
func recolhe_especial() -> void:
	if especial == null or not is_instance_valid(especial): return
	especial.recolhe(); especial = null
	if _tw_esp and _tw_esp.is_valid(): _tw_esp.kill(); RenderingServer.global_shader_parameter_set("penumbra", 0.0)

func usa_especial() -> void:
	if Game.sem_livro or brilho < 100.0 or not is_on_floor() or (especial and is_instance_valid(especial)): return
	brilho = 0.0; Game.mudou.emit(); entra_em_cena(); inv = 3.4; velocity = Vector3.ZERO
	var alvo := Game.combate.alvo_de(global_position, lado, 14.0)
	if alvo: lado = signf(alvo.global_position.x - global_position.x) if absf(alvo.global_position.x - global_position.x) > 0.1 else lado
	olha_para = deg_to_rad(38.0) * lado
	especial = LightArsenal.new(); get_parent().add_child(especial); Sound.toca("portal")
	especial.acertou.connect(func(p: Vector3, _tipo: String) -> void: Game.combate.explode(p, 1.5, 22.0, 5.0, "especial"); Sound.toca("impacto", -4.0))
	especial.comeca(corpo, Vector3(lado, 0, 0), func() -> Array: return Game.combate.pontos_de_alvo(global_position, 15.0))
	RenderingServer.global_shader_parameter_set("penumbra", 0.0)
	var tw := create_tween(); _tw_esp = tw; tw.tween_method(func(v: float) -> void: RenderingServer.global_shader_parameter_set("penumbra", v), 0.0, 1.0, 0.4); tw.tween_interval(1.9); tw.tween_method(func(v: float) -> void: RenderingServer.global_shader_parameter_set("penumbra", v), 1.0, 0.0, 0.6)
	await get_tree().create_timer(2.75, false).timeout
	if estado == CENA and especial and not (Game.missoes and Game.missoes.em_cena()): sai_da_cena(); inv = 0.6

## Molha o pincel no Azul: por alguns segundos ele refaz o que quebrou.
func molha() -> void:
	if "azul" not in Game.dados.tinteiros or not livre() or estado != LIVRE or Game.molhado > 0.0: return
	var c := corpo; ag.solta(); c.alvo_livro = 1.0; c.livro.alvo_luz = 1.4; c.gesto("comandar", 0.08); Game.molhado = float(Game.ajuste.noite.molhado); Sound.toca("molha", -2.0); Game.mudou.emit(); Game.ensina("tinteiro"); var fx := Game.combate.fx; var p := c.mao("L") + Vector3(0, 0.15, 0.1)
	fx.clarao(p, 2.2, 0.4, 1.1, 1.3); fx.respingo(p, Vector3.UP, 4.2, 24, InkFx.AZUL, 0.10, 0.8); fx.onda(global_position, 1.8, Color("4a90ff"), 0.6, 0.14); fx.flui(p, func() -> Vector3: return c.mao("R"), 6, 0.5, "tinta", 0.10, 0.5); await get_tree().create_timer(0.5, false).timeout
	if not Game.cena and not Game.menu: c.alvo_livro = 0.0; c.livro.alvo_luz = 0.0; c.solta_gesto()

const MANIAS := ["mania_capa", "mania_longe", "mania_mao"]
## Em terra: anda e corre; larga o direcional em plena corrida e ele freia; esquecido parado, arruma o lenço, procura o horizonte, olha a mão que pinta.
func _de_pe(dt: float, v: float, quer: Vector2) -> void:
	var b := corpo.mix.base; var quer_ir := quer.length() > 0.1; _correu = _correu + dt if v > 4.2 and quer_ir else _correu if v > 0.5 and not quer_ir else 0.0
	var solto: bool = estado == LIVRE and not Game.cena and ag.parada() and corpo.mix.alvo_cima < 0.5 and corpo.alvo_livro < 0.5 and not quer_ir
	if not solto or v > 0.3 or Game.combate.vivos() > 0: _quieto = 0.0
	else: _quieto += dt
	if solto and _correu > 0.35 and v < 4.0: _correu = 0.0; corpo.base("frear", 0.09); return
	if b.nome == "frear" and solto and not b.acabou: return
	if b.nome in MANIAS and solto and not b.acabou and _quieto > 0.0: return
	if _quieto > 9.0: _quieto = 0.01; corpo.base(MANIAS[_mania % MANIAS.size()], 0.35); _mania += 1; return
	corpo.base("loco", 0.30 if b.nome in MANIAS and solto else 0.10)

func _anima(dt: float, quer: Vector2) -> void:
	var v := Vector2(velocity.x, velocity.z).length(); var mx := corpo.mix; mx.vel_chao = v if is_on_floor() else mx.vel_chao
	if estado == LIVRE or (estado == CENA and mx.base.nome in ["loco", "pular", "cair", "pousar"]):
		if is_on_floor():
			if _pouso <= 0.0 or v > 0.8: _de_pe(dt, v, quer)
		elif velocity.y < -1.0 and _coyote <= 0.0: corpo.base("cair", 0.18)
	if estado == LIVRE: mx.alvo_corpo = 1.0 if v < 0.4 and is_on_floor() and mx.alvo_cima > 0.5 else 0.0
	var yaw := deg_to_rad(PARADO) * lado
	if olha_para != null: yaw = olha_para
	elif v > 0.4 and estado != DANO and (absf(quer.x) + absf(quer.y) > 0.1 or estado == ESQUIVA):
		yaw = atan2(velocity.x, velocity.z)
		if absf(velocity.x) > 0.6: yaw = clampf(absf(yaw) - 0.24, deg_to_rad(52), deg_to_rad(108)) * signf(velocity.x)      # um pouco virado para a câmera: de perfil puro não se vê o peito trabalhar
	if not ag.parada() and ag.mira_yaw != null and estado == LIVRE and v < 1.0: yaw = ag.mira_yaw
	_yaw = lerp_angle(_yaw, yaw, 1.0 - exp(-dt * (15.0 if estado != CENA else 7.0))); corpo.rotation.y = _yaw
	corpo.vento = Vector3(-1.1 - velocity.x * 0.25, 0.25 * sin(Time.get_ticks_msec() * 0.0011), -velocity.z * 0.2)
