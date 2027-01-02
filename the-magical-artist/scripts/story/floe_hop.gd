extends StoryScene
## O canal de placas soltas (capítulo 27, jogada). Duas placas lado a lado em cada salto: a que tem a bandeira do pato segura, a outra afunda. Ninguém obriga: dá para tentar a outra e se molhar.
## passo: {ate, falas: [[x, quem, texto]...], fina: [[quem, texto]...]: quando ele pisa na que afunda}
func _cena(p: Dictionary) -> void:
	var t := Game.nivel.degelo as Thaw; var l: Array = p.falas; var k := 0; var f := 0; var pato: Array = t.placas.values().filter(func(q: IceFloe) -> bool: return q.id.begins_with("p")); var fraca: Array = t.placas.values().filter(func(q: IceFloe) -> bool: return q.id.begins_with("c")); var era: IceFloe = null
	pato.sort_custom(func(a: IceFloe, b: IceFloe) -> bool: return a.x < b.x); m.alvo_x = p.ate
	while j.global_position.x < float(p.ate) or not j.is_on_floor():
		await m.get_tree().physics_frame; if not m.is_inside_tree(): await m.nunca
		var x := j.global_position.x; m.alvo_x = p.ate; m.alvo_z = 0.0
		for q: IceFloe in pato: if q.x > x - 0.9: m.alvo_z = q.z; break
		if k < l.size() and x > float(l[k][0]): hud.voz.fala(l[k][1], l[k][2]); k += 1
		for q: IceFloe in fraca: if q.pisada >= 0.0 and q != era: era = q; if f < p.fina.size(): hud.voz.ja(p.fina[f][0], p.fina[f][1]); f += 1
	m.alvo_x = INF; m.alvo_z = 0.0
