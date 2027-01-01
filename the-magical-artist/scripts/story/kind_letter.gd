extends StoryScene
## A folha de letra bonita, lida em voz baixa (capítulo 23): não vai para o diário, porque quem a guarda é outra pessoa. passo: {texto, titulo, nota, antes, depois}
func _cena(p: Dictionary) -> void: await falas(p.get("antes", [])); hud.cala(); Sound.toca("papel"); await hud.conquista.carta(p.texto, p.titulo, p.get("nota", "")); await falas(p.get("depois", [])); hud.cala()
