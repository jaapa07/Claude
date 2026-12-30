extends StoryScene
## Pendura coisas que só existem em alguns momentos: a máscara da porta e as marionetes ainda sem vida.
## passo: {mascara: {x, y, z}, marionetes: [[x, z]...], cartaz: {...} (peça parada: os dados de shadow_play), acorda: verdadeiro para dar vida às que estão penduradas, arena}

func roda(quem: MissionManager, p: Dictionary) -> void:
	prende(quem)
	if p.has("mascara"): var g: GDScript = load("res://scripts/story/grin_gate.gd"); if Game.nivel.get_node_or_null("porta_mascara") == null: g.call("pendura", p.mascara)
	for k: Array in p.get("marionetes", []): var e: MarionetteEnemy = Game.combate.cria("marionete", Vector3(k[0], chao(k[0]), k[1]), {"espera_cena": true}); e.enfeite = true; e.muda("espera"); e._alto = 0.0; e.lado = 1.0; e.yaw = 0.0; e.rotation.y = randf_range(-0.4, 0.4)
	if p.has("cartaz"):
		var c: Dictionary = p.cartaz; var s := ShadowStage.ergue(c.palco, c); s.luz(c.get("luz", 0.9), 0.0); for l: Array in c.poe: if not s.tem(l[0]): s.poe(l[0], l[1], l[2], l[3], l[4] if l.size() > 4 else {})
	if p.get("acorda", false):
		for e: InkEnemy in Game.combate.inimigos: if e is MarionetteEnemy and e.enfeite: e.enfeite = false; e.espera_cena = false; e.arena = Vector2(p.arena[0], p.arena[1]); e.muda("espera"); Sound.toca("fio", 0.0, 0.7)
