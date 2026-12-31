class_name MaskMasterEnemy
extends InkEnemy
## O Mestre das Máscaras: um chefe com três jeitos de lutar, um por máscara (`humor`). Quem comanda a luta é scripts/story/mask_fight.gd.
## RISO: arremessa máscaras (que voltam), some e se multiplica (o verdadeiro é o que não ri), sai pelo alçapão.
## FÚRIA: a tinta vermelha que ele espalha o protege; com as poças repintadas de azul ele perde o fôlego.
## CHORO: não se bate. Solta ondas pelo chão e espera alguém que o cubra da chuva.
## O corpo é MaskMasterBody; os gestos têm os nomes de tools/arte/mestre_gestos.py, e os tempos dos golpes seguem o que está escrito lá.

signal errou                                   # bateu em quem estava rindo no lugar dele
signal bateu_no_choro
signal cansou
const PASSO := {"riso": 1.575, "furia": 0.99, "choro": 0.60}      # metros por segundo do andar de cada humor, no tamanho de chefe
const CASA := 5.2                              # a distância de que ele gosta
var espera_cena := false
var humor := "riso"
var corpo: MaskMasterBody
var fase := 0                                  # 1 = metade da vida
var almofada := Vector3.INF                    # para onde o verdadeiro olha
var dica := false                              # brilha um pouco entre os que riem
var duplos: Array[MaskDouble] = []
var pocas: Array[RagePool] = []
var calmo := 0                                 # abrigos já recebidos (choro)
var pausa_onda := 0.0                          # segundos sem mandar onda
var _seq := 0
var _folego := 1.2
var _levou := 0.0
var _bateu := false
var _marca := {}
var _alvo := 0.0
var _de := 0.0
var _alto := 0.0
var _voltaram := 0
var _ondas: Array = []                         # [nó, x, sentido, já acertou]
var _gesto := ""
var _olha := Vector3.INF

func _corpo() -> void: firme = 0.0; tres_quartos = true; corpo = MaskMasterBody.new(humor); add_child(corpo)
func cores(_c: Dictionary) -> void: pass
func param(n: StringName, v: Variant) -> void: if corpo and n in [&"some", &"flash"]: corpo.param(n, v)
func gesto(nome: String, mistura := 0.2, vel_ := 1.0) -> void: _gesto = nome; corpo.toca(nome, mistura, vel_)
func tinta() -> Array: return {"riso": InkFx.SOMBRA, "furia": [Color("2a0508"), Color("e0281a")], "choro": [Color("071430"), Color("5aa6ff")]}[humor]
func ocupa() -> bool: return estado not in ["some", "baixa"]
func centro() -> Vector3: return global_position + Vector3(0, 1.25, 0)
func protegido() -> bool: return humor == "furia" and ardem() > 0
func ardem() -> int: pocas = pocas.filter(func(q: Variant) -> bool: return is_instance_valid(q)); return pocas.filter(func(q: RagePool) -> bool: return q.arde()).size()
func fecha(d: bool) -> void: visible = not d; alvejavel = not d

func _entra(e: String) -> void:
	if corpo.eco and e != "some": corpo.vulto(false)
	_bateu = false; _marca = {}; _olha = Vector3.INF; if e != "abrigado": _levou = 0.0
	match e:
		"nasce": alvejavel = false
		"espera": fecha(false); _alto = 0.0; _folego = randf_range(0.7, 1.1) * (0.72 if fase > 0 else 1.0); gesto("parado_" + humor, 0.3)
		"joga": gesto("joga", 0.12)
		"some": gesto("engana", 0.1); Sound.toca("vira", -2.0, 0.7)
		"baixa": gesto("salta", 0.1); Sound.toca("puxa_ar", -3.0, 0.7)
		"tonto": gesto("tonto", 0.12, 2.6 / _tonteira()); alvejavel = true; Sound.toca("racha_mascara", -3.0, 1.1); cansou.emit()
		"urra": gesto("urra", 0.12); Sound.toca("ruge", 0.0, 0.85)
		"golpe": gesto("golpe", 0.1); _alvo = Game.jogador.global_position.x; Sound.toca("puxa_ar", -2.0, 0.55)
		"varre": gesto("varre", 0.12); Sound.toca("puxa_ar", -2.0, 0.45)
		"cima": gesto("salta", 0.1); _de = global_position.x; _alvo = clampf(Game.jogador.global_position.x, arena.x + 1.4, arena.y - 1.4); Sound.toca("puxa_ar", -1.0, 0.6)
		"chora": gesto("chovendo", 0.4); alvejavel = true

# ---------------------------------------------------------------- o que ele decide
func _ia(dt: float) -> void:
	var j := Game.jogador; var p := j.global_position; var x := global_position.x
	if estado not in ["golpe", "cima", "some", "baixa", "tonto", "chora"]: vira_para(p, dt, 7.0)
	match estado:
		"espera":
			var quer := clampf(p.x + CASA * (signf(x - p.x) if absf(x - p.x) > 0.3 else 1.0), arena.x + 1.2, arena.y - 1.2)
			if humor == "furia": quer = clampf(p.x + 3.2 * signf(x - p.x + 0.01), arena.x + 1.2, arena.y - 1.2)
			var d := quer - x; var v := (2.0 if humor == "riso" else 2.3) * float(absf(d) > 0.4); global_position.x += signf(d) * minf(v * dt, absf(d)); global_position.z = lerpf(global_position.z, 0.0, minf(dt * 2.0, 1.0))
			var g := ("anda_" if v > 0.0 else "parado_") + humor; if _gesto != g and _levou < 0.1: gesto(g, 0.25)
			if v > 0.0 and _gesto == g: corpo.ap.speed_scale = v / float(PASSO[humor]) * signf(d) * lado      # recua de frente para ele
			if espera_cena or Game.cena or segura: return
			if t > _folego: _proximo()
		"joga": _joga()
		"some": _duplica()
		"baixa": _alcapao(p)
		"tonto":
			if t > _tonteira(): muda("espera")
		"urra":
			if t > 0.62 and not _bateu: _bateu = true; Game.cam.treme(0.7); RagePool.onda(global_position, 3.4, 0.5); _poca(global_position + Vector3(-1.9 * lado, 0, 0.5)); _poca(global_position + Vector3(1.7 * lado, 0, -0.6))
			if t > 1.7: muda("espera")
		"golpe": _corre(dt, p)
		"varre": _anel(p)
		"cima": _salta(p)
		"chora": _chora(dt, p)

func _proximo() -> void:
	_seq += 1
	match humor:
		"riso": muda((["joga", "baixa", "some", "joga"] if fase == 0 else ["some", "joga", "baixa", "joga", "some"])[(_seq - 1) % (4 if fase == 0 else 5)])
		"furia": muda("urra" if _seq == 1 else ["golpe", "varre", "cima", "golpe", "cima"][(_seq - 2) % 5])
		"choro": muda("chora")

# ---------------------------------------------------------------- riso
func _joga() -> void:
	var n := 3 if fase == 0 else 4
	for i in range(1, n): if t > 0.45 + 0.34 * i and not _marca.has("g%d" % i): _marca["g%d" % i] = true; gesto("joga", 0.08); corpo.ap.seek(0.45)      # colhe outra: cada uma sai da mão
	for i in n:
		if t > 0.62 + 0.34 * i and not _marca.has(i): _marca[i] = true; var a := corpo.mao("R"); MaskOrb.joga(Vector3(a.x, maxf(a.y, chao() + 1.0), 0.1), Game.jogador.centro() + Vector3(0, 0.25 * (i % 2), 0), ficha.dano * 0.7, 6.6, self, [3, 0, 1, 2][i % 4]); Sound.toca("vira", -4.0, 1.2 + 0.1 * i)
	if t > 0.62 + 0.34 * n + 1.1: muda("espera")

## Uma máscara voltou nele. Duas seguidas, e ele perde a deixa.
func devolvida() -> void:
	if estado in ["tonto", "some", "baixa"] or humor != "riso": return
	_voltaram += 1; if _voltaram >= 2: _voltaram = 0; muda("tonto")

## Some numa volta e volta em três. Só ele não ri: olha para a almofada pequena.
func _duplica() -> void:
	if t > 0.42 and not _bateu:
		_bateu = true; _fumaca(global_position); fecha(true); var l := [-3.4, 0.4, 3.8]; l.shuffle(); var meio := clampf(Game.jogador.global_position.x + 1.4, arena.x + 5.4, arena.y - 5.4)
		global_position = Vector3(meio + l[0], Game.nivel.altura(meio + l[0]), -0.6); corpo.vulto(true); for k in duplos.size(): duplos[k].surge(Vector3(meio + l[k + 1], Game.nivel.altura(meio + l[k + 1]), -0.6), 0.43)      # os três aparecem juntos e iguais: a pista é só quem ri
	if t > 0.85 and not visible: fecha(false); _fumaca(global_position); gesto("parado_riso", 0.0); Sound.toca("riso", -4.0, 0.8)
	if visible and _bateu: _olha = almofada if almofada != Vector3.INF else global_position + Vector3(0, 0, -3); var d := _olha - global_position; yaw = lerp_angle(yaw, atan2(d.x, d.z), 0.12); rotation.y = yaw; if dica and int(t * 3.0) != int((t - 0.017) * 3.0): Game.combate.fx.respingo(centro() + Vector3(0, 1.0, 0.3), Vector3.UP, 1.4, 5, [Color("ffb52e"), Color("fff2c8")], 0.05, 0.7)
	if t > 12.0: _some_duplos(true); muda("espera")

func _some_duplos(jogam := false) -> void:
	for d in duplos: if d.em_cena: if jogam: MaskOrb.joga(d.centro(), Game.jogador.centro(), ficha.dano * 0.6, 6.0, self, 1)
	for d in duplos: d.vai_embora()

## Um dos que riem levou o golpe: era só tinta.
func acertou_duplo(_d: MaskDouble) -> void: errou.emit(); Sound.toca("riso", -2.0, 1.1); if not duplos.any(func(q: MaskDouble) -> bool: return q.em_cena) and estado == "some": t = maxf(t, 6.0)

func _alcapao(p: Vector3) -> void:
	if t < 0.44: _alto = -2.6 * smoothstep(0.26, 0.44, t)                              # agacha e cai pelo alçapão
	if t > 0.44 and not _marca.has("a"): _marca.a = true; _fumaca(global_position); Sound.toca("tampa", 0.0, 0.7); fecha(true)
	if t > 0.7 and t < 1.35: _alvo = clampf(p.x, arena.x + 1.0, arena.y - 1.0); if int(t * 6.0) != int((t - 0.017) * 6.0): Game.combate.fx.onda(Vector3(_alvo, Game.nivel.altura(_alvo) + 0.06, p.z), 1.2, Color("9a4dff"), 0.35, 0.18)
	if t > 1.35 and not _marca.has("b"): _marca.b = true; _marca.z = p.z; Game.combate.fx.onda(Vector3(_alvo, Game.nivel.altura(_alvo) + 0.06, p.z), 1.4, Color("ff5a8a"), 0.45, 0.3); Sound.toca("mira", -3.0, 0.7)
	if t > 1.85 and not _bateu:
		_bateu = true; global_position = Vector3(_alvo, Game.nivel.altura(_alvo), clampf(_marca.z, -1.2, 1.2)); fecha(false); _alto = 0.0; gesto("gargalha", 0.0); _fumaca(global_position); Sound.toca("tampa", 1.0, 1.1); Sound.toca("riso", -2.0, 0.9); Game.cam.treme(0.5); Game.combate.golpe_em(global_position + Vector3(0, 0.7, 0), 1.05, ficha.dano, global_position + Vector3(0, 0, -1))
	if _bateu: var u := t - 1.85; _alto = maxf(1.5 * sin(minf(u / 0.7, 1.0) * PI), 0.0)
	if t > 3.6: muda("espera")

func _fumaca(p: Vector3) -> void: Game.combate.fx.respingo(p + Vector3(0, 1.0, 0.2), Vector3.UP, 4.2, 26, tinta(), 0.16, 0.7); Game.combate.fx.mancha(Vector3(p.x, Game.nivel.altura(p.x), p.z), 1.6, tinta(), 1.6)

# ---------------------------------------------------------------- fúria
func _poca(p: Vector3) -> void:
	if ardem() >= (2 if fase == 0 else 3): return
	pocas.append(RagePool.nova(Game.nivel, Vector3(clampf(p.x, arena.x + 1.2, arena.y - 1.2), 0, clampf(p.z, -1.4, 1.5)), Vector2(2.7, 1.5), randf_range(-0.4, 0.4)))

## Corre e varre com a mão de pincel. A linha no chão avisa.
func _corre(dt: float, p: Vector3) -> void:
	if t < 0.40: _alvo = p.x; vira_para(p, dt, 9.0)
	if t > 0.12 and not _marca.has("a"): _marca.a = true; for k in 4: var x := lerpf(global_position.x, _alvo, (k + 1) / 4.0); Game.combate.fx.onda(Vector3(x, Game.nivel.altura(x) + 0.06, 0.1), 0.7, Color("ff4a30"), 0.5, 0.22)
	if t > 0.62 and not _marca.has("b"): _marca.b = true; _de = global_position.x; _alvo = clampf(_alvo + 1.6 * signf(_alvo - _de), arena.x + 1.0, arena.y - 1.0); Sound.toca("corte", 0.0, 0.6)
	if t > 0.62 and t < 1.0:
		global_position.x = lerpf(_de, _alvo, smoothstep(0.62, 1.0, t)); global_position.z = lerpf(global_position.z, p.z * 0.7, minf(dt * 6.0, 1.0)); if randf() < dt * 40.0: Game.combate.fx.respingo(global_position + Vector3(0, 0.4, 0.3), Vector3(-signf(_alvo - _de), 0.7, 0), 3.4, 5, tinta(), 0.10, 0.5)
		if not _bateu and Game.combate.golpe_em(global_position + Vector3(0.7 * signf(_alvo - _de), 0.8, 0), 1.0, ficha.dano, global_position) != "longe": _bateu = true
	if t > 1.0 and not _marca.has("c"): _marca.c = true; _poca(global_position + Vector3(-1.4 * signf(_alvo - _de), 0, 0.2)); Game.cam.treme(0.35)
	if t > 2.0: muda("espera")

## O anel rente ao chão: é para pular.
func _anel(p: Vector3) -> void:
	if t > 0.25 and not _marca.has("a"): _marca.a = true; Game.combate.fx.onda(global_position + Vector3(0, 0.07, 0), 1.8, Color("ff4a30"), 0.65, 0.3)
	if t > 0.95 and not _marca.has("b"): _marca.b = true; RagePool.onda(global_position, 9.0, 1.1, 0.16); Sound.toca("pancada", 0.0, 0.75); Game.cam.treme(0.6)
	if t > 0.95 and t < 2.05 and not _bateu:
		var r := 9.0 * (t - 0.95) / 1.1; if absf(absf(p.x - global_position.x) - r) < 0.42: if p.y - Game.nivel.altura(p.x) < 0.45: _bateu = true; Game.jogador.recebe(ficha.dano * 0.8, global_position)
	if t > 2.5: muda("espera")

## Sobe e despenca onde o Sakray estava.
func _salta(p: Vector3) -> void:
	if t < 0.62: _alvo = clampf(p.x, arena.x + 1.4, arena.y - 1.4)
	if t > 0.62 and not _marca.has("a"): _marca.a = true; Game.combate.fx.onda(Vector3(_alvo, Game.nivel.altura(_alvo) + 0.06, 0), 1.7, Color("ff4a30"), 0.55, 0.28); Sound.toca("mira", -3.0, 0.6)
	var u := clampf((t - 0.36) / 0.76, 0.0, 1.0); global_position.x = lerpf(_de, _alvo, smoothstep(0.0, 1.0, u)); _alto = 1.2 * sin(u * PI)
	if t > 0.62 and not _marca.has("g"): _marca.g = true; gesto("cima", 0.14); corpo.ap.seek(0.65)      # as mãos descem junto com ele, em 1,12 s
	if t > 1.12 and not _bateu: _bateu = true; Sound.toca("pancada", 1.0, 0.6); Game.cam.treme(0.9); Game.congela(0.05); RagePool.onda(global_position, 2.6, 0.45); Game.combate.golpe_em(global_position + Vector3(0, 0.5, 0), 1.5, ficha.dano * 1.1, global_position + Vector3(0, 0, -1)); _poca(global_position + Vector3(1.6 * lado, 0, 0.3))
	if t > 2.3: muda("espera")

# ---------------------------------------------------------------- choro
var _prox := 1.4
func _chora(dt: float, p: Vector3) -> void:
	vira_para(Vector3(p.x, 0, 6.0), dt, 2.0); _alto = 0.0; global_position.z = lerpf(global_position.z, -0.3, minf(dt * 2.0, 1.0)); pausa_onda -= dt; if espera_cena or Game.cena or pausa_onda > 0.0: return
	_prox -= dt; if _prox < 0.0: _prox = 3.4 - 0.45 * calmo; Sound.toca("escorre", -4.0, 0.8); manda_onda()

## Uma onda baixa para cada lado, do tamanho de um pulo.
func manda_onda() -> void:
	for s: float in [-1.0, 1.0]:
		var o: MeshInstance3D = null; for q: MeshInstance3D in _folhas: if not q.visible: o = q; break
		if o == null: return
		o.visible = true; _ondas.append([o, global_position.x + s * 0.8, s, false, 0.0])
var _folhas: Array[MeshInstance3D] = []
func faz_ondas() -> void:
	for k in 6: var o := DoorPower.folha("onda"); o.visible = false; (o.material_override as ShaderMaterial).set_shader_parameter("azul", 0.0); (o.material_override as ShaderMaterial).set_shader_parameter("brilho", 0.35); Game.nivel.add_child(o); _folhas.append(o)

func _anda_ondas(dt: float) -> void:
	for q: Array in _ondas.duplicate():
		q[4] += dt; q[1] += q[2] * (3.6 + 0.4 * calmo) * dt; var x: float = q[1]; var y := Game.nivel.altura(x); var o: MeshInstance3D = q[0]; var cresce := smoothstep(0.0, 0.7, q[4]); o.global_position = Vector3(x, y + 0.55 * cresce, 0.1); o.scale = Vector3(-q[2] * 0.34, 0.36 * cresce, 1); (o.material_override as ShaderMaterial).set_shader_parameter("apaga", 1.0 - smoothstep(3.4, 4.0, q[4]))
		if randf() < dt * 14.0: Game.combate.fx.respingo(Vector3(x + q[2] * 0.4, y + 0.3, 0.3), Vector3(q[2], 1.0, 0), 2.4, 3, [Color("0c1c46"), Color("5aa6ff")], 0.07, 0.5)
		var p := Game.jogador.global_position
		if not q[3] and q[4] > 0.5 and q[4] < 3.6 and absf(p.x - x) < 0.5 and p.y - y < 0.75 and not Game.cena: q[3] = true; if Game.jogador.recebe(ficha.dano * 0.55, Vector3(x - q[2], y, 0)) != "nada": Game.jogador.velocity.x = q[2] * 5.0
		if q[4] > 4.0 or x < arena.x - 0.5 or x > arena.y + 0.5: o.visible = false; _ondas.erase(q)
func limpa_ondas() -> void:
	for q: Array in _ondas: (q[0] as Node3D).visible = false
	_ondas.clear()

# ---------------------------------------------------------------- apanhar
func recebe(dano: float, dir: Vector3, _forca: float) -> void:
	if not alvejavel or _morto or rendido: return
	if humor == "choro": Sound.toca("escorre", -6.0, 1.3); bateu_no_choro.emit(); return                              # o golpe passa como passaria na chuva
	if estado == "some" and _bateu: _some_duplos(); muda("tonto")
	var no_chao := estado == "tonto"; if protegido() and not no_chao: dano *= 0.10; Sound.toca("bloqueio", -5.0, 0.7)
	var teto := vida_max * (0.20 if no_chao else 0.05); dano = minf(dano * (1.35 if no_chao else 1.0), maxf(teto - _levou, 0.0) + 0.4); _levou += dano; super.recebe(dano, dir, 0.0); if rendido: return
	if _levou >= teto:
		if no_chao: muda("espera"); _folego = 0.8
		elif estado == "espera" and humor == "riso" and absf(Game.jogador.global_position.x - global_position.x) < 2.6: muda("baixa")            # perto demais: ele sai pelo alçapão

func _tonteira() -> float: return 3.4 if humor == "riso" else 4.2

func _apanhou(_d: float) -> void: if fase == 0 and vida < vida_max * 0.5: fase = 1
## Vencida, a máscara racha: a história continua dali.
func _vencido() -> void: acaba()
func acaba() -> void:
	rendido = true; alvejavel = false; vel = Vector3.ZERO; _some_duplos(); limpa_ondas(); for q in pocas: if is_instance_valid(q): q.repinta(1.0)
	fecha(false); alvejavel = false; estado = "vencido"; t = 0.0; gesto("tonto", 0.15); corpo.rachadura(0.5); Game.combate.venceu.emit(self); morreu.emit()

func _exit_tree() -> void:
	for o in _folhas: if is_instance_valid(o): o.queue_free()
	for d in duplos: if is_instance_valid(d): Game.combate.tira(d); d.queue_free()
	for q in pocas: if is_instance_valid(q): q.seca()

## O gesto acabou e ele continua no mesmo golpe: volta a respirar em vez de congelar.
func _respira() -> void: if _gesto != "" and not corpo.ap.is_playing() and _gesto not in ["cai", "chama"]: gesto("parado_" + humor, 0.3)

var _tinha := false
func _process(dt: float) -> void:
	_respira()
	if rendido: t += dt; _flash = maxf(_flash - dt * 7.0, 0.0); param(&"flash", _flash * 0.85)
	else: super._process(dt)
	if humor == "furia" and not rendido:                                              # apagou-se a última poça vermelha: acabou o fôlego dele
		var a := ardem(); if a > 0: _tinha = true
		elif _tinha and estado in ["espera", "varre", "golpe"] and _alto < 0.1: _tinha = false; muda("tonto")
	if not _ondas.is_empty(): _anda_ondas(dt)
	global_position.y = chao() + _alto
