extends HandGame
## Costurar as estantes (capítulo 17): três rasgos, e a tinta dos livros secando. Ele escolhe por qual começa: essa se costura inteira, ponto por ponto, com o fio vermelho. As outras só dá tempo de segurar com um ponto cada.
## O que se salvou primeiro é lido na festa (Game.dados.estante).
## passo: {estantes, livros: [[id, nome]...], x, antes, escolhe: [quem, texto], uma: {id: [quem, texto]}, fim: falas}
const Rasgo := preload("res://scripts/story/sew_giant.gd").Rasgo
const PONTOS := 7
var _est: Array = []
var _sel := 1
var _solto := true

func _cena(p: Dictionary) -> void:
	BookShelf.alivia_fundo(); _est = BookShelf.todas(p.estantes); var x: float = p.x; m.entra_cena(); cam.cena(Vector3(x, chao(x) + 2.9, 15.0), Vector3(x, chao(x) + 1.3, -3.0), 1.0, 44.0); if p.has("muda"): await m._muda(p.muda)
	for e: BookShelf in _est: e.rasgo = _abre(e); Sound.toca("papel", -3.0, 0.6); await espera(0.15)
	await falas(p.antes); hud.cala(); await m.sai_cena(0.4); await comeca(Vector3(x, chao(x), 0.6), Vector3(x, chao(x), -3)); cam.cena(Vector3(x, chao(x) + 2.9, 15.0), Vector3(x, chao(x) + 1.3, -3.0), 0.6, 44.0); hud.voz.ja(p.escolhe[0], p.escolhe[1]); _mostra(p); hud.dica("atacar", "Direção escolhe, ataque começa a costura"); m.pede = "atacar"
	while true:
		await passa(); var dx := Game.direcao().x; if absf(dx) < 0.3: _solto = true
		elif absf(dx) > 0.5 and _solto: _solto = false; _sel = clampi(_sel + int(signf(dx)), 0, _est.size() - 1); Sound.toca("vira", -8.0, 1.25); _mostra(p)
		if Input.is_action_just_pressed("atacar"): break
	m.pede = ""; hud.tira_dica(); var id: String = p.livros[_sel][0]; Game.dados.estante = id; for e: BookShelf in _est: e.scale = Vector3.ONE; e.vigiada = false
	hud.objetivo("Costure: " + String(p.livros[_sel][1])); await _costura(_est[_sel], true); hud.voz.ja(p.uma[id][0], p.uma[id][1]); await _seg(1.0)
	for i in _est.size():
		if i == _sel: continue
		hud.objetivo("Segure: " + String(p.livros[i][1])); await _costura(_est[i], false)
	hud.objetivo(""); m.rito.guarda(); await acaba(); m.entra_cena(); cam.cena(Vector3(x, chao(x) + 2.4, 12.0), Vector3(x, chao(x) + 0.9, -2.0), 0.9, 42.0); await falas(p.fim); hud.cala()

func _seg(s: float) -> void: await m.get_tree().create_timer(s * (0.4 if Game.auto else 1.0), false).timeout
func _mostra(p: Dictionary) -> void:
	for i in _est.size(): _est[i].vigiada = i == _sel; (_est[i] as Node3D).create_tween().tween_property(_est[i], "scale", Vector3.ONE * (1.07 if i == _sel else 0.96), 0.14)
	hud.objetivo("Salvar primeiro: " + String(p.livros[_sel][1]))
static func _abre(e: BookShelf) -> MeshInstance3D:
	var r := Rasgo.new(); e.add_child(r); r.position = Vector3(0, 1.65, 0.68); r.scale = Vector3.ONE * 1.25; r.poe(0.0); return r

## A costura: o dedo vai de um lado para o outro do rasgo, e o fio vermelho fica. `inteira`: o ziguezague todo; senão, um ponto só, e metade das folhas vai embora.
func _costura(e: BookShelf, inteira: bool) -> void:
	hud.tira_dica(); Game.cena = true; var o := e.global_position + Vector3(0, 1.65, 0.0); cam.cena(o + Vector3(-0.7, 0.75, 7.4), o + Vector3(-0.35, 0.5, 0), 0.8, 38.0); await j.vai_para(Vector3(o.x - 2.7, 0, 0.2), 6.0); j.vira(o); var plano := Node3D.new(); e.add_child(plano); plano.position = Vector3(0, 1.65, 0.74); var l := PackedVector2Array(); var n := PONTOS if inteira else 2; var de := -1.45 if inteira else -0.3; var ate := 1.35 if inteira else 0.3
	for i in n:
		var a := Vector2(lerpf(de, ate, float(i) / (n - 1)), 0.52 if i % 2 else -0.52); if i: var b := l[-1]; for k in range(1, 10): l.append(b.lerp(a, k / 10.0))
		l.append(a)
	var fio := Fio.new(); plano.add_child(fio); var feito := 1.0 if inteira else 0.5; m.rito.sozinho = Game.auto; var est := {"k": 0}
	await m.rito.conduz("", plano, [l], func(u: float) -> void:
		e.rasgo.poe(u * feito); fio.poe(l, u)
		if int(u * (n - 1)) > int(est.k): est.k = int(u * (n - 1)); Sound.toca("corda", -5.0, 0.9 + 0.08 * est.k); Sound.toca("nota", -6.0, PaintGap.ESCALA[mini(est.k, 6)]); cam.treme(0.08), 0.9)
	m.rito.larga_pincel(); Sound.toca("completo" if inteira else "junta"); fx.clarao(o + Vector3(0, 0, 1.2), 4.0 if inteira else 2.0, 0.5, 1.1, 1.3)
	if not inteira: e._solta(22); Sound.toca("vira", 0.0, 0.8)
	Game.cena = false; await _seg(0.5); plano.reparent(e)

## O fio vermelho da menina, preso no papel por onde a mão passou.
class Fio extends MeshInstance3D:
	var im := ImmediateMesh.new()
	func _init() -> void: mesh = im; cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; var mt := StandardMaterial3D.new(); mt.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; mt.albedo_color = RedThread.COR; mt.cull_mode = BaseMaterial3D.CULL_DISABLED; material_override = mt
	func poe(l: PackedVector2Array, u: float) -> void:
		var n := int(u * (l.size() - 1)) + 1; im.clear_surfaces(); if n < 2: return
		im.surface_begin(Mesh.PRIMITIVE_TRIANGLE_STRIP)
		for i in n: var d := (l[mini(i + 1, l.size() - 1)] - l[maxi(i - 1, 0)]).normalized().orthogonal() * 0.045; im.surface_add_vertex(Vector3(l[i].x + d.x, l[i].y + d.y, 0.01)); im.surface_add_vertex(Vector3(l[i].x - d.x, l[i].y - d.y, 0.01))
		im.surface_end()
