extends StoryScene
## Riscar para enxergar (capítulo 28, jogada): conta os traços que acendem. passo: {n, x: onde tem de estar (opcional), acha: id do desenho escondido, falas: {"1": [quem, texto]}, chama: [quem, texto]}
func _cena(p: Dictionary) -> void:
	var b := DeepDark.aqui(); var conta := [0]; var x: float = p.get("x", INF); var perto := func() -> bool: return x == INF or absf(j.global_position.x - x) < 3.0
	var f := func(_q: Vector3) -> void: if perto.call(): conta[0] += 1; if p.get("falas", {}).has(str(conta[0])): hud.voz.ja(p.falas[str(conta[0])][0], p.falas[str(conta[0])][1])
	b.riscou.connect(f); var t := 0.0
	while conta[0] < int(p.get("n", 3)):
		await m.get_tree().process_frame; if not m.is_inside_tree(): await m.nunca
		t += m.get_process_delta_time(); m.pede = "atacar" if perto.call() else ""; m.alvo_x = INF if perto.call() else x
		if t > 9.0 and p.has("chama"): t = 0.0; hud.voz.fala(p.chama[0], p.chama[1])
	m.pede = ""; m.alvo_x = INF; b.riscou.disconnect(f); if p.has("acha"): b.acha(p.acha); Sound.toca("nota_alta", -4.0); await m.get_tree().create_timer(0.7, false).timeout
