extends HandGame
## A dança da {freya}, inteira (capítulo 27, jogada). Ele entra na roda ao lado dela, e a roda só gira com os passos dele: cada acerto anda um pedaço, e quem erra só espera a batida seguinte.
## No meio vêm as três batidas do cinzel, e a praça toda prende o ar. Desta vez há uma quarta: o Escultor está marcando o tempo.
## passo: {x, z, quem, antes, lugar: falas, passos: quantos, para: em que passo vêm as batidas, falas: {"2": [quem, texto]...}, erra: [[quem, texto]...], medo: [quem, texto], quarta: falas curtas (vozes), fim: falas}
const R := Vector2(3.5, 1.85)
const PASSOS := {"pular": ["Pula!", "danca_a"], "atacar": ["Abre o leque!", "golpe_1"], "esquivar": ["Gira!", "danca_b"]}
const TECLAS := {"pular": "Espaço", "atacar": "J", "esquivar": "Shift"}
const BATE := 0.62
var _giro := 0.0
var _quer := 0.0
var _anda := 1.0
var _u := 0.0
var _viva := true
var _l: Array = []
var _fase: Array = []
var _o := Vector3.ZERO
var _v: Villager

func _cena(p: Dictionary) -> void:
	_o = Vector3(p.x, chao(p.x) + 0.03, p.z); _v = m.gente[p.quem]; _v.segue(0.0); var vaga := _o + Vector3(0.0, 0, R.y); m.entra_cena(); hud.cala(); _v.vai(vaga.x - 0.9); cam.cena(_o + Vector3(-0.9, 2.3, 9.8), _o + Vector3(-0.9, 0.25, 0.6), 1.2, 44.0); await j.vai_para(Vector3(vaga.x - 3.1, _o.y, vaga.z + 0.5), 2.6); j.vira(_v.global_position); await falas(p.antes); hud.cala(); await m.sai_cena(0.2)
	await comeca(Vector3(p.x + 0.75, _o.y, 0.25), _o); j.olha_para = null; _v.poe(Vector3(vaga.x - 0.75, _o.y, vaga.z), 1.0); Game.cena = true; m.montado = false; cam.cena(_o + Vector3(0, 2.3, 8.2), _o + Vector3(0, -1.0, 0.8), 0.9, 42.0); await falas(p.lugar); hud.cala(); Game.cena = false; m.montado = true
	_l = MomentStage.cenas.roda27.gente; for g: FrozenPerson in _l: var d := g.global_position - _o; _fase.append(atan2(d.z / R.y, d.x / R.x))
	_fase.append(PI * 0.5 + 0.24); _fase.append(PI * 0.5 - 0.24); Sound.musica("festa", 0.6); cam.cena(_o + Vector3(0, 3.4, 11.4), _o + Vector3(0, 0.25, 0.2), 1.4, 42.0); var anel := _anel(); for g: FrozenPerson in _l: g.corpo.toca(["danca_a", "danca_b"][_l.find(g) % 2], 0.4)
	_v._olha = null; _v.gesto("comemora", 999.0); j.set_physics_process(false); _gira()
	var n: int = p.passos; var erros := 0; var ring := RingTime.new(0.62); Game.nivel.add_child(ring); var r := RandomNumberGenerator.new(); r.seed = 27; var ult := ""
	var i := 0
	while i < n:
		if i == int(p.para) and _quer > 0.0 and not p.has("_bateu"): p = p.duplicate(); p["_bateu"] = true; ring.visible = false; await _pausa(0.9); await _batidas(p); ring.visible = true
		var q: String = PASSOS.keys()[r.randi() % 3]; while q == ult: q = PASSOS.keys()[r.randi() % 3]
		var t := BATE * 2.0; var fez := ""; var dito := false
		while t > -0.34 and fez == "":                                                  # o anel fecha em cima da batida; a janela é larga
			await passa(); t -= dt(); ring.global_position = j.global_position + Vector3(0, 1.0, 0.45); ring.poe(maxf(t, 0.0) / (BATE * 2.0))
			if not dito: dito = true; hud.palavras.diz(_nome(q), _o + Vector3(0, 0.15, R.y + 2.0), Color("ff6a3a"), 66, BATE * 2.0)
			_pede(q if absf(t) < 0.06 else "")
			for w: String in PASSOS: if Input.is_action_just_pressed(w): fez = w
		_pede(""); ring.poe(-1.0); var bom := fez == q and t < 0.5; DrumBeat.bate(1.0)
		if i >= int(p.para): Sound.toca("cinzel", -8.0, 1.0)
		if bom:
			i += 1; _quer = TAU * 2.0 * i / n; _passo(q, i); ult = q; var k := str(i); if p.falas.has(k): hud.voz.ja(p.falas[k][0], p.falas[k][1])
		else: Sound.toca("tambor", -12.0, 1.3); erros += 1; if erros <= (p.erra as Array).size(): hud.voz.ja(p.erra[erros - 1][0], p.erra[erros - 1][1])
		await _pausa(0.30)
	ring.queue_free(); _anda = 1.0; await _pausa(0.7); Sound.toca("premio", 0.0); Sound.toca("completo"); for k in 5: fx.respingo(_o + Vector3(randf_range(-3, 3), 2.6, randf_range(-1, 1)), Vector3.UP, 4.0, 20, [Color("ffe2a0"), Color("ffb2c8"), Color("ff7a4a"), Color("fff6dc")], 0.09, 1.6)
	fx.onda(_o, 7.0, Color("ffc244"), 1.1, 0.2); cam.treme(0.25); _viva = false; await _pausa(0.2); j.set_physics_process(true); m.montado = false; _pede(""); Game.cena = true; var xv := _o.x - 0.75; _v.poe(Vector3(xv, chao(xv), _o.z + R.y), 1.0); j.global_position = Vector3(_o.x + 0.75, _o.y + 0.02, _o.z + R.y); j.corpo.base("loco", 0.3); j.vira(_v.global_position); _v.olha(j.global_position); _v.gesto("comemora", 1.6)
	for g: FrozenPerson in _l: g.corpo.toca("palmas", 0.3)
	var ma: StandardMaterial3D = anel.material_override; var ta := anel.create_tween(); ta.tween_property(ma, "albedo_color:a", 0.0, 2.0); ta.tween_callback(anel.queue_free); m._em_cena = true; cam.cena(_o + Vector3(0.1, 1.75, 6.4), _o + Vector3(0.1, 0.6, 1.2), 1.0, 40.0); await falas(p.fim); hud.cala()

func _pausa(s: float) -> void: await m.get_tree().create_timer(s, false).timeout; if not m.is_inside_tree(): await m.nunca
func _nome(q: String) -> String: return PASSOS[q][0] if Game.toque else "%s  %s" % [PASSOS[q][0], TECLAS[q]]
func _pede(q: String) -> void: m.pede_salto = q == "pular"; m.pede_golpe = q == "atacar"; m.pede_giro = q == "esquivar"

var _pulo := 0.0
var _volta := 0.0
func _passo(q: String, i: int) -> void:
	Sound.toca("tambor", -1.0); Sound.toca("nota", -4.0, PaintGap.ESCALA[i % 7]); fx.clarao(j.global_position + Vector3(0, 1.0, 0.3), 1.6, 0.3, 0.8, 1.0); var tw := m.create_tween()
	match q:
		"pular": tw.tween_property(self, "_pulo", 0.62, 0.17).set_ease(Tween.EASE_OUT).set_trans(Tween.TRANS_QUAD); tw.tween_property(self, "_pulo", 0.0, 0.17).set_ease(Tween.EASE_IN).set_trans(Tween.TRANS_QUAD)
		"atacar": tw.kill(); j.corpo.base("pegar", 0.05); fx.respingo(j.global_position + Vector3(0, 1.3, 0.3), Vector3.UP, 4.4, 18, [Color("ff7a4a"), Color("ffe2a0"), Color("fff6dc")], 0.08, 0.7); _v.gesto("aponta"); _v.get_tree().create_timer(0.7, false).timeout.connect(func() -> void: if is_instance_valid(_v) and _viva: _v.gesto("comemora", 999.0))
		"esquivar": tw.tween_property(self, "_volta", TAU, 0.36).set_trans(Tween.TRANS_SINE); tw.tween_callback(func() -> void: _volta = 0.0); Sound.toca("vira", -6.0)

## A roda viva: gira até onde os passos dele já a levaram.
func _gira() -> void:
	while _viva and m.is_inside_tree():
		await m.get_tree().process_frame; if not _viva or not m.is_inside_tree(): return
		var d := m.get_process_delta_time(); _u += d * _anda; _giro = lerpf(_giro, _quer, 1.0 - exp(-d * 4.2)) if _anda > 0.01 else _giro; var n := _fase.size()
		for k in n:
			var a: float = _fase[k] - _giro; var onde := _o + Vector3(cos(a) * R.x, 0, sin(a) * R.y); var c: Node3D = _l[k] if k < _l.size() else _v if k == n - 2 else j; var y := atan2(-cos(a), -sin(a) + 1.6); onde.y = chao(onde.x) + 0.09 * absf(sin(_u * TAU / BATE * 0.5 + k)) * _anda
			if c == j: onde.y += _pulo; j.corpo.rotation.y = y + _volta; j.corpo.position = Vector3.ZERO
			elif c == _v: _v._yaw = y; c.rotation.y = y; onde.y += _pulo * 0.8
			else: c.rotation.y = y
			c.global_position = onde
		if randf() < d * 7.0 * _anda: fx.respingo(_o + Vector3(randf_range(-4, 4), 2.6, randf_range(-1.5, 1.5)), Vector3.DOWN, 0.5, 2, [Color("ffe2a0"), Color("ffb2c8"), Color("fff6dc")], 0.07, 1.8)

## Uma, duas, três. A cidade inteira conhece esse som. E então a quarta, no tempo certo.
func _batidas(p: Dictionary) -> void:
	_pede(""); Sound.musica("", 0.4); var gente: Array = (Game.nivel.degelo as Thaw).gente()
	for k in 3:
		Sound.toca("cinzel", 1.0, [1.0, 0.97, 0.84][k]); cam.treme(0.16 + 0.08 * k); _anda = [0.5, 0.2, 0.0][k]; for g: FrozenPerson in gente: if absf(g.position.x - _o.x) < 24.0: g.corpo.ap.speed_scale = _anda
		await _pausa(0.95)
	_v.gesto("medo", 99.0); for g: FrozenPerson in gente: if absf(g.position.x - _o.x) < 24.0: g.corpo.ap.speed_scale = 1.0; g.corpo.toca("medo", 0.3)
	cam.cena(_v.global_position + Vector3(0.9, 1.75, 5.6), _v.global_position + Vector3(0.5, 0.75, 0), 1.0, 40.0); hud.voz.ja(p.medo[0], p.medo[1]); await _pausa(2.6)
	for k in 2: Sound.toca("cinzel", 0.0, 1.0); DrumBeat.bate(0.7); await _pausa(BATE * 2.0)
	for f: Array in p.quarta: hud.voz.ja(f[0], f[1]); for k in 2: Sound.toca("cinzel", -2.0, 1.0); DrumBeat.bate(0.8); await _pausa(BATE * 2.0)
	Sound.musica("festa", 0.5); _anda = 1.0; _v.gesto("comemora", 999.0); cam.cena(_o + Vector3(0, 3.2, 11.0), _o + Vector3(0, 0.25, 0.2), 1.2, 42.0)
	for g: FrozenPerson in gente: if absf(g.position.x - _o.x) < 24.0: g.corpo.toca(["danca_a", "danca_b"][_l.find(g) % 2] if g in _l else "palmas", 0.3)

func _anel() -> MeshInstance3D: var e: StoryScene = load("res://scripts/story/empty_place.gd").new(); return e._anel(_o)
