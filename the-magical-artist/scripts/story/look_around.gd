extends StoryScene
## Olhar em volta (jogada): alguns pontos do lugar têm o que contar, na ordem que ele quiser. Perto de cada um aparece o convite com a tecla.
## passo: {pontos: [{x, nome, falas, som, tom, camera: [[x,y,z],[x,y,z]], carta: [titulo, texto, nota]}], ultimo: true (o último da lista só se abre depois dos outros)}

func _cena(p: Dictionary) -> void:
	var l: Array = (p.pontos as Array).duplicate(); var marcas := {}
	for q: Dictionary in l: marcas[q.x] = _brilho(q)
	while not l.is_empty():
		await m.get_tree().physics_frame; if not m.is_inside_tree(): await m.nunca
		var pode: Array = l.filter(func(q: Dictionary) -> bool: return not (p.get("ultimo", false) and l.size() > 1 and q == p.pontos[-1])); var x := j.global_position.x; pode.sort_custom(func(a: Dictionary, b: Dictionary) -> bool: return absf(float(a.x) - x) < absf(float(b.x) - x)); var q: Dictionary = pode[0]
		m.alvo_x = q.x; var perto := absf(float(q.x) - x) < 1.05 and j.livre() and j.is_on_floor(); m.convite_extra = q.get("nome", "Olhar") if perto else ""
		if not perto or not Input.is_action_just_pressed("usar"): continue
		m.convite_extra = ""; m.alvo_x = INF; hud.oferece(""); m.entra_cena(); l.erase(q); if is_instance_valid(marcas[q.x]): marcas[q.x].queue_free()
		if q.has("som"): Sound.toca(q.som, -2.0, q.get("tom", 1.0))
		var y := chao(q.x); var c: Array = q.get("camera", [[float(q.x) + 0.8, 1.5, 4.8], [float(q.x) + 0.2, 1.1, -1.4]]); cam.cena(Vector3(c[0][0], y + c[0][1], c[0][2]), Vector3(c[1][0], y + c[1][1], c[1][2]), 0.9, 38.0); j.vira(Vector3(c[1][0], y, c[1][2])); await espera(0.7)
		if q.has("carta"): await hud.conquista.carta(q.carta[1], q.carta[0], q.carta[2] if q.carta.size() > 2 else "")
		await falas(q.falas); hud.cala(); await m.sai_cena(0.6)
	m.convite_extra = ""; m.alvo_x = INF

## Um brilhinho dourado respirando onde há o que ver.
func _brilho(q: Dictionary) -> Node3D:
	var n := StoryScene.quadro(UiKit.tx("botao.png"), Vector2(0.20, 0.20)); (n.material_override as StandardMaterial3D).albedo_color = Color(1.0, 0.86, 0.45, 0.9); Game.nivel.add_child(n); var d: Array = q.get("brilho", [q.x, 1.25, -1.6]); n.global_position = Vector3(d[0], chao(q.x) + float(d[1]), d[2]); var tw := n.create_tween().set_loops(); tw.tween_property(n, "scale", Vector3.ONE * 1.7, 0.7).set_trans(Tween.TRANS_SINE); tw.tween_property(n, "scale", Vector3.ONE * 0.8, 0.7).set_trans(Tween.TRANS_SINE); return n
