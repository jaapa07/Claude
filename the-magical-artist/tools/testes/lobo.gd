extends "res://tools/testes/diversao.gd"
## Confere o capítulo 3: o Uivo não esquece ninguém na borda da arena, e o lobo se assusta com gesto de briga.
## godot --headless --path . --fixed-fps 60 -- --robo --capitulo=3 --missao=0 --criterios=res://tools/testes/lobo.gd

func _roda() -> void:
	while not is_instance_valid(Game.hud) or not Game.hud.em_jogo or not is_instance_valid(Game.missoes) or Game.cena: await _quadro()
	j = Game.jogador; c = Game.combate; await _borda()
	print("LOBO: %d falha(s)" % falhas); get_tree().quit(mini(falhas, 1))

## Parado a dois metros da borda, o bote tem de vir. Se ele ronda só do lado curto, a luta para.
func _borda() -> void:
	var pior := 0.0; var vezes := 0
	for lado: float in [-1.0, 1.0]:
		var a := Vector2(-8.0, 10.0); var x := a.x + 2.0 if lado < 0.0 else a.y - 2.0; c.limpa(); j.limite = a; j.global_position = Vector3(x, Game.nivel.altura(x), 0)
		for k in 2: c.cria("uivo", Vector3(x + 3.0 * (k * 2 - 1), 0, 0.3), {"arena": a, "nasce_t": 0.0})
		var sem := 0.0; var antes := 0
		for i in 60 * 45:
			await _quadro(); j.inv = 1.0; j.vida = 100.0; sem += 1.0 / 60.0; var bote := c.inimigos.filter(func(e: InkEnemy) -> bool: return e.estado == "bote").size(); if bote > antes: vezes += 1; pior = maxf(pior, sem); sem = 0.0
			antes = bote
		pior = maxf(pior, sem)
	c.limpa(); _nota(pior < 12.0, "Uivo na borda da arena", "%d botes em 90 s; maior espera %.1f s" % [vezes, pior])
