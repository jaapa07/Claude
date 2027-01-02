extends InkEnemy
## O Sakray de papel (id "papel"): uma cópia do herói recortada em folha. Bate com os três golpes dele, na mesma ordem, e gira para fugir.
## O defeito da cópia é o segredo da luta: ele nunca espera. Quem apara ou deixa o terceiro golpe passar o encontra dobrado, sem defesa.

const PASSO := 3.1
const BATE := [0.34, 0.32, 0.46]               # quando cada golpe acerta, em segundos a 1x
const RITMO := 0.74                            # ele copia mais devagar: dá para ler o golpe
var boneco: PaperSakray
var espera_cena := false
var _n := 0
var _bateu := false
var _folego := 0.6
var _girou := 0.0
var _fita: InkTrail
var leve := false                              # papel seco: qualquer golpe o faz voar, e a arma mal pega (Papel molhado, capítulo 12)
var agua := 0.0                                # segundos encharcado de Azul: pesado, lento e sem girar
const ENCHARCA := 9.0
static var _disse := 0.0

func _corpo() -> void:
	boneco = PaperSakray.new(true); add_child(boneco); modelo = boneco; mats = boneco.mats; firme = 0.8; boneco.scale = Vector3.ONE * escala
	_fita = InkTrail.new(); _fita._cores(Color("241a4a"), Color("7a4bd0"), Color("e9ddff"), 1.0, 0.5); _fita.vida = 0.26; _fita.max_pontos = 26; add_child(_fita)
func toca(n: String, fade := 0.12, v := 1.0) -> void: boneco.toca(n, fade, v)
func faz(e: String) -> void: muda(e)
func _brota() -> void: super._brota(); Sound.toca("papel", -3.0, 0.8)

func _entra(e: String) -> void:
	_bateu = false
	match e:
		"nasce": toca("parado", 0.0)
		"espera": toca("parado", 0.2); _folego = randf_range(0.35, 0.8)
		"anda": toca("correr", 0.15, 0.95)
		"corta": toca("ataque_%d" % (_n + 1), 0.08, RITMO); Sound.toca("puxa_ar", -10.0, 1.2); param("brilho", 1.0)
		"gira": toca("esquivar", 0.05); Sound.toca("esquiva", -9.0, 1.1); alvejavel = false
		"dobra": toca("cair_vencido", 0.1, 1.2); param("brilho", 0.0)
		"dano": toca("dano", 0.04)

## Pincel molhado no Azul encharca o papel. Seco e leve, ele sai com o vento do golpe.
func recebe(dano: float, dir: Vector3, forca: float) -> void:
	if Game.molhado > 0.0:
		if agua <= 0.0: Sound.toca("molha", -3.0, 0.8); Game.combate.fx.respingo(centro(), Vector3.UP, 3.6, 18, InkFx.AZUL, 0.12, 0.7); Game.combate.fx.mancha(Vector3(global_position.x, chao(), global_position.z), 1.5, InkFx.AZUL, 3.0); if Game.hud and leve: Game.hud.palavras.diz("Encharcou!", centro() + Vector3(0, 1.1, 0), Color("8fe6ff"), 46)
		agua = ENCHARCA
	if agua > 0.0: dano *= 1.25 if leve else 1.0
	elif leve:
		dano *= 0.30; var agora := Time.get_ticks_msec() / 1000.0
		if Game.hud and agora - _disse > 9.0 and not Game.hud.voz.ocupada(): _disse = agora; Game.hud.voz.fala("tinta", "Papel seco voa com o golpe. Molhe o pincel no Azul!"); Game.hud.dica("tinteiro", "Toque na gota para molhar o pincel" if Game.toque else "Molhar o pincel no Azul")
	super.recebe(dano, dir, forca)

func _process(dt: float) -> void:
	if agua > 0.0 and not _morto: agua -= dt; dt *= 0.62; if randf() < dt * 7.0: Game.combate.fx.respingo(centro() + Vector3(randf_range(-0.3, 0.3), 0.1, 0.25), Vector3.DOWN, 0.5, 1, InkFx.AZUL, 0.08, 0.5)
	_umido = move_toward(_umido, 1.0 if agua > 0.0 else 0.0, dt * 3.0); if _umido != _posto: _posto = _umido; param("agua", _umido)
	super._process(dt)
var _umido := 0.0
var _posto := 0.0

func _ia(dt: float) -> void:
	var d := ate_jogador(); var l := Vector2(d.x, d.z).length(); _girou -= dt; global_position.y = chao()
	if estado in ["espera", "anda"] or estado == "corta" and t < 0.25: vira_para(alvo_pos(), dt, 9.0)
	match estado:
		"espera":
			vel = vel.move_toward(Vector3.ZERO, dt * 14.0); if espera_cena or Game.cena: return
			if t > _folego: _n = 0; muda("anda" if l > 1.7 else "corta")
		"anda":
			vel = vel.move_toward(Vector3(d.x, 0, d.z).normalized() * PASSO * escala, dt * 16.0)
			if l < 1.55: _n = 0; muda("corta")
			elif t > 3.0: muda("espera")
		"corta":
			var bate: float = BATE[_n] / RITMO; vel = vel.move_toward(Vector3(lado * 3.0, 0, 0) if t > bate - 0.16 and t < bate and l > 0.9 else Vector3.ZERO, dt * 26.0)
			var h := _mao(); if t > bate - 0.14 and t < bate + 0.12: _fita.ponto(h + Vector3(lado * 0.4, 0, 0), 0.42, 1.0, Vector3(0, 1, 0))
			if t >= bate and not _bateu:
				_bateu = true; param("brilho", 0.0); Sound.toca("pincelada", -6.0, 1.15)
				if Game.combate.golpe_em(global_position + Vector3(lado * 0.85, 1.0, 0.1) * escala, 0.62 * escala, ficha.dano * (1.25 if _n == 2 else 0.9), global_position) == "aparou": muda("dobra"); return
			if t > bate + 0.30:
				if _n < 2 and l < 2.6: _n += 1; muda("corta")
				else: muda("dobra" if _n == 2 else "espera")
		"gira":
			if t > 0.36: alvejavel = true; muda("espera")
		"dobra":                                                                           # a folha cedeu: é a hora
			vel = vel.move_toward(Vector3.ZERO, dt * 16.0); if t > 1.5: muda("espera")
		"dano":
			vel = vel.move_toward(Vector3.ZERO, dt * 8.0); if t > 0.34: muda("espera")

func _mao() -> Vector3: return (boneco.skel.global_transform * boneco.skel.get_bone_global_pose(boneco.skel.find_bone("hand_R"))).origin
func _apanhou(_d: float) -> void:
	if randf() < 0.5: Game.combate.fx.respingo(centro(), Vector3(0, 1, 0.4), 3.0, 6, [Color("eadfc4"), Color("b9a57e")], 0.12, 0.7)
	if agua <= 0.0 and estado in ["espera", "anda"] and (_girou <= 0.0 or leve): _girou = 3.4; vel = Vector3(-lado * 5.4, 0, randf_range(-1.2, 1.2)); muda("gira")
	elif estado not in ["dobra", "gira", "nasce", "corta"]: muda("dano")
func derruba(_seg := 1.1) -> void: if estado not in ["nasce", "gira"]: muda("dobra")
func _desfaz() -> void: Sound.toca("desfaz", -3.0, 1.3); Sound.toca("papel", 0.0); Game.combate.fx.respingo(centro(), Vector3.UP, 4.5, 22, [Color("eadfc4"), Color("d8c79c"), Color("3c2a7a")], 0.17, 1.0); toca("cair_vencido", 0.05, 1.6)
