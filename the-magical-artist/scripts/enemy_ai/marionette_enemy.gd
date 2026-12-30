class_name MarionetteEnemy
extends InkEnemy
## A Marionete: uma armadura vazia que alguém pendurou em fios de tinta. Anda aos trancos, como boneco de teatro.
## Vencida, ela só se desmonta: os fios brilham, puxam as peças e ela se levanta. Bater nela no chão (ou soltar o vento de uma porta) corta os fios de vez.

const PECAS := [["quadril", ""], ["tronco", "quadril"], ["cabeca", "tronco"], ["braco_L", "tronco"], ["ante_L", "braco_L"], ["mao_L", "ante_L"], ["braco_R", "tronco"], ["ante_R", "braco_R"], ["mao_R", "ante_R"], ["perna_L", "quadril"], ["canela_L", "perna_L"], ["perna_R", "quadril"], ["canela_R", "perna_R"], ["cruz", ""]]
const CORTE := 0.62                            # segundos de aviso antes do corte
const NO_CHAO := 2.7                           # quanto tempo os fios levam para puxá-la
var espera_cena := false
var enfeite := false                           # pendurada, sem vida, à espera da deixa
var rig: PuppetRig
var _cortada := false                          # sem fios: da próxima vez não levanta
var _bateu := false
var _folego := 0.6
var _seq := 0
var _passo := 0.0
var _quadro := 0.0                             # ela se mexe em 13 poses por segundo
var _alto := 0.0                               # quanto ainda falta descer do teto
var _brasa := 1.0

func _corpo() -> void: rig = PuppetRig.new(self, "marionete", PECAS, escala); _some = 0.0; rig.param("alto", 2.1 * escala); rig.param("solto", 0.02)
func cores(_c: Dictionary) -> void: rig.cores()
func param(n: StringName, v: Variant) -> void: if rig: rig.param(n, v)
func faz(e: String) -> void: muda(e)
func frente() -> Vector3: return Vector3(sin(yaw), 0, cos(yaw))
func na_onda() -> void: if vivo() and estado != "caida": derruba()
func no_vento() -> void:
	if _morto: return
	_cortada = true; if estado != "caida": _tomba(Vector3(lado * -1.0, 0.4, 0))
	vida = minf(vida, vida_max * 0.18)
func derruba(_seg := 1.1) -> void: if vivo() and not (estado in ["nasce", "caida", "levanta"]): vida = minf(vida, vida_max * 0.6); _tomba(Vector3(-lado, 0.3, 0))

func _entra(e: String) -> void:
	_bateu = false
	match e:
		"nasce": _alto = 5.2; alvejavel = false
		"espera": _folego = randf_range(0.35, 0.9); alvejavel = not enfeite
		"corte": vel = Vector3.ZERO; Sound.toca("puxa_ar", -10.0, 1.3)
		"giro": vel = Vector3.ZERO; Sound.toca("fio", -4.0, 0.7)
		"levanta": Sound.toca("fio", 0.0, 0.8)

func _ia(dt: float) -> void:
	var d := ate_jogador(); var l := Vector2(d.x, d.z).length(); global_position.y = chao()
	if estado in ["espera", "anda"] or estado == "corte" and t < CORTE - 0.2: vira_para(alvo_pos(), dt, 7.0)
	match estado:
		"espera":
			vel = vel.move_toward(Vector3.ZERO, dt * 9.0); if enfeite or espera_cena or Game.cena: return
			if t > _folego: _seq += 1; muda("giro" if _seq % 3 == 0 and l < 5.0 else "corte" if l < 1.9 else "anda")
		"anda":                                                                             # os fios a carregam: dois passos, uma parada
			var u := fmod(t, 0.62); vel = Vector3(d.x, 0, d.z).normalized() * ficha.velocidade * (1.7 if u < 0.36 else 0.15); if u < dt: Sound.toca("tampa", -20.0, 1.6)
			if espera_cena: return
			if l < 1.75: muda("corte")
			elif t > 4.0: muda("espera")
		"corte":
			vel = frente() * (6.0 if t > CORTE - 0.08 and t < CORTE + 0.10 else 0.0); if t > CORTE and t < CORTE + 0.16: _fere(1.15, ficha.dano)
			if t > CORTE and t - dt <= CORTE: Sound.toca("corte", -4.0, 0.8); _risco()
			if t > CORTE + 0.75: muda("espera")
		"giro":                                                                              # o fio torce e solta: ela gira como um pião
			if t > 0.7 and t < 1.7:
				yaw += dt * 17.0; rotation.y = yaw; vel = Vector3(d.x, 0, d.z).normalized() * 3.4
				if fmod(t, 0.34) < dt: _bateu = false; Sound.toca("gira", -8.0, 1.2); _risco()
				_fere(1.05, ficha.dano * 0.7)
			else: vel = vel.move_toward(Vector3.ZERO, dt * 14.0)
			if t > 2.5: muda("espera")
		"caida":
			vel = vel.move_toward(Vector3.ZERO, dt * 9.0); rig.cai(dt); if t > NO_CHAO * 0.55 and fmod(t, 0.36) < dt: rig.puxao(0.5 + t * 0.3); Sound.toca("fio", -9.0, 1.0 + 0.2 * t)
			if t > NO_CHAO:
				if _cortada: morre()
				else: muda("levanta")
		"levanta":
			rig.solto = 1.0 - smoothstep(0.0, 0.55, t); if t > 0.55: rig.solto = 0.0; vida = maxf(vida, vida_max * 0.45); muda("espera")

func _fere(r: float, dano_: float) -> void:
	if _bateu: return
	var x := Game.combate.golpe_em(centro() + frente() * 0.75, r, dano_, global_position); if x != "longe": _bateu = true
	if x == "aparou": _tomba(-frente() + Vector3(0, 0.4, 0))
func _risco() -> void: var c := centro() + frente() * 0.9; Game.combate.fx.respingo(c, frente() + Vector3(0, 0.2, 0), 4.0, 7, InkFx.SOMBRA, 0.08, 0.4)

func _tomba(dir: Vector3) -> void:
	muda("caida"); alvejavel = true; rig.desmonta(global_basis.inverse() * dir.normalized() / escala); Sound.toca("quebra_madeira", -3.0, 1.3); Sound.toca("tampa", -4.0, 0.8); Game.combate.fx.respingo(centro(), Vector3.UP, 4.0, 14, InkFx.SOMBRA, 0.10, 0.6)

func recebe(dano: float, dir: Vector3, forca: float) -> void:
	if estado == "caida" and t < 0.28: return                                                  # o mesmo golpe que a desmontou não a mata
	if estado == "caida" and not _morto: rig.puxao(0.8); dano *= 1.6
	super.recebe(dano, dir, forca * (0.3 if estado == "caida" else 1.0))
func _vencido() -> void:
	if estado == "caida" or estado == "levanta": morre(); return
	vida = vida_max * 0.30; _tomba(Vector3(-lado, 0.5, 0)); if Game.combate.inimigos.size() > 0 and Game.hud and not Game.dados.marcas.has("marionete"): Game.dados.marcas["marionete"] = true; Game.hud.voz.fala("menina", "Ela vai levantar! Bate nela no chão!")

func _desfaz() -> void:
	alvejavel = false; if rig.solto <= 0.0: rig.desmonta(Vector3(0, 0.6, 0), 1.6)
	Sound.toca("desfaz", -2.0, 1.0); Sound.toca("fio", 0.0, 1.7); Game.combate.fx.respingo(global_position + Vector3(0, 0.4, 0), Vector3.UP, 5.0, 18, InkFx.AZUL, 0.12, 0.7)

func _process(dt: float) -> void:
	if _morto:                                                                                 # o azul sobe pelas peças, e elas escorrem
		t += dt; rig.cai(dt); rig.aplica(1.0); rig.param("azul", clampf(t / 0.45, 0.0, 1.0)); rig.param("derrete", clampf((t - 0.45) / 0.6, 0.0, 1.0)); if t > 1.15: queue_free()
		return
	if estado == "nasce":
		t += dt; global_position.y = chao(); if t < nasce_t: visible = false; return
		if not visible or t - dt <= nasce_t: visible = true; Sound.toca("fio", -3.0, 0.6)
		_alto = 5.2 * pow(1.0 - clampf((t - nasce_t) / 0.55, 0.0, 1.0), 2.0)
		if t > nasce_t + 0.62: Sound.toca("tampa", -6.0, 0.7); Game.cam.treme(0.12); muda("espera")
	else: super._process(dt)
	rig.param("pivo", global_position); _brasa = move_toward(_brasa, 2.6 if estado in ["corte", "giro"] and t < 0.7 or estado == "caida" else 0.9, dt * 6.0); rig.param("energia", _brasa); rig.param("flash", _flash * 0.85); _quadro += dt
	if _quadro >= 0.075 or estado in ["levanta", "nasce"] or estado == "caida": _articula(_quadro); _quadro = 0.0

## A pose deste quadro. Tudo pende: os braços sobem pelos pulsos e o corpo vem atrás.
func _articula(_dt: float) -> void:
	var s := Time.get_ticks_msec() * 0.001 + float(get_instance_id() % 97); var bal := sin(s * 2.3) * 3.0; var a := {"quadril": Vector3(0, bal * 1.5, bal), "tronco": Vector3(4, bal, -bal), "cabeca": Vector3(10 + 6 * sin(s * 1.7), 8 * sin(s * 1.1), 6 * sin(s * 1.9)), "braco_L": Vector3(-22, 0, 26), "ante_L": Vector3(-46, 0, 0), "mao_L": Vector3(10, 0, 0), "braco_R": Vector3(-12, 0, -16), "ante_R": Vector3(-34, 0, 0), "mao_R": Vector3(20, 0, 0), "perna_L": Vector3(-6 + bal, 0, 3), "canela_L": Vector3(14, 0, 0), "perna_R": Vector3(4 - bal, 0, -3), "canela_R": Vector3(10, 0, 0)}
	var y := 0.05 + 0.03 * sin(s * 3.1); var k := 0.75
	if enfeite: a["cabeca"] = Vector3(38, 6 * sin(s * 0.7), 14); a["tronco"] = Vector3(12, bal * 2.0, bal); a["braco_L"] = Vector3(-4, 0, 8 + bal); a["ante_L"] = Vector3(-8, 0, 0); a["braco_R"] = Vector3(-4, 0, -8 + bal); a["ante_R"] = Vector3(-8, 0, 0); a["mao_R"] = Vector3(62, 0, 0); y = 0.34 + 0.02 * sin(s); k = 0.3
	elif estado == "anda": _passo += 0.62; var p := sin(t / 0.62 * PI); a["perna_L"] = Vector3(-34 * p, 0, 3); a["perna_R"] = Vector3(34 * p, 0, -3); a["canela_L"] = Vector3(30, 0, 0); a["canela_R"] = Vector3(30, 0, 0); a["tronco"] = Vector3(14, 10 * p, 5 * p); a["braco_L"] = Vector3(-40 + 20 * p, 0, 30); y += 0.10 * absf(p)
	elif estado == "corte":
		var u := t / CORTE
		if u < 1.0: a["braco_R"] = Vector3(-165, 0, -18); a["ante_R"] = Vector3(-30, 0, 0); a["mao_R"] = Vector3(-30, 0, 0); a["tronco"] = Vector3(-14, -26, 0); a["cabeca"] = Vector3(18, 20, 0); y += 0.12
		else: a["braco_R"] = Vector3(-38, 0, 14); a["ante_R"] = Vector3(-8, 0, 0); a["mao_R"] = Vector3(28, 0, 0); a["tronco"] = Vector3(34, 24, 0); a["perna_L"] = Vector3(-42, 0, 4); a["perna_R"] = Vector3(30, 0, -4); y -= 0.05; k = 1.0
	elif estado == "giro": a["braco_L"] = Vector3(0, 0, 88); a["braco_R"] = Vector3(0, 0, -88); a["ante_L"] = Vector3.ZERO; a["ante_R"] = Vector3.ZERO; a["mao_R"] = Vector3(0, -80, 0); a["cabeca"] = Vector3(-8, 0, 12); y += 0.16
	rig.poe(a); rig.raiz = Transform3D(Basis(), Vector3(0, y + _alto, 0)); rig.fixa["cruz"] = Transform3D(Basis.from_euler(Vector3(0.10 * sin(s * 2.0), 0.15 * sin(s), 0.16 * sin(s * 2.6) + (0.4 if estado == "corte" and t < CORTE else 0.0))), Vector3(0, 3.35 + y + _alto, 0)) if rig.solto < 1.0 or not (_morto or _cortada) else rig.cacos["cruz"][0]; rig.aplica(k)
