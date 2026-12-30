class_name DarkRoom
extends Node3D
## O que só existe dentro da luz: mora na sala às escuras (passo "interior" com `escura`) e cuida dos passos "achado".
## Aqui dentro a Lanterna não gasta tinta nem tempo. Cada achado pede um traço diferente e deixa uma luzinha pintada; o breu que o cobria foge dela.
## passo: {id, x, z, alto, tracos: [forma...], antes, falas, breu: [x, z] para onde ele foge, ou null}. `fixa`: a luz é de lua, e o breu não apaga. Formas: chama, limpa, sobe, risco, aro, quadro, pe, travessa.

const LONGE := 1.5                              # a que distância dele o achado se deixa pintar
var m: MissionManager
var _breu: Node3D
var _foge := false
var _nos := {}                                 # peças que só este cômodo tem
var _velas: Array = []
var _antes := false
var _lado := Vector3.INF
var _sem := 0.0
var _pose := Vector3.INF                       # durante o traço a Lanterna espera de lado, sem tapar o que ele olha

func _init(quem: MissionManager) -> void: m = quem

func _ready() -> void:
	process_priority = 10; _antes = Game.invocacoes.livre_de_custo; Game.invocacoes.livre_de_custo = true; Game.invocacoes.descanso.zera(); position = (get_parent() as RoomLevel).origem

func _exit_tree() -> void:
	if is_instance_valid(Game.invocacoes): Game.invocacoes.livre_de_custo = _antes
	NightLight.tira(self); if _nos.has("lua"): NightLight.tira(_nos.lua)
	for v: Node3D in _velas: NightLight.tira(v)

func _process(dt: float) -> void:
	Game.invocacoes.descanso.zera(); var a := Game.invocacoes.ativa("lanterna"); if a: a.resta = maxf(a.resta, a.ficha.duracao)
	if a and _pose != Vector3.INF: _lado = _lado.lerp(_pose, 1.0 - exp(-dt * 4.0)) if _lado != Vector3.INF else a.global_position; a.global_position = _lado
	else: _lado = Vector3.INF

# ---------------------------------------------------------------- a mobília desta casa
## Pó sobre a mesa, os nomes ao lado dos riscos e o retrato. Fica tudo no lugar desde o começo: quem revela é a luz.
func poe_vizinho() -> void:
	var po := _quadro("po", UiKit.tx("respingo.png"), Vector2(2.7, 1.5), Vector3(0, 0.52, -0.98), Color(0.42, 0.38, 0.50, 0.80)); po.rotation.x = -PI / 2
	_quadro("retrato", UiKit.painel("retrato_vizinho"), Vector2(0.74, 0.98), Vector3(6.1, 1.75, -3.17), Color(1, 1, 1, 1))
	for q: Array in [[0.62, 0], [0.74, 0], [0.85, 0], [0.95, 0], [1.03, 0], [1.0, 1], [1.12, 2], [1.23, 3]]:
		if q[1] == 0: _quadro("nome%d" % _nos.size(), UiKit.tx("respingo.png"), Vector2(0.34, 0.07), Vector3(-2.75, float(q[0]), -2.18), Color(0.30, 0.24, 0.34, 0.85))
		else: _nome("nome%d" % _nos.size(), str(q[1]), 0.19, Vector3(-1.98, float(q[0]), -2.18), Color("9c1c12"))
	var lua := _quadro("lua", UiKit.painel("vila_lua"), Vector2(0.96, 1.18), Vector3(-0.70, 1.78, -3.19), Color(1, 1, 1, 0)); var ml: StandardMaterial3D = lua.material_override; ml.uv1_scale = Vector3(0.24, 0.52, 1); ml.uv1_offset = Vector3(0.725, 0.0, 0)
	for q: Array in [["v0", -0.5, 0, 0.07, 1.25], ["v1", 0.5, 0, 0.07, 1.25], ["v2", 0, 0, 0.04, 1.18], ["h0", 0, -0.60, 1.07, 0.07], ["h1", 0, 0.60, 1.07, 0.07], ["h2", 0, 0.08, 0.96, 0.04]]: _quadro(q[0], null, Vector2(q[3], q[4]), Vector3(-0.70 + float(q[1]), 1.78 + float(q[2]), -3.17), Color(0.10, 0.12, 0.34, 0.0))
	poe_breu(-5.2, -0.5)

func _quadro(id: String, tx: Texture2D, tam: Vector2, p: Vector3, cor: Color) -> MeshInstance3D:
	var o := StoryScene.quadro(tx, tam); add_child(o); o.position = p; (o.material_override as StandardMaterial3D).albedo_color = cor; o.set_meta("cor", cor); _nos[id] = o; return o

## O nome dele riscado na madeira (tools/ui/nomes_riscados.py). `u` diz quanto já foi escrito, da esquerda para a direita.
func _nome(id: String, qual: String, alto: float, p: Vector3, cor: Color, u := 1.0) -> void:
	var tx := UiKit.painel("nome_" + qual); var larg := alto * tx.get_width() / tx.get_height(); u = maxf(u, 0.01)
	if not _nos.has(id): _quadro(id, tx, Vector2(1, alto), p, cor)
	var q: MeshInstance3D = _nos[id]; q.scale.x = larg * u; q.position.x = p.x - larg * (1.0 - u) / 2.0; (q.material_override as StandardMaterial3D).uv1_scale.x = u

## O desenho e a letra não passam pelo shader da noite: aqui eles seguem a mesma conta da luz.
func _physics_process(dt: float) -> void:
	var claro := 1.0 - m.sala.escuridao if m.sala else 1.0
	for n: Node3D in _nos.values():
		var u := maxf(claro, NightLight.em(n.global_position)); var k: float = move_toward(n.get_meta("k", 0.0), u, dt * 2.4); n.set_meta("k", k); var c: Color = n.get_meta("cor"); c.a *= k
		if n is Label3D: n.modulate = c
		else: (n.material_override as StandardMaterial3D).albedo_color = c
	if _breu and not _foge: var s := Time.get_ticks_msec() * 0.001; var e := 0.07 * sin(s * 1.7); _breu.scale = Vector3(1.0 - e, 1.25 + e, 1.0 - e); _breu.rotation.y = 0.4 * sin(s * 0.6)

# ---------------------------------------------------------------- o breu que foge de canto em canto
func poe_breu(x: float, z: float) -> void:
	_breu = Node3D.new(); add_child(_breu); _breu.position = Vector3(x, 0, z); var o: Node3D = (load("res://assets/creatures/mancha_viva.glb") as PackedScene).instantiate(); _breu.add_child(o)
	for q in InkMaterials.malhas(o):
		q.extra_cull_margin = 3.0
		for s in q.mesh.get_surface_count():
			var mt := InkMaterials.vivo(null, 2.2); q.set_surface_override_material(s, mt)
			for k: Array in [["cor", Color("1a1240")], ["borda", Color("6a4bd6")], ["veio", Color("0a0618")], ["plano", Color("1c1450")], ["fundo", Color("060412")], ["usa_tex", 0.0], ["some", 0.0], ["solto", 0.16]]: InkMaterials.ajusta(mt, k[0], k[1])

func _corre(x: float, z: float) -> void:
	_foge = true; var de := _breu.position; var ate := Vector3(x, 0, z); var fx := Game.combate.fx; Sound.toca("guincho", -9.0, 0.8); Sound.toca("vulto", -4.0); Game.cam.treme(0.15); fx.respingo(_breu.global_position + Vector3(0, 0.6, 0), Vector3.UP, 4.0, 16, InkFx.SOMBRA, 0.11, 0.7)
	var tw := create_tween(); tw.tween_method(func(u: float) -> void: _breu.position = de.lerp(ate, u) + Vector3(0, 0.5 * sin(u * PI), 0); _breu.scale = Vector3(1.0 + 0.9 * sin(u * PI), 1.25 - 0.8 * sin(u * PI), 1.0), 0.0, 1.0, clampf(de.distance_to(ate) * 0.16, 0.5, 1.2)).set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_IN_OUT); tw.tween_callback(func() -> void: _foge = false)

## O que ficou encurralado some daqui: quem luta com o jogador é um breu de verdade (passo "luta").
func tira_breu() -> void: if _breu: _breu.queue_free(); _breu = null

# ---------------------------------------------------------------- um achado
func achado(p: Dictionary) -> void:
	var j := Game.jogador; var o := position + Vector3(p.x, p.get("alto", 1.0), p.get("z", 0.0)); var n := m.noite; m.alvo_x = o.x; n.procurando = true; _sem = 0.0
	while is_inside_tree():                                                                # ele tem de chegar com a luz
		await get_tree().physics_frame; var clara := NightLight.em(o) > 0.4 or m.sala.escuridao < 0.5; var perto := absf(o.x - j.global_position.x); _sem = _sem + get_physics_process_delta_time() if Game.invocacoes.ativa("lanterna") == null else 0.0
		if _sem > 2.5: _sem = -9.0; Game.hud.dica("pagina", n.v.chame, "lanterna")
		if _breu and p.has("breu") and clara and perto < 3.4 and not _foge and absf(_breu.position.x - float(p.x)) < 1.6: _corre(p.breu[0], p.breu[1]); await m.espera(0.9)
		if clara and perto < float(p.get("raio", LONGE)) and j.is_on_floor() and j.estado == PlayerController.LIVRE: break
	n.procurando = false; m.alvo_x = INF; if not is_inside_tree(): return
	m.entra_cena(); Game.hud.tira_dica(); await _pinta(p, o); await m.sai_cena(0.9)

func _pinta(p: Dictionary, o: Vector3) -> void:
	var j := Game.jogador; var fx := Game.combate.fx; var s := -1.0 if j.global_position.x < o.x else 1.0; var dist: float = p.get("cam", 4.6); var falas: Array = p.get("antes", [])
	var ao_lado: float = p.get("ao_lado", 1.25); _pose = o + Vector3(-s * float(p.get("luz_x", 1.7)), maxf(1.9 - float(p.get("alto", 1.0)), 0.35), 0.5); Game.cam.cena(o + Vector3(s * 0.55, 0.40, dist), o + Vector3(s * 0.35, -0.05, 0), 0.9, p.get("fov", 38.0)); await j.vai_para(Vector3(o.x + s * ao_lado, position.y, position.z + float(p.get("pe", j.faixa.x + 0.15))), 3.2); j.vira(o)
	for f: Array in falas: await m.diz(f[0], f[1], f[2] if f.size() > 2 else "")
	Game.hud.cala(); var plano := Node3D.new(); add_child(plano); plano.global_position = o + Vector3(0, 0, 0.35); var l: Array = []; for f: String in p.tracos: l.append(_forma(f))
	m.rito.sozinho = Game.auto; m.rito.cores = [Color("ff9a3c"), Color("fff0c0")]; await m.rito.conduz("", plano, l, _leva.bind(p, o), 0.6); m.rito.guarda(); m.rito.cores = []; plano.queue_free()
	Sound.toca("lanterna"); fx.clarao(o + Vector3(0, 0, 0.4), 3.0, 0.5, 1.0, 1.3); fx.respingo(o, Vector3.UP, 3.2, 14, [Color("ffb52e"), Color("fff0b0")], 0.07, 0.7)
	if p.id == "teto": Sound.toca("completo"); m.sala.escura(0.0, 2.6); m.create_tween().tween_method(m._poe_cor, position.x - 9.0, position.x + 10.0, 2.6); tira_breu(); Sound.musica("triste", 1.6); Game.cam.cena(position + Vector3(0, 2.1, 9.6), position + Vector3(0, 1.35, -1.5), 2.4, 44.0); await m.espera(3.0)
	else: _vela(p)
	for f: Array in p.get("falas", []): await m.diz(f[0], f[1], f[2] if f.size() > 2 else "")
	Game.hud.cala(); _pose = Vector3.INF

## O que muda no achado enquanto o traço anda.
func _leva(u: float, p: Dictionary, o: Vector3) -> void:
	NightLight.poe(self, o + Vector3(0, 0, 0.5), 2.6 + 0.8 * u)
	if p.id == "mesa": _nos.po.set_meta("cor", Color(0.42, 0.38, 0.50, 0.80 * (1.0 - u)))
	if p.id == "janela": for k: String in ["lua", "v0", "v1", "v2", "h0", "h1", "h2"]: var c: Color = _nos[k].get_meta("cor"); c.a = clampf(u * 3.0 - (0.0 if k in ["v0", "v1", "h0", "h1"] else 1.0 if k == "v2" else 1.7), 0.0, 1.0); _nos[k].set_meta("cor", c)
	if p.id == "alturas" and u > 0.6: _nome("hoje", "hoje", 0.21, o + Vector3(0.62, 0.60, -0.02) - position, Color("1f49d8"), (u - 0.6) / 0.4)

## Uma lanterninha de papel pintada fica onde ele pintou: aquele canto não escurece mais.
func _vela(p: Dictionary) -> void:
	NightLight.tira(self); if p.get("fixa", false): NightLight.poe(_nos.lua, _nos.lua.global_position + Vector3(0, 0, 0.9), p.get("luz", 3.0)); return
	var v := Node3D.new(); add_child(v); var q: Array = p.get("vela", [p.x, 1.6, float(p.get("z", 0.0)) + 0.4]); v.position = Vector3(q[0], q[1], q[2]); var f := NightFlame.new(p.get("chama", 0.30), 1.0); v.add_child(f); f.forca = 1.0; _velas.append(v); v.set_meta("f", f); v.set_meta("luz", p.get("luz", 2.9)); NightLight.poe(v, v.global_position + Vector3(0, 0, 0.9), p.get("luz", 2.9))

func _clareia(v: Node3D, sim: bool) -> void:
	var f: NightFlame = v.get_meta("f"); f.forca = 1.0 if sim else 0.0; if sim: NightLight.poe(v, v.global_position + Vector3(0, 0, 0.9), v.get_meta("luz"))
	else: NightLight.tira(v); Sound.toca("sopro", -4.0); Game.combate.fx.respingo(v.global_position, Vector3.UP, 1.8, 10, [Color("20183a"), Color("3a2a5c")], 0.09, 1.0, -0.4)
func _brilha(v: Node3D) -> bool: return (v.get_meta("f") as NightFlame).forca > 0.5

# ---------------------------------------------------------------- o último jogo do breu
## Ele apaga tudo o que foi pintado. O passo acaba quando todas as luzinhas estiverem acesas ao mesmo tempo; ele ainda sopra algumas (`sopros`), e a Lanterna o espanta.
func velas(p: Dictionary) -> void:
	var j := Game.jogador; m.entra_cena(); Game.hud.cala(); if _breu == null: poe_breu(-6.4, -0.4)
	Game.cam.cena(position + Vector3(0, 2.3, 10.0), position + Vector3(0, 1.25, -1.5), 0.7, 44.0); await m.espera(0.8); var ordem := _velas.duplicate(); ordem.sort_custom(func(a: Node3D, b: Node3D) -> bool: return a.position.x < b.position.x)
	for v: Node3D in ordem: _corre(v.position.x, -0.5); await m.espera(0.5); _clareia(v, false)
	for f: Array in p.get("antes", []): await m.diz(f[0], f[1])
	await m.sai_cena(0.8); m.noite.procurando = true; var sopros := int(p.get("sopros", 3)); var folga := 3.5; var sopra := 0.0
	while is_inside_tree() and not _velas.all(_brilha):
		await get_tree().physics_frame; var dt := get_physics_process_delta_time(); var x := j.global_position.x - position.x; var perto: Node3D = null; folga -= dt
		for v: Node3D in _velas: if not _brilha(v) and (perto == null or absf(v.position.x - x) < absf(perto.position.x - x)): perto = v
		if perto == null: break
		m.alvo_x = perto.global_position.x
		if absf(perto.position.x - x) < 1.2 and j.is_on_floor() and j.estado == PlayerController.LIVRE: await _reacende(perto); folga = maxf(folga, 1.4); continue
		if _foge or not is_instance_valid(_breu): continue
		var luz := Game.invocacoes.ativa("lanterna") != null; var bx := _breu.position.x
		if luz and absf(bx - x) < 2.2: sopra = 0.0; _corre(-6.4 if x > 0.0 else 6.4, -0.4); folga = maxf(folga, 2.0); continue
		if folga > 0.0 or sopros <= 0: continue
		var alvo: Node3D = null
		for v: Node3D in _velas: if _brilha(v) and (alvo == null or absf(v.position.x - x) > absf(alvo.position.x - x)): alvo = v
		if alvo == null or absf(alvo.position.x - x) < 3.0: continue
		if absf(alvo.position.x - bx) > 0.3: _breu.position.x = move_toward(bx, alvo.position.x, dt * 2.0); sopra = 0.0; continue
		if sopra == 0.0: Sound.toca("puxa_ar", -6.0)
		sopra += dt; if sopra > 1.3: sopra = 0.0; sopros -= 1; folga = 4.0; _clareia(alvo, false); Game.hud.palavras.diz(p.get("apagou", "Apagou!"), alvo.global_position + Vector3(0, 0.5, 0.2), Color("a99be0"), 44)
	m.noite.procurando = false; m.alvo_x = INF

func _reacende(v: Node3D) -> void:
	var j := Game.jogador; var o := v.global_position; var s := -1.0 if j.global_position.x < o.x else 1.0; m.entra_cena(); Game.hud.cala(); _pose = o + Vector3(-s * 1.7, 0.9, 0.7); Game.cam.cena(o + Vector3(s * 0.6, 0.5, 5.6), o + Vector3(s * 0.3, 0.1, 0), 0.4, 36.0); await j.vai_para(Vector3(o.x + s * 1.1, position.y, position.z + j.faixa.x + 0.15), 4.4); j.vira(o)
	var plano := Node3D.new(); add_child(plano); plano.global_position = o + Vector3(0, 0.1, 0.35); var f: NightFlame = v.get_meta("f"); m.rito.sozinho = Game.auto; m.rito.cores = [Color("ff9a3c"), Color("fff0c0")]; await m.rito.conduz("", plano, [_forma("chama")], func(u: float) -> void: f.forca = 0.45 * u, 0.55); m.rito.guarda(); m.rito.cores = []; plano.queue_free()
	_clareia(v, true); Sound.toca("nota", -2.0, PaintGap.ESCALA[_velas.filter(_brilha).size() % 7]); Game.combate.fx.clarao(o + Vector3(0, 0, 0.4), 2.4, 0.4, 1.0, 1.3); _pose = Vector3.INF; await m.sai_cena(0.45)

func _forma(f: String) -> PackedVector2Array:
	var l := PackedVector2Array()
	for i in 49:
		var u := i / 48.0
		match f:
			"chama": l.append(Vector2(0.26 * sin(u * TAU) * (1.0 - 0.7 * u), lerpf(-0.36, 0.52, u)))                 # sobe serpenteando
			"limpa": l.append(Vector2(0.86 * -cos(u * PI * 3.0), lerpf(0.20, -0.20, u)))                             # vai e vem, como um pano
			"sobe": l.append(Vector2(0.0, lerpf(-0.62, 0.50, u)))                                                      # do primeiro risco ao último
			"risco": l.append(Vector2(lerpf(-0.30, 0.34, u), 0.60 + 0.02 * sin(u * PI)))                              # a altura de hoje
			"quadro": var c := [Vector2(-0.5, 0.6), Vector2(-0.5, -0.6), Vector2(0.5, -0.6), Vector2(0.5, 0.6), Vector2(-0.5, 0.6)]; var k := mini(int(u * 4.0), 3); l.append((c[k] as Vector2).lerp(c[k + 1], u * 4.0 - k))
			"pe": l.append(Vector2(0.0, lerpf(0.58, -0.58, u)))
			"travessa": l.append(Vector2(lerpf(-0.48, 0.48, u), 0.08))
			"aro": var a := PI * 0.5 - TAU * 1.05 * u; l.append(Vector2(cos(a), sin(a)) * 0.50)
	return l
