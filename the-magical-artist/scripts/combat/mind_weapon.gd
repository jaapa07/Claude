class_name MindWeapon
extends Node3D
## A arma que Sakray gera com tinta e move com a mente. Ela nunca fica pronta ao lado dele: cada ataque é uma invocação.
## Ele risca o ar com o pincel, a arma nasce do risco já golpeando e, no fim do golpe, se desfaz em tinta.
## Toque: três invocações em sequência. Segurar: a arma que nasceu voa guiada; depois da lição das mãos (dados.pesado) ela também se enche, e ao soltar cai de uma vez (o golpe pesado). Defender: um círculo de tinta e a arma girando.

signal pesou(onde: Vector3)                    # um golpe pesado chegou ao chão
enum {SOLTA, GOLPE, GUIA, GUARDA, TRACA, PESADO}
## `risca`: segundos do risco no ar. `solta`: em que ponto do movimento do corpo a arma parte. `ini`/`fim`: trecho do golpe que fere.
const GOLPES := [
	{"clip": "ataque_1", "nome": "corte1", "risca": 0.17, "solta": 0.195, "dur": 0.32, "ini": 0.02, "fim": 0.74, "dano": 10.0, "forca": 2.6, "som": "corte"},
	{"clip": "ataque_2", "nome": "corte2", "risca": 0.14, "solta": 0.165, "dur": 0.32, "ini": 0.08, "fim": 0.78, "dano": 10.0, "forca": 2.8, "som": "corte"},
	{"clip": "ataque_3", "nome": "estocada", "risca": 0.20, "solta": 0.245, "dur": 0.36, "ini": 0.0, "fim": 0.66, "dano": 20.0, "forca": 6.5, "som": "estocada"},
]
const T_GUARDA := 0.14                         # segundos do círculo que chama a defesa
const CARGA := 0.60                            # segundos segurando até a arma ficar cheia
const PESO := {"sobe": 0.20, "cai": 0.11, "fica": 0.20, "raio": 1.7, "dano": 46.0, "forca": 9.0, "tinta": 6.0, "alto": 3.3, "esc": 1.75}
const DESFAZ := 0.34                           # segundos até a arma usada virar tinta
var dono: PlayerController
var arma: InkWeapon                            # a do golpe de agora (ou a próxima, ainda invisível); null = ele ainda não tem arma
var tipo := ""
var estado := SOLTA
var t := 0.0
var avanco := Vector3.ZERO                     # passo para a frente durante o golpe
var mira_yaw: Variant = null
var _n := 0
var _fila := false
var _dir := Vector3.RIGHT                      # para onde ele golpeia, no chão
var _dir3 := Vector3.RIGHT                     # o mesmo, apontado para a altura do alvo (a lança que dispara)
var _ja := {}
var _seg := 0.0
var _ocioso := 9.0
var _p := Vector3.INF
var _q := Quaternion.IDENTITY
var _u := 0.0                                  # até onde o golpe já foi, para o rastro sair redondo
var _de := Vector3.ZERO                        # de onde a lança disparou
var _gira := 0.0
var _guia := Vector3.ZERO
var _tique := 0.0
var _giro_ar := false
var _no_ar := 0                                # golpes desde que saiu do chão: só os três primeiros o seguram no alto
var _depois := GOLPE                           # o que ela faz assim que o risco termina
var _brasa := 0.0
var _mostra := 0.0                             # quanto ainda flutua ao lado dele (só ao nascer do papiro)
var _pena := false
var _livres := {}                              # tipo -> armas prontas para nascer
var _restos: Array[Dictionary] = []            # armas usadas, virando tinta
var _riscos: Array[InkTrail] = []
var _i_risco := 0
var _pincel: GreatBrush
var _espada := false
var carga := 0.0                               # 1 = cheia: soltar agora é o golpe pesado
var _cai_em := Vector3.ZERO
var _subiu_de := Vector3.ZERO
var _caiu := false
var _vem := Vector3.UP                        # de onde a arma pesada vem: do alto, ou de lado no sino grande

func _ready() -> void:
	top_level = true
	for i in 4: var f := InkTrail.new().estilo("tinta"); f.vida = 0.46; f.max_pontos = 46; f.entra = 0.30; f.afila = 0.10; add_child(f); _riscos.append(f)

# ---------------------------------------------------------------- as armas que ele sabe riscar
func _nova(qual: String) -> InkWeapon:
	var a := InkWeapon.new(qual); add_child(a); a.top_level = true; a.visible = false; a.rastro.max_pontos = 60; a.rastro.mat.set_shader_parameter("brilho", Game.combate.traco.vale("claro")); return a

func _pega(qual: String) -> InkWeapon:
	var l: Array = _livres.get_or_add(qual, []); var a: InkWeapon = l.pop_back() if not l.is_empty() else _nova(qual)
	a.parametro("some", 0.0); a.parametro("portal", Vector4.ZERO); a.parametro("flash", 0.0); a.scale = Vector3.ONE; a.rastro.limpa(); return a

func _devolve(a: InkWeapon) -> void: a.visible = false; (_livres.get_or_add(a.tipo, []) as Array).append(a)

func equipa(nome: String) -> void:
	solta()
	for r in _restos: r.a.queue_free()
	for l: Array in _livres.values(): for a: InkWeapon in l: a.queue_free()
	_restos.clear(); _livres.clear(); if arma: arma.queue_free(); arma = null
	tipo = nome; _espada = false
	if nome == "": return
	for i in 2: _devolve(_nova(nome))
	arma = _pega(nome); reinicia()
	if not Game.combate.traco.mudou.is_connected(_claro): Game.combate.traco.mudou.connect(_claro)

## Com a página da Espada no livro, os dois primeiros golpes riscam a espada; o que dispara é sempre a lança.
func _qual(n: int) -> String:
	if not _espada and Game.dados.paginas.has("espada"): _espada = true; _devolve(_nova("espada")); _devolve(_nova("espada"))
	return "espada" if _espada and n < 2 else tipo

func _troca(qual: String) -> void:
	if arma.visible: _larga()
	if arma.tipo != qual: _devolve(arma); arma = _pega(qual)

func reinicia() -> void: _p = Vector3.INF; if arma: arma.rastro.limpa()
func parada() -> bool: return estado == SOLTA
func nome_do_golpe() -> String: return "guiada" if estado == GUIA else "giro" if _giro_ar and _n < 2 else GOLPES[_n].nome
func _claro(_n1 := 0, _n2 := 0) -> void: if arma: arma.rastro.mat.set_shader_parameter("brilho", Game.combate.traco.vale("claro"))
func guardando() -> bool: return estado == GUARDA or (estado == TRACA and _depois == GUARDA)
func desfeita() -> bool: return arma != null and not arma.visible
## Segundos entre apertar atacar e a arma chegar ao que está perto.
func demora() -> float: return float(GOLPES[0].risca) + 0.09
func trava_lado() -> bool: return estado != SOLTA
func freio() -> float: return [1.0, 0.30, 0.55, 0.42, 0.42, 0.12][estado] if dono.is_on_floor() or estado not in [GOLPE, TRACA] else 0.85

## Larga tudo: esquivou, levou um golpe ou começou uma cena. O que estava no ar vira tinta.
func solta() -> void:
	if arma and arma.visible: _larga()
	if is_instance_valid(_pincel): _pincel.vai_embora()
	estado = SOLTA; avanco = Vector3.ZERO; mira_yaw = null; _fila = false; _seg = 0.0; _mostra = 0.0; carga = 0.0; dono.corpo.solta_gesto()

## A arma usada se solta da mente dele: segue o embalo, racha em veios de luz e a tinta volta para a pena.
func _larga(v := Vector3.ZERO, giro := 0.0) -> void:
	var a := arma; var e := a.global_basis.y.normalized(); var fx := Game.combate.fx; var ficha: Dictionary = InkWeapon.TIPOS[a.tipo]
	_restos.append({"a": a, "t": 0.0, "v": v, "g": giro, "x": a.global_basis.z.normalized()}); a.parametro("portal", Vector4.ZERO); a.parametro("energia", 4.5)
	for k in 3: fx.respingo(a.global_position + e * lerpf(ficha.base, ficha.ponta, (k + 0.5) / 3.0), v * 0.18 + Vector3(0, 0.5, 0.25), 1.6 + v.length() * 0.22, 7, InkFx.AZUL, 0.085, 0.62)
	fx.flui(a.global_position, func() -> Vector3: return dono.corpo.ponta_da_pena(), 2, 0.46, "tinta", 0.075, 0.55); arma = _pega(a.tipo)

func _some_restos(dt: float) -> void:
	for i in range(_restos.size() - 1, -1, -1):
		var r := _restos[i]; var a: InkWeapon = r.a; r.t += dt; var u := clampf(float(r.t) / DESFAZ, 0.0, 1.0); r.v = (r.v as Vector3) * exp(-dt * 7.0)
		a.global_position += (r.v as Vector3) * dt; if absf(r.g) > 0.01: a.rotate(r.x, float(r.g) * dt * (1.0 - u))
		a.parametro("some", u * u * 0.4 + u * 0.6); a.parametro("energia", 4.5 * (1.0 - u) + 1.0)
		if u >= 1.0: _restos.remove_at(i); _devolve(a)

# ---------------------------------------------------------------- os botões
func comanda(apertou: bool, segura: bool, guarda: bool) -> void:
	if arma == null or estado == PESADO: return                                               # depois de solta, ela cai até o fim
	if estado == TRACA:                                                                       # o risco corre até o fim; o que o jogador pedir no meio vale depois dele
		if guarda and _depois != GUARDA: _comeca_guarda()
		elif apertou: _fila = _fila or t > 0.07
		_seg = _seg + get_process_delta_time() if segura else 0.0; return
	if guarda and dono.tinta.valor > 1.0 and (estado != GOLPE or t > 0.12):
		if estado != GUARDA: _comeca_guarda()
		return
	if estado == GUARDA: solta(); _ocioso = 0.0
	if apertou:
		if estado == GOLPE: _fila = true
		else: _traca(0 if _ocioso > 0.50 or _n >= 2 else _n + 1)
		_seg = 0.0
	elif segura: _seg += get_process_delta_time()
	else:
		_seg = 0.0
		if estado == GUIA:
			if carga >= 1.0: _comeca_pesado()
			else: solta(); _ocioso = 0.0; _n = 2

func _mira(alcance := 6.5) -> void:
	var a := Game.combate.alvo_de(dono.global_position, dono.lado, alcance); _dir = Vector3(dono.lado, 0, 0); _dir3 = _dir
	if a:
		var d := a.centro() - dono.global_position; var alto := d.y - 1.34; d.y = 0.0
		if d.length() > 0.1: _dir = d.normalized(); if absf(d.x) > 0.15: dono.lado = signf(d.x)
		_dir3 = (_dir + Vector3(0, clampf(alto / maxf(d.length(), 0.8), -0.42, 0.75), 0)).normalized()
	elif not dono.is_on_floor(): _dir3 = (_dir + Vector3(0, -0.45, 0)).normalized()
	mira_yaw = clampf(absf(atan2(_dir.x, _dir.z)), deg_to_rad(40), deg_to_rad(125)) * dono.lado * 0.80      # um pouco virado para a câmera: o risco fica à vista

# ---------------------------------------------------------------- o risco no ar
## Um risco para o golpe `n`: a arma ganha corpo atrás do pincel, na posição exata em que o golpe começa.
func _traca(n: int) -> void:
	_mira(); _troca(_qual(n)); estado = TRACA; _depois = GOLPE; _n = n; t = 0.0; _u = 0.0; _ocioso = 0.0; _mostra = 0.0; _fila = false; _giro_ar = not dono.is_on_floor(); avanco = _investida()
	var g: Dictionary = GOLPES[n]; var c := dono.corpo; c.gesto(g.clip, 0.045, float(g.solta) / float(g.risca), dono.lado < 0.0); _puxa_pena(); _brasa = 1.0; arma.parametro("energia", 4.5)
	Sound.toca("pincelada", -2.0 - 1.5 * n, 1.22 + 0.10 * n + randf() * 0.06); Sound.toca("nasce", -11.0, 1.55 + 0.12 * n)
	_i_risco = (_i_risco + 1) % _riscos.size(); _riscos[_i_risco].limpa(); _chama_pincel(1.35); _risca_em(0.0)
	if _giro_ar and _no_ar < 3: _no_ar += 1; dono.velocity.y = maxf(dono.velocity.y, 2.2)

func _puxa_pena() -> void: _pena = true; dono.corpo.alvo_pena = 1.0; dono.corpo.pena_visivel = maxf(dono.corpo.pena_visivel, 0.8)

func _chama_pincel(esc: float) -> void:
	if not is_instance_valid(_pincel): _pincel = GreatBrush.new(); _pincel.fica = true; add_child(_pincel)
	_pincel.esc = esc; _pincel.direto = true; _pincel.surge(dono.corpo.ponta_da_pena()); _pincel._nasce = 0.85; _pincel.toca = true; _pincel.normal = Vector3(0, 0, 1)

## Corre para o alvo enquanto risca, para o golpe chegar.
func _investida() -> Vector3:
	var a := Game.combate.alvo_de(dono.global_position, dono.lado, 6.0)
	if a:
		var d := a.centro() - dono.global_position; d.y = 0.0; var l := d.length() - a.raio; var perto := 2.6 if _n == 2 else 1.5
		return d.normalized() * clampf((l - perto) * 4.6, 0.0, 9.5) if l > perto + 0.2 else Vector3.ZERO
	return _dir * 2.4 if Game.direcao().length() > 0.2 else Vector3.ZERO

func _risca_em(f: float) -> void:
	var ps := _pose(_n, 0.0); var c: Vector3 = ps[0]; var e: Vector3 = ps[1]; var d: Dictionary = InkWeapon.TIPOS[arma.tipo]; var volta := _n == 2 and not (_giro_ar and _n < 2); var x := f * f * (3.0 - 2.0 * f)
	var s := lerpf(float(d.ponta) + 0.12, float(d.base) - 0.05, x) if volta else lerpf(float(d.base) - 0.05, float(d.ponta) + 0.12, x); var ponta := c + e * s
	arma.parametro("portal", Vector4(e.x, e.y, e.z, e.dot(c) + s) if volta else Vector4(-e.x, -e.y, -e.z, -(e.dot(c) + s))); arma.global_position = c; arma.quaternion = _ori(e, ps[2]); arma.visible = true; _p = c; _q = arma.quaternion; global_position = c
	_riscos[_i_risco].ponto(ponta, 0.36 * (0.40 + 0.60 * sin(PI * clampf(f * 0.88 + 0.10, 0.0, 1.0))), 1.0 - 0.25 * f, e.cross(ps[2]).normalized()); _pincel.alvo = ponta + Vector3(0, 0, 0.14)
	Game.combate.fx.respingo(ponta, (e * (-1.0 if volta else 1.0)) * 0.8 + Vector3(0, 0.35, 0.2), 3.0, 4, InkFx.AZUL, 0.08, 0.42)

## O risco acabou: a arma existe, em brasa, e parte.
func _golpe() -> void:
	var g: Dictionary = GOLPES[_n]; var fx := Game.combate.fx; var c := dono.corpo; estado = GOLPE; t = 0.0; _u = 0.0; _ja.clear(); _ocioso = 0.0; _de = dono.global_position; arma.parametro("portal", Vector4.ZERO); arma.parametro("flash", 1.0); arma.rastro.limpa(); arma.rastro.estilo("raio" if _n == 2 else "corte"); arma.rastro.vida = 0.30 if _n == 2 else 0.40; _claro()
	if is_instance_valid(_pincel): _pincel.vai_embora()
	c.mix.cima.vel = 1.0; avanco = _dir * (4.2 if _n == 2 else 2.2) if dono.is_on_floor() else Vector3.ZERO; Sound.toca(g.som, 0.0, randf_range(0.95, 1.07)); Sound.toca("invoca", -14.0 if _n < 2 else -9.0, 1.7 if _n < 2 else 1.35)
	var ps := _pose(_n, 0.0); var d: Dictionary = InkWeapon.TIPOS[arma.tipo]; var pt: Vector3 = ps[0] + ps[1] * float(d.ponta); fx.clarao(pt, 1.9 if _n < 2 else 2.8, 0.18, 1.1, 1.3); fx.respingo(ps[0], ps[1], 4.6, 12, InkFx.AZUL, 0.095, 0.45)
	if _n == 2: _anel(pt - _dir3 * 0.15); c.sopra(-_dir * 6.0 + Vector3(0, 1.4, 0)); Game.cam.treme(0.16)

## Anel de luz por onde a lança dispara.
func _anel(p: Vector3) -> void:
	var a := LightPortal.new(0.62); add_child(a); a.top_level = true; a.global_position = p; a.aponta(_dir3 + Vector3(0, 0.10, 0.85)); a.abre(0.07); a.pulsa(0.9); get_tree().create_timer(0.11, false).timeout.connect(a.fecha.bind(0.22))

# ---------------------------------------------------------------- o caminho de cada golpe
## Centro, eixo e face da arma no golpe `n`, de u = 0 (onde ela é riscada) até 1.
func _pose(n: int, u: float) -> Array:
	var c := dono.global_position; var up := Vector3.UP; var face := Vector3(0, 0, 1)
	if _giro_ar and n < 2:                                                                    # no ar: uma volta inteira em torno dele
		var a := lerpf(2.45, 2.45 - TAU * 1.08, 1.0 - pow(1.0 - clampf(u / 0.92, 0.0, 1.0), 1.7)); var r := _dir * cos(a) + up * sin(a); return [c + up * 0.95 + r * 1.0 + face * 0.25, r, face]
	match n:
		0:                                                                                    # desce cortando, de trás da cabeça até a frente dos pés
			var e := 1.0 - pow(1.0 - clampf(u / 0.70, 0.0, 1.0), 2.5); var a := lerpf(1.92, -0.72, e) - 0.12 * smoothstep(0.7, 1.0, u); var r := _dir * cos(a) + up * sin(a)
			return [c + _dir * 0.42 + up * 1.20 + r * 1.10 + face * (0.28 + 0.35 * sin(e * PI)), r, face]
		1:                                                                                    # varre de trás para a frente: passa baixo pelo lado da câmera e termina no alto
			var e := 1.0 - pow(1.0 - clampf(u / 0.74, 0.0, 1.0), 2.3); var b := lerpf(2.74, -0.85, e) - 0.15 * smoothstep(0.74, 1.0, u); var r := (_dir * cos(b) + (face * 0.90 - up * 0.43) * sin(b) + up * 0.06).normalized()
			return [c + _dir * 0.25 + up * 1.10 + r * 1.10, r, (up - r * r.y).normalized()]
	var e := 1.0 - pow(1.0 - clampf(u / 0.62, 0.0, 1.0), 2.2); return [(_de if estado == GOLPE else c) + up * 1.34 + _dir3 * lerpf(0.30, 4.1, e) + face * 0.30, _dir3, face]      # dispara reta

static func _ori(dir: Vector3, face: Vector3) -> Quaternion:
	var y := dir.normalized(); var x := y.cross(face); x = x.normalized() if x.length() > 0.01 else y.cross(Vector3.UP).normalized()
	return Basis(x, y, x.cross(y)).get_rotation_quaternion()

## Já está feita e pronta (acabou de nascer do papiro): flutua um instante e depois passa a morar no pincel dele.
func mostra(p: Vector3, q: Quaternion) -> void: _mostra = 1.5; _ocioso = 0.0; _p = p; _q = q; arma.global_position = p; arma.quaternion = q; arma.parametro("some", 0.0); arma.visible = true

# ---------------------------------------------------------------- a defesa e o voo guiado
## Um círculo de tinta à frente dele, e a arma nasce girando dentro.
func _comeca_guarda() -> void:
	_mira(); _troca(tipo); estado = TRACA; _depois = GUARDA; t = 0.0; avanco = Vector3.ZERO; _ocioso = 0.0; _fila = false; _mostra = 0.0; _gira = 0.0; _p = Vector3.INF; dono.corpo.gesto("escudo", 0.06, 1.0, dono.lado < 0.0); _puxa_pena(); _brasa = 1.0
	Sound.toca("pincelada", -3.0, 1.5); Sound.toca("gira"); _i_risco = (_i_risco + 1) % _riscos.size(); _riscos[_i_risco].limpa(); _chama_pincel(1.1); _circulo(0.0)

func _meio_da_guarda() -> Vector3: return dono.global_position + Vector3(dono.lado * 0.95, 1.12, 0.16)

func _circulo(f: float) -> void:
	var c := _meio_da_guarda(); var x := Quaternion(Vector3.UP, deg_to_rad(38.0) * dono.lado) * Vector3.RIGHT; var a := 1.9 - TAU * 1.04 * f; var r := (x * cos(a) + Vector3.UP * sin(a)); var p := c + r * 1.16
	_riscos[_i_risco].ponto(p, 0.26, 1.0, r); _pincel.alvo = p + Vector3(0, 0, 0.12); Game.combate.fx.respingo(p, r, 2.4, 3, InkFx.AZUL, 0.07, 0.4)
	arma.visible = f > 0.15; arma.parametro("some", 1.0 - f); _gira -= get_process_delta_time() * 26.0; arma.global_position = c; arma.quaternion = Quaternion(Vector3.UP, deg_to_rad(38.0) * dono.lado) * Quaternion(Vector3(0, 0, 1), _gira); _p = c; _q = arma.quaternion; global_position = c

func _comeca_guia() -> void:
	estado = GUIA; t = 0.0; _tique = 0.0; carga = 0.0; _ja.clear(); avanco = Vector3.ZERO; dono.corpo.gesto("guiar", 0.12, 1.0, dono.lado < 0.0); _ocioso = 0.0; _gira = 0.0; _guia = _p if _p.is_finite() else dono.centro(); arma.rastro.estilo("luz"); arma.rastro.vida = 0.30; _claro(); Sound.toca("guia")

# ---------------------------------------------------------------- o golpe pesado (capítulo 21)
## Enquanto a arma voa guiada ela se enche: cresce, clareia e, cheia, avisa com um estalo de luz. Aí é só soltar.
func _enche(dt: float) -> void:
	if not Game.dados.get("pesado", false) or carga >= 1.0: return
	var antes := carga; carga = minf(carga + dt / CARGA, 1.0); arma.scale = Vector3.ONE * lerpf(1.0, 1.30, carga); arma.parametro("energia", 1.6 + 3.0 * carga); var fx := Game.combate.fx
	if int(antes * 3.0) != int(carga * 3.0): fx.onda(Vector3(dono.global_position.x, Game.nivel.altura(dono.global_position.x) + 0.04, dono.global_position.z), 0.9 + 0.7 * carga, Color("5fa8ff"), 0.35, 0.12); Sound.toca("nasce", -12.0, 1.0 + 0.35 * carga)
	if carga >= 1.0: Sound.toca("cheio", -7.0, 1.35); fx.clarao(_p, 3.2, 0.28, 1.3, 1.4); fx.respingo(_p, Vector3.UP, 3.6, 14, InkFx.AZUL, 0.12, 0.5); arma.parametro("flash", 1.0); _brasa = 1.0

func _comeca_pesado() -> void:
	var a := _ponto_guiado(); estado = PESADO; t = 0.0; _caiu = false; carga = 0.0; avanco = Vector3.ZERO; _ja.clear(); _subiu_de = _p; var w := _gelo_perto(); _vem = w.de_onde() if w and w.has_method("de_onde") else Vector3.UP; _cai_em = a if _vem != Vector3.UP else Vector3(a.x, Game.nivel.altura(a.x), a.z); dono.tinta.valor = maxf(dono.tinta.valor - float(PESO.tinta), 0.0)
	dono.corpo.gesto("ataque_1", 0.05, 0.72, dono.lado < 0.0); arma.rastro.limpa(); arma.rastro.estilo("corte"); arma.rastro.vida = 0.42; _claro(); Sound.toca("puxa_ar", -3.0, 0.8)
	if _vem == Vector3.UP: Game.combate.fx.onda(_cai_em, float(PESO.raio), Color("8fd0ff"), float(PESO.sobe) + float(PESO.cai), 0.10)

## Sobe por cima do alvo, vira a ponta para baixo e cai.
func _pesa() -> void:
	var pt := float(InkWeapon.TIPOS[arma.tipo].ponta); var sobe: float = PESO.sobe; var cai: float = PESO.cai; var esc: float = PESO.esc; var alto := _cai_em + _vem * float(PESO.alto); var baixo := _cai_em + _vem * pt * esc * 0.82; var de := Quaternion(Vector3(0, 0, 1), PI + 0.16 * dono.lado) if _vem == Vector3.UP else _ori(-_vem, Vector3(0, 0, 1))
	if t < sobe: var u := 1.0 - pow(1.0 - t / sobe, 2.6); _p = _subiu_de.lerp(alto, u); _q = _q.slerp(de, 0.35).normalized(); arma.scale = Vector3.ONE * lerpf(1.3, esc, u)
	else: var u := clampf((t - sobe) / cai, 0.0, 1.0); _p = alto.lerp(baixo, u * u); _q = de; arma.scale = Vector3.ONE * esc; if u < 1.0: arma.rastro.ponto(_p + _vem * pt, 0.9, 1.0, _vem.cross(Vector3(0, 0, 1)))
	arma.global_position = _p; arma.quaternion = _q; arma.scale = Vector3.ONE * (esc if t >= sobe else lerpf(1.3, esc, t / sobe)); arma.visible = true; global_position = _p
	if t >= sobe + cai and not _caiu: _caiu = true; _chega()
	if t >= sobe + cai + float(PESO.fica): _larga(); estado = SOLTA; mira_yaw = null; dono.corpo.solta_gesto(); _ocioso = 0.0; _n = 2

func _chega() -> void:
	var fx := Game.combate.fx; var r: float = PESO.raio; var p := _cai_em; Sound.toca("pesado", 0.0, randf_range(0.94, 1.04)); Game.cam.treme(0.75); arma.parametro("flash", 1.0)
	if _vem != Vector3.UP: fx.clarao(p, 4.2, 0.3, 1.3, 1.5); pesou.emit(p); var s := _gelo_perto(); if s: s.apanha("pesado", p)
	if _vem != Vector3.UP: return
	fx.onda(p, r * 1.5, Color("8fd0ff"), 0.5, 0.26); fx.onda(p, r * 0.8, Color("ffffff"), 0.3, 0.3); fx.mancha(p, r * 1.5, InkFx.AZUL, 3.0); for k in 3: fx.respingo(p + Vector3((k - 1) * 0.5, 0.15, 0.1), Vector3((k - 1) * 0.5, 1, 0.1), 6.5, 14, InkFx.AZUL, 0.17, 0.7)
	Game.combate.explode(p + Vector3(0, 0.7, 0), r, PESO.dano, PESO.forca, "pesado"); pesou.emit(p)
	for w: Node in get_tree().get_nodes_in_group("gelo_duro"): if w.de_pe() and absf(w.global_position.x - p.x) < r + w.largo: w.apanha("pesado", p)

# ---------------------------------------------------------------- quadro a quadro
func _process(dt: float) -> void:
	_some_restos(dt)
	if arma == null: return
	t += dt; _ocioso += dt
	if dono.is_on_floor(): _no_ar = 0
	elif estado == TRACA and _depois == GOLPE and _no_ar < 3: dono.velocity.y = maxf(dono.velocity.y, -0.4)
	if _pena and estado == SOLTA and _mostra <= 0.0 and (_ocioso > 1.1 or Game.cena): _pena = false; if not Game.cena: dono.corpo.alvo_pena = 0.0
	if estado == TRACA: _passa_risco(); return
	if estado == PESADO: _pesa(); return
	if estado == SOLTA:
		if _mostra > 0.0: _flutua(dt)
		return
	if _brasa > 0.0: _brasa = maxf(_brasa - dt * 3.4, 0.0); arma.parametro("energia", 1.6 + 3.4 * _brasa); arma.parametro("flash", clampf(_brasa * 2.4 - 1.5, 0.0, 1.0))
	if estado == GOLPE: _bate(); return
	var alvo: Vector3; var q: Quaternion; var k := 7.5; var c := dono.global_position
	if estado == GUIA:
		dono.tinta.valor = maxf(dono.tinta.valor - 5.5 * dt, 0.0); if dono.tinta.valor <= 0.0: solta(); return
		_enche(dt)
		_guia = _ponto_guiado(); var d := _guia - c; if d.length() > 8.0: _guia = c + d.normalized() * 8.0
		_gira -= dt * 17.0; alvo = _guia; q = Quaternion(Vector3.UP, 0.35 * dono.lado) * Quaternion(Vector3(0, 0, 1), _gira); _tique += dt
		if _tique > 0.27: _tique = 0.0; _ja.clear()
		if absf(_guia.x - c.x) > 0.6: dono.lado = signf(_guia.x - c.x)
		mira_yaw = deg_to_rad(66.0) * dono.lado
	else:
		dono.tinta.valor = maxf(dono.tinta.valor - 7.0 * dt, 0.0); k = 16.0; _gira -= dt * 21.0; alvo = _meio_da_guarda(); q = Quaternion(Vector3.UP, deg_to_rad(38.0) * dono.lado) * Quaternion(Vector3(0, 0, 1), _gira); Game.combate.rebate(alvo, 1.35, dono.centro())
	if not _p.is_finite(): _p = alvo; _q = q
	var p0 := _p; var q0 := _q; var w := 1.0 - exp(-dt * k); _p = _p.lerp(alvo, w); _q = q if t > 0.12 else _q.slerp(q, w).normalized(); arma.global_position = _p; arma.quaternion = _q; arma.visible = true; global_position = _p
	var pt := float(InkWeapon.TIPOS[arma.tipo].ponta); var ns := clampi(int(q0.angle_to(_q) / 0.16) + int(p0.distance_to(_p) / 0.35) + 1, 1, 9); var largo := Game.combate.traco.vale("rastro")
	for j in ns:
		var f := float(j + 1) / ns; var pp := p0.lerp(_p, f); var eixo := q0.slerp(_q, f) * Vector3.UP; arma.rastro.ponto(pp + eixo * pt * 0.82, 0.30 * largo, 0.9, eixo)
		if estado == GUIA and (j % 2 == ns % 2 or ns < 3): Game.combate.arma_toca(pp - eixo * pt * 0.4, pp + eixo * pt, 0.24, 7.0, 1.2, _ja, c, false, "guiada")

func _passa_risco() -> void:
	var dur: float = T_GUARDA if _depois == GUARDA else GOLPES[_n].risca; var u := minf(t / dur, 1.0)
	if _depois == GUARDA:
		_circulo(u); if u < 1.0: return
		arma.parametro("some", 0.0); if is_instance_valid(_pincel): _pincel.vai_embora()
		if Input.is_action_pressed("defender") and dono.tinta.valor > 1.0: estado = GUARDA; Game.combate.fx.clarao(_meio_da_guarda(), 2.0, 0.2, 0.9, 1.0)       # `t` continua: a hora certa de aparar conta desde o botão
		else: solta(); _ocioso = 0.0
		return
	if avanco != Vector3.ZERO and u > 0.55: avanco = avanco.move_toward(_dir * 2.0, get_process_delta_time() * 30.0)
	_risca_em(u); if u >= 1.0: _golpe()

func _bate() -> void:
	var g: Dictionary = GOLPES[_n]; var u := minf(t / float(g.dur), 1.0); var tf: Dictionary = InkWeapon.TIPOS[arma.tipo]; var pt := float(tf.ponta); var bs := float(tf.base); var c := dono.global_position; var reto := _n == 2; var largo := Game.combate.traco.vale("rastro")
	if u > 0.4: avanco = avanco.move_toward(Vector3.ZERO, get_process_delta_time() * 40.0)
	var a := _pose(_n, _u); var b := _pose(_n, u); var ns := clampi(int((a[1] as Vector3).angle_to(b[1]) / 0.16) + int((a[0] as Vector3).distance_to(b[0]) / 0.40) + 1, 1, 10)
	for j in ns:
		var v := lerpf(_u, u, float(j + 1) / ns); var ps := _pose(_n, v); var p: Vector3 = ps[0]; var e: Vector3 = ps[1]
		arma.rastro.ponto(p + e * pt * (0.70 if not reto else 0.9), (0.30 if reto else 0.80) * largo, 0.95 - 0.3 * v, Vector3.ZERO if reto else e)
		if v > float(g.ini) and v < float(g.fim): Game.combate.arma_toca(p + e * bs * 0.4, p + e * pt, 0.26, g.dano, g.forca, _ja, c, false, nome_do_golpe())
	_p = b[0]; _q = _ori(b[1], b[2]) * (Quaternion(Vector3.UP, u * 9.0) if reto else Quaternion.IDENTITY); arma.global_position = _p; arma.quaternion = _q; global_position = _p; _u = u
	if u < 1.0 and not (_fila and u > 0.80): return
	# ---- o golpe acabou: guiar, emendar o próximo risco ou desfazer
	if not _fila and _seg > 0.24 and dono.tinta.valor > 3.0: _comeca_guia(); return
	_larga((_dir3 * 9.0) if reto else ((_dir + Vector3(0, -0.6, 0)) * 2.4 if _n == 0 else (_dir * 0.8 + Vector3(0, 0.1, -1)) * 2.4), 0.0 if reto else (-3.0 if _n == 0 else 0.0) * signf(_dir.x))
	if _fila: _traca((_n + 1) % 3)
	else: estado = SOLTA; avanco = Vector3.ZERO; mira_yaw = null; dono.corpo.solta_gesto(); _ocioso = 0.0

func _flutua(dt: float) -> void:
	_mostra -= dt; var s := dono.lado; var alvo := dono.global_position + Vector3(0.45 * s, 1.32 + 0.05 * sin(t * 2.2), 0.30); var q := Quaternion.from_euler(Vector3(0, 0, deg_to_rad((-60.0 + 5.0 * sin(t * 1.6)) * s))); var w := 1.0 - exp(-dt * 10.0)
	_p = _p.lerp(alvo, w); _q = _q.slerp(q, w).normalized(); arma.global_position = _p; arma.quaternion = _q; global_position = _p
	if _mostra <= 0.0: _puxa_pena(); _ocioso = 0.0; Sound.toca("desfaz", -8.0, 1.2); Game.combate.fx.flui(_p, func() -> Vector3: return dono.corpo.ponta_da_pena(), 5, 0.62, "luz", 0.09, 0.8); _larga()

## Para onde a arma voa: o cursor do mouse, ou o inimigo mais perto no controle e no toque.
func _ponto_guiado() -> Vector3:
	var w := _gelo_perto(); if w: return w.centro()
	if not Game.toque and Input.get_connected_joypads().is_empty() and not Game.combate.sem_mouse:
		var p := Game.cam.aponta(get_viewport().get_mouse_position(), dono.global_position.z); var e := Game.combate.perto_de(p, 1.6); p.y = maxf(p.y, Game.nivel.altura(p.x) + 0.5); return p.lerp(e.centro(), 0.7) if e else p
	var a := Game.combate.alvo_de(dono.global_position, dono.lado, 8.0)
	if a: return a.centro()
	var d := Game.direcao(); return dono.centro() + Vector3((d.x if absf(d.x) > 0.2 else dono.lado) * 4.0, 0.4, d.y * 1.5)

## Uma parede de gelo mais perto que qualquer inimigo também é alvo.
func _gelo_perto() -> Node3D:
	var melhor: Node3D = null; var nota := 4.8; var x := dono.global_position.x; var a := Game.combate.alvo_de(dono.global_position, dono.lado, 8.0); if a: nota = minf(nota, absf(a.global_position.x - x) - a.raio)
	for w: Node3D in get_tree().get_nodes_in_group("gelo_duro"): var l: float = absf(w.global_position.x - x) - float(w.largo); if w.de_pe() and l < nota: nota = l; melhor = w
	return melhor
