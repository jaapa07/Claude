extends StoryScene
## Para casa (jogada): as sombras vêm atrás dele pelo fio vermelho. Algumas se perdem na neblina, e quem as acha é o faro do Lobo.
## passo: {ate, quem: [ids], perdidas: [[id, x, z]], falas: {"1": [quem, texto]}, pede, dica, depois}

const PASSO := 0.35                            # metros entre dois pontos da trilha dele

class Perdida extends Node3D:
	var achada := false
	func farejado() -> void: achada = true

func _cena(p: Dictionary) -> void:
	var b := m.bichos; var fila: Array = (p.quem as Array).duplicate(); var trilha: Array[Vector3] = [j.global_position]; var acha: Array = []; var disse := false; var pediu := false; var sem := 0.0; var anda := {}; var de: Vector2 = j.limite
	for q: Array in p.perdidas:
		var n := Perdida.new(); Game.nivel.add_child(n); n.global_position = b.ponto(q[1], q[2]); n.add_to_group("enterrado"); acha.append({"id": q[0], "no": n}); var s: ShadePerson = b.quem(q[0]); if s: s.global_position = n.global_position; s.pose("sentada"); s.visible = false
	var total := acha.size()
	while true:
		await m.get_tree().physics_frame; if not m.is_inside_tree(): await m.nunca
		var dt := m.get_physics_process_delta_time(); if trilha[-1].distance_to(j.global_position) > PASSO: trilha.append(Vector3(j.global_position.x, chao(j.global_position.x), j.global_position.z)); if trilha.size() > 120: trilha.pop_front()
		for i in fila.size(): _segue(b.quem(fila[i]), trilha[maxi(trilha.size() - 1 - int((i + 1) * 1.25 / PASSO), 0)] + Vector3(0, 0, -0.35 if i % 2 else 0.25), dt, anda)
		var prox := INF; for a: Dictionary in acha.duplicate():
			var n: Perdida = a.no; var d := absf(n.global_position.x - j.global_position.x); if d < 13.0: prox = n.global_position.x if prox == INF or d < absf(prox - j.global_position.x) else prox
			if n.achada or d < 1.5 and absf(n.global_position.z - j.global_position.z) < 1.6: acha.erase(a); fila.append(a.id); _achou(n, b.quem(a.id), p.get("falas", {}).get(str(total - acha.size()), [])); prox = INF
		m.fareja = prox != INF; j.limite.x = de.x; for a: Dictionary in acha: j.limite.x = maxf(j.limite.x, a.no.global_position.x - 7.0)        # ninguém fica para trás
		if m.fareja:
			if not pediu: pediu = true; hud.voz.fala("tinta", p.pede)
			sem -= dt; if sem <= 0.0 and Game.invocacoes.ativa("lobo") == null: sem = 12.0; hud.dica("pagina", p.dica, "lobo")
		if acha.is_empty() and not disse and p.has("depois"): disse = true; hud.voz.fala(p.depois[0], p.depois[1])
		m.alvo_x = prox if prox != INF else float(p.ate)
		if acha.is_empty() and j.global_position.x <= float(p.ate) + 0.6 and j.is_on_floor() and j.livre(): break
	m.fareja = false; m.alvo_x = INF; j.limite = de; for i in fila.size(): var s: ShadePerson = b.quem(fila[i]); if s: s.pose("de_pe")

## Em fila, cada uma no passo de quem vai na frente.
func _segue(s: ShadePerson, alvo: Vector3, dt: float, anda: Dictionary) -> void:
	if s == null: return
	var d := alvo - s.global_position; d.y = 0.0; var vai := d.length() > 0.25
	if vai: s.global_position += d.normalized() * minf(clampf(d.length() * 2.6, 0.0, 6.2) * dt, d.length()); s.global_position.y = chao(s.global_position.x); s.lado = signf(d.x) if absf(d.x) > 0.05 else s.lado; s.rotation.y = lerp_angle(s.rotation.y, atan2(d.x, d.z), 1.0 - exp(-dt * 8.0))
	if anda.get(s, false) != vai: anda[s] = vai; s.pose("andando" if vai else "de_pe")

func _achou(n: Node3D, s: ShadePerson, f: Array) -> void:
	if s: s.aparece(0.4); s.pose("de_pe")
	m.pegadas.clareia(n.global_position, 3.0); fx.clarao(n.global_position + Vector3(0, 0.8, 0.4), 2.0, 0.4, 0.9, 1.2); Sound.toca("completo", -5.0); if not f.is_empty(): hud.voz.fala(f[0], f[1])
	n.remove_from_group("enterrado"); n.queue_free()
