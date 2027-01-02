extends StoryScene
## De barco em barco (capítulo 18): a maré manda na luta. Baixa, o próximo barco fica lá em cima e os monstros pulam para cá; alta, os conveses se igualam e é a hora de pular. Vence quem atravessa, não quem mata todos.
## passo: {barcos: [{arena, nos: [[peça, x]] (o que sobe), passa: x, fila: [[tipo, z]...]}], muro, falas: {baixa, alta, perdeu, passou, fim: [quem, texto]}}
const ALTO := 2.5                               # quanto o próximo barco fica acima na maré baixa
const BAIXA := 9.0
const ALTA := 6.5
const SOBE := 1.5
const MAR_Y := [-1.95, -1.15]
var _disse := {}
var _k := 1.0                                   # 1 = maré alta, conveses iguais
var _nos: Array = []                            # [nó, y de sempre]

func _cena(p: Dictionary) -> void:
	hud.cala(); hud.acaba_pressa(); m._em_cena = false; Game.cena = false; cam.volta(0.6); var fora := OffStage.new(m, []); m.add_child(fora); var obj := hud.objetivo_atual()
	for b: Dictionary in p.barcos: for q: Array in b.nos: _nos.append(_acha(q[0], q[1]))
	_nos = _nos.filter(func(n: Node3D) -> bool: return n != null).map(func(n: Node3D) -> Array: return [n, n.position.y]); var mar: LivingSea = Game.nivel.mar; var era := mar.y; Sound.musica("cacada", 0.8)
	for i in p.barcos.size():
		while not await _barco(p, p.barcos[i], i): await m._caiu(Vector2(p.barcos[i].arena[0], p.barcos[i].arena[1]), {"volta_x": p.barcos[i].arena[0] + 1.6})
	for e: InkEnemy in Game.combate.inimigos.duplicate(): if e.hostil and e.vivo(): fx.respingo(e.centro(), Vector3.UP, 6.0, 20, InkFx.AZUL, 0.16, 0.8); e.morre()        # quem ficou para trás cai n'água
	_mare(mar, era); m.alvo_x = INF; m._muro = p.muro; m._fim_arena({"depois": "exploracao"}); fora.volta(); _fala(p, "fim"); hud.objetivo(obj)

func _acha(nome: String, x: float) -> Node3D:
	for n: Node3D in Game.nivel.pecas.get(nome, []) + Game.nivel.find_children("fechadura_" + nome, "", true, false): if absf(n.position.x - x) < 0.6: return n
	return null
## `k`: 0 maré baixa, 1 alta. Só o barco de `b` se mexe: o do Sakray é o chão de sempre.
func _poe(b: Dictionary, k: float) -> void:
	_k = k
	for q: Array in _nos: if b.nos.any(func(w: Array) -> bool: return absf(w[1] - q[0].position.x) < 0.6): q[0].position.y = q[1] + ALTO * (1.0 - k)
func _mare(mar: LivingSea, y: float) -> void: var tw := m.create_tween().set_parallel().set_trans(Tween.TRANS_SINE); tw.tween_property(mar, "y", y, SOBE); tw.tween_property(mar._plano, "position:y", y, SOBE)
func _vira(b: Dictionary, k: float) -> void:
	Sound.toca("onda_longe", 0.0, 1.0 if k > 0.5 else 0.8); _mare(Game.nivel.mar, MAR_Y[1 if k > 0.5 else 0]); cam.treme(0.25); await _tempo(SOBE, func(u: float) -> void: _poe(b, lerpf(1.0 - k, k, smoothstep(0.0, 1.0, u))))
func _tempo(seg: float, f: Callable) -> void:
	var t := 0.0
	while t < seg: t += await _passa(); f.call(minf(t / seg, 1.0))
func _passa() -> float:
	await m.get_tree().physics_frame; if not m.is_inside_tree(): await m.nunca
	return m.get_physics_process_delta_time()
func _caido() -> bool: return j.estado == PlayerController.VENCIDO

## true: atravessou. false: caiu, e este barco recomeça.
func _barco(p: Dictionary, b: Dictionary, n: int) -> bool:
	var a := Vector2(b.arena[0], b.arena[1]); var fila: Array = b.fila.duplicate(); m._arena(a, p.get("dist", 12.6)); m.alvo_x = INF
	for e: InkEnemy in Game.combate.inimigos.duplicate(): if e.hostil and e.vivo(): _salta(e, e.global_position, a.x + 2.0 + randf() * 3.0, a)
	while true:
		hud.objetivo("Maré baixa: segure o convés"); _fala(p, "baixa"); await _vira(b, 0.0); var t := 0.0; var prox := 0.3
		while not _caido():
			t += await _passa(); var vivos := Game.combate.vivos()
			if t > prox and not fila.is_empty() and vivos < 2: var q: Array = fila.pop_front(); prox = t + 1.1; _vem(q, b, a)
			if vivos == 0 and t > prox + 0.9 and (fila.is_empty() or t > BAIXA) or t > BAIXA + 9.0: break
		if _caido(): _poe(b, 1.0); return false
		hud.objetivo("Maré alta: pule para o próximo barco!"); _fala(p, "alta"); hud.palavras.diz("maré alta!", Vector3(a.y, chao(a.y) + 2.4, 0.3), Color("8fd6ff"), 48); await _vira(b, 1.0); Game.cam.luta = {"a": a.x, "b": b.passa + 4.0, "dist": p.get("dist", 12.6)}; j.limite = Vector2(a.x, b.passa + 3.0); m.alvo_x = b.passa + 1.0; t = 0.0
		while not _caido():
			t += await _passa(); m.em_luta = Game.combate.vivos() > 0
			if j.global_position.x > b.passa and j.is_on_floor(): _fala(p, "passou"); Sound.toca("completo", -6.0); return true
			if t > ALTA and not (fila.is_empty() and Game.combate.vivos() == 0) and j.global_position.x < a.y and j.is_on_floor(): break      # no ar, a maré espera
		if _caido(): return false
		m.alvo_x = INF; m._arena(a, p.get("dist", 12.6)); if fila.is_empty(): fila.append(b.fila[0])
		_fala(p, "perdeu")
	return true

## Um monstro aparece na beira do barco de cima e pula para o convés.
func _vem(q: Array, b: Dictionary, a: Vector2) -> void:
	var de := Vector3(a.y + 2.2, chao(a.y) + ALTO, q[1]); var e := Game.combate.cria(q[0], de, {"arena": a}); _salta(e, de, a.y - randf_range(1.8, 5.0), a, 0.55)
func _salta(e: InkEnemy, de: Vector3, x: float, a: Vector2, espera_ := 0.0) -> void:
	e.arena = a; e.set_process(false); e.vel = Vector3.ZERO; e.visible = true; e._some = 0.0; e.param("some", 0.0); e.muda("espera"); e.alvejavel = false; e.global_position = de; var ate := Vector3(x, chao(x), de.z); Sound.toca("puxa_ar", -8.0, 1.2); var tw := e.create_tween(); tw.tween_interval(espera_ + 0.01)
	tw.tween_method(func(u: float) -> void: e.global_position = de.lerp(ate, u) + Vector3(0, 2.2 * sin(u * PI), 0), 0.0, 1.0, 0.62)
	tw.tween_callback(func() -> void: e.set_process(true); e.alvejavel = true; e.muda("espera"); cam.treme(0.2); Sound.toca("pancada", -8.0, 1.2); fx.respingo(ate + Vector3(0, 0.1, 0.2), Vector3.UP, 3.0, 10, InkFx.AZUL, 0.12, 0.5))

func _fala(p: Dictionary, q: String) -> void:
	if _disse.has(q) or not p.falas.has(q): return
	_disse[q] = true; hud.voz.ja(p.falas[q][0], p.falas[q][1])
