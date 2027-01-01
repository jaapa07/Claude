extends StoryScene
## A lição das mãos (capítulo 21, jogada): segurar, e soltar. Três blocos de gelo no pátio, um de cada vez. Golpe solto ricocheteia; depois de duas tentativas alguém cochicha o que fazer.
## passo: {quem, blocos: [x...], abre: falas da demonstração, acerta: [falas de cada bloco], erra: [[quem, texto]...], dica: [quem, texto]}
func _cena(p: Dictionary) -> void:
	var v: Villager = m.gente[p.quem]; var l: Array[IceWall] = []; var maos = load("res://scripts/story/hands_say.gd")
	for x: float in p.blocos: var w := IceWall.new("pesado", "ms_gelo", 0.52); Game.nivel.add_child(w); w.global_position = Vector3(x, chao(x), -0.4); w.collision_layer = 0; w.add_collision_exception_with(j); l.append(w)
	# ---- ele mostra: fecha, espera, abre
	m.entra_cena(); hud.cala(); var b0: IceWall = l[0]; v.poe(Vector3(b0.global_position.x - 1.9, chao(b0.global_position.x - 1.9), -0.6), 1.0); await j.vai_para(Vector3(b0.global_position.x - 4.0, 0, 0.5), 2.6); j.vira(v.global_position); _atras(j.global_position.x, p.quem); cam.cena(v.global_position + Vector3(0.5, 1.7, 5.6), v.global_position + Vector3(0.4, 1.15, 0), 0.9, 42.0); await falas(p.abre[0]); hud.cala()
	maos.faz(v, "segura"); Sound.toca("puxa_ar", -3.0, 0.6); for k in 3: fx.onda(v.global_position + Vector3(0, 0.05, 0), 0.9 + 0.4 * k, Color("ffc46a"), 0.5, 0.14); await espera(0.45)
	maos.faz(v, "solta"); b0.apanha("pesado"); Sound.toca("pesado", -2.0, 1.1); await espera(0.9); await falas(p.abre[1]); hud.cala(); l.remove_at(0); Game.dados.pesado = true; v.poe(Vector3(l[0].global_position.x - 4.6, chao(l[0].global_position.x - 4.6), -1.5), 1.0); await m.sai_cena(0.7)
	# ---- agora é ele
	hud.dica("atacar", "Segure até brilhar. Depois solte"); var erros := [0]; var xs := l.map(func(w: IceWall) -> float: return w.global_position.x); var caidos: Array[float] = []      # cai em qualquer ordem: quem tem pressa pula um bloco
	for w in l:
		var wx := w.global_position.x; w.quebrou.connect(func() -> void: caidos.append(wx))
		w.ricocheteou.connect(func() -> void:
			erros[0] += 1
			if erros[0] in [1, 2] and erros[0] <= p.erra.size(): hud.voz.ja(p.erra[erros[0] - 1][0], p.erra[erros[0] - 1][1])
			elif erros[0] % 2 == 1: hud.voz.ja(p.dica[0], p.dica[1]))
	for i in xs.size():
		var t := 0.0; m.pede_pesado = true
		while caidos.size() <= i:
			await m.get_tree().physics_frame; if not m.is_inside_tree(): await m.nunca
			m.alvo_x = _de_pe(xs, caidos)[0] - 2.3 if caidos.size() < xs.size() else INF; t += m.get_physics_process_delta_time(); if t > 14.0 and not hud.voz.ocupada(): t = 0.0; hud.voz.ja(p.dica[0], p.dica[1])
		maos.faz(v, "solta"); v.olha(Vector3(caidos[i], chao(caidos[i]), -0.4)); if i < p.acerta.size(): for f: Array in p.acerta[i]: hud.voz.fala(f[0], f[1])
		var falta := _de_pe(xs, caidos); if not falta.is_empty(): v.vai(falta[0] - 4.4)
	m.pede_pesado = false; m.alvo_x = INF; v._olha = null; await espera(1.2)

func _de_pe(xs: Array, caidos: Array) -> Array: return xs.filter(func(x: float) -> bool: return not x in caidos)

## Os outros ficam atrás dele, olhando: ninguém na frente das mãos.
func _atras(x: float, menos: String) -> void:
	var k := 0
	for q: String in m.gente: if q != menos and m.gente[q].visible: var g: Villager = m.gente[q]; var gx := x - 1.1 - 1.1 * k; g.poe(Vector3(gx, chao(gx), -0.9 - 0.4 * (k % 2)), 1.0); k += 1
