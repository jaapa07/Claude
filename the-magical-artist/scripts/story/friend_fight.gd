extends StoryScene
## Uma luta com alguém do lado dele. passo: {quem, jeito, dano, cada, luta: {o passo "luta" (ou "chefe") inteiro}, falas: [[quem, texto]...] ditas de tempos em tempos}
func _cena(p: Dictionary) -> void:
	var l: Array[FriendFighter] = []
	for q: String in (p.quem if p.quem is Array else [p.quem]):
		var v: Villager = m.gente[q]; v.segue(0.0); var f := FriendFighter.new(v, p.get("jeito", {"sigrid": "corte", "bjorn": "palma", "gunnar": "corte"}.get(q, "paginas")), p.get("dano", 16.0), p.get("cada", 2.4)); m.add_child(f); l.append(f)
	var leve := QuietGround.na(m, p); var fim := [false]; _conversa(p.get("falas", []), fim)
	if p.luta.tipo == "chefe": await m._chefe(p.luta)
	else: await m._luta(p.luta)
	fim[0] = true; if leve: leve.acaba()
	for f in l: f.queue_free()
func _conversa(l: Array, fim: Array) -> void:
	for f: Array in l:
		await m.get_tree().create_timer(7.0, false).timeout; if fim[0] or not m.is_inside_tree(): return
		if not hud.voz.ocupada(): hud.voz.fala(f[0], f[1])
