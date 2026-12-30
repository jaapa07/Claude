extends StoryScene
## A outra mão desenha monstros no mapa, e eles aparecem na montanha. Cada onda começa com o papel mostrando onde.
## passo: {arena, dist, ondas: [[[tipo, x, z]...]...], falas: [[quem, texto]...], musica, depois}

func _cena(p: Dictionary) -> void:
	var a := Vector2(p.arena[0], p.arena[1]); var s := MapSheet.pega(); var n: int = (p.ondas as Array).size()
	for i in n:
		m.entra_cena(); var v := MapSheet.vista(a.x, a.y, chao(a.x + 1.0), chao(a.y - 1.0)); s.fica = true; await s.abre(v); var f: Array = p.falas[i]; hud.voz.ja(f[0], f[1])
		for q: Array in p.ondas[i]: await s.risco_preto(_rabisco(q[1]), 0.55)
		await espera(0.35); await s.fecha(); await m.sai_cena(0.4)
		await m._luta({"arena": p.arena, "dist": p.get("dist", 12.0), "musica": p.get("musica", "combate"), "depois": p.get("musica", "combate") if i < n - 1 else p.get("depois", "exploracao"), "ondas": [p.ondas[i]]})

func _rabisco(x: float) -> Array:
	var l := []; var y := chao(x) + 0.8; for i in 22: var u := i / 21.0; var g := u * TAU * 2.3; l.append(Vector2(x + cos(g) * (0.9 - 0.7 * u), y + sin(g) * (0.75 - 0.55 * u)))
	return l
