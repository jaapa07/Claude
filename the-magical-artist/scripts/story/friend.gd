extends StoryScene
## A onça libertada volta pela primeira vez, do tamanho certo, por vontade própria.

func _cena(p: Dictionary) -> void:
	hud.cala(); var inv := Game.invocacoes; inv.livre_de_custo = true; inv.descanso.zera(); var l := 1.0; j.lado = l; j.olha_para = deg_to_rad(52.0) * l; var x := j.global_position.x + 1.9; var onde := Vector3(x, chao(x), 0.3); m.conversa(j.centro(), onde + Vector3(0, 0.9, 0), 1.3, 4.6, 0.5); await espera(0.4); await inv.invoca("onca", onde); var a := inv.ativa("onca"); inv.livre_de_custo = false; await espera(0.8); j.corpo.livro.alvo_luz = 0.0; j.corpo.alvo_livro = 0.0; j.corpo.solta_gesto(); j.corpo.base("ajoelhar", 0.25); await espera(0.9); j.corpo.base("ajoelhado", 0.2); if a: j.corpo.olhar = a.centro()
	Sound.toca("ronrona"); await falas(p.falas); hud.cala(); j.corpo.base("levantar", 0.2); await espera(0.8); j.corpo.base("loco", 0.3); j.olha_para = null
	if a and is_instance_valid(a): a.resta = a.ficha.duracao
	inv.descanso.zera(); j.tinta.valor = j.tinta.maximo; Game.mudou.emit()
