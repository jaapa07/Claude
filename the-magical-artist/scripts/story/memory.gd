extends StoryScene
## Painéis pintados no meio da missão. "memoria": quem aquilo era antes de a Sombra escrever por cima, com a música triste. "painel": qualquer outra pintura (o mapa).

func _cena(p: Dictionary) -> void:
	hud.cala(); Sound.musica(p.get("musica", "triste"), 1.2); hud.historia.abre(false)
	for q: Dictionary in p.paineis: await hud.historia.mostra(q.pintura, q.falas, q)
	await hud.historia.fecha(0.9)
	if p.has("resumo") and p.resumo not in Game.dados.memorias: Game.dados.memorias.append(p.resumo)
	await falas(p.get("depois", [])); hud.cala()
