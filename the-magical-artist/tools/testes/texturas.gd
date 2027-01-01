extends "res://tools/testes/diversao.gd"
## Quem pesa na memória: lista as pinturas carregadas no capítulo, da maior para a menor. Precisa de tela (xvfb-run).
## --robo --toque --capitulo=19 --missao=4 --criterios=res://tools/testes/texturas.gd [--quantas=40]
func _arquivos(d: String, l: Array) -> void:
	for a in DirAccess.get_files_at(d): if a.ends_with(".import"): l.append(d.path_join(a.trim_suffix(".import")))
	for s in DirAccess.get_directories_at(d): if not s.begins_with("."): _arquivos(d.path_join(s), l)
func _roda() -> void:
	while not is_instance_valid(Game.hud) or not Game.hud.em_jogo or not is_instance_valid(Game.missoes): await _quadro()
	await _seg(3.0); RenderingServer.render_loop_enabled = true; for i in 5: await _quadro()
	var l: Array = []; _arquivos("res://assets", l); var t: Array = []; var soma := 0.0
	for a: String in l:
		if a.get_extension() not in ["png", "webp", "jpg", "svg"] or not ResourceLoader.has_cached(a): continue
		var x := load(a) as Texture2D; if x == null: continue
		var im := x.get_image(); if im == null: continue
		var mb := im.get_data().size() / 1048576.0; soma += mb; t.append([mb, a, x.get_size(), im.get_format()])
	t.sort_custom(func(a: Array, b: Array) -> bool: return a[0] > b[0])
	for i in mini(t.size(), int(Game.valor("quantas")) if Game.pedido("quantas") else 40): print("TEX %.2f MB %s %dx%d formato %d" % [t[i][0], t[i][1].trim_prefix("res://assets/"), t[i][2].x, t[i][2].y, t[i][3]])
	var g := {}
	for q: Array in t: var k: String = "/".join(Array(q[1].trim_prefix("res://assets/").split("/")).slice(0, 2)); g[k] = g.get(k, 0.0) + q[0]
	for k: String in g: if g[k] > 1.0: print("PASTA %.1f MB %s" % [g[k], k])
	var r := RenderingServer; print("TOTAL arquivos %.0f MB em %d | placa: textura %.0f MB, tudo %.0f MB" % [soma, t.size(), r.get_rendering_info(r.RENDERING_INFO_TEXTURE_MEM_USED) / 1048576.0, r.get_rendering_info(r.RENDERING_INFO_VIDEO_MEM_USED) / 1048576.0]); get_tree().quit()
