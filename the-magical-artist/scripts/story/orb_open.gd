extends StoryScene
## Pôr o orbe diante de um lugar (capítulo 29, jogada). passo: {id, segura: o círculo não se fecha sozinho, chama: [quem, texto], falas: {abriu: [[quem, texto]...] em voz}, passa: x aonde ele tem de chegar}
func _cena(p: Dictionary) -> void:
	var o := PastOrb.aqui(); var l: PastOrb.Lugar = o.lugares[p.id]; o.tem = true; var t := 0.0; var s := -1.0 if j.global_position.x < l.x else 1.0
	while o.aberto != l:
		await m.get_tree().physics_frame; if not m.is_inside_tree(): await m.nunca
		t += m.get_physics_process_delta_time(); m.alvo_x = l.x + s * (l.raio + 0.9) if absf(j.global_position.x - l.x) > l.raio + 1.3 else INF
		if t > 9.0 and p.has("chama"): t = 0.0; hud.voz.fala(p.chama[0], p.chama[1])
	o.preso = p.get("segura", false); m.alvo_x = INF; await m.get_tree().create_timer(PastOrb.ABRE, false).timeout
	for f: Array in p.get("falas", []): hud.voz.fala(f[0], f[1])
	if p.has("passa"):
		m.alvo_x = p.passa
		while absf(j.global_position.x - float(p.passa)) > 0.6 or not j.is_on_floor(): await m.get_tree().physics_frame; if not m.is_inside_tree(): await m.nunca
		m.alvo_x = INF
