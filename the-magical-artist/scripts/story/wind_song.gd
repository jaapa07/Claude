extends StoryScene
## O santuário dos ventos: ele risca no mapa o caminho do vento, e o vento passa pelos sinos na ordem do traço.
## passo: {voltas: [{de, ate, a: altura de saída, b: altura de chegada, guia, gotas, fala: [quem, texto]}], x: de onde ele olha}

func _cena(p: Dictionary) -> void:
	for q: Dictionary in p.voltas:
		m.entra_cena(); await j.vai_para(Vector3(p.x, chao(p.x), 0.8), 3.4); j.vira(Vector3(q.ate, 0, 0)); var w := MapWork.new({"id": "vento", "que": "telhado", "de": q.de, "ate": q.ate, "sobe_a": q.a, "sobe_b": q.b, "guia": q.guia, "gotas": q.gotas}); Game.nivel.add_child(w)
		w.enquadra(0.9, 1.2); var s := MapSheet.pega(); await s.abre(w); await s.risca(Game.auto); w.feita = true; w.tem = w.ate + 1.0; s.comemora(); await s.fecha(); await _passa(w, q.gotas); w.apaga(w.de - 1.0, w.ate + 1.0, false); w.queue_free(); hud.voz.ja(q.fala[0], q.fala[1]); await espera(1.2)
	await m.sai_cena(0.7)

## O vento corre pelo traço: cada sino toca a sua nota e as pétalas vão atrás.
func _passa(w: MapWork, notas: Array) -> void:
	var t := 0.0; var n := 0; var solta := 0.0; var seg := (w.ate - w.de) / 11.0; Sound.toca("vento", -2.0, 1.3)
	while t < seg:
		await m.get_tree().physics_frame; if not m.is_inside_tree(): await m.nunca
		var dt := m.get_physics_process_delta_time(); t += dt; solta -= dt; var u := minf(t / seg, 1.0); var x := lerpf(w.de, w.ate, u); w.apaga(w.de - 1.0, x - 0.6, false)
		if solta <= 0.0: solta = 0.05; fx.respingo(Vector3(x, w.em(x), 0.4), Vector3(1.0, 0.25, 0.2), 3.4, 5, InkFx.AZUL, 0.09, 0.8, 0.5)
		if n < notas.size() and u >= float(notas[n]): Sound.toca("nota_alta", 0.0, PaintGap.ESCALA[n % 7]); fx.onda(Vector3(x, w.em(x), 0.2), 1.3, Color("9fe0ff"), 0.6, 0.10); n += 1
