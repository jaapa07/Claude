extends StoryScene
## O corredor que muda de lugar: três portas, só uma é de verdade. A de verdade é a que ficou por terminar; as outras soltam quem estava atrás e devolvem o Sakray ao começo.
## passo: {arena: [a, b], volta, portas: ["c1", "c2", "c3"], rodadas: [[certa, [desenho, desenho, desenho]]...], pista: [quem, texto], errou: [[quem, texto]...], certa: [[quem, texto]...], monstros: [[tipo...]...] (os que saem da porta errada)}

var p := {}
var portas: Array[SlideDoor] = []
var _escolhida: SlideDoor
var _erros := 0
var _vistas: Array[SlideDoor] = []              # as que já mostraram que mentem, nesta rodada

func _cena(passo: Dictionary) -> void:
	p = passo; await m.sai_cena(0.4); await (load("res://scripts/story/door_fight.gd") as GDScript).call("aquece", m); for n: String in p.portas: portas.append(m.mundo.portas["porta_" + n])
	var a := Vector2(p.arena[0], p.arena[1]); j.limite = a; hud.objetivo(p.get("objetivo", "Ache a porta de verdade")); var l: Array = p.rodadas; var k := 0
	while k < l.size() and m.is_inside_tree():
		_arruma(l[k]); if k == 0 and _erros == 0 and p.has("pista"): hud.voz.fala(p.pista[0], p.pista[1])
		_escolhida = null; m.alvo_x = portas[int(l[k][0])].global_position.x
		while _escolhida == null:
			await m.get_tree().physics_frame; if not m.is_inside_tree(): return
			_olha()
		m.alvo_x = INF
		if _escolhida == portas[int(l[k][0])]: await _certa(k); k += 1
		else: await _errada()
	for q in portas: q.apaga(); q.d = {"historia": true}; q.mostra(false, false)
	m._limites(); await m.entra_cena()

func _arruma(r: Array) -> void:
	_vistas.clear()
	for i in portas.size(): var q := portas[i]; q.apaga(); q.fecha(0.05); q.troca(r[1][i]); q.d = {"historia": true}; q.pronto_ate(0.52 if i == int(r[0]) else 1.0)
## Parar na frente de uma porta e apertar "usar" (ou atacar): o robô vai direto na certa.
func _olha() -> void:
	var q: SlideDoor = null; if j.livre() and j.is_on_floor(): for w in portas: if absf(w.global_position.x - j.global_position.x) < 1.3 and w not in _vistas: q = w
	m.convite_extra = "Abrir" if q else ""; if q and (Input.is_action_just_pressed("usar") or Game.auto and q.global_position.x == m.alvo_x): m.convite_extra = ""; _escolhida = q

func _certa(k: int) -> void:
	var q := _escolhida; await m._pinta_lacuna(q); Sound.toca("premio", -4.0); q.abre(0.4); if k < (p.certa as Array).size(): hud.voz.ja(p.certa[k][0], p.certa[k][1])
	await espera(0.7)
	if k < (p.rodadas as Array).size() - 1: await _some_por(q)
## Ele entra pela porta e sai de novo no começo do corredor.
func _some_por(q: SlideDoor) -> void:
	await m.entra_cena(); await j.vai_para(q.soleira() + Vector3(0, 0, -0.1), 3.6); await hud.pincel.cobre(0.4); for w in portas: w.fecha(0.05)
	j.aparece(Vector3(p.volta, chao(p.volta) + 0.05, 0.3), 1.0); cam.salta(); for n: String in m.gente: var v: Villager = m.gente[n]; if v.global_position.x > -80.0: v.poe(Vector3(float(p.volta) - 1.4, chao(p.volta), -0.8), 1.0)
	await espera(0.2); await hud.pincel.lava(0.4); await m.sai_cena(0.4)

func _errada() -> void:
	var q := _escolhida; _erros += 1; _vistas.append(q); q.avisa(); await espera(0.45); q.abre(0.25); Sound.toca("riso", 0.0, 0.8); if not (p.errou as Array).is_empty(): var f: Array = p.errou[(_erros - 1) % (p.errou as Array).size()]; hud.voz.ja(f[0], f[1])
	var a := Vector2(p.arena[0], p.arena[1]); var l: Array = p.monstros[(_erros - 1) % (p.monstros as Array).size()]; m._arena(a, 11.4)
	while m.is_inside_tree():
		for i in l.size(): var e := Game.combate.cria(l[i], q.soleira(0.5 * i), {"arena": a, "nasce_t": 0.35 * i}); e.vel = Vector3(0, 0, 3.0)
		await espera(1.0); q.fecha(); q.avisa(false); while Game.combate.vivos() > 0 and j.estado != PlayerController.VENCIDO: await m.get_tree().process_frame; if not m.is_inside_tree(): return
		if j.estado != PlayerController.VENCIDO: break
		await m._caiu(a, {"volta_x": p.volta})
	Game.dados.marcas.erase(m._chave_da_luta()); m._fim_arena({"depois": ""}); j.limite = a
