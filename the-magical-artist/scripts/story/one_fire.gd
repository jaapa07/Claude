extends StoryScene
## Um fogo só (capítulo 27): o {mapeiro} e ele, a raiva que continua e a lenha das vinte moedas. Depois, a mão quente termina o aceno do pescador.
## passo: {x: a fogueira, afasta: falas, mapa: falas perto, moedas, abre, pescador: falas, fim}
func _cena(p: Dictionary) -> void:
	var x: float = p.x; var y := chao(x); var o := Vector3(x, y, -1.2); var v: Villager = m.gente.mapeiro; var k := 0; hud.cala(); Sound.musica("triste", 1.6)
	for id: String in ["freya", "sigrid", "dylan", "bjorn"]: var q: Villager = m.gente[id]; q.segue(0.0); q.vai(x + [-2.2, 4.4, -3.2, 5.4][k]); k += 1
	v.poe(Vector3(x + 2.6, chao(x + 2.6), -0.9), 1.0); cam.cena(o + Vector3(0.9, 2.0, 8.6), o + Vector3(0.9, 0.2, 0.2), 1.2, 42.0); await j.vai_para(Vector3(x - 0.9, chao(x - 0.9), -0.3), 2.6); j.vira(v.global_position); await falas(p.afasta); hud.cala()
	v.olha(j.global_position); cam.cena(o + Vector3(1.0, 1.55, 6.2), o + Vector3(1.0, 0.15, 0.2), 1.6, 40.0); await espera(0.8); await falas(p.mapa); hud.cala(); await espera(1.1)
	# ---- as moedas
	v.gesto("vende", 2.4); Sound.toca("nota", -6.0, 1.5); for i in 6: fx.respingo(v.global_position + Vector3(-0.3, 0.9, 0.3), Vector3(-0.3, 1, 0.1), 1.6, 2, [Color("ffd25e"), Color("fff1cf")], 0.07, 0.6); await espera(0.06)
	await falas(p.moedas); hud.cala(); var f: Node3D = null; for q: Node3D in Game.nivel.gelo.fogos(): if absf(q.global_position.x - x) < 2.0: f = q
	if f: f._acesa()
	k = 0; for id: String in ["freya", "dylan", "sigrid", "bjorn"]: (m.gente[id] as Villager).vai(x + [-2.0, -2.9, 4.0, 5.0][k]); k += 1
	cam.cena(o + Vector3(0.9, 2.1, 8.2), o + Vector3(0.9, 0.2, 0.2), 1.6, 42.0); await espera(1.3); await falas(p.abre); hud.cala()
	# ---- o aceno de quem ficou por último
	var L := load("res://scripts/story/pull_sled.gd"); var g: FrozenPerson = L.homem; var h := g.global_position; cam.cena(h + Vector3(0.9, 1.5, 6.0), h + Vector3(0.9, 0.15, 0), 1.4, 40.0); await j.vai_para(Vector3(h.x + 1.5, chao(h.x + 1.5), -0.9), 2.6); j.vira(h); j.corpo.base("comandar", 0.25); Sound.toca("portal", -8.0, 1.4)
	for i in 8: fx.flui(j.corpo.mao("R"), func() -> Vector3: return h + Vector3(0, 1.0, 0.3), 2, 0.5, "luz", 0.10, 0.8); await espera(0.1)
	g.set_meta("acordou", true); g.acorda(3.0); j.corpo.base("loco", 0.3); Sound.musica("amanhecer", 1.6); fx.clarao(h + Vector3(0, 1.1, 0.4), 3.0, 0.6, 1.0, 1.2); await espera(1.6); await falas(p.pescador); hud.cala(); g.remove_meta("acordou"); Thaw.acorda(g, "ri")
	cam.cena(o + Vector3(0.4, 2.0, 8.0), o + Vector3(0.4, 0.2, 0.2), 1.2, 42.0); await falas(p.fim); hud.cala()
