extends StoryScene
## A raposa em cacos aquece as mãos numa cor roubada, diz uma frase e foge em quatro patas (capítulo 19). passo: {fogo, x, antes, fala, depois}
## Sem o modelo dela, a cena usa só o vulto branco.
func _cena(p: Dictionary) -> void:
	var f: Bonfire = Game.nivel.lampadas[p.fogo]; var o := f.global_position; f.ja("cinza"); f.estado = "apagada"; var tem := ResourceLoader.exists("res://assets/characters/moradores/freya.glb"); var g: Node3D; var pe := Vector3(o.x + 1.25, o.y, -1.2)
	if tem: var v := Villager.new("freya"); g = v; Game.nivel.add_child(v); v.poe_estado(1); v.poe(pe, -1.0); v.gesto("aquece", 99.0)
	var brasa := NightFlame.new(0.34, 0.3); Game.nivel.add_child(brasa); brasa.global_position = pe + Vector3(-0.34, 1.02, 0.34); brasa.forca = 0.8
	await j.vai_para(Vector3(o.x - 3.4, chao(o.x - 3.4), 0.3), 2.6); j.vira(o); cam.cena(o + Vector3(-0.2, 1.75, 7.6), o + Vector3(-0.2, 0.72, 0), 1.2, 42.0); await falas(p.antes); cam.cena(pe + Vector3(-0.9, 1.5, 3.4), pe + Vector3(-0.1, 1.15, 0), 1.2, 36.0); await falas(p.fala); hud.cala()
	Sound.toca("bote", -3.0, 1.5); brasa.queue_free(); for k in 3: fx.respingo(pe + Vector3(0, 0.5 + 0.4 * k, 0.1), Vector3.UP, 3.2, 12, [Color("ffffff"), Color("cfe0f4"), Color("ff9a3a")], 0.13, 0.9)
	fx.clarao(pe + Vector3(0, 0.9, 0.3), 3.2, 0.5, 0.9, 1.2); if g: g.queue_free()
	var r := WhiteFox.new(); Game.nivel.add_child(r); r.global_position = pe; cam.cena(pe + Vector3(1.6, 1.7, 7.6), pe + Vector3(2.0, 1.3, -0.6), 0.5, 44.0); r.foge(Vector3(pe.x + 11.0, pe.y + 3.4, -5.4), 1.5); await espera(1.7); r.queue_free(); await falas(p.depois); hud.cala()
