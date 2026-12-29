extends StoryScene
## Lembranças: quem aquilo era antes de a Sombra escrever por cima. Painéis pintados, com a música triste.

func _cena(p: Dictionary) -> void:
	hud.cala(); Sound.musica(p.get("musica", "triste"), 1.2); hud.historia.abre(false)
	for q: Dictionary in p.paineis: await hud.historia.mostra(q.pintura, q.falas, q)
	await hud.historia.fecha(0.9)
	if p.has("resumo") and p.resumo not in Game.dados.memorias: Game.dados.memorias.append(p.resumo)
	await falas(p.get("depois", [])); hud.cala()
