extends StoryScene
## Depois da raiva: ninguém explica. No selo do meio faltava um traço, e agora o traço está lá. passo: {portao, falas, fim}

static func ja(m_: MissionManager, p: Dictionary) -> void: m_.mundo.portoes["portao_%d" % int(p.portao)].miolo = 1.0

func _cena(p: Dictionary) -> void:
	var g: WallGate = m.mundo.portoes["portao_%d" % int(p.portao)]; var o := g.global_position; hud.cala(); Sound.musica("triste", 2.0); await j.vai_para(Vector3(o.x - 2.0, chao(o.x), -0.6), 2.6); j.vira(o); cam.cena(o + Vector3(-1.4, 2.0, 7.4), o + Vector3(0, 1.8, 0), 1.6, 38.0); await espera(1.6)
	Sound.toca("pincelada", -4.0, 0.8); anima(func(u: float) -> void: g.miolo = u, 0.0, 1.0, 1.8); for k in 6: fx.respingo(o + Vector3(0.05, 2.2 - 0.18 * k, 0.5), Vector3(0, -0.4, 1), 1.4, 5, InkFx.AZUL, 0.06, 0.7); await espera(0.3)
	Sound.toca("nota_alta", -4.0, 0.75); fx.clarao(o + Vector3(0, 1.9, 0.7), 4.0, 0.8, 0.9, 1.2); await falas(p.get("falas", [])); hud.cala()
