extends StoryScene
## Uma página que se aprende desenhando: a folha está presa ao cenário com o desenho pela metade, e o jogador completa o traço que falta.
## passo: {pagina, x, y, tracos: [[[x, y], ...], ...] em metros a partir do meio da folha, antes, depois: falas, titulo, na_mao: lugar do atalho}
func _cena(p: Dictionary) -> void:
	var o := Vector3(p.x, chao(p.x) + float(p.get("y", 1.7)), -0.7); var tx: Texture2D = load("res://assets/parchment/%s.png" % p.pagina); var folha := quadro(UiKit.tx("papel_nota.webp"), Vector2(1.55, 2.0)); Game.nivel.add_child(folha); folha.global_position = o
	var des := quadro(tx, Vector2(1.25, 1.25 * tx.get_height() / tx.get_width())); des.position.z = 0.02; folha.add_child(des); visto(des, 0.18); await j.vai_para(Vector3(p.x - 1.7, 0, 0.5), 2.6); j.vira(o); cam.cena(o + Vector3(-0.5, 0.0, 4.6), o + Vector3(-0.35, -0.1, 0), 1.0, 38.0); await falas(p.get("antes", [])); hud.cala()
	var plano := Node3D.new(); Game.nivel.add_child(plano); plano.global_position = o + Vector3(0, 0, 0.12); var l: Array = []
	for t: Array in p.tracos: l.append(_macio(PackedVector2Array(t.map(func(a: Array) -> Vector2: return Vector2(a[0], a[1])))))
	m.rito.sozinho = Game.auto; await m.rito.conduz("", plano, l, func(u: float) -> void: visto(des, 1.0 - (0.82 * (1.0 - u))), 0.7); Sound.toca("completo"); fx.clarao(o + Vector3(0, 0, 0.3), 3.4, 0.5, 1.2, 1.4); await espera(0.4); m.rito.guarda(); plano.queue_free(); await m.rito.para_o_livro(p.pagina, o + Vector3(0, 0, 0.3), 1.4); folha.queue_free(); Game.ganha_pagina(p.pagina); _poe_na_mao(p); j.corpo.base("loco", 0.3); await hud.conquista.pagina(p.pagina, p.get("titulo", "Página nova")); await falas(p.get("depois", [])); hud.cala()

## A luta seguinte pede esta página: com os quatro lugares cheios, ela entra no lugar `na_mao`, e o jogador fica sabendo.
func _poe_na_mao(p: Dictionary) -> void:
	var a: Array = Game.dados.atalhos; var n := int(p.get("na_mao", -1)); if n < 0 or n >= a.size() or p.pagina in a: return
	var saiu: String = a[n]; a[n] = p.pagina; Game.mudou.emit(); Game.aviso.emit("%s no lugar de %s. No livro você troca" % [UiKit.titulo_da(p.pagina), UiKit.titulo_da(saiu)])

static func _macio(p: PackedVector2Array) -> PackedVector2Array:                          # poucos pontos viram uma curva
	var r := PackedVector2Array()
	for i in p.size() - 1:
		for k in 10: r.append(p[i].cubic_interpolate(p[i + 1], p[maxi(i - 1, 0)], p[mini(i + 2, p.size() - 1)], k / 10.0))
	r.append(p[-1]); return r
