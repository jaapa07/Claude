extends StoryScene
## A praça de manhã: tirar as máscaras com um traço curto em cada pessoa, na ordem que ele quiser; no fim, um traço só para a praça inteira.
## passo: {ids: [quem está de máscara], falas: {id: [quem, texto]}, sombras: [vultos que voltam a ser gente: id], grande: {x, antes, tracos, depois}}

func _cena(p: Dictionary) -> void:
	var falta: Array = (p.ids as Array).duplicate(); var arco := PackedVector2Array(); for i in 31: var a := lerpf(PI * 0.80, -PI * 0.80, i / 30.0) + PI * 0.5; arco.append(Vector2(cos(a) * 0.30, sin(a) * 0.36))
	hud.objetivo("Tire as máscaras: %d" % falta.size()); hud.dica("ir", "Chegue perto de cada um e pinte")
	while not falta.is_empty() and m.is_inside_tree():
		await m.get_tree().physics_frame; if not m.is_inside_tree(): return
		falta.sort_custom(func(a: String, b: String) -> bool: return _d(a) < _d(b)); var id: String = falta[0]; var c := m.festa.quem(id) as FestivalBody; if c == null: falta.erase(id); continue
		var o := c.global_position; m.alvo_x = o.x - 0.9 * signf(o.x - j.global_position.x); m.alvo_z = minf(o.z + 0.9, 1.4)
		if absf(o.x - j.global_position.x) > 1.6 or absf(o.z - j.global_position.z) > 2.6 or not j.livre() or not j.is_on_floor(): continue
		m.alvo_x = INF; m.alvo_z = 0.0; var l := signf(j.global_position.x - o.x); if l == 0.0: l = -1.0
		c.create_tween().tween_property(c, "rotation:y", 0.45 * l, 0.25); var plano := Node3D.new(); Game.nivel.add_child(plano); plano.global_position = c.rosto() + Vector3(0, 0, 0.34); Game.invocacoes.limpa(); c.quebra(1); await m.pegadas.risca(plano, arco, [Color("7a35ff"), Color("f0d6ff")], func(_u: float) -> void: pass, 0.45); plano.queue_free()
		_solta(c); m.pegadas.solta_mao(); falta.erase(id); hud.objetivo("Tire as máscaras: %d" % falta.size() if not falta.is_empty() else "Veja a praça"); if p.falas.has(id): hud.voz.ja(p.falas[id][0], p.falas[id][1])
	m.alvo_x = INF; hud.tira_dica(); await espera(1.6); await _grande(p.grande, p.get("sombras", []))

func _d(id: String) -> float: return absf(m.festa.quem(id).global_position.x - j.global_position.x) if m.festa.quem(id) else 0.0
func _solta(c: FestivalBody) -> void:
	c.quebra(3); c.parte(); Sound.toca("racha_mascara", -3.0, 1.2); fx.respingo(c.rosto(), Vector3(0, 0.4, 1), 4.2, 22, InkFx.SOMBRA, 0.08, 0.8); fx.clarao(c.rosto() + Vector3(0, 0, 0.3), 1.8, 0.4, 0.9, 1.1); c.ganha_rosto(1 if c.qual == "festeira" else 2); c.create_tween().tween_method(c.tinta, 1.0, 0.0, 1.0); if c.ap.current_animation in ["ajoelhada", "sentada"]: c.toca("levanta", 0.2); await m.get_tree().create_timer(1.4, false).timeout
	if is_instance_valid(c): c.toca("alivio", 0.3)

## Um traço para todo mundo.
func _grande(g: Dictionary, sombras: Array) -> void:
	await m.entra_cena(); var x: float = g.x; var y := chao(x); await j.vai_para(Vector3(x, y, 0.8), 3.4); cam.cena(Vector3(x, y + 2.3, 12.4), Vector3(x, y + 1.7, -2.0), 1.2, 44.0); await falas(g.get("antes", [])); hud.cala(); var plano := Node3D.new(); Game.nivel.add_child(plano); plano.global_position = Vector3(x, y + 2.0, 0.9); var l := PackedVector2Array()
	for i in 61: var u := i / 60.0; l.append(Vector2(lerpf(-3.4, 3.4, u), 0.55 * sin(u * TAU) + 0.15))
	m.rito.sozinho = Game.auto; var diz_ := func(i: int) -> void: if g.has("tracos") and i < (g.tracos as Array).size(): hud.voz.ja(g.tracos[i][0], g.tracos[i][1])
	m.rito.pincelada.connect(diz_); await m.rito.conduz("", plano, [l], func(_u: float) -> void: pass, 2.6); m.rito.pincelada.disconnect(diz_); m.rito.guarda(); plano.queue_free(); j.corpo.base("loco", 0.3); Sound.toca("completo", 1.0); fx.onda(Vector3(x, y + 0.08, 0), 12.0, Color("8fd2ff"), 1.4, 0.12); fx.clarao(Vector3(x, y + 1.8, 0.5), 10.0, 0.8, 1.1, 1.8)
	for k: String in m.festa.povo: var r: FestivalCrowd = m.festa.povo[k]; if is_instance_valid(r): r.sem_mascara(1.8); r.volta_a_dancar(1.0)
	var n := 0
	for id: String in sombras: _vira_gente(id, n); n += 1; Sound.toca("nota", -5.0, PaintGap.ESCALA[n % 7]); await espera(0.35)
	await espera(1.4); await falas(g.get("depois", [])); hud.cala()

## Quem era só uma sombra desde os primeiros capítulos volta com corpo, roupa e cor.
func _vira_gente(id: String, n: int) -> void:
	var s := m.bichos.quem(id); if s == null: return
	var o := s.global_position; var giro := s.rotation.y; var tam: float = ShadePerson.ALTO.get(s.idade, 1.0); s.some(0.7); fx.clarao(s.centro() + Vector3(0, 0, 0.3), 2.0, 0.6, 0.9, 1.1); fx.respingo(s.centro(), Vector3.UP, 3.6, 20, InkFx.AZUL, 0.08, 0.9)
	m.festa.poe([id, ShadePerson.CORPO.get(s.idade, "festeiro"), -1, n + 1, "danca_a" if n % 2 == 0 else "danca_b", o.x, o.z, rad_to_deg(giro) * 0.5, {"adulto": 2, "adulta": 1, "idoso": 0, "crianca": 3}[s.idade]]); var c := m.festa.quem(id) as FestivalBody; c.scale = Vector3.ONE * tam; c.create_tween().tween_method(func(v: float) -> void: c.param(&"some", v), 1.0, 0.0, 0.9); await m.get_tree().create_timer(1.6, false).timeout; if is_instance_valid(s): s.queue_free(); m.bichos.vultos.erase(id)
