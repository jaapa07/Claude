class_name MindWeapon
extends Node3D
## A arma que Sakray gera com tinta e move com a mente: combo no toque, voo guiado ao segurar, giro que defende e devolve tiros.

enum {SOLTA, GOLPE, GUIA, GUARDA}
const COMBO := [
	{"clip": "gesto_1", "dur": 0.38, "ini": 0.14, "fim": 0.82, "dano": 9.0, "forca": 2.4},
	{"clip": "gesto_2", "dur": 0.38, "ini": 0.12, "fim": 0.82, "dano": 9.0, "forca": 2.6},
	{"clip": "gesto_3", "dur": 0.58, "ini": 0.38, "fim": 0.70, "dano": 18.0, "forca": 6.5},
]
var dono: PlayerController
var arma: InkWeapon
var tipo := ""
var estado := SOLTA
var t := 0.0
var avanco := Vector3.ZERO                     # passo para a frente durante o golpe
var mira_yaw: Variant = null
var _n := 0
var _fila := false
var _dir := Vector3.RIGHT
var _ja := {}
var _seg := 0.0
var _ocioso := 9.0
var _some := 1.0
var _p := Vector3.INF
var _q := Quaternion.IDENTITY
var _gira := 0.0
var _guia := Vector3.ZERO
var _tique := 0.0
var _giro_ar := false

func _ready() -> void: top_level = true

func equipa(nome: String) -> void:
	if arma: arma.queue_free(); arma = null
	tipo = nome
	if nome == "": return
	arma = InkWeapon.new(nome); add_child(arma); arma.rastro.max_pontos = 60; _some = 1.0; arma.visible = false; reinicia()
	if not Game.combate.traco.mudou.is_connected(_claro): Game.combate.traco.mudou.connect(_claro)

func reinicia() -> void: _p = Vector3.INF; if arma: arma.rastro.limpa()
func parada() -> bool: return estado == SOLTA
func nome_do_golpe() -> String: return "guiada" if estado == GUIA else "giro" if _giro_ar and _n < 2 else ["corte1", "corte2", "estocada"][_n]
func _claro(_n1 := 0, _n2 := 0) -> void: if arma: arma.rastro.mat.set_shader_parameter("brilho", Game.combate.traco.vale("claro"))
func guardando() -> bool: return estado == GUARDA
func trava_lado() -> bool: return estado != SOLTA
func freio() -> float: return [1.0, 0.30, 0.55, 0.42][estado] if dono.is_on_floor() or estado != GOLPE else 0.8
func solta() -> void: estado = SOLTA; avanco = Vector3.ZERO; mira_yaw = null; _fila = false; _seg = 0.0; dono.corpo.solta_gesto()

## Chamado a cada quadro com os botões.
func comanda(apertou: bool, segura: bool, guarda: bool) -> void:
	if arma == null: return
	if guarda and dono.tinta.valor > 1.0 and (estado != GOLPE or t > 0.14):
		if estado != GUARDA: estado = GUARDA; t = 0.0; avanco = Vector3.ZERO; _gira = 0.0; _acorda(); dono.corpo.gesto("escudo", 0.07); Sound.toca("gira"); _mira()
		return
	if estado == GUARDA: solta()
	if apertou:
		if estado == GOLPE: _fila = true
		else: _golpe(0 if _ocioso > 0.55 or _n >= 2 else _n + 1)
		_seg = 0.0
	elif segura: _seg += get_process_delta_time()
	else:
		_seg = 0.0
		if estado == GUIA: solta(); _ocioso = 0.0
	if segura and _seg > 0.24 and estado != GUIA and (estado == SOLTA or t > 0.30) and dono.tinta.valor > 3.0:
		estado = GUIA; t = 0.0; _tique = 0.0; _ja.clear(); avanco = Vector3.ZERO; dono.corpo.gesto("guiar", 0.12); _acorda(); _guia = _p if _p.is_finite() else dono.centro(); Sound.toca("guia")

func _mira(alcance := 6.5) -> void:
	var a := Game.combate.alvo_de(dono.global_position, dono.lado, alcance); _dir = Vector3(dono.lado, 0, 0)
	if a:
		var d := a.centro() - dono.global_position; d.y = 0.0
		if d.length() > 0.1: _dir = d.normalized(); if absf(d.x) > 0.15: dono.lado = signf(d.x)
	mira_yaw = clampf(absf(atan2(_dir.x, _dir.z)), deg_to_rad(40), deg_to_rad(125)) * dono.lado

func _acorda() -> void:
	_ocioso = 0.0
	if _some > 0.5: Game.combate.fx.respingo(dono.centro() + Vector3(dono.lado * 0.4, 0.5, 0.2), Vector3.UP, 3.0, 10, InkFx.AZUL, 0.09, 0.35)

func _golpe(n: int) -> void:
	_mira(); _n = n; estado = GOLPE; t = 0.0; _ja.clear(); _fila = false; _giro_ar = not dono.is_on_floor(); _acorda()
	var c: Dictionary = COMBO[n]; dono.corpo.gesto(c.clip, 0.05, 1.12); Sound.toca("corte" if n < 2 else "estocada")
	var a := Game.combate.alvo_de(dono.global_position, dono.lado, 6.0); avanco = Vector3.ZERO
	if a:
		var d := a.centro() - dono.global_position; d.y = 0; var l := d.length() - a.raio
		if l > 1.7: avanco = d.normalized() * clampf((l - 1.4) * 4.2, 0.0, 9.0)
	elif Game.direcao().length() > 0.2: avanco = _dir * 2.6
	if _giro_ar: dono.velocity.y = maxf(dono.velocity.y, 1.2)

static func _ori(dir: Vector3, face: Vector3) -> Quaternion:
	var y := dir.normalized(); var x := y.cross(face); x = x.normalized() if x.length() > 0.01 else y.cross(Vector3.UP).normalized()
	return Basis(x, y, x.cross(y)).get_rotation_quaternion()

func _process(dt: float) -> void:
	if arma == null: return
	t += dt; _ocioso += dt; var c := dono.global_position; var up := Vector3.UP; var face := Vector3(0, 0, 1); var alvo: Vector3; var q: Quaternion; var k := 10.0; var toca := false; var dano := 0.0; var forca := 2.0
	match estado:
		GOLPE:
			var d: Dictionary = COMBO[_n]; var f: float = t / float(d.dur); var e := smoothstep(0.10, 0.80, f); k = 60.0; dano = d.dano; forca = d.forca; toca = f > d.ini and f < d.fim
			if f > 0.45: avanco = avanco.move_toward(Vector3.ZERO, dt * 40.0)
			if _giro_ar and _n < 2:
				var a := lerpf(2.2, 2.2 - TAU * 1.05, e); var r := _dir * cos(a) + up * sin(a); alvo = c + up * 0.95 + r * 1.05 + face * 0.2; q = _ori(r, face)
			elif _n == 0: var a := lerpf(1.95, -1.05, e); var r := _dir * cos(a) + up * sin(a); alvo = c + _dir * 0.45 + up * 1.2 + r * 1.15 + face * (0.2 + 0.4 * sin(e * PI)); q = _ori(r, face)
			elif _n == 1: var a := lerpf(-1.2, 2.2, e); var r := _dir * cos(a) + up * sin(a); alvo = c + _dir * 0.45 + up * 1.2 + r * 1.2 + face * (0.2 + 0.3 * sin(e * PI)); q = _ori(r, face)
			else: var r := smoothstep(0.0, 0.34, f); var g := smoothstep(0.38, 0.60, f) * (1.0 - 0.25 * smoothstep(0.8, 1.0, f)); alvo = c + _dir * (0.55 - 0.75 * r + 3.1 * g) + up * 1.12 + face * 0.2; q = _ori(_dir + up * 0.02, face) * Quaternion(Vector3.UP, f * 14.0)
			if f >= 1.0:
				if _fila: _golpe((_n + 1) % 3)
				else: estado = SOLTA; avanco = Vector3.ZERO; mira_yaw = null; dono.corpo.solta_gesto(); _ocioso = 0.0
		GUIA:
			dono.tinta.valor = maxf(dono.tinta.valor - 5.5 * dt, 0.0); if dono.tinta.valor <= 0.0: solta()
			_guia = _ponto_guiado(); var d := _guia - c; if d.length() > 8.0: _guia = c + d.normalized() * 8.0
			k = 7.5; _gira -= dt * 17.0; alvo = _guia; q = Quaternion(Vector3(0, 1, 0), 0.35 * dono.lado) * Quaternion(Vector3(0, 0, 1), _gira); toca = true; dano = 7.0; forca = 1.2; _tique += dt
			if _tique > 0.27: _tique = 0.0; _ja.clear()
			if absf(_guia.x - c.x) > 0.6: dono.lado = signf(_guia.x - c.x)
			mira_yaw = deg_to_rad(66.0) * dono.lado
		GUARDA:
			dono.tinta.valor = maxf(dono.tinta.valor - 7.0 * dt, 0.0); k = 16.0; _gira -= dt * 21.0; var f2 := Vector3(dono.lado, 0, 0); alvo = c + f2 * 0.95 + up * 1.12 + face * 0.16; q = Quaternion(up, deg_to_rad(38.0) * dono.lado) * Quaternion(face, _gira); Game.combate.rebate(alvo, 1.35, dono.centro())
		_:
			var s := dono.lado; alvo = c + Vector3(0.45 * s, 1.32 + 0.05 * sin(t * 2.2), 0.30); q = Quaternion.from_euler(Vector3(0, 0, deg_to_rad((-60.0 + 5.0 * sin(t * 1.6)) * s)))
	var quer_some := 1.0 if estado == SOLTA and (_ocioso > 4.5 or Game.cena) else 0.0
	if quer_some != _some: _some = move_toward(_some, quer_some, dt * (9.0 if quer_some == 0.0 else 1.8)); arma.parametro("some", _some); arma.visible = _some < 0.99
	if not _p.is_finite(): _p = alvo; _q = q
	var p0 := _p; var q0 := _q; var w := 1.0 - exp(-dt * k); _p = _p.lerp(alvo, w); _q = q if (estado == GUIA or estado == GUARDA) and t > 0.12 else _q.slerp(q, w).normalized()
	arma.global_position = _p; arma.quaternion = _q; global_position = _p
	if estado == SOLTA or not arma.visible: return
	var pt := float(InkWeapon.TIPOS[tipo].ponta); var bs := float(InkWeapon.TIPOS[tipo].base); var ns := clampi(int(q0.angle_to(_q) / 0.16) + int(p0.distance_to(_p) / 0.35) + 1, 1, 9); var reto := estado == GOLPE and _n == 2; var largo := Game.combate.traco.vale("rastro")
	for j in ns:
		var f := float(j + 1) / ns; var qq := q0.slerp(_q, f); var pp := p0.lerp(_p, f); var eixo := qq * Vector3.UP
		arma.rastro.ponto(pp + eixo * pt * 0.82, (0.20 if reto else (0.46 if estado == GOLPE else 0.30)) * largo, 0.9, Vector3.ZERO if reto else eixo)
		if toca and (j % 2 == ns % 2 or ns < 3): Game.combate.arma_toca(pp + eixo * bs * 0.4, pp + eixo * pt, 0.24, dano, forca, _ja, c, false, nome_do_golpe())

## Para onde a arma voa: o cursor do mouse, ou o inimigo mais perto no controle e no toque.
func _ponto_guiado() -> Vector3:
	if not Game.toque and Input.get_connected_joypads().is_empty() and not Game.combate.sem_mouse:
		var p := Game.cam.aponta(get_viewport().get_mouse_position(), dono.global_position.z); var e := Game.combate.perto_de(p, 1.6); p.y = maxf(p.y, Game.nivel.altura(p.x) + 0.5); return p.lerp(e.centro(), 0.7) if e else p
	var a := Game.combate.alvo_de(dono.global_position, dono.lado, 8.0)
	if a: return a.centro()
	var d := Game.direcao(); return dono.centro() + Vector3((d.x if absf(d.x) > 0.2 else dono.lado) * 4.0, 0.4, d.y * 1.5)
