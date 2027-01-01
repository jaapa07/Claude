extends StoryScene
## Ele abre a mão para escrever e o livro não está lá (fim do capítulo 19). passo: {x, antes, longe: falas da Tinta, de dentro de uma manga, longe}
func _cena(p: Dictionary) -> void:
	var c := j.corpo; var y := chao(p.x); Sound.musica("", 1.4); await j.vai_para(Vector3(p.x, y, 0.4), 2.4); j.vira(j.global_position + Vector3(4, 0, 0)); cam.cena(Vector3(p.x + 0.4, y + 1.55, 3.6), Vector3(p.x + 0.1, y + 1.2, 0), 1.0, 36.0)
	c.alvo_livro = 0.0; if c.livro: c.livro.visible = false
	j.corpo.gesto("comandar", 0.2); await espera(0.9); Sound.toca("coracao", -3.0); await falas(p.antes); hud.cala(); cam.cena(Vector3(p.x + 3.0, y + 3.4, 11.0), Vector3(p.x + 6.0, y + 3.0, -6.0), 2.4, 46.0); penumbra(0.35); await espera(1.2)
	for k in 9: fx.respingo(Vector3(p.x + 7.0 + k * 0.5, y + 2.6 + 0.22 * k, -4.0), Vector3(0.6, 0.5, 0), 0.8, 2, [Color("ff9a3a"), Color("ffd08a")], 0.10, 1.4); await espera(0.07)
	await falas(p.longe); hud.cala(); penumbra(0.0)
