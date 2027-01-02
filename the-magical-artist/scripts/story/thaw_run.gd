extends StoryScene
## Descer a ladeira com a enxurrada atrás (capítulo 27, jogada). A água é elástica: quem vai bem a ouve longe, quem para sente nas costas. Ser pego empurra para a frente e custa pouco; ninguém recomeça.
## passo: {ate, larga: onde a água nasce, blocos: [[x, segundos até cair]...], ponte: {id, x, arco, quem, antes, segura, depois}, amigos: [[quem, metros à frente]...], falas: [[x, quem, texto]...], pego: [[quem, texto]...], caiu: [quem, texto], fim: falas}
const PERTO := 0.7
const PISO := 0.3                               # a água e o gelo nunca levam abaixo desta parte da vida
var _q: Array = []
var _ditas := {}
var _pegou := 0
var _folga := 0.0

var _seguidos := 0
var _onde := -INF

func _cena(p: Dictionary) -> void:
	var t := Game.nivel.degelo as Thaw; var ate: float = p.ate; var x: float = p.larga; var mergulhos := t.mergulhos; var blocos: Array = (p.blocos as Array).duplicate(); var som := 0.0; var ponte: Dictionary = p.get("ponte", {}); var sub := 0.0
	_q = p.amigos; Game.nivel.gelo.protegido = true; t.enche(x); Sound.musica("cacada", 0.5); Sound.toca("pancada", -2.0, 0.6); cam.treme(0.5); cam.luta = {"dist": 15.2}; var guia := Node3D.new(); Game.nivel.add_child(guia); guia.global_position = j.global_position; cam.alvo = guia
	while j.global_position.x < ate - 0.4 or not j.is_on_floor():
		await m.get_tree().physics_frame; if not m.is_inside_tree(): await m.nunca
		var dt := m.get_physics_process_delta_time(); var px := j.global_position.x; guia.global_position = j.global_position + Vector3(-0.6, 0, 0); _folga = maxf(_folga - dt, 0.0); sub += dt
		if not ponte.is_empty() and px > float(ponte.x) - 0.5 and j.is_on_floor():
			m.alvo_x = INF; await _ponte(ponte, t); x = float(ponte.arco) - 0.6; ponte = {}; continue
		m.alvo_x = ate if ponte.is_empty() else float(ponte.x)
		var v := clampf(4.6 + (px - x - 4.9) * 1.1, 2.6, 9.0) if _folga <= 0.0 else 2.0; x = maxf(x + v * dt, px - 13.0); if not ponte.is_empty(): x = minf(x, float(ponte.arco) - 2.0)
		if t.mergulhos != mergulhos: mergulhos = t.mergulhos; _seguidos = _seguidos + 1 if absf(j.global_position.x - _onde) < 8.0 else 1; _onde = j.global_position.x; x = minf(x, _onde - 3.0 - 3.0 * mini(_seguidos, 4)); _folga = 1.0 + 0.9 * mini(_seguidos - 1, 4); t.refaz(); _diz("caiu", p.caiu)          # caiu de novo no mesmo vão: a água espera mais, e as placas voltam
		t.frente = x; som -= dt; if som <= 0.0: som = 0.55; var perto := 1.0 - clampf((px - x) / 12.0, 0.0, 1.0); Sound.toca("sopro", -16.0 + 12.0 * perto, 0.55); cam.treme(0.06 + 0.16 * perto)
		if px - x < PERTO and _folga <= 0.0 and j.estado != PlayerController.ESQUIVA: _pega(p); x = px - 4.5
		while not blocos.is_empty() and px > float(blocos[0][0]) - 8.0:
			var b: Array = blocos.pop_front(); t.derruba(b[0], float(b[2]) if b.size() > 2 else 0.0, b[1])
		_leva(px, x)
		for g: Array in p.falas: if px > float(g[0]) and not _ditas.has(g[2]) and not hud.voz.ocupada(): _ditas[g[2]] = true; hud.voz.ja(g[1], g[2])
	m.alvo_x = INF; Game.nivel.gelo.protegido = false; cam.alvo = j; cam.luta = {}; guia.queue_free()
	if p.has("fim"):
		m.entra_cena(); _leva(ate, x); var w := m.create_tween(); w.tween_property(t, "frente", ate + 1.5, 1.3); await espera(0.1); await falas(p.fim); hud.cala()

func _diz(k: String, f: Array) -> void: if not _ditas.has(k): _ditas[k] = true; hud.voz.ja(f[0], f[1])

## Cada um corre no seu lugar; quem fica para trás aparece na beira da tela.
func _leva(px: float, x: float) -> void:
	for a: Array in _q:
		var v: Villager = m.gente[a[0]]; var quer: float = maxf(px + float(a[1]) + 3.2, x + 1.6); v.corre(quer); if v.global_position.x < maxf(px - 10.5, x + 0.8): v.global_position.x = maxf(px - 10.5, x + 0.8)

func _pega(p: Dictionary) -> void:
	_folga = 1.5; var l: Array = p.pego; hud.voz.ja(l[mini(_pegou, l.size() - 1)][0], l[mini(_pegou, l.size() - 1)][1]); _pegou += 1; var piso: float = Game.dados.vida_max * PISO; if j.vida > piso: j.vida = maxf(j.vida - 6.0, piso); Game.mudou.emit()
	j.estado = PlayerController.DANO; j._t = 0.0; j.inv = 1.0; j.corpo.base("dano", 0.05); j.velocity = Vector3(11.5, 5.2, 0); j.lado = 1.0; fx.respingo(j.centro(), Vector3(0.8, 0.7, 0.2), 7.0, 34, Thaw.COR_AGUA, 0.17, 0.8); Sound.toca("mergulho", -2.0, 1.2); cam.treme(0.7)

## O arco segura a água por um momento, e é nesse momento que se pinta a ponte.
func _ponte(p: Dictionary, t: Thaw) -> void:
	m._pintando = true; m.entra_cena(); hud.cala(); var xa: float = p.arco; var b: Villager = m.gente[p.quem]; var k := 0; for a: Array in _q: if a[0] != p.quem: var v: Villager = m.gente[a[0]]; v.corre(float(p.x) - 0.75 - 0.9 * k); k += 1; if v.global_position.x < xa + 1.9: v.global_position.x = xa + 1.9
	b.poe(Vector3(xa + 1.1, chao(xa + 1.1), 0.1), -1.0); b.olha(Vector3(xa - 4.0, chao(xa), 0.4)); b.gesto("segura"); var solto := [false]; _segura(t, xa, solto, b); cam.cena(Vector3(xa + 2.0, chao(xa) + 2.2, 10.2), Vector3(xa + 1.2, chao(xa) + 0.55, 0), 0.7, 42.0); Sound.toca("pancada", 0.0, 0.8); cam.treme(0.8); await espera(0.8); await falas(p.segura); hud.cala()
	var g: PaintGap = m.mundo.lacunas[p.id]; m.rito.sozinho = Game.auto; await g.pinta(m.rito); if g.id not in Game.dados.lacunas: Game.dados.lacunas.append(g.id)
	solto[0] = true; t.frente = xa - 0.4; for a: Array in _q: (m.gente[a[0]] as Villager)._olha = null
	hud.voz.ja(p.depois[0], p.depois[1]); m._pintando = false; await m.sai_cena(0.5)

func _segura(t: Thaw, xa: float, solto: Array, b: Villager) -> void:
	var s := 0.0
	while not solto[0] and m.is_inside_tree():
		s += m.get_process_delta_time(); t.frente = minf(t.frente + 9.0 * m.get_process_delta_time(), xa + 0.15 + 0.12 * sin(s * 9.0)); if randf() < 0.25: fx.respingo(Vector3(xa + 0.4, chao(xa) + randf_range(0.3, 2.4), randf_range(-1.2, 1.2)), Vector3(1.0, 0.5, 0.2), 3.4, 3, Thaw.COR_AGUA, 0.12, 0.6)
		b.global_position.x = xa + 1.1 + 0.04 * sin(s * 31.0); await m.get_tree().process_frame
