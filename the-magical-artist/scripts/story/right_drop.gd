extends StoryScene
## A gota certa (capítulo 13): cada monstro leva em cima da cabeça o desenho que ele teme. O livro está borrado, mas a gota passeia: a página da vez aparece por baixo da mancha.
## É esperar a certa e chamar. Quem não quer esperar também vence, com golpes que mal arranham.
## passo: {arena, xs: [x de cada um], dist, fala: [quem, texto] quando o primeiro foge do desenho, errou: [quem, texto]}
const TIPOS := ["papel", "sedento", "olho", "mancha_viva", "golem"]
var _marcas := {}                              # monstro -> o desenho em cima dele
var _nasceu := {}
var _disse := {}
var _fim := false

func _cena(p: Dictionary) -> void:
	var inv := Game.invocacoes; var n := 0; var l: Array = []; var ja: Array = []; var mao: Array = Game.dados.atalhos.filter(func(a: String) -> bool: return a != "")
	for a: String in mao + mao:                                                          # o Golem é grande demais para três: só entra se faltar quem tema as outras páginas
		if l.any(func(q: Array) -> bool: return q[3].medo == a): continue
		n += 1; if l.size() == (p.xs as Array).size(): break
		var t := _quem_teme(a, ja, n > mao.size()); if t == "": continue
		ja.append(t); var x: float = p.xs[l.size()]; l.append([t, x, 0.2 - 0.4 * (l.size() % 2), {"medo": a}])
	while l.size() < (p.xs as Array).size(): l.append(["sedento", p.xs[l.size()], 0.1, {"medo": mao[l.size() % mao.size()] if not mao.is_empty() else ""}])
	var k := 0; for q: String in m.gente: var v: Villager = m.gente[q]; if v.visible and v.global_position.x > float(p.arena[0]) - 1.5: v.segue(0.0); v.corre(float(p.arena[0]) - 2.4 - 0.9 * k); k += 1          # os amigos correm para trás: o meio é da luta
	inv.embaralha(true); inv.vaza = 2.4; inv.livre_de_custo = true; var cabe := inv.maximo; inv.maximo = 1; inv.descanso.zera()
	var some := func(pg: String) -> void: _saiu(pg, p)
	inv.invocou.connect(some); m.get_tree().process_frame.connect(_vigia)
	hud.objetivo("Espere a página que ele teme"); hud.dica("pagina", "O desenho apareceu? Chame!"); await m._luta({"arena": p.arena, "ondas": [[l[0]], l.slice(1)], "musica": "cacada", "depois": "deserto", "dist": p.dist})
	_fim = true; m.get_tree().process_frame.disconnect(_vigia); inv.invocou.disconnect(some); inv.vaza = 0.0; inv.livre_de_custo = false; inv.maximo = cabe; hud.tira_dica(); hud.objetivo("")
	for e: Variant in _marcas: if is_instance_valid(_marcas[e]): _marcas[e].queue_free()

func _quem_teme(a: String, ja: Array, grande: bool) -> String:
	for t: String in TIPOS: if (t != "golem" or grande) and t not in ja and Weakness.quanto(t, a) > 0: return t
	return ""

func _vigia() -> void:
	if _fim or not m.is_inside_tree(): return
	for e: InkEnemy in Game.combate.inimigos:
		if e.medo == "" or not e.vivo(): continue
		if not _marcas.has(e): _marca(e)
		_nasceu[e] += m.get_process_delta_time(); var q: Node3D = _marcas[e]; q.global_position = e.global_position + Vector3(0, e.alto + 1.05 + 0.05 * sin(_nasceu[e] * 3.0), 0.2)
		if _nasceu[e] > 2.0 and Game.invocacoes.ativa(e.medo): _foge(e)
	for e: Variant in _marcas.keys():
		if is_instance_valid(e) and (e as InkEnemy).vivo(): continue
		if is_instance_valid(_marcas[e]): _marcas[e].queue_free()
		_marcas.erase(e)

## O desenho que ele teme, num papelzinho que anda com ele.
func _marca(e: InkEnemy) -> void:
	var n := Node3D.new(); Game.nivel.add_child(n); n.add_child(quadro(UiKit.tx("papel_nota.webp"), Vector2(0.84, 1.0))); var tx: Texture2D = load("res://assets/parchment/%s.png" % e.medo); var h := minf(0.74, 0.7 * tx.get_height() / tx.get_width()); var d := quadro(tx, Vector2(h * tx.get_width() / tx.get_height(), h)); d.position.z = 0.012; n.add_child(d)
	_marcas[e] = n; _nasceu[e] = 0.0; n.scale = Vector3.ONE * 0.05; n.create_tween().tween_property(n, "scale", Vector3.ONE, 0.4).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)

func _saiu(pg: String, p: Dictionary) -> void:
	var certa := false; for e: InkEnemy in Game.combate.inimigos.duplicate(): if e.vivo() and e.medo == pg: certa = true; _foge(e)
	if certa: _diz("fala", p)
	elif Game.combate.inimigos.any(func(e: InkEnemy) -> bool: return e.vivo() and e.medo != ""): _diz("errou", p)
func _diz(k: String, p: Dictionary) -> void: if p.has(k) and not _disse.has(k): _disse[k] = true; hud.voz.ja(p[k][0], p[k][1])

## Viu o que temia: a tinta dele racha, ele fica preso no susto, e dali em diante todo golpe vale.
func _foge(e: InkEnemy) -> void:
	e.medo = ""; var q: Node3D = _marcas.get(e); _marcas.erase(e); if is_instance_valid(q): var tw := q.create_tween(); tw.tween_property(q, "scale", Vector3.ONE * 1.7, 0.16); tw.tween_property(q, "scale", Vector3.ONE * 0.02, 0.22); tw.tween_callback(q.queue_free)
	var c := e.centro(); fx.clarao(c, 3.0, 0.4, 1.3, 1.5); fx.respingo(c, Vector3.UP, 5.5, 26, InkFx.SOMBRA, 0.16, 0.9); fx.onda(e.global_position, 2.6, Color("ffd35a"), 0.8, 0.15); Sound.toca("em_cheio", 0.0); cam.treme(0.5); hud.palavras.diz("que medo!", c + Vector3(0, 0.9, 0.3), Weakness.CHEIO, 48); e.prende(2.4); e.recebe(minf(e.vida_max * 0.45, e.vida - 1.0), Vector3(signf(c.x - j.global_position.x), 0, 0), 5.0)
