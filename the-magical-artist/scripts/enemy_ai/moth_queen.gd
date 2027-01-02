class_name MothQueen
extends InkEnemy
## A Traça-mãe (capítulo 28): mora no alto, onde a arma não chega, e só desce para comer. Pousa na maior luz que houver.
## O jogador acende uma pilha de folhas, sai da luz e espera: ela pousa e fica exposta. Batendo as asas ela apaga as marcas, e quem ficar aceso vira a comida.
## Cada pouso tem uma cota de dano: as três partes da luta sempre aparecem.

const ALTO := 4.3
const COTA := 0.26
const COME := 5.2
signal pousou
var corpo: MothBody
var fase := 0
var _alto := 7.5
var _quer_alto := ALTO
var _dir := 1.0
var _mesa: Node3D
var _cota := 0.0
var _vez := 0
var _folego := 2.2
var _marcas: Array[Vector3] = []
var _onde := Vector3.ZERO
var _feito := 0
var _fome := 0.0                               # segundos sem nenhuma pilha acesa
var _tonta := 2.6
var _disse := {}
var _p0 := 0.0

func _corpo() -> void: firme = 0.0; corpo = MothBody.new(3.2); modelo = corpo; add_child(corpo); corpo.scale = Vector3.ONE * escala; mats = corpo.mats; corpo.bate = 4.5
func _ready() -> void: super(); param("da_noite", 0.45)
func breu() -> DeepDark: return DeepDark.aqui()
func _fala(k: String, q: String, s: String) -> void: if not _disse.has(k): _disse[k] = true; Game.hud.voz.ja(q, s)

func _entra(e: String) -> void:
	_feito = 0
	match e:
		"espera": corpo.abre = 1.0; corpo.bate = 4.5 + fase; _quer_alto = ALTO; _folego = [2.4, 1.8, 1.3][fase]; param("energia", 1.0); alvejavel = false; _mesa = null
		"po": _marcas.clear(); corpo.bate = 11.0; Sound.toca("folhas", 0.0, 0.7); _fala("po", "tinta", "Ela está soltando pó das asas! Saia dos círculos!"); _mira_po()
		"rajada": corpo.bate = 1.4; Sound.toca("puxa_ar", 0.0, 0.6); _quer_alto = ALTO - 1.0; _fala("rajada", "gunnar", "Vai soprar! Firma o pé!")
		"mira": _quer_alto = ALTO + 0.8; corpo.bate = 15.0; param("energia", 2.4); Sound.toca("mira", 0.0, 0.6); _onde = _pe(alvo_pos().x); _fala("mira", "gunnar", "Ela viu a sua luz! Sai daí e para de riscar!")
		"bote": corpo.bate = 2.0; corpo.abre = 0.7; Sound.toca("bote", 0.0, 0.7)
		"vem": corpo.bate = 9.0; Sound.toca("folhas", 2.0, 0.6)
		"come": corpo.bate = 1.6; _quer_alto = 1.75; _cota = vida_max * COTA; alvejavel = true; param("energia", 0.8); Sound.toca("pancada", -4.0, 1.4); Game.cam.treme(0.5); pousou.emit(); _conta(); _fala("come", "gunnar", "Pousou! AGORA!")
		"tonta": corpo.bate = 1.0; corpo.abre = 0.3; _quer_alto = 1.5; alvejavel = true; _cota = vida_max * COTA; param("energia", 0.4); Sound.toca("impacto", -2.0, 0.7)
		"assusta": corpo.bate = 16.0; corpo.abre = 1.0; _quer_alto = ALTO; alvejavel = false; param("energia", 1.6); Sound.toca("guincho", 0.0, 0.6)
		"caida": corpo.bate = 0.6; corpo.abre = 0.25; _quer_alto = 1.35; vel = Vector3.ZERO; param("energia", 0.35)

func _conta() -> void: if Game.auto: print("  a mãe pousou: vida %d%%, fase %d" % [int(100.0 * vida / vida_max), fase])
func _pe(x: float) -> Vector3: var q := clampf(x, arena.x + 1.0, arena.y - 1.0); return Vector3(q, Game.nivel.altura(q), 0.2)
func _mira_po() -> void:
	var a := alvo_pos().x; for i in 3 + fase * 2: _marcas.append(_pe(a if i == 0 else a + randf_range(-6.5, 6.5)) + Vector3(0, 0, 0.0 if i == 0 else randf_range(-0.9, 0.9)))
	for p in _marcas: Game.combate.fx.onda(p, 1.15, Color("ff4a7a"), 1.15, 0.12)

func _pilha() -> Node3D:
	var b := breu(); if b == null: return null
	var melhor: Node3D = null; for q in b.pilhas: if q.acesa() and q.vida > 1.6 and q.global_position.x > arena.x and q.global_position.x < arena.y and (melhor == null or q.vida > melhor.get("vida")): melhor = q
	return melhor

func _ia(dt: float) -> void:
	var j := Game.jogador; var b := breu(); var q := _pilha(); _fome = 0.0 if q else _fome + dt
	if _fome > 9.0: _fome = -6.0; Game.hud.voz.ja("gunnar", ["Acende as folhas! Ela só desce para comer!", "A pilha de folhas! Risca nela!"][_vez % 2])
	if q and estado in ["espera", "mira", "po"] and t > 0.5: _mesa = q; muda("vem")
	match estado:
		"espera":
			if global_position.x > arena.y - 4.0: _dir = -1.0
			elif global_position.x < arena.x + 4.0: _dir = 1.0
			vel = vel.lerp(Vector3(_dir * ficha.velocidade * (1.0 + 0.2 * fase), 0, (-2.0 - global_position.z) * 1.5), 1.0 - exp(-dt * 1.8)); if t < _folego or Game.cena: return
			_vez += 1; muda("mira" if b and not b.escuro() and _vez % 2 == 0 else ["po", "rajada", "po"][_vez % 3])
		"po":
			vel = vel.lerp(Vector3.ZERO, 1.0 - exp(-dt * 2.0))
			if t > 1.15 and _feito == 0:
				_feito = 1; Sound.toca("estoura", -3.0, 0.8); var levou := false
				for p in _marcas:
					Game.combate.fx.respingo(p + Vector3(0, 0.2, 0), Vector3.UP, 3.4, 12, InkFx.SOMBRA, 0.15, 0.6)
					if not levou and Game.combate.golpe_em(p + Vector3(0, 0.7, 0), 0.95, ficha.dano * 0.8, p) != "longe": levou = true
			if t > 1.7: muda("espera")
		"rajada":
			vel = vel.lerp(Vector3.ZERO, 1.0 - exp(-dt * 3.0))
			if t > 1.1 and _feito == 0:
				_feito = 1; corpo.bate = 18.0; Sound.toca("vento", 2.0, 0.9); Game.cam.treme(0.6); var s := signf(alvo_pos().x - global_position.x); if s == 0.0: s = 1.0
				if b: b.apaga_tudo()
				if j.estado == PlayerController.LIVRE and not j.ag.avanco.length() > 0.1: j.velocity += Vector3(s * 7.0, 0, 0)
				for k in 9: Game.combate.fx.respingo(_pe(global_position.x + s * k) + Vector3(0, 0.5 + 0.2 * (k % 4), 0), Vector3(s, 0.15, 0), 7.0, 5, [Color("d8c8a0"), Color("8fb0d8")], 0.13, 0.7)
			if t > 2.0: muda("espera")
		"mira":
			if t < 0.75: _onde = _pe(alvo_pos().x)
			elif _feito == 0: _feito = 1; Game.combate.fx.onda(_onde, 2.1, Color("ff4a7a"), 0.6, 0.14)
			vel = (Vector3(_onde.x - 2.0 * _dir, 0, -1.2) - global_position) * Vector3(1.6, 0, 1.6); if t > 1.35: _p0 = _alto; muda("bote")
		"bote":
			var u := clampf(t / 0.34, 0.0, 1.0); var p := global_position.lerp(Vector3(_onde.x, 0, 0.1), 1.0 - exp(-dt * 14.0)); global_position.x = p.x; global_position.z = p.z; vel = Vector3.ZERO; _quer_alto = 1.4; _alto = lerpf(_p0, 1.4, u * u)
			if u >= 1.0 and _feito == 0:
				_feito = 1; Game.cam.treme(0.9); Sound.toca("pancada", 0.0, 1.1); Game.combate.fx.onda(_onde, 2.6, Color("b04bff"), 0.5, 0.2); var r := Game.combate.golpe_em(_onde + Vector3(0, 0.9, 0), 1.75, ficha.dano, global_position)
				if r == "aparou" or (r == "longe" and b and b.escuro()): _tonta = 2.8; muda("tonta"); return                 # aparou, ou ele apagou a tempo: ela bateu no chão
			if t > 1.0: muda("espera")
		"vem":
			if not is_instance_valid(_mesa) or not _mesa.acesa() or t > 4.0: muda("espera"); return
			var v := _mesa.global_position + Vector3(0, 0, 0.5) - global_position; v.y = 0.0; vel = vel.lerp(v.limit_length(8.0), 1.0 - exp(-dt * 5.0)); _quer_alto = lerpf(1.75, ALTO, clampf(v.length() / 7.0, 0.0, 1.0)); if v.length() < 0.7: muda("come")
		"come":
			vel = vel.lerp(Vector3.ZERO, 1.0 - exp(-dt * 9.0)); if is_instance_valid(_mesa): _mesa.call("come", dt)
			if fmod(t, 0.3) < dt: Game.combate.fx.respingo(global_position + Vector3(0, -0.9, 0.6), Vector3.UP, 2.6, 6, InkFx.AZUL, 0.11, 0.7)
			if t > COME or _cota <= 0.0: _sobe()
		"tonta":
			vel = vel.move_toward(Vector3.ZERO, dt * 9.0); if t > _tonta or _cota <= 0.0: _sobe()
		"assusta":
			vel = vel.lerp(Vector3(0, 0, (-2.0 - global_position.z) * 1.5), 1.0 - exp(-dt * 3.0))
			if t > 0.9 and _feito == 0:
				_feito = 1; for k in fase: var x := clampf(global_position.x + (k * 2 - 1) * 4.0, arena.x + 1.5, arena.y - 1.5); Game.combate.cria("traca", Vector3(x, Game.nivel.altura(x), 0.3 - 0.5 * k), {"arena": arena})
			if t > 1.5: muda("rajada" if b else "espera")
		"caida": vel = Vector3.ZERO

func _sobe() -> void:
	if is_instance_valid(_mesa) and _mesa is DeepDark.Pilha: _mesa.vida = minf(_mesa.vida, 0.6)
	var f := 2 if vida < vida_max * 0.34 else 1 if vida < vida_max * 0.67 else 0
	if f > fase: fase = f; _fala("fase%d" % f, "gunnar", ["", "Ela está chamando as filhas!", "Está com raiva! Não deixa ela te ver aceso!"][f]); muda("assusta")
	else: muda("espera")

func recebe(dano: float, dir: Vector3, forca: float) -> void:
	if _morto or rendido or estado not in ["come", "tonta"]: return
	dano = minf(dano, maxf(_cota, 1.0)); _cota -= dano; super(dano, dir, 0.0)

func exposto() -> bool: return estado in ["come", "tonta"]
func ocupa() -> bool: return false
func derruba(_s := 1.1) -> void: pass
func centro() -> Vector3: return global_position + Vector3(0, -0.15, 0.2)

func _vencido() -> void:
	rendido = true; vida = 1.0; muda("caida"); alvejavel = false; Game.combate.limpa_orbes(); Game.congela(0.25, 0.15); Game.cam.treme(0.9); Game.combate.fx.respingo(centro(), Vector3.UP, 7.0, 26, InkFx.SOMBRA, 0.22, 1.0); hostil = false; if Game.missoes: Game.missoes.guia = Vector3.INF; Game.missoes.pede_golpe = false
	for e: InkEnemy in Game.combate.inimigos.duplicate(): if e != self and e.hostil and e.vivo(): e.morre()
	Game.combate.venceu.emit(self); morreu.emit()

func _process(dt: float) -> void:
	super(dt); if rendido or Game.missoes == null: return
	var b := breu(); var m := Game.missoes; if b == null or not m.em_luta: return
	var perto := Vector3.INF                                                                 # para o robô: a pilha pronta mais perto, quando ela está lá em cima
	if estado in ["espera", "po", "rajada"] and _pilha() == null and Game.combate.vivos() <= 1: for q in b.pilhas: if q.pronta() and q.global_position.x > arena.x and q.global_position.x < arena.y and (perto == Vector3.INF or absf(q.global_position.x - Game.jogador.global_position.x) < absf(perto.x - Game.jogador.global_position.x)): perto = q.global_position
	m.guia = perto; m.pede_golpe = perto != Vector3.INF

func _pose(dt: float) -> void:
	if estado != "bote": _alto = lerpf(_alto, 0.9 if _morto else _quer_alto, 1.0 - exp(-dt * (5.0 if estado in ["vem", "come", "tonta", "caida"] else 2.0)))
	global_position.y = chao() + _alto + 0.14 * sin(t * 2.3) * float(estado in ["espera", "po"]); corpo.rotation = Vector3({"come": -0.18, "tonta": -0.5, "caida": -0.9, "bote": 0.8}.get(estado, 0.16), 0.0, clampf(-vel.x * 0.035, -0.3, 0.3))
