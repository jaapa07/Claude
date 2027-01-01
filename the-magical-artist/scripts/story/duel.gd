class_name Duel
extends HandGame
## O duelo de um golpe só. Uma folha cai entre os dois. Quem corta antes de ela tocar o chão erra; quem espera, vence. O vento a levanta de novo: é a isca.
## Não há tempo para acabar e ninguém perde vida: errou, os dois voltam ao lugar. No quarto erro o golpe adiantado deixa de contar, para quem aperta sem parar também passar.
## passo: {contra: "papel" | papel de alguém, x, rodadas: [{ventos: [alturas em que o vento a ergue], diz: [[quem, texto]...], venceu: [quem, texto], freia: true}], cedo: [quem, texto], tarde: [quem, texto], sussurro: [quem, texto], fim: falas}

const LONGE := 2.7
var opo: Node3D
var folha: MeshInstance3D
var _escuro := 0.0

func _cena(p: Dictionary) -> void:
	var papel: bool = p.contra == "papel"; var c := Vector3(p.x, chao(p.x), 0.3); await comeca(c - Vector3(LONGE, 0, 0), c)
	if papel: var b := PaperSakray.new(); Game.nivel.add_child(b); opo = b; b.toca("parado")
	else: opo = m.gente[p.contra]; (opo as Villager).segue(0.0)
	var i := 0; var iam := {}
	for k: String in m.gente:                                                            # a plateia fica atrás dele, fora do caminho do golpe
		if k == p.contra: continue
		var g: Villager = m.gente[k]; iam[g] = g._atras; g.segue(0.0); if absf(g.global_position.x - c.x) < 14.0: var gx := c.x - LONGE - 1.9 - 0.95 * i; g.poe(Vector3(gx, chao(gx), -0.9 - 0.25 * (i % 2)), 1.0); g.olha(c); i += 1
	_poe_opo(c, 1.0); folha = quadro(UiKit.tx("papel_nota.webp"), Vector2(0.34, 0.46)); Game.nivel.add_child(folha); folha.visible = false; var erros := 0
	for r: Dictionary in p.rodadas:
		if papel: (opo as PaperSakray).param("some", 0.0); opo.visible = true
		for f: Array in r.get("diz", []): hud.voz.ja(f[0], f[1]); await _seg(2.6)
		while true:
			await _posicao(c); var como := await _folha_cai(c, r, erros)
			if como == "certo": break
			erros += 1; await _errou(c, como); var f: Array = p[como] if erros != 2 else p.get("sussurro", p[como]); hud.voz.ja(f[0], f[1]); await _seg(2.0)
		if r.get("freia", false): await _freia(c)
		else: await _cruza(c, papel)
		if r.has("venceu"): hud.voz.ja(r.venceu[0], r.venceu[1]); await _seg(1.8)
	folha.queue_free(); if papel: opo.queue_free()
	for g: Villager in iam: g._olha = null; g.segue(iam[g])
	_sombra(0.0); await acaba()
	if p.has("fim"): m.entra_cena(); await falas(p.fim); hud.cala()

func _seg(s: float) -> void: await m.get_tree().create_timer(s * (0.4 if Game.auto else 1.0), false).timeout
func _poe_opo(c: Vector3, l: float) -> void:
	var q := c + Vector3(LONGE * l, 0, 0); q.y = chao(q.x)
	if opo is Villager: (opo as Villager).poe(q, -l)
	else: opo.global_position = q; opo.rotation.y = deg_to_rad(-72.0 * l)
func _clip(nomes: Array, fade := 0.12) -> void:                                          # o primeiro gesto que o modelo souber fazer
	if opo is PaperSakray: (opo as PaperSakray).toca(nomes[-1], fade); return
	var v := opo as Villager; for n: String in nomes: if v.ap and v.ap.has_animation(n): v.gesto(n, 90.0, fade); return
func _sombra(k: float) -> void: _escuro = k; RenderingServer.global_shader_parameter_set("penumbra", k)

func _posicao(c: Vector3) -> void:
	var q := c - Vector3(LONGE, 0, 0); q.y = chao(q.x) + 0.05; j.global_position = q; j.vira(c); _poe_opo(c, 1.0); j.corpo.base("pinta_pronto", 0.2); j.corpo.alvo_pena = 1.0; _clip(["guarda", "parado"]); folha.visible = false
	cam.cena(c + Vector3(0.75, 0.85, 8.0) if Game.toque else c + Vector3(0, 0.85, 7.4), c + Vector3(0.75 if Game.toque else 0.0, 1.15, 0), 0.7, 40.0); hud.objetivo("Corte quando a folha tocar o chão"); await _seg(0.9)

func _folha_cai(c: Vector3, r: Dictionary, erros: int) -> String:
	var y := 3.1; var alvo_y := 0.10; var t := 0.0; var ventos: Array = (r.get("ventos", []) as Array).duplicate(); var sobe := 0.0; var passou := 0.0; var jan := (0.62 if Game.toque else 0.5) + 0.14 * mini(erros, 4); folha.visible = true; Sound.musica("", 1.2); Sound.toca("vento", -10.0)
	while true:
		await passa(); t += dt()
		if y > alvo_y or sobe > 0.0:
			if sobe > 0.0: y += dt() * 1.9; sobe -= dt() * 1.9
			else:
				y -= dt() * (1.12 + 0.12 * sin(t * 2.3))
				if not ventos.is_empty() and y < float(ventos[0]): ventos.pop_front(); sobe = 0.95; Sound.toca("sopro", -3.0, 1.1); fx.respingo(c + Vector3(-0.8, 0.1, 0.4), Vector3(1, 0.6, 0), 2.4, 8, [Color("d9b27a"), Color("f0d6a4")], 0.07, 0.7)
			if y <= alvo_y: y = alvo_y; passou = 0.0; Sound.toca("aldrava", 2.0, 1.5); Sound.toca("nota_alta", -2.0); hud.dica("atacar", "Agora!"); fx.onda(c + Vector3(0, 0.05, 0.2), 2.4, Color("bfe6ff"), 0.6)
			folha.global_position = c + Vector3(0.34 * sin(t * 1.9) * clampf(y, 0.0, 1.0), y, 0.5); folha.rotation = Vector3(-0.5 + 0.5 * sin(t * 2.6), 0.3 * sin(t * 1.7), 0.7 * sin(t * 1.9 + 1.2)) if y > alvo_y else Vector3(-1.35, 0, 0.3); _sombra(clampf((1.6 - y) * 0.30, 0.0, 0.42)); if y <= alvo_y: m.pede_golpe = true
		else:
			passou += dt(); m.pede_golpe = true; if passou > jan: m.pede_golpe = false; return "tarde"
		if Input.is_action_just_pressed("atacar"):
			if y > alvo_y and erros >= 4: Sound.toca("nega", -14.0); continue                    # depois de quatro erros a Tinta segura a mão dele: apertar cedo não conta mais
			m.pede_golpe = false; return "certo" if y <= alvo_y else "cedo"
	return "tarde"

## Os dois se cruzam num piscar; o silêncio vem antes do resultado.
func _cruza(c: Vector3, papel: bool) -> void:
	hud.tira_dica(); j.corpo.base("ataque_3", 0.02); _clip(["luta1", "aponta", "ataque_1"], 0.03); Sound.toca("estocada", 2.0); var a := j.global_position; var b := opo.global_position; var u := 0.0
	while u < 1.0: await passa(); u = minf(u + dt() / 0.11, 1.0); j.global_position = a.lerp(Vector3(b.x + 0.4, a.y, a.z + 0.25), u); opo.global_position = b.lerp(Vector3(a.x - 0.2, b.y, b.z), u)
	fx.clarao(c + Vector3(0, 1.1, 0.5), 6.0, 0.16, 1.5, 1.8); _risco(c); cam.treme(0.5); _sombra(0.5); cam.cena(c + Vector3(0.5, 0.7, 6.0), c + Vector3(0.3, 1.1, 0), 0.5, 40.0); await _seg(0.95); Sound.toca("corte", 1.0, 0.8); _sombra(0.0)
	if papel: Sound.toca("papel"); fx.respingo(opo.global_position + Vector3(0, 1, 0), Vector3.UP, 5.0, 26, [Color("eadfc4"), Color("d8c79c"), Color("3c2a7a")], 0.18, 1.1); (opo as PaperSakray).toca("cair_vencido", 0.1); anima(func(k: float) -> void: (opo as PaperSakray).param("some", k), 0.0, 1.0, 0.9); await _seg(1.1)
	else: _clip(["dano", "susto"]); await _seg(1.0)

func _risco(c: Vector3) -> void:
	var n := MeshInstance3D.new(); var q := QuadMesh.new(); q.size = Vector2(9.0, 0.05); n.mesh = q; var mt := StandardMaterial3D.new(); mt.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; mt.no_depth_test = true; mt.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA; mt.albedo_color = Color("eef8ff"); n.material_override = mt; Game.nivel.add_child(n); n.global_position = c + Vector3(0, 1.12, 1.0); n.rotation.z = 0.05; var tw := n.create_tween(); tw.tween_property(n, "scale:y", 0.02, 0.9).set_ease(Tween.EASE_IN); tw.tween_callback(n.queue_free)

## A última: ele acerta a hora e segura a mão. A espada dela não segura, mas para.
func _freia(c: Vector3) -> void:
	hud.tira_dica(); j.corpo.base("ataque_1", 0.02); _clip(["luta2", "aponta"], 0.03); Sound.toca("estocada", 2.0); var a := j.global_position; var b := opo.global_position; var u := 0.0
	while u < 1.0: await passa(); u = minf(u + dt() / 0.13, 1.0); j.global_position = a.lerp(c - Vector3(0.62, a.y * 0.0, -0.15), u); j.global_position.y = a.y; opo.global_position = b.lerp(Vector3(c.x + 0.62, b.y, b.z), u)
	Sound.toca("aparada", 0.0, 0.7); fx.clarao(c + Vector3(0, 1.3, 0.5), 3.0, 0.2, 1.4, 1.5); cam.treme(0.6); _sombra(0.55); cam.cena(c + Vector3(0.1, 1.35, 3.2), c + Vector3(0, 1.35, 0), 0.5, 36.0); await _seg(0.3); j.corpo.base("pinta_pronto", 0.3); await _seg(1.6); _sombra(0.0)

func _errou(c: Vector3, como: String) -> void:
	hud.tira_dica(); Sound.toca("nega", -2.0)
	if como == "cedo": j.corpo.base("ataque_1", 0.03); Sound.toca("pincelada", -4.0); await _seg(0.25); _clip(["embainha", "luta1", "esquivar"]); var a := j.global_position; for i in 12: await passa(); j.global_position = a + Vector3(0.09 * i, 0, 0)
	else: _clip(["luta1", "aponta", "ataque_1"], 0.03); await _seg(0.3); j.corpo.base("dano", 0.04); Sound.toca("impacto", -6.0); fx.respingo(j.global_position + Vector3(0, 1.1, 0.2), Vector3(-1, 0.5, 0), 3.0, 10, InkFx.AZUL, 0.1)
	folha.visible = false; _sombra(0.0); await _seg(0.8)
