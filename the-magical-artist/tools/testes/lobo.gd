extends "res://tools/testes/diversao.gd"
## Confere o capítulo 3: o Uivo não esquece ninguém na borda da arena, a cerca espeta uma vez por Uivo e os olhos na neblina só pegam quem se mexe (primeiro: a missão ainda está quieta).
## godot --headless --path . --fixed-fps 60 -- --robo --capitulo=3 --missao=0 --criterios=res://tools/testes/lobo.gd

func _roda() -> void:
	while not is_instance_valid(Game.hud) or not Game.hud.em_jogo or not is_instance_valid(Game.missoes) or Game.cena: await _quadro()
	j = Game.jogador; c = Game.combate; await _olhos(); await _cerca(); await _borda()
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

## A cerca espeta cada Uivo uma vez só, e cede depois de três.
func _cerca() -> void:
	c.limpa(); j.global_position = Vector3(-20.0, 0.1, 0); var f := InkFence.new(); Game.nivel.add_child(f); f.global_position = Vector3(4.0, 0.02, 0.0); f.leva(1.0); var e := c.cria("uivo", Vector3(4.0, 0, 0.1), {"arena": Vector2(0, 8), "nasce_t": 0.0}); var v0 := e.vida
	for i in 20: await _quadro(); e.global_position = Vector3(4.0, e.global_position.y, 0.1)
	var d := v0 - e.vida if is_instance_valid(e) else v0; _nota(d > 0.0 and d <= InkFence.DANO + 0.1 and f.forca == 2, "cerca de espinhos", "tirou %.1f de uma vez só; aguenta mais %d" % [d, f.forca]); f.some(); c.limpa()

## Olhos na neblina: parado, passa; quem anda com os olhos acesos chama um Uivo.
func _olhos() -> void:
	var m := Game.missoes; j.inv = 0.0; j.levanta(); j.global_position = Vector3(-4.0, 0.2, 0); await _quadro(); var antes := m.sustos; var fez := [false]; var p := {"ate": [-1.5, 1.0], "arena": [-7.0, 8.0], "falas": [["heroi", "."]], "pego": [["tinta", "!"]]}
	var cena: StoryScene = load("res://scripts/story/fog_eyes.gd").new(); cena.prende(m); (func() -> void: await cena._cena(p); fez[0] = true).call(); var mexeu := false
	for i in 60 * 60:
		await _quadro();
		if fez[0]: break
		if m.sustos > antes:
			for e: InkEnemy in c.inimigos.duplicate():
				if e.vivo(): e.recebe(999.0, Vector3.RIGHT, 1.0)
		var anda := not m.quieto or m.sustos == antes; if m.quieto and m.sustos == antes: mexeu = true
		var d := 1.0 if fmod(i / 60.0, 1.0) < 0.5 else -1.0; var x := d if m.quieto else signf(m.alvo_x - j.global_position.x) if m.alvo_x != INF and absf(m.alvo_x - j.global_position.x) > 0.1 else 0.0
		for a: Array in [["direita", x > 0.0], ["esquerda", x < 0.0]]: _segura_(a[0], anda and a[1])
	for a: String in ["direita", "esquerda"]: Input.action_release(a)
	_nota(mexeu and m.sustos == antes + 1 and fez[0], "olhos na neblina", "mexer chamou %d Uivo(s); parado, o caminho %s" % [m.sustos - antes, "abre" if fez[0] else "não abre"])

func _segura_(a: String, sim: bool) -> void:
	if sim: Input.action_press(a)
	else: Input.action_release(a)
