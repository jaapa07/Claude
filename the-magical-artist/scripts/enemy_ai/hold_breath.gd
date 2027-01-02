class_name HoldBreath
extends StainEnemy
## O Sopro do Porão (capítulo 14, "Só o que a luz toca"): uma mancha que engoliu cem anos de escuro. Fora da luz nada pega nele, nem flecha; na luz ele fica lento, apanha e quer apagá-la.
## Ciclo: dá botes no escuro, entra na luz para soprar o lampião, e com uns golpes seguidos engasga e foge. Na metade da vida, um fôlego só apaga o porão inteiro.

signal engasgou
signal apagou_tudo
signal engoliu
const SOPRO := 1.5                             # segundos puxando o ar; na luz ele é mais lento e leva mais
const SUSTO := 1.9                             # segundos parado quando um lampião acende em cima dele
const AGUENTA := 0.20                          # quanto da vida ele perde antes de engasgar e fugir
var lampada: Node3D = null                     # a que ele quer apagar (o night_watch e o robô olham)
var _calma := 3.4                              # até pensar de novo em luz
var _levou := 0.0
var _puxa := 0.0
var _meio := false
var _incha := 0.0
var _solta_t := 0.0
var _rumo := 0.0
var _pego := 0.0
var escorre := false                          # engasgou: por um instante nem a luz segura

func _molde() -> String: return "mancha_viva"
func _corpo() -> void: super(); firme = 0.45; _prepara = 0.72; _folego = 1.05; _pulo = 4.2; _salto = 5.0
func cores(c: Dictionary) -> void: super.cores(c.merged({"cor": Color("4a2c9a"), "borda": Color("b9a4ff"), "veio": Color("ffe9b0"), "fundo": Color("120a30")}, true) if hostil else c)
func na_luz() -> bool: return clara > 0.5

func _entra(e: String) -> void:
	if Game.pedido("traca"): print("    sopro %s vida %.0f clara %.1f x %.1f levou %.0f" % [e, vida, clara, global_position.x, _levou])
	super(e)
	match e:
		"nasce": param("da_noite", 0.45)                                                  # no escuro ainda se vê o corpo dele: o celular pode estar ao sol
		"vai": _levou = 0.0
		"espera": _solta_t = 1.4
		"sopra": _puxa = 0.0; Sound.toca("sopro", -4.0, 0.7); vel = Vector3.ZERO
		"engole": escorre = true; _puxa = 0.0; Sound.toca("sopro", -2.0, 0.6)
		"vendaval": _meio = true; _puxa = 0.0; Sound.toca("rosna", 0.0, 0.7); Game.cam.treme(0.4)
		"foge": _escapa()

## Engasgou: leva junto a luz que estava em cima dele e corre para o canto mais escuro.
func _escapa() -> void:
	escorre = true; lampada = null; _levou = 0.0; var lp := _mais_perto(); Sound.toca("guincho", -6.0, 0.9)
	if lp and absf(lp.global_position.x - global_position.x) < 3.2: lp.apaga()
	_rumo = _escuro_longe()

func _ia(dt: float) -> void:
	var real := get_process_delta_time(); _calma -= real; _solta_t -= real; if escorre and estado not in ["foge", "engole"] and _solta_t <= 0.0: escorre = false
	if estado in ["espera", "pula", "vai"] and Game.invocacoes.ativos.any(func(a: SummonAI) -> bool: return a.pagina != "arco" and a.t > (0.8 if a.pagina == "lanterna" else 2.0)): muda("engole")
	if lampada and (not is_instance_valid(lampada) or lampada.estado != "acesa"):
		lampada = null; if estado in ["vai", "sopra"]: _calma = 2.0; muda("espera")
	if estado == "espera" and t > 0.25 and not _meio and vida <= vida_max * 0.5: muda("vendaval")
	elif estado == "espera" and t > 0.25 and _calma <= 0.0:
		lampada = _mais_perto(); if lampada: muda("vai")
	match estado:
		"vai":
			var d := lampada.global_position.x - global_position.x; var v := Vector3(signf(d) * 4.2, 0, clampf(-global_position.z, -1.0, 1.0) * 2.0); vel = vel.lerp(v, 1.0 - exp(-dt * 5.0)); if _y <= 0.001: _vy = 2.3; _est_v = 4.0
			if absf(d) < 0.55 or t > 4.0: muda("sopra")
		"sopra":
			_aspira(dt, [lampada.global_position] if lampada else [Game.jogador.centro() + Vector3(0, 0.6, 0)]); if t > SOPRO: _apaga([lampada] if lampada else []); _calma = 3.2 if _meio else 4.4; lampada = null; muda("recupera")
		"engole":                                                                          # página acesa é luz solta: some num gole só, e sobra o lampião
			vel = Vector3.ZERO; _aspira(dt, Game.invocacoes.ativos.map(func(a: SummonAI) -> Vector3: return a.centro())); if t > 0.8: escorre = false; Game.invocacoes.limpa(); _apaga([]); engoliu.emit(); muda("recupera")
		"vendaval":
			var x := (arena.x + arena.y) * 0.5; vel = vel.lerp(Vector3(clampf((x - global_position.x) * 2.0, -4.0, 4.0), 0, 0), 1.0 - exp(-dt * 4.0)); var l := _acesas(); _aspira(dt, l.map(func(q: Node3D) -> Vector3: return q.global_position))
			if t > SOPRO * 1.25: _apaga(l); Game.invocacoes.limpa(); _calma = 5.0; apagou_tudo.emit(); muda("recupera")
		"foge":
			vel = Vector3(signf(_rumo - global_position.x) * 7.5, 0, 0.0); if _y <= 0.001: _vy = 3.6; _est_v = 6.0
			if absf(_rumo - global_position.x) < 0.5 or t > 1.4: vel = Vector3.ZERO; muda("espera")
		_: super(dt)

func _aspira(dt: float, de: Array) -> void:
	if estado == "sopra": vel = vel.move_toward(Vector3.ZERO, dt * 14.0)
	_incha = minf(_incha + dt * 0.45, 0.55); param("energia", 1.0 + 2.2 * _incha); _puxa -= get_process_delta_time(); if _puxa > 0.0: return
	_puxa = 0.09; var eu := self; for p: Vector3 in de: Game.combate.fx.flui(p, func() -> Vector3: return eu.centro() + Vector3(0, 0.2, 0.3) if is_instance_valid(eu) else p, 1, 0.45, "luz", 0.08, 0.35)

func _apaga(l: Array) -> void:
	for q: Node3D in l: q.apaga()
	param("energia", 1.0); Sound.toca("sopro", 0.0, 0.8); Game.cam.treme(0.35); var c := centro(); Game.combate.fx.onda(Vector3(c.x, chao() + 0.06, c.z), 4.4, Color("b9a4ff"), 0.6, 0.16); Game.combate.fx.respingo(c, Vector3.UP, 5.0, 18, InkFx.SOMBRA, 0.14, 0.7); _est_v = -10.0

func _acesas() -> Array: return Game.missoes.noite.lampadas().values().filter(func(l: Node3D) -> bool: return l.estado == "acesa" and l.global_position.x > arena.x and l.global_position.x < arena.y)
func _mais_perto() -> Node3D:
	var l := _acesas(); l.sort_custom(func(a: Node3D, b: Node3D) -> bool: return absf(a.global_position.x - global_position.x) < absf(b.global_position.x - global_position.x)); return null if l.is_empty() else l[0]
## O canto escuro mais longe dele, para onde ele corre quando engasga.
func _escuro_longe() -> float:
	var bom := arena.x + 1.4; var nota := -INF
	for i in 9:
		var x := lerpf(arena.x + 1.4, arena.y - 1.4, i / 8.0); var n := absf(x - Game.jogador.global_position.x) - 12.0 * Game.nivel.luz_em(Vector3(x, chao() + 0.8, 0.0)); if n > nota: nota = n; bom = x
	return bom

## Um lampião acendeu em cima dele.
func assusta() -> void: if vivo() and not escorre and estado not in ["nasce", "vendaval"]: lampada = null; _levou = 0.0; muda("tonta"); t = 0.38 - SUSTO; _est_v = -11.0; _flash = 1.0; Sound.toca("guincho", -2.0, 0.75); _calma = maxf(_calma, 2.4)

## Cada clarão vale só um pedaço dele: o resto escorre para o escuro.
func recebe(dano: float, dir: Vector3, forca: float) -> void:
	if escorre: Game.combate.fx.respingo(centro(), dir + Vector3(0, 0.3, 0), 3.0, 7, InkFx.SOMBRA, 0.09, 0.5); return
	super(minf(dano, maxf(vida_max * (AGUENTA * (1.7 if com_que == "especial" else 1.0)) - _levou, 0.0) + 1.0), dir, forca)

func _apanhou(d: float) -> void:
	_est_v = -5.0; _levou += d; if estado in ["nasce", "foge", "morto"] or vida <= 0.0 or _levou < vida_max * AGUENTA: return
	if estado == "vendaval": escorre = true; return                                         # este fôlego ninguém segura
	var eng := estado == "sopra"; lampada = null; param("energia", 1.0); _calma = 3.4 if eng else 2.4; if eng: engasgou.emit()
	muda("foge")
func derruba(seg := 1.1) -> void: if vivo() and na_luz() and not escorre and estado not in ["nasce", "vendaval"]: muda("tonta"); t = 0.38 - seg * 0.6
func _vencido() -> void: morre()

func _pose(dt: float) -> void:
	if estado not in ["sopra", "vendaval", "engole"]: _incha = maxf(_incha - dt * 3.0, 0.0)
	global_position.z = maxf(global_position.z, -0.9); super(dt); modelo.scale *= 1.0 + _incha; param("solto", 0.13); _pego = move_toward(_pego, 0.30 if na_luz() and not escorre else 0.0, dt * 2.0); param("flash", maxf(_flash * 0.85, _pego))      # preto escorre, claro apanha
