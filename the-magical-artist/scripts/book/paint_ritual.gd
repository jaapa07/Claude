class_name PaintRitual
extends Node3D
## O Sakray pinta: cinco pinceladas no ar que a tinta leva até o papiro (ou até uma pessoa apagada). Cada toque do jogador solta a próxima.

signal pincelada(n: int)
const TEMPOS := [[[0.30, 0.80]], [[0.30, 0.78]], [[0.28, 1.04]], [[0.17, 0.29], [0.35, 0.46], [0.53, 0.66]], [[0.38, 1.10], [1.36, 1.66]]]
const FIM := [0.92, 0.92, 1.14, 0.80, 1.80]
const ESPERA := 1.5                             # se ninguém tocar, a mão continua sozinha
var sozinho := false
var _tracos: Array[InkTrail] = []
var _pediu := false
var _ativa := false

func _input(e: InputEvent) -> void:
	if not _ativa: return
	if e.is_action_pressed("atacar") or e.is_action_pressed("usar") or e.is_action_pressed("pular") or (e is InputEventScreenTouch and e.pressed): _pediu = true

func _espera(seg: float) -> void: await get_tree().create_timer(seg, false).timeout

## `leva(u)` recebe o progresso de 0 a 1; `onde(n)` diz para onde voa a tinta da pincelada n.
func pinta(livro: String, leva: Callable, onde: Callable, n := 5) -> void:
	var c := Game.jogador.corpo; c.mix.alvo_corpo = 0.0; c.alvo_livro = 1.0; c.livro.folheia(livro, 3, 0.7); c.livro.alvo_luz = 0.7; c.alvo_pena = 1.0; c.base("pinta_pronto", 0.35); Sound.toca("livro"); _ativa = true; await _espera(0.75)
	for i in n:
		_pediu = false; var t := 0.0; Game.aviso.emit("traco:%d/%d" % [i + 1, n])
		while not _pediu and t < (0.12 if sozinho else ESPERA): await get_tree().process_frame; t += get_process_delta_time()
		pincelada.emit(i); var k := i % 5; if n < 5 and i == n - 1: k = 4
		c.base("pinta_%d" % (k + 1), 0.12); Sound.toca("pena", -2.0, randf_range(0.9, 1.1)); await _traca(k, leva, float(i) / n, float(i + 1) / n, onde.call(i))
	_ativa = false; Game.aviso.emit("traco:"); c.base("pinta_pronto", 0.3)

func _traca(k: int, leva: Callable, de: float, ate: float, alvo: Vector3) -> void:
	var c := Game.jogador.corpo; var t := 0.0; var total := 0.0; for w: Array in TEMPOS[k]: total += w[1] - w[0]
	var feito := 0.0; var f: InkTrail = null; var jan := -1; var gota := 0.0
	while t < float(FIM[k]):
		await get_tree().process_frame; var dt := get_process_delta_time(); t += dt; var dentro := -1
		for i in (TEMPOS[k] as Array).size():
			if t >= TEMPOS[k][i][0] and t <= TEMPOS[k][i][1]: dentro = i
		if dentro >= 0:
			var w: Array = TEMPOS[k][dentro]; var u := (t - float(w[0])) / (float(w[1]) - float(w[0]))
			if dentro != jan: jan = dentro; f = InkTrail.new().estilo("tinta"); f.vida = 0.0; f.max_pontos = 160; add_child(f); _tracos.append(f)
			f.ponto(c.ponta_da_pena(), 0.125 * (0.35 + 0.65 * sin(PI * clampf(u, 0, 1))), 0.9); feito += dt / total; leva.call(lerpf(de, ate, clampf(feito, 0, 1))); gota -= dt
			if gota <= 0.0: gota = 0.085; Game.combate.fx.flui(c.ponta_da_pena(), func() -> Vector3: return alvo + Vector3(randf_range(-.02, .02), 0, 0), 1, 0.42, "tinta", 0.085, 0.45)
		elif f: _recolhe(f, alvo); f = null
	if f: _recolhe(f, alvo)
	leva.call(ate)

## O traço do ar se solta e entra no papel.
func _recolhe(f: InkTrail, alvo: Vector3) -> void:
	var tw := create_tween(); tw.tween_interval(0.16); tw.tween_method(func(v: float) -> void: if is_instance_valid(f): f.atrai(alvo, v), 0.0, 0.32, 0.42).set_ease(Tween.EASE_IN).set_trans(Tween.TRANS_QUAD); tw.tween_callback(func() -> void: if is_instance_valid(f): f.queue_free())
	f.some(0.75)

func guarda() -> void:
	var c := Game.jogador.corpo; c.alvo_pena = 0.0; c.alvo_livro = 0.0; c.livro.alvo_luz = 0.0
	for f in _tracos:
		if is_instance_valid(f): f.some(0.3)

## Pintura completa em um papiro: o Sakray vai até ele, a câmera se aproxima, ele pinta e o desenho fica pronto.
func no_papiro(p: PaintScroll, dist := 2.2, lado_cam := 1.0, recuo := 0.0) -> void:
	var j := Game.jogador; var fr := p.global_basis.z; fr.y = 0.0; fr = fr.normalized(); var dir := Vector3(fr.z, 0, -fr.x) * lado_cam; var chao := Vector3(p.global_position.x, 0, p.global_position.z); var lugar := chao + fr * dist - dir * 0.75; lugar.y = Game.nivel.altura(lugar.x)
	if recuo <= 0.0: recuo = 4.4 + 1.02 * p.tam.y
	var topo := p.global_position.y + 0.25; var meio := chao - dir * 0.45; meio.y = lerpf(lugar.y, topo, 0.46); var de := chao + fr * recuo + dir * recuo * 0.40; de.y = lugar.y + 1.75 + 0.12 * p.tam.y; Game.cam.cena(de, meio, 1.6)
	await j.vai_para(lugar, 2.2); j.vira(p.global_position)
	if p.aberto < 0.9: await p.desenrola()
	p.esboca(1.0); var alvos: Array = []
	for i in 5: alvos.append(p.ponto([0.25, 0.7, 0.45, 0.3, 0.6][i], [0.3, 0.25, 0.55, 0.75, 0.8][i]))
	await pinta(p.nome, p.pinta_ate, func(i: int) -> Vector3: return alvos[i % 5])
	p.pinta_ate(1.1); var tw := create_tween(); tw.tween_method(func(v: float) -> void: p.mat.set_shader_parameter("acende", v), 0.0, 1.0, 0.45); Sound.toca("completo"); Game.combate.fx.clarao(p.centro() + fr * 0.3, p.tam.y * 1.5, 0.5, 0.9, 1.3); await _espera(0.55)
