extends StoryScene
## Caçar luz com o arco (capítulo 14): o porão é escuro, os lampiões estão altos demais para o pincel, e o arco fica na mão até eles acenderem. Quem acerta um monstro no escuro também o ilumina.
## passo: {ids: [lampiões], falas: {"1": [quem, texto]}, luta: opcional, o passo "luta" que corre junto depois do primeiro, dica}
func _cena(p: Dictionary) -> void:
	var a := j.o_arco(); var l: Dictionary = Game.nivel.lampadas; var ids: Array = p.ids.filter(func(i: String) -> bool: return l[i].estado != "acesa"); var n := 0; var lutou := not p.has("luta"); hud.dica("atacar", p.get("dica", "Segure para puxar, solte para atirar"))
	while not ids.is_empty():
		await m.get_tree().physics_frame; if not m.is_inside_tree(): await m.nunca
		if not a.ativo and not Game.cena: a.pega(14.0)
		var x := j.global_position.x; var alvo: Node3D = l[ids[0]]; m.alvo_x = alvo.global_position.x - 5.0; m.pede = "atacar" if absf(alvo.global_position.x - x) < 9.0 and Engine.get_physics_frames() % 60 < 3 else ""
		for i: String in ids.duplicate():
			if l[i].estado != "acesa": continue
			ids.erase(i); n += 1; m.pede = ""; if p.get("falas", {}).has(str(n)): hud.voz.ja(p.falas[str(n)][0], p.falas[str(n)][1])
			if not lutou: lutou = true; hud.tira_dica(); m.alvo_x = INF; await m._luta(p.luta)
	m.pede = ""; m.alvo_x = INF; hud.tira_dica(); if not Game.invocacoes.ativa("arco"): a.guarda(); a.visible = false
