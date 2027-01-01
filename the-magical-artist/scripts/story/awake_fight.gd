extends StoryScene
## Uma luta com quem já acordou ajudando (capítulo 23). A ordem em que o jogador acordou cada um decide quem ajuda primeiro.
## padeiro: joga um pão (vida e tinta). tocador: bate o tambor, e o som fere e deixa lento. menina_bola: bola de neve que para um monstro.
## passo: {luta, amigos: {quem, jeito, dano, cada}, falas, chama: {id: [quem, texto]}: dito na primeira ajuda}
const CADA := {"padeiro": 8.0, "tocador": 7.0, "menina_bola": 4.6}
var _t := {}
var _disse := {}

func _cena(p: Dictionary) -> void:
	var fim := [false]; var k := 0.0
	for id: String in Game.dados.acordados: if CADA.has(id): _t[id] = 2.2 + 1.6 * k; k += 1.0
	if p.has("largo"):                                                                       # a arena nasce em volta dele: a luta pode acontecer em qualquer canto da praça. As ondas vêm de -1 a 1
		var w: float = p.largo; var x := clampf(j.global_position.x, float(p.limites[0]) + w, float(p.limites[1]) - w); p = p.duplicate(true); p.luta.arena = [x - w, x + w]; for o: Array in p.luta.ondas: for q: Array in o: q[1] = x + w * float(q[1])
	_ajuda(p, fim)
	if p.has("amigos"): var f: StoryScene = load("res://scripts/story/friend_fight.gd").new(); f.prende(m); var q: Dictionary = (p.amigos as Dictionary).duplicate(); q.luta = p.luta; q.falas = p.get("falas", []); await f._cena(q)
	else: await m._luta(p.luta)
	fim[0] = true

func _ajuda(p: Dictionary, fim: Array) -> void:
	while not fim[0] and m.is_inside_tree():
		await m.get_tree().process_frame; if fim[0] or not m.is_inside_tree(): return
		if Game.cena or Game.menu or Game.combate.vivos() == 0 or j.estado == PlayerController.VENCIDO: continue
		for id: String in _t:
			_t[id] -= m.get_process_delta_time(); if _t[id] > 0.0: continue
			_t[id] = CADA[id] * randf_range(0.9, 1.15); var de := _de(id); if not _disse.has(id) and p.get("chama", {}).has(id): _disse[id] = true; hud.voz.ja(p.chama[id][0], p.chama[id][1])
			match id:
				"padeiro": _voa("cd_pao", de, func() -> Vector3: return j.centro(), func() -> void: j.cura(9.0); j.tinta.soma(14.0); Sound.toca("cheio", -8.0, 1.3); fx.clarao(j.centro(), 1.8, 0.3, 1.0, 1.1); hud.palavras.diz("pão quente!", j.centro() + Vector3(0, 1.1, 0.2), Color("ffe2a0"), 40))
				"tocador": Sound.toca("tambor", -2.0); SoundRing.solta(Vector3(j.global_position.x, chao(j.global_position.x) + 1.4, 0.0), 5.4, 12.0, "som", 1.2, -12.0)
				"menina_bola":
					var e := Game.combate.alvo_de(j.centro(), j.lado, 9.0); if e == null: _t[id] = 0.6; continue
					var w: WeakRef = weakref(e); var ult := [e.centro()]; _voa("bola", de, func() -> Vector3: var q: InkEnemy = w.get_ref(); ult[0] = q.centro() if q and q.vivo() else ult[0]; return ult[0], func() -> void: fx.respingo(ult[0] + Vector3(0, 0, 0.3), Vector3.UP, 3.0, 20, [Color("ffffff"), Color("dcebf8")], 0.13, 0.7); Sound.toca("pouso", -3.0, 1.4); var q: InkEnemy = w.get_ref(); if q and q.vivo(): Game.combate.acerta(q, 9.0, 1.0, ult[0], de, true, "neve"); if q and q.vivo(): q.atrasa(0.25, 2.0))

## De onde vem a ajuda: de quem acordou, ou da beira da tela se ele estiver longe.
func _de(id: String) -> Vector3:
	var g: Array = MomentStage.cenas.get(id, {}).get("gente", []); var x: float = (g[0] as Node3D).global_position.x if not g.is_empty() and is_instance_valid(g[0]) else j.global_position.x; x = clampf(x, j.global_position.x - 8.0, j.global_position.x + 8.0); return Vector3(x, chao(x) + 1.5, -2.6)
func _voa(peca: String, de: Vector3, ate: Callable, chega: Callable) -> void:
	var o := MomentStage._objeto({"peca": peca, "esc": 1.5}); Game.nivel.add_child(o); o.global_position = de; var u := 0.0; Sound.toca("sopro", -12.0, 1.6)
	while u < 1.0:
		await m.get_tree().process_frame; if not m.is_inside_tree() or not is_instance_valid(o): return
		u += m.get_process_delta_time() / 0.55; o.global_position = de.lerp(ate.call(), minf(u, 1.0)) + Vector3(0, 1.1 * sin(PI * minf(u, 1.0)), 0); o.rotation.z += m.get_process_delta_time() * 9.0
	o.queue_free(); chega.call()
