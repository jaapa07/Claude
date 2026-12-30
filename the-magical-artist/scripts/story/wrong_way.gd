extends StoryScene
## A outra mão copia tudo o que ele risca. Então ele risca uma mentira: uma ponte para o nada, e o traço preto cai atrás dela.
## passo: {de, ate, antes: [[quem, texto]...], falas: [segue, cai, fim]}

func _cena(p: Dictionary) -> void:
	await falas(p.antes); hud.cala(); var s := MapSheet.pega(); var f: Array = p.falas
	var w := MapWork.new({"id": "mentira", "que": "travessia", "de": p.de, "ate": p.ate, "livre": true, "branco": true, "sobe": -1.2, "guia": [[0.45, 1.3]], "gotas": [0.3, 0.6, 0.9]}); Game.nivel.add_child(w); w.enquadra(0.9, 1.6)
	s.fica = true; await s.abre(w); await s.risca(Game.auto); w.feita = true; w.tem = w.ate + 1.0; hud.voz.ja(f[0][0], f[0][1]); await espera(0.5)
	var l := []; for i in range(0, w.hs.size(), 2): l.append(Vector2(w.de + i * MapWork.COL, w.hs[i]))
	var q: Vector2 = l[l.size() - 1]; l.append(q + Vector2(0.7, 0.3)); l.append(q + Vector2(1.3, -0.9)); l.append(q + Vector2(1.6, -3.0)); l.append(q + Vector2(1.7, -7.0)); await s.risco_preto(l, 2.2); hud.voz.ja(f[1][0], f[1][1])
	var x := w.de; while x < w.ate: w.apaga(x, x + 1.5); x += 1.5; await espera(0.12)
	await espera(0.9); await s.fecha(); hud.voz.ja(f[2][0], f[2][1]); await espera(0.6); w.queue_free()
