extends StoryScene
## Uma conversa do grupo onde quer que a luta tenha acabado (capítulo 23): junta todos em volta dele, com ninguém atrás da caixa de fala. passo: {falas}
func _cena(p: Dictionary) -> void:
	hud.cala(); await hud.pincel.cobre(0.4); var x := clampf(j.global_position.x, Game.nivel.dados.limites[0] + 6.0, Game.nivel.dados.limites[1] - 6.0); j.aparece(Vector3(x, chao(x) + 0.05, 0.3), 1.0); var k := 0
	for v: Villager in m.gente.values(): if v.visible: var gx: float = x + [1.35, -1.3, -2.4, 2.5][k % 4]; v.segue(0.0); v.poe(Vector3(gx, chao(gx), [-0.8, -0.6, -1.1, -1.0][k % 4]), -1.0 if gx > x else 1.0); k += 1
	cam.cena(Vector3(x - 0.2, chao(x) + 2.0, 7.2), Vector3(x - 0.1, chao(x) + 0.78, -1.0), 0.1, 42.0); await espera(0.2); await hud.pincel.lava(0.4); await falas(p.falas); hud.cala()
	k = 0; for v: Villager in m.gente.values(): if v.visible: v.segue(1.4 + 1.05 * k); k += 1
