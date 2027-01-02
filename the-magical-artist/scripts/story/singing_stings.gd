extends HandGame
## Os ferrões que cantam (pedido do capítulo 13): o vento toca nos cinco ferrões grandes do cemitério. {dylan} cantarola, e o jogador repete batendo neles de longe com tinta: cada um tem a nota do seu tamanho.
## Sem relógio. Errou, a mesma melodia volta mais devagar. Na última, a areia entre eles devolve um baú que página nenhuma abria.
## passo: {x, ferroes: [[x, y, z, giro, escala]...], melodias: [[índices]...], antes, certo: [[quem, texto]...], errou: [quem, texto], fim: falas, bau: {id, x, z, yaw, selo}}
const LUZ := Color("58b4ff")
var _f: Array = []                             # {brilho, ponta, tom}
var _sel := 0
var _solto := true
var _dedo: Node

func _cena(p: Dictionary) -> void:
	var o := Vector3(p.x, chao(p.x), 0.0); m.entra_cena(); await falas(p.antes); hud.cala(); await m.sai_cena(0.5); await comeca(o, o + Vector3(1, 0, -4)); _monta(p.ferroes); _dedo = Toque.new(); m.add_child(_dedo); (_dedo as Toque).pontas = _f.map(func(q: Dictionary) -> Vector3: return q.ponta)
	cam.cena(Vector3(214.6, o.y + 4.4, 13.0), Vector3(214.2, o.y + 1.8, -4.0), 1.3, 46.0); await _seg(1.5); var n := 0
	while n < (p.melodias as Array).size():
		var l: Array = p.melodias[n]; var calma := 1.0
		while true:
			hud.objetivo("Ouça a melodia"); hud.tira_dica(); _mostra(-1); await _seg(0.5)
			for i: int in l: _toca(i, 0.9); await _seg(0.62 * calma)
			hud.objetivo("Repita: %d notas" % l.size()); hud.dica("atacar", "Direção escolhe o ferrão, ataque bate nele"); _mostra(_sel); var k := 0
			while k < l.size():
				var i: int = await _escolhe(l[k]); j.corpo.gesto("comandar_golpe", 0.05, 1.5); var alvo: Vector3 = _f[i].ponta; fx.flui(j.centro() + Vector3(0.3, 0.3, 0.2), func() -> Vector3: return alvo, 3, 0.26, "tinta", 0.14, 0.5); await _seg(0.24); _toca(i, 1.0)
				if i != l[k]: break
				k += 1; await _seg(0.14)
			if k == l.size(): break
			calma = 1.35; Sound.toca("nega", -4.0); hud.voz.ja(p.errou[0], p.errou[1]); await _seg(1.4)
		await _seg(0.35); Sound.toca("completo", -3.0); for q: Dictionary in _f: _acende(q, 0.8)
		if n < (p.certo as Array).size(): hud.voz.ja(p.certo[n][0], p.certo[n][1])
		await _seg(1.7); n += 1
	_dedo.queue_free(); hud.objetivo(""); hud.tira_dica(); m.pede = ""; _mostra(-1); for i: int in [0, 1, 3, 4, 2]: _toca(i, 1.0); await _seg(0.16)
	cam.treme(0.8); await _seg(0.5); await acaba(); var f := _bau(p.bau); m.entra_cena(); var c := f.global_position; cam.cena(c + Vector3(-1.2, 1.8, 6.4), c + Vector3(-0.4, 0.9, 0), 0.9, 40.0); var y := f.position.y; f.position.y = y - 1.5; Sound.toca("areia")
	f.create_tween().tween_property(f, "position:y", y, 1.1).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
	for k in 9: fx.respingo(c + Vector3(randf_range(-0.8, 0.8), 0, 0.3), Vector3.UP, 3.2, 6, [Color("c99a5e"), Color("f0d6a4")], 0.13, 0.7, 0.4); await espera(0.1)
	await falas(p.fim); hud.cala(); for q: Dictionary in _f: (q.brilho as Node3D).queue_free()
	await m._abre_fechadura(f)

## O baú que a areia guardava: entra na lista da fase, para a contagem do livro e para quem volta depois.
func _bau(d: Dictionary) -> InkLock:
	var l := m.fechaduras(); if l.has(d.id): return l[d.id]
	var f := InkLock.new({"que": "bau", "abre": "pincel", "premios": ["gota", "coracao", "pena"]}.merged(d, true)); m.mundo.add_child(f); l[d.id] = f; return f

func _monta(l: Array) -> void:
	var tam := l.map(func(q: Array) -> float: return float(q[4])); tam.sort(); tam.reverse()
	for q: Array in l:
		var b := MeshInstance3D.new(); b.mesh = WorldKit.malha("ds_ferrao"); var mt := StandardMaterial3D.new(); mt.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; mt.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA; mt.albedo_color = Color(LUZ, 0.0); b.material_override = mt; b.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; Game.nivel.add_child(b)
		b.position = Vector3(q[0], q[1], float(q[2]) + 0.03); b.rotation.y = deg_to_rad(q[3]); b.scale = Vector3.ONE * float(q[4]) * 1.03; var cx := b.mesh.get_aabb(); _f.append({"brilho": b, "mat": mt, "ponta": b.position + Vector3(0, cx.end.y * float(q[4]) * 0.62, 0.3), "tom": PaintGap.ESCALA[tam.find(float(q[4]))] * 0.75, "base": 0.0})

func _acende(q: Dictionary, k: float) -> void:
	var mt: StandardMaterial3D = q.mat; var tw := (q.brilho as Node).create_tween(); tw.tween_property(mt, "albedo_color", Color(0.80, 0.94, 1.0, 0.95 * k), 0.06); tw.tween_property(mt, "albedo_color", Color(LUZ, float(q.base)), 0.6)
func _toca(i: int, k: float) -> void:
	var q: Dictionary = _f[i]; fx.clarao(q.ponta, 2.6, 0.45, 1.1, 1.3); Sound.toca("nota", 1.0, q.tom); Sound.toca("nota", -7.0, float(q.tom) * 0.5); _acende(q, k); fx.onda(Vector3(q.ponta.x, chao(q.ponta.x), q.ponta.z), 2.4, LUZ, 0.7, 0.12); fx.respingo(q.ponta, Vector3.UP, 2.6, 8, InkFx.AZUL, 0.09, 0.7)
func _mostra(i: int) -> void:
	for k in _f.size(): var q: Dictionary = _f[k]; q.base = 0.38 if k == i else 0.0; (q.brilho as Node).create_tween().tween_property(q.mat, "albedo_color:a", float(q.base), 0.12)
## Espera ele escolher e bater: direção e ataque, ou o dedo direto no ferrão.
func _escolhe(certa: int) -> int:
	while true:
		await passa(); m.pede = ""; if Game.auto or Game.pedido("robo") and not Game.pedido("maluco"): if _sel != certa: _sel = certa; _mostra(_sel)
		if Game.auto or Game.pedido("robo"): m.pede = "atacar"
		var d := (_dedo as Toque).pega(); if d >= 0: _sel = d; _mostra(d); m.pede = ""; return d
		var dx := Game.direcao().x; if absf(dx) < 0.3: _solto = true
		elif absf(dx) > 0.5 and _solto: _solto = false; _sel = clampi(_sel + int(signf(dx)), 0, _f.size() - 1); Sound.toca("vira", -10.0, 1.25); _mostra(_sel)
		if Input.is_action_just_pressed("atacar"): m.pede = ""; return _sel
	return 0
func _seg(s: float) -> void: await m.get_tree().create_timer(s * (0.4 if Game.auto else 1.0), false).timeout

## O dedo direto no ferrão: o mais perto do toque, na parte de cima da tela (embaixo ficam os botões).
class Toque extends Node:
	var pontas: Array = []
	var _i := -1
	func pega() -> int: var i := _i; _i = -1; return i
	func _input(e: InputEvent) -> void:
		if not (e is InputEventScreenTouch and e.pressed or e is InputEventMouseButton and e.pressed and e.device != InputEvent.DEVICE_ID_EMULATION): return
		var t := get_viewport().get_visible_rect().size; var q: Vector2 = e.position; if q.y > t.y * 0.66 or q.y < t.y * 0.12: return
		var c := get_viewport().get_camera_3d(); var melhor := t.y * 0.24
		for i in pontas.size(): var s := c.unproject_position(pontas[i]); var l := Vector2((s.x - q.x), (s.y - q.y) * 0.4).length(); if l < melhor: melhor = l; _i = i
