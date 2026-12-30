class_name StagehandEnemy
extends InkEnemy
## O Contrarregra: o ajudante de palco de preto que todos combinam de não ver. Tira de cena tudo o que dói.
## Vive no teto, fora do alcance. O lugar deste nó no chão é onde está o que se pode acertar: a mão que ficou presa, ou o corpo, quando o vento de uma porta o derruba.
## Bate com a palma, varre o palco com o braço e puxa marionetes. Quem comanda a luta é scripts/story/door_fight.gd.

const PECAS := [["tronco", ""], ["cabeca", "tronco"], ["veu", "cabeca"], ["barra", "tronco"], ["braco_L", "tronco"], ["ante_L", "braco_L"], ["mao_L", "ante_L"], ["dedos_L", "mao_L"], ["braco_R", "tronco"], ["ante_R", "braco_R"], ["mao_R", "ante_R"], ["dedos_R", "mao_R"], ["gancho", ""]]
const BRACO := 1.30
const ANTE := 1.40
const NO_ALTO := 1.55                          # quanto o corpo pende acima do chão
const AVISO := 0.95                            # da sombra no chão até a palma
const PRESA := 1.9                             # segundos com a mão no tatame
var espera_cena := false
var rig: PuppetRig
var corpo := Vector3.ZERO                      # onde ele está pendurado, no mundo (os pés, se tivesse)
var quer := Vector3.ZERO                       # para onde o corpo vai
var maos := {"L": Vector3.INF, "R": Vector3.INF}      # onde cada mão deve estar (INF = pendendo)
var _m := {"L": Vector3.ZERO, "R": Vector3.ZERO}
var _qual := "R"
var _alvo := Vector3.ZERO
var _bateu := false
var _marca := {}
var _seq := 0
var _folego := 1.2
var _yaw := 0.0
var _incl := 0.0                               # quanto ele se debruça
var _queda := 0.0                              # 1 = caído no chão
var quieto := false                             # parado de verdade, para o Sakray pintar nele
var _sem_capuz := 0.0
var _gira := 0.0
var guia := 0.0                                # na corrida ele vai este tanto à frente do Sakray
var sobe := 0.0                                # puxado para o teto (as cenas da história)
var baixo := 0.0                               # 1 = pendurado perto do chão
var reverencia := 0.0
var _baixo := 0.0
var _curva := 0.0
var alvo_cena := Vector3.INF                   # o desenho que ele quer tirar do palco
signal pegou
var _levou := 0.0                             # quanto apanhou desta vez: passou da conta, os fios o puxam de volta
var fase := 0                                  # 1 = mais bravo

func _corpo() -> void: firme = 0.0; rig = PuppetRig.new(self, "contrarregra", PECAS, escala); _some = 0.0; rig.param("alto", 3.0); rig.param("solto", 0.05); alvejavel = false
func cores(_c: Dictionary) -> void: rig.cores()
func param(n: StringName, v: Variant) -> void: if rig: rig.param(n, v)
func faz(e: String) -> void: muda(e)
func ocupa() -> bool: return estado == "caido"
func centro() -> Vector3: return global_position + Vector3(0, 0.55, 0) if estado != "caido" else global_position + Vector3(0, 0.8, 0)
func no_alto() -> Vector3: return corpo + Vector3(0, 2.4, 0)
func poe_em(p: Vector3) -> void: corpo = p; quer = p; for l: String in _m: _m[l] = _ombro(l) + Vector3(0, -2.6, 0)

func na_onda() -> void: if vivo() and estado in ["bate", "varre", "chama", "pega"] and not alvejavel: muda("espera"); _folego = 1.4
func no_sol(seg: float) -> void: if vivo() and estado != "caido": _cego = seg; muda("cego")
func no_vento() -> void: if vivo() and estado != "caido": muda("caido")
var _cego := 3.0

func _entra(e: String) -> void:
	_bateu = false; _marca = {}; _levou = 0.0; var j := Game.jogador
	match e:
		"nasce": alvejavel = false
		"espera": alvejavel = false; maos.L = Vector3.INF; maos.R = Vector3.INF; _folego = randf_range(0.6, 1.1) * (0.75 if fase > 0 else 1.0)
		"bate": alvejavel = false; _qual = "R" if j.global_position.x < corpo.x else "L"; _alvo = j.global_position; Sound.toca("puxa_ar", -4.0, 0.6)
		"varre": alvejavel = false; _qual = "R" if _seq % 2 == 0 else "L"; Sound.toca("puxa_ar", -3.0, 0.45)
		"chama": alvejavel = false; Sound.toca("fio", 0.0, 0.5)
		"cego": Sound.toca("ruge", -6.0, 1.5); alvejavel = true
		"caido": alvejavel = true; Sound.toca("fio", 2.0, 1.9); Sound.toca("ruge", -4.0, 1.2)

func _ia(dt: float) -> void:
	var j := Game.jogador; var p := j.global_position; var ch := Game.nivel.altura(p.x)
	match estado:
		"espera":
			quer = Vector3(clampf(p.x + (guia if guia > 0.0 else 1.1 * signf(corpo.x - p.x)), arena.x + 1.6, arena.y - 1.6), 0, -1.1); global_position = Vector3(corpo.x, chao(), 0); if espera_cena or Game.cena: return
			if t > _folego and guia > 0.0: _seq += 1; muda("bate"); return
			if t > _folego and alvo_cena != Vector3.INF and _seq % 5 == 3: _seq += 1; muda("pega"); return
			if t > _folego: _seq += 1; muda(["bate", "varre", "bate", "chama"][(_seq - 1) % 4] if Game.combate.vivos() < 5 else ["bate", "varre"][_seq % 2])
		"bate":
			if t < AVISO * 0.62: _alvo = Vector3(clampf(p.x + (3.4 if guia > 0.0 else 0.0), arena.x + 0.6, arena.y - 0.6), 0, clampf(p.z, -1.8, 1.9)); _alvo.y = Game.nivel.altura(_alvo.x)
			if not _marca.has("a"): _marca.a = true; Game.combate.fx.onda(_alvo + Vector3(0, 0.06, 0), 1.5, Color("9a4dff"), 0.5, 0.18)
			if t > AVISO * 0.62 and not _marca.has("b"): _marca.b = true; Game.combate.fx.onda(_alvo + Vector3(0, 0.06, 0), 1.35, Color("ff5a8a"), 0.4, 0.3); Sound.toca("mira", -3.0, 0.7)
			quer = Vector3(_alvo.x + (0.7 if _qual == "R" else -0.7), 0, -1.0); maos[_qual] = _alvo + Vector3(0, 3.0 - 0.5 * smoothstep(0.0, 0.5, t) if t < AVISO - 0.10 else 0.52, 0.1)
			if t > AVISO and not _bateu:
				_bateu = true; alvejavel = true; global_position = _alvo; Game.cam.treme(0.9); Game.congela(0.05); Sound.toca("pancada", 0.0, 0.7); Game.combate.fx.respingo(_alvo + Vector3(0, 0.1, 0), Vector3.UP, 5.5, 22, InkFx.SOMBRA, 0.13, 0.7); Game.combate.fx.onda(_alvo + Vector3(0, 0.07, 0), 2.6, Color("9a4dff"), 0.5, 0.16)
				if Game.combate.golpe_em(_alvo + Vector3(0, 0.5, 0), 1.15, ficha.dano, _alvo + Vector3(0, 0, -1)) == "aparou": t -= 0.9; _flash = 1.0
			if t > AVISO + PRESA * (0.32 if guia > 0.0 else 0.8 if fase > 0 else 1.0): muda("espera")
		"varre":                                                                              # o braço passa rente ao tatame: é para pular
			var s := 1.0 if _qual == "R" else -1.0; var a := clampf(quer.x - s * 5.4, arena.x + 0.3, arena.y - 0.3); var b := clampf(quer.x + s * 5.4, arena.x + 0.3, arena.y - 0.3)
			if t < 0.2: quer = Vector3(clampf(p.x, arena.x + 2.5, arena.y - 2.5), 0, -1.6)
			var u := smoothstep(1.0, 1.75, t); var x := lerpf(a, b, u); var y := Game.nivel.altura(x); maos[_qual] = Vector3(x, y + (1.7 - 1.3 * smoothstep(0.5, 0.95, t)), 0.3)
			if t > 0.15 and not _marca.has("a"): _marca.a = true; for k in 5: var q := lerpf(a, b, k / 4.0); Game.combate.fx.onda(Vector3(q, Game.nivel.altura(q) + 0.06, 0.2), 0.8, Color("ff5a8a"), 0.7, 0.2)
			if t > 1.0 and t < 1.75:
				if not _marca.has("b"): _marca.b = true; Sound.toca("sopro", 1.0, 0.6)
				if randf() < dt * 40.0: Game.combate.fx.respingo(Vector3(x, y + 0.15, 0.4), Vector3(s, 0.7, 0), 3.6, 4, InkFx.SOMBRA, 0.09, 0.5)
				if not _bateu and absf(p.x - x) < 0.75 and p.y - ch < 0.75: _bateu = true; j.recebe(ficha.dano * 0.85, Vector3(x - s, y, 0))
			if t > 1.75: alvejavel = true; global_position = Vector3(x, y, 0.3)
			if t > 3.1: muda("espera")
		"chama":
			maos.L = corpo + Vector3(1.0, 3.6, 0.6); maos.R = corpo + Vector3(-1.0, 3.6, 0.6)
			if t > 0.8 and not _bateu:
				_bateu = true; Sound.toca("fio", 2.0, 0.8)
				for k in 2 if Game.combate.vivos() < 4 else 1: var x := clampf(p.x + (2.8 if k == 0 else -2.8), arena.x + 1.0, arena.y - 1.0); Game.combate.cria("marionete", Vector3(x, Game.nivel.altura(x), 0.4 - 0.8 * k), {"arena": arena, "nasce_t": 0.15 + 0.2 * k})
			if t > 1.7: muda("espera")
		"pega":                                                                               # estica a mão até o desenho: quem bater nela a tempo salva a cena
			quer = Vector3(clampf(alvo_cena.x + 1.4, arena.x + 1.6, arena.y - 1.6), 0, -1.6); maos.R = alvo_cena + Vector3(0, 0, 0.15 * sin(t * 9.0)); if not alvejavel and t > 0.5: alvejavel = true; Sound.toca("mira", -2.0, 0.5)
			global_position = Vector3(alvo_cena.x, chao(), alvo_cena.z + 0.3); if t > 3.4 and not _bateu: _bateu = true; pegou.emit()
			if t > 3.8: muda("espera")
		"cego":                                                                               # a luz: ele cobre o véu com uma das mãos, e a outra procura o chão
			maos.R = Vector3(corpo.x - 0.9, chao() + 0.5, 0.2); maos.L = corpo + Vector3(0.15, 2.3, 0.6); global_position = Vector3(corpo.x - 0.9, chao(), 0.2); if t > _cego: muda("espera")
		"caido":
			_queda = minf(_queda + dt * 3.2, 1.0); quer.z = 0.0; global_position = Vector3(corpo.x, chao(), 0.1); var y := chao(); maos.L = Vector3(corpo.x + 1.6, y + 0.35, 0.5); maos.R = Vector3(corpo.x - 1.6, y + 0.35, 0.5)
			if t > 0.32 and not _bateu: _bateu = true; Game.cam.treme(1.0); Sound.toca("pancada", 1.0, 0.55); Game.combate.fx.respingo(global_position + Vector3(0, 0.2, 0), Vector3.UP, 6.0, 26, InkFx.SOMBRA, 0.16, 0.8)
			if t > 5.6: muda("espera")

func recebe(dano: float, dir: Vector3, _forca: float) -> void:
	if not alvejavel: return                                                                    # no teto nada o alcança
	var teto := vida_max * (0.16 if estado == "caido" else 0.09 if estado == "cego" else 0.055); dano = minf(dano * (1.45 if estado == "caido" else 1.0), maxf(teto - _levou, 0.0) + 0.5); _levou += dano; super.recebe(dano, dir, 0.0)
	if not rendido and _levou >= teto and alvejavel: Sound.toca("fio", 0.0, 0.9); muda("espera"); _folego = 0.9
func _apanhou(_d: float) -> void:
	if estado == "pega": _bateu = true; Game.combate.fx.clarao(maos.R, 2.4, 0.3, 1.0, 1.2); muda("espera"); _folego = 1.3
	if fase == 0 and vida < vida_max * 0.5: fase = 1
## Vencido, ele não some: a história ainda precisa dele (tira o capuz, faz a reverência).
func _vencido() -> void: rendido = true; alvejavel = false; vel = Vector3.ZERO; muda("caido"); Game.combate.venceu.emit(self); morreu.emit()

func _process(dt: float) -> void:
	if estado == "nasce":
		t += dt; if corpo == Vector3.ZERO: poe_em(Vector3(global_position.x, 0, -1.1))
		if t >= nasce_t + 0.7: muda("espera")
	elif not rendido: super._process(dt)
	else: t += dt; _flash = maxf(_flash - dt * 7.0, 0.0); _queda = minf(_queda + dt * 3.0, 1.0) if estado == "caido" else maxf(_queda - dt * 1.2, 0.0)
	if estado != "caido": _queda = maxf(_queda - dt * 1.6, 0.0)
	_baixo = lerpf(_baixo, baixo, 1.0 - exp(-dt * 2.0)); _curva = lerpf(_curva, reverencia, 1.0 - exp(-dt * 3.0))
	corpo = corpo.lerp(Vector3(quer.x, 0, quer.z), 1.0 - exp(-dt * (2.6 if estado != "bate" else 4.2))); corpo.y = Game.nivel.altura(corpo.x) + NO_ALTO * (1.0 - _queda) - 1.05 * _queda + (4.6 * pow(1.0 - clampf((t - nasce_t) / 0.7, 0.0, 1.0), 2.0) if estado == "nasce" else 0.0) + sobe - 1.5 * _baixo * (1.0 - _queda) + (0.0 if quieto else 0.06 * sin(Time.get_ticks_msec() * 0.0016))
	rig.param("pivo", Vector3(corpo.x, corpo.y, corpo.z)); rig.param("flash", _flash * 0.85); rig.param("energia", 2.6 if estado in ["bate", "varre"] and not alvejavel else 1.0); _articula(dt)

func _ombro(l: String) -> Vector3: return corpo + Vector3(0.36 if l == "L" else -0.36, 2.08, 0.0)
## Tudo é contado no mundo e depois trazido para o nó: ele nunca gira.
func _articula(dt: float) -> void:
	var s := 0.0 if quieto else Time.get_ticks_msec() * 0.001; var inv := global_transform.affine_inverse(); var j := Game.jogador; var olha := clampf((j.global_position.x - corpo.x) * 12.0, -48.0, 48.0) if j else 0.0; _yaw = lerpf(_yaw, olha, 1.0 - exp(-dt * 3.0)); _incl = lerpf(_incl, 20.0 if estado in ["bate", "varre"] else 58.0 * _queda, 1.0 - exp(-dt * 4.0))
	rig.poe({"tronco": Vector3(8 + _incl * 0.6 + 55.0 * _curva, _yaw * 0.4 + _gira, 3 * sin(s * 0.9)), "cabeca": Vector3(10 + _incl * 0.3 + 4 * sin(s * 1.3), _yaw * 0.5, 8 * sin(s * 0.7)), "veu": Vector3(-150.0 * _sem_capuz, 0, 0), "barra": Vector3(-_incl * 0.5 + 4 * sin(s * 1.1), 0, 5 * sin(s * 0.8)), "dedos_L": Vector3(-14 + 8 * sin(s * 2.0), 0, 0), "dedos_R": Vector3(-14 + 8 * sin(s * 2.0 + 1.0), 0, 0)})
	rig.raiz = Transform3D(Basis(), inv * corpo)
	for l: String in ["L", "R"]:
		var lado_ := 1.0 if l == "L" else -1.0; var o := _ombro(l) + Basis.from_euler(Vector3(deg_to_rad(8 + _incl * 0.6 + 55.0 * _curva), 0, 0)) * Vector3(0, 0.9, 0) - Vector3(0, 0.9, 0); var a: Vector3 = maos[l]; var solta := a == Vector3.INF
		if solta: a = o + Vector3(lado_ * 0.25 + 0.12 * sin(s * 1.2 + lado_), -2.35 + 0.08 * sin(s * 1.7), 0.35)
		var d := a - o; if d.length() > 2.66: a = o + d.normalized() * 2.66
		_m[l] = (_m[l] as Vector3).lerp(a, 1.0 - exp(-dt * (4.0 if solta else 22.0 if estado in ["bate", "varre"] else 9.0))); var m: Vector3 = _m[l]; if m.distance_to(o) > 2.68: m = o + (m - o).normalized() * 2.68
		var c := PuppetRig.cotovelo(o, m, BRACO, ANTE, Vector3(lado_ * 1.0, 0.7, -0.5)); var t1 := PuppetRig.estica(inv * o, inv * c); var t2 := PuppetRig.estica(inv * c, inv * m); rig.fixa["braco_" + l] = t1; rig.fixa["ante_" + l] = t2
		var chata := not solta and m.y - Game.nivel.altura(m.x) < 0.75; rig.fixa["mao_" + l] = Transform3D(Basis.from_euler(Vector3(deg_to_rad(-62.0), 0, 0)) if chata else t2.basis, inv * m)
	rig.fixa["gancho"] = Transform3D(Basis(), inv * Vector3(corpo.x * 1.0, Game.nivel.altura(corpo.x) + 6.2 + sobe, corpo.z - 0.3)); rig.aplica(1.0 - exp(-dt * 9.0))
