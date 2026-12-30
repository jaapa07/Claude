extends StoryScene
## Fecha um portão à vista e põe o Golem de guarda, sem parar quem joga. passo: {portao: n, golem: n}

func _cena(p: Dictionary) -> void:
	if p.has("golem"): var g: WallGate = m.mundo.portoes["portao_%d" % int(p.golem)]; Game.invocacoes.planta("golem", Vector3(g.global_position.x + 2.6, 0, -1.4), g)
	if p.has("portao"): m.mundo.portoes["portao_%d" % int(p.portao)].fecha(); await espera(1.1)
