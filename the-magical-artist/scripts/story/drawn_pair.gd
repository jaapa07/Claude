extends StoryScene
## Dois sarilhos e uma pessoa só (capítulo 24, jogada). Puxar um abre metade; ao soltar, tudo cai. Depois de falhar, ele pinta quem falta: o amigo de papel segura um lado enquanto ele corre para o outro.
## passo: {id: de PairWork, monta: só fecha, quem: o amigo, sabe: já aprendeu (não precisa falhar antes), falhas: [[quem, texto], [quem, texto]], recusa: {quem, falas} (o traço desenha outra pessoa sozinho, e ele não quer), antes: falas da primeira pintura, segurou: [quem, texto], acabou: [quem, texto] se o desenho se desfez antes, abriu: falas, adeus: gesto do amigo, dicas: [puxar, pintar]}
const DURA := 15.0
const SEGURA := {"sigrid": "guarda", "dylan": "aponta", "mapeiro": "vende", "freya": "aquece"}
var w: PairWork

func _cena(p: Dictionary) -> void:
	w = PairWork.todos[p.id]
	if p.get("monta", false): w.ja(0.0); return
	w.ja(0.0); var falhou := 2 if p.get("sabe", false) else 0; var amigo: DrawnFriend = null; var vida := 0.0; var puxa := -1; var t := 0.0; var recusou: bool = not p.has("recusa"); var a := w.a; var b := w.b; var obj := ""
	while not w.aberto():
		await m.get_tree().physics_frame; if not m.is_inside_tree(): await m.nunca
		var dt := m.get_physics_process_delta_time(); var x := j.global_position.x; var livre := j.livre() and j.is_on_floor()
		if amigo:
			vida -= dt; amigo.some_ = clampf(0.42 * (1.0 - vida / DURA), 0.0, 0.45); amigo._quer = amigo.some_; amigo._param("some", amigo.some_)
			if vida <= 0.0: _vai_embora(amigo); amigo = null; w.puxa(0.0); if p.has("acabou"): hud.voz.ja(p.acabou[0], p.acabou[1])
		# quem puxa precisa ficar ali
		if puxa >= 0:
			t += dt; var q := a if puxa == 0 else b; if absf(x - q) > 1.5: puxa = -1
			elif amigo: w.puxa(1.0)
			else: w.puxa(0.5)
			if puxa < 0:
				w.puxa(0.5 if amigo else 0.0)
				if not amigo and falhou < 2: falhou += 1; hud.voz.ja(p.falhas[falhou - 1][0], p.falhas[falhou - 1][1]); if falhou == 2: await espera(0.2)
		var o: String = "Pinte quem falta" if falhou >= 2 and amigo == null else "Corra para o outro lado" if amigo else String(p.get("objetivo", "Puxe o sarilho")); if o != obj: obj = o; hud.objetivo(o)
		var convite := ""; var alvo := a
		if amigo: alvo = b; convite = "Puxar" if absf(x - b) < 1.1 and puxa != 1 else ""
		elif falhou >= 2: alvo = a; convite = "Pintar " + ("quem falta" if not p.has("pinta") else Cast.texto(p.pinta)) if absf(x - a) < 1.3 else ""
		elif puxa >= 0: alvo = x if t < 1.3 else b if puxa == 0 else a
		else:
			alvo = a if absf(x - a) < absf(x - b) else b; convite = "Puxar" if absf(x - alvo) < 1.1 else ""
		m.alvo_x = alvo - 0.1; m.convite_extra = convite if livre else ""
		if not livre or convite == "" or not Input.is_action_just_pressed("usar"): continue
		m.convite_extra = ""; hud.oferece("")
		if convite == "Puxar": puxa = 1 if absf(x - b) < absf(x - a) else 0; t = 0.0; j.vira(w.mao(puxa)); j.corpo.base("escudo", 0.15); Sound.toca("raspa", -3.0, 0.7)
		else:
			if not recusou: recusou = true; await _recusa(p.recusa); continue
			m.entra_cena(); if p.has("antes"): _perto(a); await falas(p.antes); p.erase("antes")
			hud.cala(); amigo = await _pinta(p.quem, a, 1.0); amigo.gesto(SEGURA.get(p.quem, "aponta"), 60.0); w.puxa(0.5); vida = DURA; puxa = -1; await m.sai_cena(0.5); if p.has("segurou"): hud.voz.ja(p.segurou[0], p.segurou[1])
	m.alvo_x = INF; m.convite_extra = ""; hud.oferece(""); m.entra_cena(); Sound.toca("completo")
	if amigo:
		amigo.some_ = 0.12; amigo._quer = 0.12; await _mostra(); cam.cena(Vector3(a + 0.3, chao(a) + 1.75, 5.2), Vector3(a + 0.3, chao(a) + 0.75, -0.6), 1.0, 40.0); await j.vai_para(Vector3(a + 1.7, 0, 0.1), 2.6); j.vira(Vector3(amigo.global_position.x, 0, j.global_position.z + 0.5)); amigo.olha(j.global_position); await espera(0.5); await falas(p.get("abriu", [])); hud.cala(); amigo.gesto(p.get("adeus", "ouve"), 2.0); await espera(1.3); await amigo.desfaz(1.0); await falas(p.get("depois", [])); hud.cala()

func _perto(x: float) -> void: j.vira(Vector3(j.global_position.x + 0.6, 0, j.global_position.z + 1.0)); cam.cena(Vector3(x, chao(x) + 1.8, 5.8), Vector3(x, chao(x) + 0.75, -0.6), 0.9, 40.0)
## O que os dois abriram juntos.
func _mostra() -> void: var x := (w.x + w.ate) * 0.5 - 1.2; cam.cena(Vector3(x, chao(w.x) + 2.6, 10.6), Vector3(x, chao(w.x) + 1.5, 0), 0.7, 46.0); await espera(1.7)

## Um corpo inteiro em dois traços: o contorno, do pé ao pé, e a cabeça.
func _pinta(quem: String, x: float, l: float) -> DrawnFriend:
	var f := DrawnFriend.new(quem); Game.nivel.add_child(f); var o := Vector3(x - 0.75, chao(x), -0.9); f.global_position = o; f.poe(o, l); f.traca(0.0); var h := f.alto
	await j.vai_para(Vector3(x - 2.5, 0, 0.5), 3.0); j.vira(o); cam.cena(o + Vector3(-0.55, h * 0.75, 5.0), o + Vector3(-0.55, h * 0.46, 0), 0.8, 38.0); await espera(0.5)
	var plano := Node3D.new(); Game.nivel.add_child(plano); plano.global_position = o + Vector3(0, 0, 0.5); m.rito.sozinho = Game.auto; m.rito.calado = true
	await m.rito.conduz("", plano, traco(h), func(u: float) -> void: f.traca(u * 0.92), 0.62); m.rito.calado = false; m.rito.guarda(); plano.queue_free(); f.traca(1.0); Sound.toca("fio", -2.0); fx.clarao(f.centro() + Vector3(0, 0, 0.5), 2.4, 0.5, 1.0, 1.1); j.corpo.base("loco", 0.3); await espera(0.5); return f
static func traco(h: float) -> Array:
	var c := PackedVector2Array(); for q: Array in [[-0.24, 0.02], [-0.20, 0.30], [-0.24, 0.52], [-0.30, 0.66], [-0.20, 0.78], [0.0, 0.80], [0.20, 0.78], [0.30, 0.66], [0.24, 0.52], [0.20, 0.30], [0.24, 0.02]]: c.append(Vector2(q[0], q[1]) * h)
	var r := PackedVector2Array(); for i in 25: var g := -PI * 0.5 + TAU * i / 24.0; r.append(Vector2(0.0, 0.90 * h) + Vector2(cos(g), sin(g)) * 0.10 * h)
	return [preload("res://scripts/story/learn_page.gd")._macio(c), r]

## A mão desenha quem ele não chamou.
func _recusa(r: Dictionary) -> void:
	m.entra_cena(); _perto(w.a); await falas(r.get("antes", [])); hud.cala(); var f := await _pinta(r.quem, w.a, 1.0); f.gesto("oculos"); j.vira(f.global_position); cam.cena(f.global_position + Vector3(-0.8, 1.7, 5.4), f.global_position + Vector3(-0.8, 0.75, 0), 0.8, 40.0); await espera(0.8); await falas(r.falas); hud.cala(); j.corpo.base("gesto_2", 0.2); await espera(0.35); await f.desfaz(0.9); await falas(r.get("depois", [])); hud.cala(); await m.sai_cena(0.5)
func _vai_embora(f: DrawnFriend) -> void: f.desfaz(0.7)
