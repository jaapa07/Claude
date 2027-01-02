extends HandPick
## A {menina} de papel (pedido do capítulo 12). Os rostos aparecem em três folhas: o jogador escolhe um e o pinta nela, escolhe o jeito, e ela ganha a pipa.
## passo: {antes, rosto: falas, diz_rosto: [[quem, texto] de cada um], jeito: falas, diz_jeito: [[quem, texto] de cada um], fim: falas}
const NOMES := ["Um riso só dela", "Língua de fora", "Sono de domingo"]
const JEITOS := ["Pular", "Rodopiar", "Dançar"]

func _cena(p: Dictionary) -> void:
	var v: PaperChild = m.pedidos.vivo("paper_child"); var o := v.global_position; var mn: Villager = m.gente.get("menina"); var atras := 0.0; com_dedo(); hud.cala(); Game.combate.gotas.visible = false
	m.entra_cena(); if mn: atras = mn._atras; mn.segue(0.0); mn.vai(o.x + 1.4)
	await j.vai_para(Vector3(o.x - 1.9, chao(o.x), 0.0), 2.8); j.vira(o); v.olha(o + Vector3(-1.0, 0, 3.0)); cam.cena(o + Vector3(-0.9, 1.5, 5.2), o + Vector3(-0.9, 0.95, 0), 1.0, 40.0); await falas(p.antes); await falas(p.rosto); hud.cala(); m._em_cena = false; Game.cena = false; m.montado = true
	# ---- o rosto
	var l: Array = []; var c := o + Vector3(-0.2, 2.12, 0.7); hud.objetivo("Escolha o rosto dela"); cam.cena(o + Vector3(-0.4, 1.75, 5.2), o + Vector3(-0.4, 1.62, 0), 0.8, 42.0)
	for i in 3: var f := PaperChild.desenha(i, 0.05); Game.nivel.add_child(f); f.global_position = c + Vector3((i - 1) * 0.95, 0, 0); l.append(f); Sound.toca("papel", -6.0, 1.0 + 0.1 * i)
	var marca := func(i: int) -> void: hud.objetivo("Rosto: " + NOMES[i]); _destaca(l, i)
	hud.dica("atacar", "Toque no rosto que é dela" if Game.toque else "Direção escolhe, ataque confirma"); await seg(0.5); var qual := await escolhe(l.map(func(f: Node3D) -> Vector3: return f.global_position), marca, int(Game.valor("rosto"))); hud.tira_dica(); hud.objetivo(""); Sound.toca("premio", -6.0)
	for i in 3: var f: Node3D = l[i]; var tw := f.create_tween(); tw.tween_property(f, "scale", Vector3.ONE * 0.01, 0.3); tw.tween_callback(f.queue_free)
	m.entra_cena(); v.olha(v.global_position + Vector3(0, 0, 4)); await espera(0.7); var h := v._cara_no.global_position; cam.cena(h + Vector3(0.0, 0.05, 2.1), h + Vector3(-0.12, -0.02, 0), 0.9, 34.0); await espera(0.9)
	for k in v._cara_no.get_children(): k.queue_free()
	var folha := PaperChild.desenha(3, 0.30); v._cara_no.add_child(folha); for k in folha.get_children(): if k.get_index() > 0: k.queue_free()
	Sound.toca("desfaz", -8.0, 1.4); fx.respingo(h, Vector3.UP, 1.4, 8, [PaperChild.FOLHA, PaperChild.TINTA], 0.04, 0.5); v.ap.pause(); await m.get_tree().process_frame; var pl := Node3D.new(); Game.nivel.add_child(pl); pl.global_transform = v._cara_no.global_transform; pl.global_position += pl.global_basis.z * 0.03
	var rs: Array = []; var fitas: Array = []
	for r: PackedVector2Array in PaperChild.riscos(qual):
		var q := PackedVector2Array(); for a in r: q.append(a * 0.30)
		var f := HammerBeat.fita(q, 0.018, 0.0, 0.0, PaperChild.TINTA); pl.add_child(f); rs.append(q); fitas.append(f)
	var n := rs.size(); var leva := func(u: float) -> void:
		for i in n: HammerBeat.refita(fitas[i], rs[i], 0.018, clampf(u * n - i, 0.0, 1.0))
	m.rito.sozinho = Game.auto; m.rito.calado = true; await m.rito.conduz("", pl, rs, leva, 0.30); m.rito.calado = false; m.rito.guarda(); pl.queue_free(); v.poe_rosto(qual); v.ap.play(); Sound.toca("completo", -4.0); fx.clarao(h + Vector3(0, 0, 0.2), 1.4, 0.5, 0.9, 1.1); j.corpo.base("loco", 0.3)
	await espera(0.5); cam.cena(o + Vector3(-0.9, 1.5, 5.2), o + Vector3(-0.9, 0.95, 0), 0.9, 40.0); var dr: Array = p.diz_rosto[qual]; await diz(dr[0], dr[1]); await falas(p.jeito); hud.cala(); m._em_cena = false; Game.cena = false; m.montado = true
	# ---- o jeito: ela mostra cada um, e o jogador fica com o que gostar
	var t := [0.0]; var mostra := func(i: int) -> void: hud.objetivo("Jeito: " + JEITOS[i]); v.faz(i)
	hud.dica("atacar", "Esquerda e direita trocam, ataque escolhe"); var pts := [-1.0, 0.0, 1.0].map(func(s: float) -> Vector3: return o + Vector3(s * 1.1 - 0.1, 1.0, 0)); await seg(0.2); var jt := await escolhe(pts, mostra, int(Game.valor("jeito"))); hud.tira_dica(); hud.objetivo("")
	v.jeito = jt; Game.dados.marcas.papel_menina = [qual, jt]; m.montado = false; m.entra_cena(); Sound.toca("premio", -4.0); v.faz(jt); await espera(0.9); var dj: Array = p.diz_jeito[jt]; await diz(dj[0], dj[1])
	if mn: mn.gesto("aponta")
	await falas(p.fim); hud.cala(); v.poe_pipa(); Sound.toca("folhas", -2.0); cam.cena(o + Vector3(-1.2, 1.9, 7.6), o + Vector3(-1.2, 1.7, 0), 1.0, 44.0); v.faz(jt); await espera(1.6); v._olha = null; v.corre(PaperChild.CASA.y); await espera(1.2); if mn: mn.segue(atras)
	sem_dedo(); Game.combate.gotas.visible = true; cam.volta(0.9)

func _destaca(l: Array, qual: int) -> void:
	for i in l.size(): var f: Node3D = l[i]; var tw := f.create_tween(); tw.tween_property(f, "scale", Vector3.ONE * (0.98 if i == qual else 0.66), 0.18).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
