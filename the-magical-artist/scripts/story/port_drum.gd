extends HandGame
## O tambor do porto (capítulo 17): duas mãos. Uma faz "dum" no meio, a outra faz "tá" na beira. A cada volta entra alguém da tripulação com um som seu, por cima do ritmo dele.
## Ninguém perde: batida fora do tempo só não brilha. passo: {x, z, voltas: ["D.T.D.T.", ...], toca: segundos entre as batidas, entra: [[quem, som, tom, [quem, texto]]...], bem: [quem, texto], mal: [quem, texto]}
const JANELA := 0.2
const AVISA := 1.15
func _cena(p: Dictionary) -> void:
	var t := Game.get_tree().get_first_node_in_group("tambor_do_porto") as Node3D; if t == null: t = poe(p.x, p.z)
	var c := t.global_position + Vector3(0, 0.95, 0.5); await comeca(Vector3(p.x - 1.5, chao(p.x), 0.3), c); cam.cena(c + Vector3(-0.2, 0.7, 6.4), c + Vector3(-0.2, 0.05, 0), 0.9, 38.0); hud.objetivo("Toque com a tripulação"); hud.dica("atacar", "Ataque: dum. Pulo: tá."); await _seg(0.8)
	var passo_: float = p.toca; var certas := 0; var todas := 0; var banda: Array = []; var est := {"D": c + Vector3(-0.28, 0, 0.3), "T": c + Vector3(1.0, 0.28, 0.3)}
	for n in (p.voltas as Array).size():
		if n > 0: var e: Array = p.entra[n - 1]; banda.append(e); hud.voz.ja(e[3][0], e[3][1]); _mexe(e[0])
		var v: String = p.voltas[n]; var aneis: Array = []; var u := -AVISA
		for i in v.length(): if v[i] != ".": aneis.append({"t": i * passo_, "q": v[i], "no": null, "ja": false, "soou": false})
		var fim := v.length() * passo_; var volta := -1; todas += aneis.size()
		while u < fim:
			await passa(); u += dt(); m.pede_golpe = false; m.pede_salto = false
			if u >= 0.0 and int(u / passo_) != volta: volta = int(u / passo_); _banda(banda, volta)
			var bateu := {"D": Input.is_action_just_pressed("atacar"), "T": Input.is_action_just_pressed("pular")}
			for a: Dictionary in aneis:
				var falta: float = a.t - u; if falta > AVISA or a.ja and a.no == null: continue
				if a.no == null and falta > 0.0: a.no = RingTime.new(0.5 if a.q == "D" else 0.3); a.no.base = Color("ffd98a") if a.q == "D" else Color("8fe6ff"); Game.nivel.add_child(a.no); a.no.global_position = est[a.q]
				if a.no: a.no.poe(falta / AVISA if not a.ja else -1.0)
				if absf(falta) < 0.05 and not a.ja: if a.q == "D": m.pede_golpe = true
				if absf(falta) < 0.05 and not a.ja and a.q == "T": m.pede_salto = true
				if bateu[a.q] and not a.ja and absf(falta) < JANELA: a.ja = true; bateu[a.q] = false; certas += 1; a.no.acerta(true); _som(a.q, 1.0, c); hud.palavras.diz("dum!" if a.q == "D" else "tá!", est[a.q] + Vector3(0, 0.5, 0.2), Color("ffd98a") if a.q == "D" else Color("8fe6ff"), 44, 0.4)
				if falta < 0.0 and not a.soou: a.soou = true; if not a.ja: _som(a.q, 0.25, c)
				if falta < -0.3 and a.no: a.no.queue_free(); a.no = null; a.ja = true
			if bateu.D: _som("D", 0.6, c)
			if bateu.T: _som("T", 0.6, c)
		for a: Dictionary in aneis: if a.no: a.no.queue_free()
	m.pede_golpe = false; m.pede_salto = false; hud.tira_dica(); hud.objetivo(""); var bom := certas >= todas * 0.55; for k in 3: _som("D", 1.0, c); _banda(banda, k); await _seg(0.13)
	fx.clarao(c, 5.0, 0.6, 1.1, 1.4); Sound.toca("premio"); if bom: j.brilho = 100.0 if Game.dados.especial else j.brilho
	j.corpo.base("loco", 0.2); var f: Array = p.bem if bom else p.mal; hud.voz.ja(f[0], f[1]); await _seg(1.4); await acaba()

## Um tambor de porto, de pele lisa. A malha é a da festa das máscaras, mas sem carregar a pintura delas.
static func poe(x: float, z: float) -> Node3D:
	var n: Node = load("res://assets/environments/pecas/tambor.glb").instantiate(); var t := MeshInstance3D.new(); t.mesh = (n.find_children("*", "MeshInstance3D", true, false)[0] as MeshInstance3D).mesh; n.free()
	for i in t.mesh.get_surface_count(): t.set_surface_override_material(i, WorldKit.material())
	t.scale = Vector3.ONE * 0.62; Game.nivel.add_child(t); t.add_to_group("tambor_do_porto"); t.global_position = Vector3(x, Game.nivel.altura(x), z); return t
func _seg(s: float) -> void: await m.get_tree().create_timer(s * (0.5 if Game.auto else 1.0), false).timeout
func _som(q: String, k: float, c: Vector3) -> void:
	Sound.toca("tambor", linear_to_db(k) - 1.0, 0.85 if q == "D" else 1.7); if k < 0.5: return
	j.corpo.base("pegar" if q == "D" else "comandar", 0.04); fx.respingo(c + Vector3(-0.2 if q == "D" else 0.9, 0.2, 0.3), Vector3.UP, 2.6, 6, InkFx.AZUL, 0.07, 0.5); cam.treme(0.10 if q == "D" else 0.04)
func _banda(l: Array, i: int) -> void:
	for k in l.size(): if (i + k) % 4 == 2: Sound.toca(l[k][1], -7.0, float(l[k][2])); _mexe(l[k][0])
func _mexe(quem: String) -> void: if m.gente.has(quem): PortSteps.amigo(m.gente[quem], "puxa" if randf() < 0.5 else "joga")
