extends StoryScene
## {mapeiro} pisa no fundo (capítulo 29): desceu por um caminho que desenhou, e mediu cada braça. passo: {quem, outro, x, chega, abraca, fim: falas}
func _cena(p: Dictionary) -> void:
	var v: Villager = m.gente[p.quem]; var g: Villager = m.gente[p.outro]; var x: float = p.x; var y := chao(x); var b := DeepDark.aqui(); b.preso = 0.9; var f: Variant = m.get_meta("fio") if m.has_meta("fio") else null; if not is_instance_valid(f): f = null
	g.segue(0.0); g.poe(Vector3(x - 3.3, y, -0.9), 1.0); cam.cena(Vector3(x - 0.5, y + 2.9, 8.6), Vector3(x - 0.5, y + 2.3, -0.6), 0.9, 44.0); await j.vai_para(Vector3(x - 1.7, 0, 0.2), 3.0); j.vira(Vector3(x, y, 0))
	if f: f.desce_tudo = true; var t := 0.0; while f.y > 0.05 and t < 6.0: await m.get_tree().process_frame; t += m.get_process_delta_time()
	cam.cena(Vector3(x - 0.7, y + 1.9, 6.9), Vector3(x - 0.7, y + 0.95, -0.4), 0.8, 42.0)
	if f: b.iscas.erase(f); f.quem = null; f.queue_free(); m.remove_meta("fio")
	v.visible = true; v.rotation.z = 0.0; v.poe(Vector3(x + 0.15, y, -0.1), -1.0); Sound.toca("pouso", -3.0, 1.2); fx.respingo(Vector3(x + 0.15, y + 0.1, 0.1), Vector3.UP, 3.0, 12, InkFx.AZUL, 0.1, 0.7); v.gesto("susto"); await espera(0.7); v.gesto("oculos"); await espera(0.5)
	await falas(p.chega); hud.cala(); v.gesto("triste", 2.0); await espera(0.4); await falas(p.solta); hud.cala(); v._para(); v.gesto("comemora", 1.6); Sound.toca("completo", -6.0); await falas(p.fim); hud.cala(); b.preso = -1.0; j.corpo.base("loco", 0.3)
