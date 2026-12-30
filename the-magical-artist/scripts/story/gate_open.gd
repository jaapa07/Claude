extends StoryScene
## Um portão da muralha se abre e quem esperava entra. passo: {portao: n, ids: [sombras que entram], antes, meio, depois: falas, sten: x dele na porta, fecha: verdadeiro, gente: [[quem, x, z, lado]] já dentro}

func _cena(p: Dictionary) -> void:
	var g: WallGate = m.mundo.portoes["portao_%d" % int(p.portao)]; var o := g.global_position; hud.cala(); (load("res://scripts/story/wall_siege.gd") as GDScript).segura()                    # com a câmera parada
	if g.abertura < 0.5:
		cam.cena(o + Vector3(-2.4, 2.6, 10.4), o + Vector3(-0.3, 1.9, 0), 1.2, 40.0); j.vira(o); await falas(p.get("antes", [])); hud.cala(); Sound.toca("destranca", 0.0, 0.7); await espera(0.7); g.abre(2.2); cam.treme(0.5); await espera(0.8); fx.clarao(o + Vector3(0, 1.6, -1.2), 5.0, 1.2, 0.7, 1.0)
		for k in 5: fx.respingo(o + Vector3(lerpf(-1.8, 1.8, k / 4.0), 0.2, 0.3), Vector3(0, 0.5, 0.8), 1.6, 5, [Color("d8c4a0"), Color("b89a70")], 0.13, 0.9)
	else: cam.cena(o + Vector3(-2.4, 2.6, 10.4), o + Vector3(-0.3, 1.9, 0), 1.0, 40.0)
	for q: Array in p.get("gente", []): m._muda_gente(q)
	await espera(0.9); var i := 0
	for id: String in p.get("ids", []):
		var s := m.bichos.quem(id); if s: _entra(s, o, 0.35 * i); i += 1
	await falas(p.get("meio", [])); hud.cala(); if i > 0: await espera(0.8 + 0.30 * i)
	await falas(p.get("depois", [])); hud.cala()
	if p.get("fecha", false): g.fecha(); await espera(1.2)

func _entra(s: ShadePerson, o: Vector3, atraso: float) -> void:
	await m.get_tree().create_timer(atraso, false).timeout; if not is_instance_valid(s): return
	if absf(s.global_position.x - o.x) > 9.0: s.global_position.x = o.x + signf(s.global_position.x - o.x) * (5.5 + atraso * 2.0)                      # o caminho comprido fica fora do quadro
	await s.vai_para(Vector3(o.x + randf_range(-0.9, 0.9), 0, -2.4), 2.6); if not is_instance_valid(s): return
	await s.vai_para(Vector3(o.x + randf_range(-1.0, 1.0), 0, -8.2), 2.2); if is_instance_valid(s): await s.some(); if is_instance_valid(s): s.queue_free()
