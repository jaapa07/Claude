extends StoryScene
## A primeira luta com o livro borrado: a Tinta e os amigos comentam quando sai a página errada. passo: {luta, falas: [[quem, texto]...]}
func _cena(p: Dictionary) -> void:
	var fila: Array = p.falas.duplicate(); var inv := Game.invocacoes; var fala := func() -> void: if not fila.is_empty(): var f: Array = fila.pop_front(); hud.voz.ja(f[0], f[1])
	inv.embaralha(true); inv.embaralhou.connect(fala); hud.dica("pagina", "Chame uma página"); await m._luta(p.luta); inv.embaralhou.disconnect(fala); hud.tira_dica()
