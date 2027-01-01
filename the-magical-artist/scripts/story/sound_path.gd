extends "res://scripts/story/fox_run.gd"
## O caminho dos sinos (capítulo 21, jogada): pinta-se o som em volta do primeiro sininho; o círculo cresce, acorda o sino seguinte e racha o gelo que toca. Cada som derruba neve do alto.
## passo: {sinos: [[x, "mudo" | "abafado" | "vivo", alcance]...], parede: [x, pede], objetivo: [pintar, tirar a neve, golpe pesado], calou: [quem, texto], rachou: [quem, texto], leva: falas da neve, dica: [quem, texto]}
## {monta: true} no começo da missão põe tudo no lugar.
const Z := -1.5
static var _pecas := {}

static func peca(x: float, faz: Callable) -> Node3D:
	var k := roundi(x * 10.0); if not _pecas.has(k) or not is_instance_valid(_pecas[k]): var o: Node3D = faz.call(); Game.nivel.add_child(o); o.global_position = Vector3(x, Game.nivel.altura(x), Z if o is SmallBell else 0.0); _pecas[k] = o
	return _pecas[k]
static func sino(s: Array) -> SmallBell: return peca(s[0], func() -> Node3D: return SmallBell.new(s[1], 1.0 + 0.5 * fposmod(float(s[0]) * 0.37, 1.0), s[2] if s.size() > 2 else SmallBell.ALCANCE))
static func parede(s: Array) -> IceWall: return peca(s[0], func() -> Node3D: return IceWall.new(s[1], "ms_gelo_b" if s[1] == "os dois" else "ms_gelo", 1.0))

func _cena(p: Dictionary) -> void:
	if p.get("monta", false):
		for q: Dictionary in m.lista()[m.atual].passos: if q.tipo == "jogo" and q.nome == "sound_path" and q.has("sinos"): for s: Array in q.sinos: sino(s)
		for q: Dictionary in m.lista()[m.atual].passos: if q.tipo == "jogo" and q.nome == "sound_path" and q.has("sinos"): parede(q.parede)
		return
	_leva = p.get("leva", []); var l: Array[SmallBell] = []; for s: Array in p.sinos: l.append(sino(s))
	var w := parede(p.parede); var parou := [null]; var obj: Array = p.objetivo; var ultimo := -1; var t := 0.0; var visto := {}; var solta := [0]
	for b in l:
		b.calou.connect(func() -> void:
			if parou[0] == null and b.estado == "abafado":
				parou[0] = b; if p.has("calou"): hud.voz.ja(p.calou[0], p.calou[1]))
		b.tocou.connect(func() -> void: solta[0] += 1)
	while w.de_pe():
		await m.get_tree().physics_frame; if not m.is_inside_tree(): await m.nunca
		if not w.de_pe(): break
		var dt := m.get_physics_process_delta_time(); _cai(dt); t += dt; var x := j.global_position.x; var q: SmallBell = null; var nome := "Tocar"; var pesa := w.pede == "os dois" and w.rachas > 0; var fase := 3
		if solta[0] > 0:
			solta[0] = 0; if p.get("neve", true) and _montes.size() < 4: _solta(x + 2.6 * j.lado + randf_range(-0.5, 0.5)); _solta(x + 5.4 * j.lado)
		if l[0].estado == "mudo": q = l[0]; nome = "Pintar o som"; fase = 0
		elif parou[0] != null and parou[0].estado == "abafado": q = parou[0]; nome = "Tirar a neve"; fase = 1
		elif not pesa:
			for b in l: if b.estado == "vivo" and (q == null or absf(b.global_position.x - x) < absf(q.global_position.x - x)): q = b
		if pesa: fase = 2
		if fase != ultimo:
			ultimo = fase; t = 0.0; hud.objetivo(Cast.texto(obj[mini(fase, obj.size() - 1)]))
			if fase == 2: hud.dica("atacar", "Segure até brilhar. Depois solte"); if p.has("rachou"): hud.voz.ja(p.rachou[0], p.rachou[1])
		if t > 16.0 and p.has("dica") and not hud.voz.ocupada(): t = -20.0; hud.voz.ja(p.dica[0], p.dica[1])
		m.pede_pesado = pesa; if pesa: m.alvo_x = w.global_position.x - 2.6; m.convite_extra = ""; continue
		m.alvo_x = q.global_position.x - 0.5; var perto := q.perto(j.global_position) and j.livre() and j.is_on_floor(); m.convite_extra = nome if perto else ""
		if not perto or not Input.is_action_just_pressed("usar"): continue
		m.convite_extra = ""; hud.oferece("")
		if q.estado == "mudo": await _pinta(q)
		elif q.estado == "abafado": q.acorda(); parou[0] = null
		else: q.toca()
	m.pede_pesado = false; m.convite_extra = ""; m.alvo_x = INF; hud.oferece("")
	var fim := 0.0
	while not _montes.is_empty() and fim < 1.3: await m.get_tree().physics_frame; fim += m.get_physics_process_delta_time(); _cai(m.get_physics_process_delta_time())
	for o: Array in _montes: o[0].queue_free(); o[1].queue_free()
	_montes.clear()

## O som não faz barulho até ter forma: um círculo inteiro em volta do sino.
func _pinta(b: SmallBell) -> void:
	m.entra_cena(); hud.cala(); var o := b.centro(); cam.cena(o + Vector3(-0.7, 0.15, 5.0), o + Vector3(-0.35, -0.25, 0), 0.8, 40.0); await j.vai_para(Vector3(b.global_position.x - 1.7, 0, 0.1), 2.8); j.vira(o)
	var plano := Node3D.new(); Game.nivel.add_child(plano); plano.global_position = o + Vector3(0, -0.20, 0.15); var l := PackedVector2Array(); for i in 41: var a := PI * 0.5 + TAU * 0.97 * i / 40.0; l.append(Vector2(cos(a), sin(a)) * (0.60 + 0.02 * sin(a * 3.0)))
	m.rito.sozinho = Game.auto; await m.rito.conduz("", plano, [l], func(u: float) -> void: if randf() < 0.3: fx.respingo(o, Vector3.UP, 0.8 + u, 1, InkFx.AZUL, 0.06, 0.5), 0.75); m.rito.guarda(); plano.queue_free(); Sound.toca("completo", -6.0); j.corpo.base("loco", 0.3); b.acorda(); b.toca(); cam.cena(o + Vector3(1.0, 0.9, 8.6), o + Vector3(0.8, 0.1, 0), 0.9, 44.0); await espera(1.0); await m.sai_cena(0.7)
