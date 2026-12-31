class_name MimicEnemy
extends InkEnemy
## Imitador: gente da festa sem rosto, tomada pela tinta, atrás de uma máscara que sorri. Repete o último golpe do Sakray um segundo depois, com a mesma força,
## riscando no ar, em roxo, a mesma arma. Três rachaduras e a máscara cai: a tinta escorre e fica a pessoa, ajoelhada e viva. Só a máscara se quebra.
## Racha: o golpe forte enquanto ele copia um fraco; aparar a cópia; ou muitos golpes seguidos na máscara.

signal liberto(quem: MimicEnemy)
const ATRASO := 1.0                            # do golpe do Sakray até a cópia bater
const JUNTOS := 2                              # quantos copiam ao mesmo tempo
const AGUENTA := 34.0                          # quanto a máscara leva antes de rachar só na insistência
const FORTE := 6.0                             # força a partir da qual um golpe conta como forte
const TINTA_ROXA := {"cor": Color("6a24ff"), "borda": Color("9a3cff"), "veio": Color("e58bff"), "plano": Color("33106e"), "fundo": Color("0d0618")}
static var _ouvido := {"n": 0, "giro": false, "tipo": "lanca", "id": 0, "faz": 99.0}
static var _antes := [0, 0, 0.0]               # estado, golpe e tempo da arma dele no quadro anterior
static var _quadro := -1
static var _sorte := 0
var mascara_ := -1                             # -1: a próxima da fila
var roupa := -1
var corpo: FestivalBody
var rachaduras := 0
var dancando := false                          # na roda, antes da luta: não vê ninguém
var _roda := [Vector3.ZERO, 0.0, 0.0, 0.0]     # centro, raio x, raio z, lugar
var _id := 0
var _golpe := {"n": 0, "giro": false}
var _dir := Vector3.RIGHT
var _dir3 := Vector3.RIGHT
var _de := Vector3.ZERO
var _folga := 0.0
var _espera := 0.6
var _bateu := false
var _solta := false
var _soltou := -1.0
var _u := 0.0
var _arma: InkWeapon
var _armas := {}
var _risco: InkTrail
var _lugar := 0.0                              # onde ele fica em volta do Sakray
var _qual_danca := "danca_a"
var _inclina := 0.0

func _corpo() -> void:
	_sorte += 1; var m := mascara_ if mascara_ >= 0 else _sorte % 4; var r := roupa if roupa >= 0 else (_sorte * 3) % FestivalBody.ROUPAS.size(); corpo = FestivalBody.new("festeira" if m in [0, 1] else "festeiro", m, r, _sorte); add_child(corpo); modelo = corpo; mats = corpo.mats
	_lugar = [0.0, 0.8, -0.8, PI][_sorte % 4]; _qual_danca = "danca_a" if _sorte % 2 else "danca_b"; _risco = roxo(InkTrail.new()); _risco.vida = 0.5; _risco.max_pontos = 60; _risco.entra = 0.3; add_child(_risco); tres_quartos = true

## O risco da cópia: o mesmo traço dele, em roxo aceso.
static func roxo(r: InkTrail) -> InkTrail: r.afila = 0.12; r._cores(Color(0.10, 0.02, 0.20), Color(0.50, 0.14, 1.0), Color(0.93, 0.58, 1.0), 1.15, 0.50); return r

func cores(_c: Dictionary) -> void: pass       # a roupa é dele; a tinta roxa mora no material
func param(nome: StringName, v: Variant) -> void: corpo.param(nome, v)

# ---------------------------------------------------------------- o ouvido de todos: qual foi o último golpe
static func _escuta(dt: float) -> void:
	var q := Engine.get_process_frames(); if q == _quadro: return
	_quadro = q; _ouvido.faz += dt; var j := Game.jogador; if j == null or j.arma == null or j.arma.arma == null: return
	var a: MindWeapon = j.arma; var novo: bool = a.estado == MindWeapon.GOLPE and (_antes[0] != MindWeapon.GOLPE or _antes[1] != a._n or a.t < _antes[2]); _antes = [a.estado, a._n, a.t]
	if novo: _ouvido = {"n": a._n, "giro": a._giro_ar and a._n < 2, "tipo": a.arma.tipo, "id": int(_ouvido.id) + 1, "faz": 0.0}

func copiando() -> bool: return estado == "copia"
static func quantos_copiam() -> int: return Game.combate.inimigos.filter(func(e: InkEnemy) -> bool: return e is MimicEnemy and e.vivo() and e.copiando()).size()

# ---------------------------------------------------------------- a dança
## Entra na roda e dança no tempo do tambor até a missão chamar `luta()`. `lugar` de 0 a 1 em volta do centro.
func na_roda(centro_: Vector3, raio_x := 4.2, raio_z := 2.0, lugar := 0.0) -> void: dancando = true; alvejavel = false; _roda = [centro_, raio_x, raio_z, lugar]
func luta() -> void: dancando = false; alvejavel = true; _espera = randf_range(0.4, 1.4)
static func todos_na_roda(centro_: Vector3, raio_x := 4.2, raio_z := 2.0) -> void:
	var l := Game.combate.inimigos.filter(func(e: InkEnemy) -> bool: return e is MimicEnemy and e.vivo()); for i in l.size(): (l[i] as MimicEnemy).na_roda(centro_, raio_x, raio_z, float(i) / l.size())
static func todos_lutam() -> void:
	for e: InkEnemy in Game.combate.inimigos:
		if e is MimicEnemy: (e as MimicEnemy).luta()

func _entra(e: String) -> void:
	match e:
		"espera": if global_position.x < Game.jogador.global_position.x: _lugar = PI - _lugar
		"copia": _comeca_copia()
		"racha": corpo.toca("racha", 0.06); corpo.avisa(false); _larga_arma(); vel = Vector3(-lado * 3.4, 0, 0)

func _process(dt: float) -> void:
	DrumBeat.passa(dt); _escuta(dt)
	if rendido: _livre(dt); return
	super(dt)

func _ia(dt: float) -> void:
	global_position.y = chao(); var q := alvo_pos(); var d := q - global_position; d.y = 0.0; var l := d.length()
	if dancando:
		var a := (DrumBeat.fase * 0.035 + float(_roda[3])) * TAU; var p: Vector3 = _roda[0] + Vector3(cos(a) * float(_roda[1]), 0, sin(a) * float(_roda[2])); vel = ((p - global_position) * Vector3(1, 0, 1)).limit_length(1.0) * 3.0; _danca(dt); vira_para(_roda[0], dt, 5.0); return
	match estado:
		"copia": _copia(dt, d, l)
		"racha":
			vel = vel.move_toward(Vector3.ZERO, dt * 9.0); if t > 1.15: _espera = 0.5; _id = _ouvido.id; muda("ronda")
		_:
			_espera -= dt; var pos := q + Vector3(cos(_lugar) * 2.9, 0, sin(_lugar) * 1.5); if arena.x > -1e8 and (pos.x < arena.x + 0.6 or pos.x > arena.y - 0.6): _lugar = PI - _lugar
			var v := pos - global_position; v.y = 0.0; vel = vel.lerp(v.limit_length(1.0) * ficha.velocidade * (0.55 + 0.75 * _pisa()), 1.0 - exp(-dt * 5.0)); _danca(dt); vira_para(q, dt, 6.0)
			if _espera <= 0.0 and l < 7.5 and quantos_copiam() < JUNTOS:
				var ouviu: bool = int(_ouvido.id) != _id and float(_ouvido.faz) < 0.45
				if not ouviu and _espera > -3.6: return
				_golpe = _ouvido.duplicate(); _id = _ouvido.id
				if not ouviu: _golpe.faz = 0.0; _golpe.n = int(_golpe.n) % 2                           # sem golpe novo, ele provoca com o fraco
				muda("copia")

func _pisa() -> float: return pow(absf(sin(DrumBeat.fase * PI)), 1.5)
func _danca(_dt: float) -> void: corpo.na_batida(_qual_danca, DrumBeat.fase * 0.25 + _lugar * 0.08)

# ---------------------------------------------------------------- a cópia
func _pega(qual: String) -> void:
	if not _armas.has(qual):
		var a := InkWeapon.new(qual); add_child(a); a.top_level = true; roxo(a.rastro); a.rastro.vida = 0.34; _armas[qual] = a
		for k: String in TINTA_ROXA: a.parametro(k, TINTA_ROXA[k])
	_arma = _armas[qual]; _arma.parametro("some", 0.0); _arma.parametro("flash", 0.0); _arma.parametro("energia", 3.4); _arma.rastro.limpa(); _arma.visible = false; _soltou = -1.0

func _comeca_copia() -> void:
	_pega(_golpe.get("tipo", "lanca")); _bateu = false; _solta = false; _u = 0.0; _risco.limpa(); corpo.avisa(true); corpo.toca("aviso", 0.10, 1.0); t = minf(float(_golpe.get("faz", 0.0)), 0.3); Sound.toca("vira", -5.0, 0.75); Sound.toca("nasce", -9.0, 0.7)

func _larga_arma() -> void: if _arma and _arma.visible: _soltou = 0.0; Game.combate.fx.respingo(_arma.global_position, Vector3.UP, 3.0, 14, InkFx.SOMBRA, 0.10, 0.6)

func _copia(dt: float, d: Vector3, l: float) -> void:
	var g: Dictionary = MindWeapon.GOLPES[_golpe.n]; var forte: bool = int(_golpe.n) == 2; var dur := float(g.dur) * 1.15
	if t < ATRASO:                                                                            # avisa, chega perto e risca a arma no ar
		var perto := 3.2 if forte else 1.75; vel = vel.lerp(d.normalized() * clampf((l - perto) * 3.6, -3.0, 6.5) if t < 0.86 else Vector3.ZERO, 1.0 - exp(-dt * 7.0)); vira_para(alvo_pos(), dt, 9.0)
		if l > 0.1 and t < 0.82: _dir = d.normalized(); _dir3 = (_dir + Vector3(0, clampf((alvo_pos().y - global_position.y) / maxf(l, 0.8), -0.4, 0.6), 0)).normalized()
		if t > 0.30: _riscando(clampf((t - 0.30) / 0.60, 0.0, 1.0), forte)
		return
	if not _solta:
		_solta = true; _de = global_position; _u = 0.0; _arma.parametro("portal", Vector4.ZERO); _arma.parametro("flash", 1.0); _arma.rastro.limpa(); corpo.toca(["golpe_1", "golpe_2", "golpe_3"][_golpe.n], 0.05); vel = _dir * (3.4 if forte else 2.0); Sound.toca(g.som, -2.0, 0.78); Game.combate.fx.clarao(_arma.global_position, 1.4, 0.14)
	var u := minf((t - ATRASO) / dur, 1.0); vel = vel.move_toward(Vector3.ZERO, dt * 9.0); var ds: Dictionary = InkWeapon.TIPOS[_arma.tipo]; _arma.parametro("flash", maxf(0.0, 1.0 - u * 5.0))
	for k in 5:
		var v := lerpf(_u, u, (k + 1) / 5.0); var ps := _pose_da_arma(v); var p: Vector3 = ps[0]; var e: Vector3 = ps[1]; _arma.rastro.ponto(p + e * float(ds.ponta) * (0.9 if forte else 0.7), 0.26 if forte else 0.66, 0.9 - 0.3 * v, Vector3.ZERO if forte else e)
		if not _bateu and v > float(g.ini) and v < float(g.fim) and u < 1.0: _toca(p + e * float(ds.base) * 0.3, p + e * float(ds.ponta), float(g.dano) / 10.0)
	var f := _pose_da_arma(u); _arma.global_position = f[0]; _arma.quaternion = MindWeapon._ori(f[1], f[2]); _u = u
	if u >= 1.0 and _soltou < 0.0: corpo.avisa(false); _larga_arma()
	if t > ATRASO + dur + 0.45 and estado == "copia": _espera = randf_range(0.35, 0.9); muda("ronda")

## A tinta roxa corre pelo ar no mesmo caminho da dele e a arma aparece atrás do risco.
func _riscando(f: float, volta: bool) -> void:
	var ps := _pose_da_arma(0.0); var c: Vector3 = ps[0]; var e: Vector3 = ps[1]; var d: Dictionary = InkWeapon.TIPOS[_arma.tipo]; var x := f * f * (3.0 - 2.0 * f); var s := lerpf(float(d.ponta) + 0.12, float(d.base) - 0.05, x) if volta else lerpf(float(d.base) - 0.05, float(d.ponta) + 0.12, x)
	_arma.parametro("portal", Vector4(e.x, e.y, e.z, e.dot(c) + s) if volta else Vector4(-e.x, -e.y, -e.z, -(e.dot(c) + s))); _arma.global_position = c; _arma.quaternion = MindWeapon._ori(e, ps[2]); _arma.visible = true; var p := c + e * s
	if f < 1.0: _risco.ponto(p, 0.34 * (0.4 + 0.6 * sin(PI * clampf(f * 0.88 + 0.1, 0.0, 1.0))), 1.0, e.cross(ps[2]).normalized())
	if f < 1.0 and int(f * 30.0) % 3 == 0: Game.combate.fx.respingo(p, Vector3(0, 0.6, 0.2), 2.2, 3, InkFx.SOMBRA, 0.08, 0.45)
	if f >= 1.0: _arma.parametro("energia", 3.4 + 2.0 * sin(t * 40.0))

func _toca(a: Vector3, b: Vector3, peso: float) -> void:
	if isca_por_perto() and Geometry3D.get_closest_point_to_segment(alvo_pos() + Vector3(0, 0.9, 0), a, b).distance_to(alvo_pos() + Vector3(0, 0.9, 0)) < 0.8: _bateu = true; isca.apanha(global_position); return
	var j := Game.jogador; var c := j.global_position + Vector3(0, 0.85, 0); var q := Geometry3D.get_closest_point_to_segment(c, a, b); q.z = lerpf(q.z, c.z, 0.5); var r := Game.combate.golpe_em(q, 0.5, ficha.dano * peso, global_position)
	if r == "longe": return
	_bateu = true; if r == "aparou": trinca()

## O mesmo caminho de MindWeapon._pose, a partir dele e virado para o Sakray: o espelho do gesto.
func _pose_da_arma(u: float) -> Array:
	var c := global_position; var up := Vector3.UP; var face := Vector3(0, 0, 1); var n: int = _golpe.n
	if _golpe.get("giro", false): var a := lerpf(2.45, 2.45 - TAU * 1.08, 1.0 - pow(1.0 - clampf(u / 0.92, 0.0, 1.0), 1.7)); var r := _dir * cos(a) + up * sin(a); return [c + up * 0.95 + r + face * 0.25, r, face]
	if n == 0: var e := 1.0 - pow(1.0 - clampf(u / 0.70, 0.0, 1.0), 2.5); var a := lerpf(1.92, -0.72, e) - 0.12 * smoothstep(0.7, 1.0, u); var r := _dir * cos(a) + up * sin(a); return [c + _dir * 0.42 + up * 1.20 + r * 1.10 + face * (0.28 + 0.35 * sin(e * PI)), r, face]
	if n == 1: var e := 1.0 - pow(1.0 - clampf(u / 0.74, 0.0, 1.0), 2.3); var b := lerpf(2.74, -0.85, e) - 0.15 * smoothstep(0.74, 1.0, u); var r := (_dir * cos(b) + (face * 0.90 - up * 0.43) * sin(b) + up * 0.06).normalized(); return [c + _dir * 0.25 + up * 1.10 + r * 1.10, r, (up - r * r.y).normalized()]
	var e := 1.0 - pow(1.0 - clampf(u / 0.62, 0.0, 1.0), 2.2); return [(_de if _solta else c) + up * 1.34 + _dir3 * lerpf(0.30, 4.1, e) + face * 0.30, _dir3, face]

# ---------------------------------------------------------------- a máscara
func recebe(dano: float, dir: Vector3, forca: float) -> void:
	if _morto or rendido or dancando: return
	_flash = 0.55; vel += dir * forca * 0.45; _inclina = 0.35 * signf(dir.x); if estado == "racha": return
	_folga += dano
	if (forca >= FORTE and estado == "copia" and int(_golpe.n) != 2) or _folga >= AGUENTA: trinca()
	elif estado != "copia": corpo.toca("apanha", 0.05); Sound.toca("arranha", -7.0, 1.3)

## Uma rachadura. Na terceira ela cai.
func trinca() -> void:
	if rendido or _morto: return
	rachaduras += 1; _folga = 0.0; vida = vida_max * (1.0 - rachaduras / 3.0); corpo.quebra(rachaduras); var p := corpo.rosto(); var fx := Game.combate.fx; Sound.toca("racha_mascara", 0.0, 1.12 - 0.08 * rachaduras); fx.clarao(p + Vector3(0, 0, 0.3), 2.0, 0.2, 1.2, 1.5); fx.respingo(p, Vector3(-lado * 0.4, 0.6, 0.6), 4.2, 14, [Color("f4ead8"), Color("b43cff")], 0.08, 0.6)
	if Game.hud: Game.hud.palavras.diz(["", "rachou!", "rachou mais!", "caiu!"][rachaduras], p + Vector3(0, 0.5, 0.2), Color("e9c8ff"), 44)
	if rachaduras >= 3: _vencido()
	else: muda("racha")

func derruba(_seg := 1.1) -> void: if vivo() and estado != "racha" and not dancando: trinca()

func _vencido() -> void:
	rendido = true; estado = "liberto"; t = 0.0; vel = Vector3.ZERO; corpo.avisa(false); _larga_arma(); corpo.parte(); corpo.toca("cai", 0.12); add_to_group("libertos"); var j := Game.jogador; var c := Game.combate; Sound.toca("desfaz", -2.0, 0.8)
	c.fx.mancha(Vector3(global_position.x, chao(), global_position.z), 2.6, InkFx.SOMBRA, 5.0); c.fx.flui(centro(), func() -> Vector3: return j.corpo.mao("L"), 3, 0.8); j.tinta.soma(ficha.tinta); j.soma_brilho(ficha.brilho); c.tira(self); c.venceu.emit(self); morreu.emit(); liberto.emit(self)

## Depois da máscara: a tinta escorre de cima para baixo e a pessoa fica de joelhos, respirando.
func _livre(dt: float) -> void:
	t += dt; _flash = maxf(_flash - dt * 7.0, 0.0); param("flash", _flash * 0.85); _solta_restos(dt); corpo.tinta(1.0 - smoothstep(0.35, 1.9, t)); global_position.y = chao(); rotation.y = lerp_angle(rotation.y, deg_to_rad(38.0) * lado, 1.0 - exp(-dt * 3.0)); corpo.rotation.x = lerpf(corpo.rotation.x, 0.0, 1.0 - exp(-dt * 8.0))
	if t < 1.6 and fmod(t, 0.12) < dt: Game.combate.fx.respingo(global_position + Vector3(randf_range(-0.25, 0.25), 1.3 - t * 0.7, 0.2), Vector3.DOWN, 1.6, 3, InkFx.SOMBRA, 0.10, 0.5)
	if t > 1.75: corpo.toca("ajoelhada", 0.5)
	if t > 1.2 and not _com_rosto: _com_rosto = true; corpo.ganha_rosto(1 if corpo.qual == "festeira" else 2)          # a máscara já sumiu: no lugar dela, o rosto da pessoa
	if _vai: _some = minf(_some + dt * 1.2, 1.0); param("some", _some)
	if _vai and _some >= 1.0: queue_free()
	elif t > 6.0 and absf(Game.jogador.global_position.x - global_position.x) > 26.0: queue_free()
var _vai := false
var _com_rosto := false
## Os libertos saem de cena.
func vai_embora() -> void: _vai = true; _some = 0.0
static func libertos_vao() -> void: Game.get_tree().call_group("libertos", "vai_embora")

func _solta_restos(dt: float) -> void:
	if _soltou < 0.0: return
	_soltou += dt; _arma.parametro("some", minf(_soltou / 0.3, 1.0)); _arma.global_position.y -= dt * 1.2; if _soltou > 0.3: _arma.visible = false; _soltou = -1.0

func _pose(dt: float) -> void:
	_solta_restos(dt); _inclina = lerpf(_inclina, 0.0, 1.0 - exp(-dt * 7.0)); corpo.rotation.z = -_inclina * 0.6
	if estado != "copia" and estado != "racha" and _arma and _soltou < 0.0: _arma.visible = false

func _desfaz() -> void: super(); corpo.parte()
