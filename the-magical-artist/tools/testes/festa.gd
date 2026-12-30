extends SceneTree
## godot --headless --path . --fixed-fps 30 -s tools/testes/festa.gd : o Imitador, a isca e o povo da festa.
var G: Node
var falhas := 0

func _initialize() -> void: _roda.call_deferred()

func _ve(ok: bool, nome: String) -> void:
	print(("ok     " if ok else "FALHA  ") + nome); if not ok: falhas += 1

func _tecla(n: String, v: bool) -> void: var e := InputEventAction.new(); e.action = n; e.pressed = v; Input.parse_input_event(e)
func _espera(s: float) -> void: await create_timer(s, false).timeout
func _ataca() -> void: _tecla("atacar", true); await _espera(0.08); _tecla("atacar", false)

func _roda() -> void:
	G = root.get_node("Game"); G._fixo = true; var n := Node3D.new(); root.add_child(n); var w: Node3D = load("res://scripts/world/world_level.gd").new(); G.nivel = w; n.add_child(w); w.monta("festa")
	n.add_child(load("res://scripts/combat/combat_manager.gd").new()); n.add_child(load("res://scripts/summoning/summon_manager.gd").new()); var j: Node3D = load("res://scripts/player/player_controller.gd").new(); n.add_child(j); var r: Node = load("res://scripts/core/camera_rig.gd").new(); n.add_child(r); r.alvo = j; G.cam = r
	j.aparece(Vector3(68, w.altura(68) + 0.05, 0)); j.arma.equipa("lanca"); var m: Node = G.combate.cria("imitador", Vector3(71, w.altura(71), 0)); await _espera(1.6)
	await _ataca(); await _espera(0.5); _ve(m.copiando(), "copia o golpe"); var v: float = j.vida; await _espera(0.9); _ve(j.vida < v, "a cópia fere quem não se defende"); await _espera(1.6)
	await _ataca(); await _espera(0.98); _tecla("defender", true); await _espera(0.8); _tecla("defender", false); _ve(m.rachaduras >= 1, "aparar a cópia racha a máscara"); await _espera(1.6)
	while m.rachaduras < 3: m.trinca(); await _espera(0.2)
	_ve(m.estado == "liberto" and G.combate.vivos() == 0, "na terceira ela cai e a luta acaba"); await _espera(2.5); _ve(is_instance_valid(m) and m.corpo.ap.current_animation == "ajoelhada", "a pessoa fica de joelhos"); m.vai_embora(); await _espera(1.2); _ve(not is_instance_valid(m), "e sai quando a cena manda")
	var l: Array = []; var mais := 0
	for i in 4: l.append(G.combate.cria("imitador", Vector3(65 + i * 2, w.altura(68), 0.4 * i - 0.6)))
	await _espera(1.4)
	for k in 90:
		if k % 12 == 0: _tecla("atacar", true)
		if k % 12 == 2: _tecla("atacar", false)
		mais = maxi(mais, l[0].quantos_copiam() if is_instance_valid(l[0]) else 0); await _espera(0.1)
	_ve(mais == 2, "no máximo dois copiam juntos (%d)" % mais); G.combate.limpa(); await _espera(0.2)
	G.dados.paginas.append("mascara"); G.invocacoes.livre_de_custo = true; var a: Node3D = G.combate.cria("mancha_viva", Vector3(72, w.altura(72), 0)); await _espera(1.0); await G.invocacoes.invoca("mascara"); var q: Node3D = G.invocacoes.ativa("mascara"); await _espera(1.0)
	_ve(a.isca_por_perto(), "a mancha vai atrás da Máscara Risonha"); var va: float = a.vida; await _espera(6.0); _ve(not is_instance_valid(q) and (not is_instance_valid(a) or a.vida < va), "ela estoura e fere"); _ve(not is_instance_valid(a) or not a.isca_por_perto(), "depois todos lembram do Sakray"); G.combate.limpa()
	var p: Node3D = load("res://scripts/npc/festival_crowd.gd").new().roda(Vector3(68, w.altura(68), 0), 14, 4.4, 2.3, 32.0); w.add_child(p); await _espera(0.5); _ve(p.quantos() == 14, "a roda tem 14 pessoas"); await p.some(0.3); print("PASSA" if falhas == 0 else "%d FALHAS" % falhas); quit(falhas)
