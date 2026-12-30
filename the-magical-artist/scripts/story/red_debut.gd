extends StoryScene
## A primeira vez da tinta vermelha: a estrada pega cor de brasa, uma pincelada se risca sozinha no ar e dela sai o Berserker. passo: {x, portao, antes, depois: falas}. O nome vem da ficha dele (data/enemies/caligrafo.tres).

## Desenha o Berserker e uma poça bem pequenos na frente da câmera por alguns quadros: os shaders dele nascem aqui, e não no meio da luta.
static var _quente := false
static func aquece(m_: MissionManager) -> void:
	if _quente: return
	_quente = true; var q := Game.cam.cam; var p := q.global_position - q.global_basis.z * 3.0 - q.global_basis.y * 0.9; var e := Game.combate.cria("caligrafo", p, {"espera_cena": true}); e.set_process(false); e.global_position = p; e.scale = Vector3.ONE * 0.02; e.param("risca", 1.0); e.param("volume", 1.0)
	var poca: Node3D = (load("res://scripts/enemy_ai/rage_pool.gd") as GDScript).nova(Game.nivel, p, Vector2(2.8, 1.5)); poca.global_position = p + q.global_basis.x * 0.1; poca.scale = Vector3.ONE * 0.02
	for k in 5: await m_.get_tree().process_frame
	Game.combate.tira(e); e.queue_free(); poca.queue_free()

func _cena(p: Dictionary) -> void:
	await aquece(m)
	var g: WallGate = m.mundo.portoes["portao_%d" % int(p.portao)]; var o := g.global_position; hud.cala(); Sound.musica("", 1.2); var a := m.bichos.ponto(p.x, 0.2); var l := signf(o.x - a.x); j.vira(a); await falas(p.get("antes", [])); hud.cala()
	cam.cena(a + Vector3(l * 5.4, 1.5, 7.6), a + Vector3(l * 0.6, 1.5, 0), 1.4, 42.0); Sound.toca("puxa_ar", -2.0, 0.5); await espera(1.0); Sound.toca("coracao", 0.0, 0.8); await espera(0.7)
	var e := Game.combate.cria("caligrafo", a, {"espera_cena": true}); await espera(2.7); if not is_instance_valid(e): return
	var nome: PackedStringArray = (e.ficha.nome as String).split(", "); cam.cena(a + Vector3(l * 2.6, 0.7, 5.6), a + Vector3(l * 0.2, 1.75, 0), 0.8, 42.0); e.call("faz", "investida"); await espera(0.35); Sound.toca("ruge", 2.0, 0.5); cam.treme(1.0); RagePool.onda(a, 8.0, 1.0, 0.18); hud.lugar(nome[0], nome[1] if nome.size() > 1 else ""); await espera(0.65); e.call("faz", "espera"); await espera(2.0)
	cam.cena(a + Vector3(l * 4.0, 2.0, 8.6), a + Vector3(l * 2.0, 1.2, 0), 0.8, 42.0); e.call("faz", "golpe"); await espera(1.7); e.call("faz", "espera"); await falas(p.get("depois", [])); hud.cala(); e.set("espera_cena", false)
