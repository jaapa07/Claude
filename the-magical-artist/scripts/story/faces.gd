extends StoryScene
## Um rosto volta: o fio de luz sai da imagem da fera e encontra a sombra de quem ela guardava.
## `pessoas`: [{quem, falas}]. Com `perto`, acontece na frente do Sakray; senão, é um corte curto para onde cada um ficou.

func _cena(p: Dictionary) -> void:
	hud.cala()
	if p.get("perto", false): await _perto(p.pessoas[0])
	else: await _longe(p)

func _fios(de: Callable, ate: Callable, n: int, seg: float, larg := 0.12) -> void:
	for i in n: fx.flui(de.call(), ate, 1, seg, "luz", larg, 0.9); await espera(0.09)

func _devolve(q: Dictionary) -> void:
	var v: Villager = m.gente[q.quem]; Game.poe_rosto(q.quem, 2); fx.clarao(v.cabeca() + Vector3(0, 0, 0.35), v.alto * 1.2, 0.5, 0.7, 1.1); Sound.toca("junta"); v.volta_rosto(1.8 * (0.3 if Game.auto else 1.0)); await espera(1.85); Sound.toca("completo"); fx.clarao(v.cabeca() + Vector3(0, 0, 0.35), v.alto * 1.0, 0.6, 0.8, 1.2); fx.respingo(v.cabeca(), Vector3.UP, 2.6, 12, InkFx.BRANCO, 0.04, 1.0); await espera(0.35)

func _perto(q: Dictionary) -> void:
	var v: Villager = m.gente[q.quem]; var c := j.corpo; var l := signf(j.global_position.x - v.global_position.x); if l == 0.0: l = 1.0
	j.vira(v.global_position); c.olhar = v.cabeca(); m.conversa(v.centro() + Vector3(0, 0.25, 0), j.centro(), 1.2, 3.4, 0.2, l * 0.5); c.alvo_livro = 1.0; c.livro.folheia(q.get("pagina", "golem"), 3, 0.6); c.livro.alvo_luz = 1.6; Sound.toca("livro"); await espera(0.9); Sound.toca("fio"); _fios(func() -> Vector3: return c.livro.centro(), func() -> Vector3: return v.cabeca(), 12, 1.3, 0.09); await espera(0.7)
	var cab := v.cabeca(); cam.cena(cab + Vector3(l * 0.55, 0.05, 2.5), cab + Vector3(0, -0.16, 0), 1.5, 30.0); v.olha(j.global_position + Vector3(0, 0, 2.2)); await espera(1.1); await _devolve(q); await espera(0.4); await falas(q.falas); hud.cala(); await hud.conquista.rosto(q.quem); c.livro.alvo_luz = 0.0; c.alvo_livro = 0.0; v._olha = null

func _longe(p: Dictionary) -> void:
	var c := j.corpo; var l: float = p.get("lado", -1.0); j.lado = l; j.olha_para = deg_to_rad(58.0) * l; c.alvo_livro = 1.0; c.livro.alvo_luz = 2.0; Sound.toca("fio"); var h := j.global_position; c.olhar = h + Vector3(l * 6.0, 4.0, 1.0); cam.cena(h + Vector3(-l * 1.1, 1.35, 4.9), h + Vector3(l * 0.9, 1.55, 0), 1.0, 38.0)
	for i in (p.pessoas as Array).size(): _fios(func() -> Vector3: return c.livro.centro(), func() -> Vector3: return h + Vector3(l * 9.0, 4.4 + i * 0.7, -0.6), 9, 1.5); await espera(0.35)
	await falas(p.get("antes", [])); hud.cala(); await espera(0.5); await hud.pincel.cobre(0.5); var primeira := true
	for q: Dictionary in p.pessoas:
		var v: Villager = m.gente[q.quem]; var cab := v.cabeca(); v.olha(v.global_position + Vector3(-l * 1.2, 0, 2.6)); cam.alvo = v; cam.salta(); cam.cena(cab + Vector3(-l * 0.9, 0.0, 3.5), cab + Vector3(-l * 0.1, -0.30, 0), 0.0, 32.0); cam.cena(cab + Vector3(-l * 0.5, 0.05, 2.9), cab + Vector3(0, -0.26, 0), 4.0, 32.0)
		if primeira: primeira = false; await hud.pincel.lava(0.5)
		Sound.toca("fio", -3.0, 1.1); _fios(func() -> Vector3: return cab + Vector3(-l * 4.6, 2.6, 0.8), func() -> Vector3: return v.cabeca(), 10, 0.9); await espera(0.95); await _devolve(q); v.feliz(2.4); await falas(q.falas); hud.cala(); await hud.conquista.rosto(q.quem); v._olha = null
	await hud.pincel.cobre(0.5); cam.alvo = j; cam.salta(); c.livro.alvo_luz = 0.0; c.alvo_livro = 0.0; j.olha_para = deg_to_rad(40.0); c.olhar = Vector3.INF; m.conversa(j.centro(), j.centro() + Vector3(0.4, 0.1, 0), 0.0, 3.8, 0.25, 0.8); await espera(0.2); await hud.pincel.lava(0.5); await falas(p.get("depois", [])); hud.cala()
