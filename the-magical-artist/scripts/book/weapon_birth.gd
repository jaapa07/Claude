class_name WeaponBirth
extends Node3D
## A arma nasce da pintura: o desenho abre um portal no papel, ela sai girando, dá a volta no Sakray e finca no chão. A cor do mundo volta a partir dali.

signal fincou(onde: Vector3)
var arma: InkWeapon
var _fita: InkTrail
var _p := Vector3.ZERO
var _q := Quaternion.IDENTITY

func _espera(seg: float) -> void: await get_tree().create_timer(seg, false).timeout

func _dura(seg: float, faz: Callable) -> void:
	var t := 0.0
	while t < seg: await get_tree().process_frame; t += get_process_delta_time(); faz.call(minf(t / seg, 1.0), get_process_delta_time())

func _poe(p: Vector3, eixo: Vector3, giro: float, dt: float, k := 20.0) -> void:
	_p = _p.lerp(p, 1.0 - exp(-dt * k)); _q = _q.slerp(MindWeapon._ori(eixo, Vector3(0, 0, 1)) * Quaternion(Vector3.UP, giro), 1.0 - exp(-dt * k)).normalized(); arma.global_position = _p; arma.quaternion = _q; var alt := float(InkWeapon.TIPOS[arma.tipo].ponta)
	arma.rastro.ponto(_p + _q * Vector3.UP * alt * 0.9, 0.34, 1.0); _fita.ponto(_p - _q * Vector3.UP * alt * 0.7, 0.30, 1.0)

## Do papel até a mente dele. Termina com a arma equipada.
func nasce(s: PaintScroll, tipo: String, titulo := "", linha := "") -> void:
	var j := Game.jogador; var c := j.corpo; var fx := Game.combate.fx; var cam := Game.cam; var n := s.global_basis.z.normalized(); var o := s.centro(); var pj := j.global_position; var alt := float(InkWeapon.TIPOS[tipo].ponta)
	arma = InkWeapon.new(tipo); add_child(arma); arma.top_level = true; arma.rastro.vida = 0.55; arma.rastro.max_pontos = 150; arma.parametro("energia", 3.2); arma.visible = false; _fita = InkTrail.new().estilo("tinta"); _fita.vida = 0.75; _fita.max_pontos = 170; _fita.entra = 1.3; _fita.afila = 0.5; arma.rastro.entra = 1.5; add_child(_fita)
	# ---- o desenho vira passagem
	var portal := LightPortal.new(maxf(s.tam.x * 0.66, 0.9)); add_child(portal); portal.global_position = o + n * 0.07; portal.aponta(n); portal.abre(0.38); Sound.toca("portal"); c.gesto("guiar", 0.18); c.olhar = o; fx.clarao(o + n * 0.4, 3.4, 0.6, 1.0, 1.4); cam.treme(0.25)
	for i in 7: var a := TAU * i / 7.0; fx.flui(o + n * 0.1, func() -> Vector3: return o + n * 1.6 + Vector3(cos(a), sin(a), 0) * 1.5, 1, 0.65, "tinta" if i % 2 else "luz", 0.09, 0.5)
	await _espera(0.42)
	# ---- sai girando, a ponta primeiro
	arma.visible = true; arma.atravessa(portal); _p = o - n * (alt + 0.15); _q = MindWeapon._ori(n, Vector3.UP); portal.pulsa(1.0); Sound.toca("invoca"); var saida := o + n * 1.9 + Vector3(0, 0.15, 0)
	await _dura(0.55, func(u: float, dt: float) -> void:
		var e := 1.0 - pow(1.0 - u, 2.4); s.mat.set_shader_parameter("vazia", u); _poe((o - n * (alt + 0.15)).lerp(saida, e), n, u * 11.0, dt, 60.0); c.olhar = _p)
	arma.atravessa(null); portal.fecha(0.3); fx.clarao(o + n * 0.4, 2.6, 0.35, 1.0, 1.0); cam.cena(Vector3(pj.x + 1.15, pj.y + 1.30, pj.z + 5.5), Vector3(pj.x + 0.72, pj.y + 1.28, pj.z), 1.0, 37.0); j.olha_para = deg_to_rad(30.0); c.gesto("comandar", 0.2); Sound.toca("gira")
	# ---- uma volta e meia em torno dele, deixando fita de tinta
	var r0 := Vector2(saida.x - pj.x, saida.z - pj.z); var a0 := r0.angle(); var alvo := Vector3(pj.x + 1.45, 0, pj.z + 0.55); alvo.y = Game.nivel.altura(alvo.x); var alto := alvo + Vector3(0, 3.05, 0)
	await _dura(1.05, func(u: float, dt: float) -> void:
		var e := u * u * (3.0 - 2.0 * u); var a := a0 + TAU * 1.32 * e; var r := lerpf(r0.length(), 1.45, minf(u * 1.8, 1.0)); var p := Vector3(pj.x + cos(a) * r, lerpf(saida.y, pj.y + 2.4, e) - (0.62 + 0.62 * sin(a)) * sin(PI * u), pj.z + sin(a) * r); var tg := Vector3(-sin(a), 0.28, cos(a)); _poe(p, tg, u * 14.0, dt, 17.0); c.olhar = _p)
	Sound.toca("estocada"); await _dura(0.30, func(u: float, dt: float) -> void: _poe(alto, Vector3.DOWN.lerp(Vector3.UP, 0.4 * (1.0 - u)), u * 5.0, dt, 15.0); c.olhar = _p)
	# ---- finca
	c.gesto("gesto_3", 0.05, 1.3); var fundo := alvo + Vector3(0, alt - 0.32, 0); await _dura(0.10, func(u: float, dt: float) -> void: _poe(_p.lerp(fundo, u), Vector3.DOWN, 0.0, dt, 90.0))
	_p = fundo; _q = MindWeapon._ori(Vector3(0.06, -1, 0.03), Vector3(0, 0, 1)); arma.global_position = _p; arma.quaternion = _q; fincou.emit(alvo); Game.congela(0.12); cam.treme(0.95); Sound.toca("impacto"); Sound.toca("completo", -2.0, 0.84); arma.parametro("flash", 1.0)
	fx.onda(alvo, 2.4, Color("9fe0ff"), 0.55, 0.20); fx.onda(alvo, 5.6, Color("4a90ff"), 1.05, 0.10); fx.mancha(alvo, 2.6, InkFx.AZUL, 6.0); fx.clarao(alvo + Vector3(0, 0.5, 0.3), 4.6, 0.5, 1.3, 1.5); fx.respingo(alvo, Vector3.UP, 8.5, 26, InkFx.AZUL, 0.17, 1.0, 0.45); fx.respingo(alvo, Vector3.UP, 4.0, 22, InkFx.BRANCO, 0.08, 0.7, 0.95); c.sopra(Vector3(-9.0, 2.2, -2.0))
	for i in 9: var a := TAU * i / 9.0 + 0.2; fx.flui(alvo + Vector3(cos(a) * 0.3, 0.05, sin(a) * 0.2), func() -> Vector3: return alvo + Vector3(cos(a) * 1.7, 1.5 + 0.9 * sin(i * 2.1), sin(a) * 1.0), 1, 0.75, "tinta" if i % 3 else "luz", 0.13, 1.1)
	var tw := create_tween(); tw.tween_method(func(v: float) -> void: arma.parametro("flash", v), 1.0, 0.0, 0.35); if titulo != "" and Game.hud: Game.hud.lugar(titulo, linha)
	await _dura(0.95, func(u: float, dt: float) -> void: _q = MindWeapon._ori(Vector3(0.06 + 0.05 * exp(-u * 7.0) * sin(u * 60.0), -1, 0.03), Vector3(0, 0, 1)); arma.quaternion = _q)
	# ---- obedece: sai do chão e vai para o lado dele
	c.gesto("guiar", 0.15); Sound.toca("guia"); fx.respingo(alvo, Vector3.UP, 3.4, 14, InkFx.AZUL, 0.10, 0.6); var fim := pj + Vector3(0.45 * j.lado, 1.32, 0.30); var qf := Quaternion.from_euler(Vector3(0, 0, deg_to_rad(-60.0 * j.lado)))
	await _dura(0.80, func(u: float, dt: float) -> void:
		var e := u * u * (3.0 - 2.0 * u); var p := fundo.lerp(fim, e) + Vector3(0.35 * sin(PI * u), 0.75 * sin(PI * u), 0.5 * sin(PI * u)); _p = _p.lerp(p, 1.0 - exp(-dt * 22.0)); _q = MindWeapon._ori(Vector3(0.06, -1, 0.03), Vector3(0, 0, 1)).slerp(qf, e) * Quaternion(Vector3(0, 0, 1), TAU * e); arma.global_position = _p; arma.quaternion = _q; arma.rastro.ponto(arma.ponta(), 0.24, 0.9); c.olhar = _p)
	arma.parametro("energia", 1.5); j.arma.equipa(tipo); j.arma.mostra(_p, _q); c.solta_gesto(); c.olhar = Vector3.INF; arma.visible = false; _fita.some(0.5); get_tree().create_timer(1.0, false).timeout.connect(queue_free)
