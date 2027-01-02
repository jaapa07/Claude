class_name SeaPlace
extends Node3D
## O mar de baixo como um lugar (capítulos 11 e 13): quatro telas de largura e duas e meia de fundo, longe do cenário de cima, com a areia das dunas servindo de teto.
## Só existe enquanto ele está lá dentro: SandDive monta na descida e desmonta na volta. O que há nele vem da missão, nas mesmas medidas de sempre (SandDive.enche); `onde` passa para as daqui.
##
## Nadar: a direção leva para qualquer lado. Atacar pinta a arma na água, como em terra; esquivar é a arrancada, que quebra areia dura e passa pelos golpes. Sem ar ou sem forças, a areia o devolve na boca, com vida.

signal saiu_por(lado: float, devolvido: bool)
const ABAIXO := -260.0                         # quanto abaixo das dunas ele é montado
const LENTE := 10.8                            # distância da câmera: 6,6 m de altura na tela
const BOLHAS := 6
const FOLEGO := 9.0                            # segundos de cada bolha
const NADA := 7.4
const RASO := [Color("dff6ff"), Color("9fe0ff")]
var dono: SandDive
var d := {}                                    # este braço em data/mar.json
var meio := 32.0                               # metade da largura
var fundo := 18.0
var boca := 27.0                               # as duas bocas, a partir do meio
var cena: SeaScene
var tarefas: SeaTasks
var mats: Array[ShaderMaterial] = []
var ar := float(BOLHAS)
var pronto := false
var _p := Vector2.ZERO                         # x a partir do meio, y = metros abaixo do teto
var _v := Vector2.ZERO
var _t := 0.0
var _arranca := 0.0
var _pausa := 0.0
var _tonto := 0.0
var _inv := 0.0
var _fio := false
var _giro := 0.0
var _yaw := 1.5
var _rastro := 0.0
var _halo: Node3D                              # a tinta dele acende a água em volta: é o que o destaca do fundo
var _olha := Vector2.ZERO
var _cam := Vector2.ZERO
var _bolhas: Array[MeshInstance3D] = []
var _coisas: Array[Dictionary] = []
var _bichos: Array[InkEnemy] = []

# ---------------------------------------------------------------- montar
func monta(quem: SandDive, itens: Array, ja: Dictionary) -> void:
	dono = quem; name = "mar"; d = JSON.parse_string(FileAccess.get_file_as_string("res://data/mar.json"))[quem.id]; meio = d.meio; fundo = d.fundo; boca = d.boca; cena = SeaScene.new(self); var luz := DirectionalLight3D.new(); luz.light_color = Color(0.80, 0.93, 1.0); luz.light_energy = 1.9; luz.shadow_enabled = false; luz.rotation_degrees = Vector3(-52, 24, 0); add_child(luz); cena.monta(d); _enche(itens, ja); tarefas = SeaTasks.new(); tarefas.m = self; add_child(tarefas); tarefas.monta(d.missoes); _seta = SeaScene.quadro(1.25, Color.WHITE); (_seta.material_override as StandardMaterial3D).albedo_texture = UiKit.icone("seta"); _seta.visible = false; add_child(_seta)
	if d.get("ferrao", false): var f := SeaSting.new(); f.m = self; add_child(f)
	for i in BOLHAS: var e := MeshInstance3D.new(); var s := SphereMesh.new(); s.radius = 0.085; s.height = 0.17; s.radial_segments = 10; s.rings = 5; e.mesh = s; var m := StandardMaterial3D.new(); m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; m.albedo_color = Color("dff6ff"); e.material_override = m; cena.solta(e); _bolhas.append(e)
	_halo = cena.brilho(Vector3.ZERO, 5.0, Color(0.10, 0.42, 0.95, 0.55))

## Altura da areia do fundo e do teto, a partir do topo do lugar.
func chao(x: float, z: float) -> float: return -fundo + 0.55 * sin(x * 0.21 + 0.6) + 0.35 * sin(x * 0.53 + z * 0.4) + 0.045 * maxf(-z - 2.0, 0.0) * (1.0 + sin(x * 0.17 + 2.0)) + 5.0 * smoothstep(meio - 2.5, meio + 4.0, absf(x))
func teto(x: float, z: float) -> float: return 0.22 * sin(x * 0.31 + z * 0.3) + 0.12 * sin(x * 0.83 - z * 0.5) - 7.0 * smoothstep(meio - 1.5, meio + 4.0, absf(x)) - 0.10 * maxf(-z - 4.0, 0.0) * (0.5 + 0.5 * sin(x * 0.23))

# ---------------------------------------------------------------- o que a missão põe aqui
func _centro() -> float: return (dono.a0 + dono.b0) * 0.5
func onde(x: float, y: float) -> Vector2: return Vector2((x - _centro()) / (dono.b0 - 1.6 - _centro()) * boca, y * fundo / dono.fundo)
func no(p: Vector2) -> Vector3: return global_position + Vector3(p.x, -p.y, 0)
func onde_ele() -> Vector2: return _p
func piso(x: float) -> float: return -chao(x, 0.0) - 0.95

func _enche(itens: Array, ja: Dictionary) -> void:
	for i in itens.size():
		var q: Array = itens[i]; var k: String = q[0]; if ja.has(i) or k in ["coral", "pedra"]: continue
		var c := {"que": k, "i": i, "vale": true}; var n: Node3D
		if k == "corrente":
			var a := onde(q[1], q[3]); var b := onde(q[2], q[4]); c.merge({"a": a, "b": b, "v": Vector2(q[5], q[6])}); var m := MeshInstance3D.new(); var g := QuadMesh.new(); g.size = Vector2(b.x - a.x, b.y - a.y); m.mesh = g; var mt := ShaderMaterial.new(); mt.shader = load(SeaScene.PASTA + "mar_corrente.gdshader"); mt.set_shader_parameter("rumo", c.v); m.material_override = mt; m.position = Vector3((a.x + b.x) * 0.5, -(a.y + b.y) * 0.5, -0.9); cena.solta(m); c.no = m; _coisas.append(c); continue
		var p := onde(q[1], q[2]); if k == "achado": p.y = piso(p.x) + 0.15
		c.p = p
		match k:
			"concha", "achado": n = _peca_solta("ds_concha", 1.15 if k == "concha" else 1.9); _brilho_em(n, k)
			"tampao": n = _peca_solta("ds_pilar_areia", 1.0); n.scale = Vector3(1.7, 2.2, 1.5); (n as MeshInstance3D).material_override = cena.mat("mar_peca", {"areia": 2.0, "perto": 0.6})
			"ar": n = cena.bolhao(Vector3.ZERO)
			"medusa": _bicho(d.get("troca", {}).get(str(_bichos.size()), "medusa"), p); continue
		if n.get_parent() == null: cena.solta(n)
		n.position = Vector3(p.x, -p.y, -0.5 if k == "tampao" else 0.0); c.no = n; _coisas.append(c)
	for o: Array in d.bolhas: var p := Vector2(o[0], o[1]); var n := cena.bolhao(Vector3(p.x, -p.y, 0)); _coisas.append({"que": "ar", "i": -1, "vale": true, "p": p, "no": n})

func _peca_solta(nome: String, esc: float) -> MeshInstance3D: var n := MeshInstance3D.new(); n.mesh = SeaScene.malha(nome); n.material_override = cena.tinta(Color.WHITE); n.scale = Vector3.ONE * esc; return n
func _brilho_em(n: Node3D, k: String) -> void: var h := SeaScene.quadro(1.5 if k == "concha" else 2.4, Color(0.45, 0.80, 1.0, 0.45) if k == "concha" else Color(1.0, 0.80, 0.35, 0.6)); n.add_child(h); h.position = Vector3(0, 0.15, -0.2); (h.material_override as StandardMaterial3D).billboard_mode = BaseMaterial3D.BILLBOARD_ENABLED

func _bicho(tipo: String, p: Vector2) -> void:
	var e: InkEnemy = {"medusa": SeaJelly, "lamina": SeaBlade, "enguia": SeaEel}[tipo].new(); e.tipo = tipo; e.lugar = self; Game.combate.add_child(e); e.global_position = no(p); e.casa = e.global_position; Game.combate.inimigos.append(e); _bichos.append(e)
	var f: float = Game.missoes.roteiro.get("forca", {}).get("vida", 1.0) if Game.missoes else 1.0; e.vida_max *= f; e.vida *= f

## Cada bicho cuida do seu canto: longe de casa ele desiste e volta, e dois raramente se juntam contra ele.
func no_canto(casa: Vector3) -> bool: return no(_p).distance_to(casa) < 9.5
## Um bicho do mar não sai da água nem encosta nele: `folga` é a distância que guarda (0 = pode passar por cima).
func segura(e: InkEnemy, folga: float, dt: float) -> void:
	var p := e.global_position - global_position; p.x = clampf(p.x, -meio + 2.5, meio - 2.5); p.y = clampf(p.y, chao(p.x, 0.0) + 1.2, -1.8); e.global_position = global_position + p
	var v := e.centro() - no(_p); v.z = 0.0; var l := v.length(); if l < folga and _arranca <= 0.0: e.global_position += (v / l if l > 0.05 else Vector3(Game.jogador.lado, 0, 0)) * minf(folga - l, 7.0 * dt)

func desmonta() -> void:
	pronto = false
	for e in _bichos: if is_instance_valid(e): Game.combate.tira(e); e.queue_free()
	_bichos.clear(); SeaScene.esquece(); var h := Game.hud; if h and _obj_antes != null: h.objetivo(_obj_antes)
	Game.mudou.emit(); queue_free()

# ---------------------------------------------------------------- nadar
func poe(x: float) -> void:
	_p = Vector2(boca * signf(x - _centro()), 1.6); _v = Vector2(0, 6.5); _t = 0.0; _cam = Vector2(_p.x, 1.6); _leva_corpo(0.0); _filma(1.0); pronto = true

func _process(dt: float) -> void:
	if not pronto or Game.menu: return
	var j := Game.jogador; _t += dt; _pausa -= dt; _tonto -= dt; _arranca -= dt; _inv -= dt; ar -= dt / FOLEGO
	var q := Game.direcao() if _tonto <= 0.0 else Vector2.ZERO; if Input.is_action_pressed("pular") and _tonto <= 0.0: q.y = -1.0
	if q.length() > 1.0: q = q.normalized()
	if Input.is_action_just_pressed("esquivar") and _pausa <= 0.0 and _tonto <= 0.0:
		var r := q if q.length() > 0.3 else Vector2(j.lado, 0); j.ag.solta(); _v = r.normalized() * 15.0; _arranca = 0.34; _pausa = 0.60; _fio = false; Sound.toca("esquiva", -2.0, 0.7); Game.combate.fx.respingo(no(_p), Vector3(-r.x, r.y, 0), 3.4, 12, RASO, 0.10, 0.6)
	j.ag.comanda(Input.is_action_just_pressed("atacar") and _tonto <= 0.0, false, Input.is_action_pressed("defender") and _tonto <= 0.0)
	_golpe(); var luta: bool = not j.ag.parada(); var leva := Vector2.ZERO
	for c in _coisas: if c.que == "corrente" and _p.x > c.a.x and _p.x < c.b.x and _p.y > c.a.y and _p.y < c.b.y: leva += c.v
	var quer := q * NADA * (0.55 if luta else 1.0) + leva
	if luta and j.ag == j.arma: quer += _busca()
	_v = _v.move_toward(quer, dt * ((11.0 if _arranca > 0.0 else 24.0) if quer != Vector2.ZERO else 9.0)); if q == Vector2.ZERO and not luta: _v.y -= dt * 0.5
	_p += _v * dt; _parede(); _toca(); if absf(_v.x) > 0.6 and not luta: j.lado = signf(_v.x)
	_leva_corpo(dt); _filma(1.0 - exp(-dt * 4.0)); var e := no(_p); for m in mats: m.set_shader_parameter("ele", e)
	_rastro -= dt * (0.5 + _v.length() * 0.35); if _rastro <= 0.0: _rastro = 0.5; Game.combate.fx.respingo(e + Vector3(-0.5 * j.lado, 0.1, 0.1), Vector3.UP, 1.3, 2, RASO, 0.07, 1.0, 0.3)
	for i in BOLHAS: var b := _bolhas[i]; var u := clampf(ar - i, 0.0, 1.0); var g := _t * 1.1 + TAU * i / BOLHAS; b.visible = u > 0.02; b.global_position = e + Vector3(cos(g) * 1.0, sin(g) * 0.88, 0.3); b.scale = Vector3.ONE * (0.35 + 0.65 * u) * (1.0 + (0.35 * sin(_t * 14.0) if ar < 1.5 else 0.0))
	_tela(dt); tarefas.passa(dt, _p)
	if _t > 6.0 and _t - dt <= 6.0: Game.hud.tira_dica()
	elif _t > 2.4 and _t - dt <= 2.4: Game.hud.dica("atacar", "Pinta o golpe na água")
	if ar <= 0.0: _devolve()
	elif na_boca() and _p.y < 1.25 and _t > 1.0: pronto = false; saiu_por.emit(signf(_p.x), false)

var _batia := false
## O instante em que a arma corta a água: é o que pinta lanternas e solta fitas.
func _golpe() -> void:
	var j := Game.jogador; var b: bool = j.arma.estado == j.arma.GOLPE if j.ag == j.arma else not j.ag.parada()
	if b and not _batia: tarefas.golpe(_p)
	_batia = b

func na_boca() -> bool: return absf(absf(_p.x) - boca) < 1.5
var _seta: MeshInstance3D
var _obj_antes: Variant = null
var _quieto := 0.0
## O que a tela mostra lá embaixo: aonde ir e só os botões que funcionam. As falas passam mais depressa.
func _tela(dt: float) -> void:
	var h := Game.hud; if _obj_antes == null: _obj_antes = h._obj_tx.text if h._obj.visible else ""; h.objetivo("Nade até a saída do outro lado")
	for c: PageCard in h.cartas: if c.visible: c.visible = false; c.fileira.queue_redraw()
	h.voz._resta = minf(h.voz._resta, 3.0); var v := Vector2(boca * dono.quer_sair, 0.6) - _p; var luta := _perto_de_bicho(6.0); _quieto = 0.0 if _v.dot(v) > 0.5 else _quieto + dt
	_seta.visible = not luta and v.length() > 3.0; var u := v.normalized(); var g := 1.9 + 0.12 * sin(_t * 5.0); _seta.position = Vector3(_p.x + u.x * g, -_p.y - u.y * g, 0.5); _seta.rotation.z = atan2(-u.y, u.x); (_seta.material_override as StandardMaterial3D).albedo_color = Color(0.55, 0.85, 1.0, 0.6 if _quieto < 3.0 else 0.6 + 0.4 * sin(_t * 6.0))
func _perto_de_bicho(r: float) -> bool: return _bichos.any(func(e: Variant) -> bool: return is_instance_valid(e) and e.vivo() and e.global_position.distance_to(no(_p)) < r)

## Com a arma na mão, a água o puxa um pouco para perto do alvo, na altura certa também.
func _busca() -> Vector2:
	var j := Game.jogador; var a := Game.combate.alvo_de(j.global_position, j.lado, 5.0); if a == null or _arranca > 0.0: return Vector2.ZERO
	var d := a.centro() - no(_p); var v := Vector2(d.x, -d.y); return v.normalized() * clampf((v.length() - a.raio - 1.1) * 4.0, 0.0, 6.0)

func _parede() -> void:
	if absf(_p.x) > meio - 2.4: _p.x = (meio - 2.4) * signf(_p.x); _v.x *= -0.2
	var cima := 0.9 if na_boca() else 1.7; if _p.y < cima: _p.y = cima; _v.y = maxf(_v.y, 0.0)
	var baixo := piso(_p.x); if _p.y > baixo: _p.y = baixo; _v.y = minf(_v.y, 0.0)

func _leva_corpo(dt: float) -> void:
	var j := Game.jogador; j.global_position = no(_p) - Vector3(0, 0.85, 0); var c: Node3D = j.corpo; var luta: bool = dt > 0.0 and not j.ag.parada()
	var giro := clampf(atan2(-_v.y, absf(_v.x) + 0.6), -1.25, 1.25) * clampf(_v.length() / 3.0, 0.0, 1.0) * (0.25 if luta else 1.0); _giro = lerp_angle(_giro, giro, 1.0 - exp(-dt * 9.0)); _yaw = lerp_angle(_yaw, (PI * 0.5 if not luta else 0.95) * j.lado, 1.0 - exp(-dt * 11.0))
	var ba := Basis(Vector3.BACK, _giro * j.lado) * Basis(Vector3.UP, _yaw); c.transform = Transform3D(ba, Vector3(0, 0.85, 0) - ba * Vector3(0, 0.85, 0)); j.velocity = Vector3.ZERO; _halo.position = Vector3(_p.x, -_p.y, -1.0)

## A câmera é só dele aqui: vai um pouco à frente e nunca passa do teto nem do fundo.
func _filma(k: float) -> void:
	_olha = _olha.lerp(Vector2(Game.jogador.lado * 1.7, 0) + _v * 0.13, k * 0.5); var asp := get_viewport().get_visible_rect().size; var d := LENTE * clampf(1.9 / maxf(asp.x / maxf(asp.y, 1.0), 0.5), 1.0, 1.8); var h := d * 0.3057
	var fala := Game.hud.voz != null and Game.hud.voz.ocupada(); _cam = _cam.lerp(_p + _olha - Vector2(0, 1.0 if fala else 0.0), k)
	if fala and _cam.y > _p.y - 0.7: _cam.y = lerpf(_cam.y, _p.y - 0.7, minf(k * 4.0, 1.0))      # enquanto alguém fala, ele fica abaixo da faixa do texto
	_cam.x = clampf(_cam.x, -meio + h * 1.6, meio - h * 1.6); _cam.y = clampf(_cam.y, h - 2.4, fundo - h + 1.6); var o := no(_cam)
	var r := Game.cam; r.quer_cena = true; r._cena = 1.0; r._cena_t = Transform3D(Basis(), o + Vector3(0, 0, d)); r._cena_fov = CameraRig.FOV; r._cena_foco = d

# ---------------------------------------------------------------- encontros
func _toca() -> void:
	var fx := Game.combate.fx
	for c in _coisas:
		if c.get("volta", INF) < _t: c.vale = true; c.volta = INF; c.no.visible = true
		if not c.vale or c.que == "corrente": continue
		var n: Node3D = c.no; var p: Vector2 = c.p; var l := _p.distance_to(p); if c.que in ["concha", "achado"]: n.rotation.y = _t * 1.2; n.position.y = -p.y + 0.12 * sin(_t * 2.0 + p.x)
		match c.que:
			"concha": if l < 1.25: c.vale = false; n.queue_free(); dono.tem[c.i] = true; dono.conchas += 1; ar = minf(ar + 1.0, BOLHAS); Sound.toca("concha", -2.0, 1.0 + 0.08 * dono.conchas); fx.clarao(no(p), 2.0, 0.4, 0.9, 1.0); Game.jogador.tinta.soma(20.0); dono.pegou.emit(dono.conchas)
			"achado": if l < 1.5: c.vale = false; n.queue_free(); dono.tem[c.i] = true; Sound.toca("premio"); fx.clarao(no(p), 3.0, 0.6, 1.1, 1.3); dono.pegou.emit(-1)
			"ar": if l < 1.25 and ar < BOLHAS - 0.6: c.vale = false; n.visible = false; ar = float(BOLHAS); Sound.toca("pingo_alto", 0.0, 0.8); fx.respingo(no(p), Vector3.UP, 2.6, 14, RASO, 0.10, 0.8); c.volta = _t + 9.0
			"tampao":
				if absf(_p.x - p.x) < 1.75 and absf(_p.y - p.y) < 4.3:
					if _arranca > 0.0: c.vale = false; n.queue_free(); dono.tem[c.i] = true; Sound.toca("quebra_vaso", 0.0, 0.7); Game.cam.treme(0.35); for k in 3: fx.respingo(no(p + Vector2(0, 2.4 * (k - 1))), Vector3(signf(_v.x), 0.4, 0), 5.0, 14, [Color("c99a5e"), Color("f0d6a4"), Color("8a6a58")], 0.2, 0.9)
					else: _p.x = p.x + 1.75 * signf(_p.x - p.x); _v.x *= -0.3

## Um golpe do mar chega nele. A arrancada passa por dentro; a arma girando defende, e na hora certa deixa a medusa tonta.
func fere(dano: float, de: Vector3) -> void:
	var j := Game.jogador; if not pronto or _inv > 0.0: return
	if _arranca > 0.0:
		if not _fio: _fio = true; j._por_um_fio(de)
		return
	var f: Dictionary = Game.missoes.roteiro.get("forca", {}) if Game.missoes else {}; dano *= float(f.get("dano", 1.0)); var fx := Game.combate.fx
	if j.arma.guardando():
		if j.arma.t < 0.24:
			j.tinta.soma(12.0); j.soma_brilho(16.0); Game.congela(0.11); fx.clarao(j.arma.global_position, 2.8, 0.3, 1.5, 1.6); Sound.toca("aparada")
			for e in _bichos: if is_instance_valid(e) and e.vivo() and e.centro().distance_to(de) < 2.2: e.derruba()
		else: fx.clarao(j.arma.global_position, 1.5, 0.18); Sound.toca("bloqueio"); j.tinta.soma(-6.0)
		return
	var d := no(_p) - de; var v := Vector2(d.x, -d.y); _v = (v.normalized() if v.length() > 0.1 else Vector2(-j.lado, 0)) * 9.0; _tonto = 0.45; _inv = 1.1; ar -= 0.5; j.ag.solta(); j._pisca = 0.9; j.corpo.rosto("grito"); get_tree().create_timer(0.6, false).timeout.connect(func() -> void: j.corpo.rosto("normal"))
	Game.combate.traco.quebra(); Game.congela(0.08); Game.cam.treme(0.55); fx.respingo(no(_p), Vector3(signf(_v.x), 0.6, 0.3), 5.0, 18, InkFx.SOMBRA, 0.13); Sound.toca("dano")
	if dano >= j.vida - 1.0: j.vida = 1.0; Game.mudou.emit(); _devolve()                       # aqui ninguém cai: a areia o leva para cima
	else: j._perde(dano)

func _devolve() -> void:
	if not pronto: return
	pronto = false; Sound.toca("puxa_ar"); var j := Game.jogador; j.ag.solta(); j.vida = maxf(j.vida, Game.dados.vida_max * 0.35); Game.mudou.emit()
	var s := -1.0 if _p.x < 0.0 else 1.0; var de := no(_p) - Vector3(0, 0.85, 0); var tw := create_tween().set_trans(Tween.TRANS_SINE); tw.tween_method(func(u: float) -> void: j.global_position = de + Vector3(0, 2.5 * u, 0), 0.0, 1.0, 0.6); await tw.finished
	saiu_por.emit(s, true)

# ---------------------------------------------------------------- para o robô: para onde nadar agora
func rumo(quer_sair: float) -> Vector2:
	if not pronto: return Vector2.ZERO
	var alvo := Vector2(boca * quer_sair, 0.0); var perto := INF
	for e in _bichos: if is_instance_valid(e) and e.vivo(): var q := Vector2(e.global_position.x - global_position.x, global_position.y - e.global_position.y); if q.distance_to(_p) < 6.0: return Vector2(0, 1 if _p.y < fundo * 0.5 else -1) if e.estado == "mira" else (q - _p).normalized() * (-1.0 if e.estado in ["aviso", "cerca"] and q.distance_to(_p) < 2.8 else 1.0 if e.estado not in ["aviso", "cerca"] else 0.0)
	for c in _coisas: if c.vale and c.que in ["concha", "achado"] and absf(c.p.x - _p.x) < perto and (c.p.x - _p.x) * quer_sair > -5.0: perto = absf(c.p.x - _p.x); alvo = c.p
	var tf := tarefas.alvo(_p, quer_sair); if tf != Vector2.INF and absf(tf.x - _p.x) < perto: alvo = tf
	if ar < 2.0: for c in _coisas: if c.vale and c.que == "ar" and absf(c.p.x - _p.x) < 12.0: alvo = c.p
	if absf(alvo.x - _p.x) > 1.2: alvo.y = maxf(alvo.y, 4.0)
	return (alvo - _p).normalized()
func pede_arrancada() -> bool: return _coisas.any(func(c: Dictionary) -> bool: return c.vale and c.que == "tampao" and absf(c.p.x - _p.x) < 3.2 and absf(c.p.y - _p.y) < 4.6)
func pede_golpe() -> bool: return tarefas.pede_golpe(_p) or _bichos.any(func(e: Variant) -> bool: return is_instance_valid(e) and e.vivo() and e.global_position.distance_to(no(_p)) < 3.4)
