class_name Footprints
extends Node
## Rastros na neblina. A pegada aparece fraca no chão; de perto ela se levanta, um traço curto a completa e puxa um fio de tinta até a próxima.
## Três donos, três traços: o lobo é um arco pelos quatro dedos, a gente é uma linha do calcanhar aos dedos, o monstro é uma gota puxada para baixo.
## Aqui moram os passos "pegadas" (um rastro), "trilhas" (escolher entre rastros) e "amarra" (o fio vermelho em uma árvore).

const CORES := {"lobo": [Color("2f7bff"), Color("d6f4ff")], "gente": [Color("ff9a2e"), Color("fff0c4")], "monstro": [Color("8d2fe0"), Color("f0c8ff")]}
const EIXO := {"lobo": 0.0, "gente": 1.0, "monstro": 2.0}
const TAM := {"lobo": 1.0, "gente": 0.80, "monstro": 0.95}
const VERMELHO := [Color("e0202c"), Color("ffd0c4")]
const PERTO := 1.35                            # a que distância a próxima pegada se levanta sozinha
var ordem := 0                                 # notas seguidas: o rastro toca uma escala
var pintadas := 0
var erros := 0                                 # quantas vezes ele seguiu o rastro errado
var riscando := false                          # um traço curto: a tela não vira cena
var _opcoes: Array = []                        # os começos à escolha: {no, t}
var _quis: Dictionary = {}
var _fios: Array[InkTrail] = []
var _marcas: Array[Node3D] = []                # o que já foi pintado fica no chão

var m: MissionManager:
	get: return get_parent()

## Uma pegada no chão. `levanta` de 0 (deitada) a 1 (de pé, virada para quem joga).
class Marca extends Node3D:
	var que := "lobo"
	var dir := Vector3.RIGHT
	var levanta := 0.0: set = _poe
	var feita := false
	var ao_lado := Vector3.ZERO                                                            # para onde ela vai quando fica de pé
	var folha := MeshInstance3D.new()
	var mat := WorldLevel.shader("ui_pegada")
	func _init(q: String, d: Vector3) -> void:
		que = q; dir = d; var qm := QuadMesh.new(); qm.size = Vector2.ONE; folha.mesh = qm; folha.material_override = mat; folha.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; folha.extra_cull_margin = 1.0; add_child(folha)
		for k: Array in [["desenho", UiKit.painel("pegada_" + q)], ["eixo", Footprints.EIXO[q]], ["cor", Footprints.CORES[q][0]], ["luz", Footprints.CORES[q][1]], ["fraca", 0.0]]: mat.set_shader_parameter(k[0], k[1])
		_poe(0.0)
	func _poe(v: float) -> void:
		levanta = v; var u := smoothstep(0.0, 1.0, v); var deita := Basis(Vector3.UP.cross(dir), dir, Vector3.UP).orthonormalized(); deita.x = deita.y.cross(deita.z); var pe := Basis(Vector3.RIGHT, deg_to_rad(-14.0))
		var b := Basis(deita.get_rotation_quaternion().slerp(pe.get_rotation_quaternion(), u)); var t: float = Footprints.TAM[que] * lerpf(1.0, 1.28, u); folha.transform = Transform3D(b.scaled(Vector3.ONE * t), Vector3(ao_lado.x * u, lerpf(0.045, 0.95, u), (0.25 + ao_lado.z) * u))
	func param(n: String, v: Variant) -> void: mat.set_shader_parameter(n, v)
	func anima(n: String, de: float, ate: float, seg: float) -> void: create_tween().tween_method(func(v: float) -> void: param(n, v), de, ate, seg)
	func ergue(v: float, seg := 0.25) -> void: create_tween().tween_property(self, "levanta", v, seg).set_trans(Tween.TRANS_BACK if v > levanta else Tween.TRANS_SINE).set_ease(Tween.EASE_OUT)

static func traco(que: String) -> PackedVector2Array:
	var p: Array = {"lobo": [Vector2(-0.30, -0.06), Vector2(-0.25, 0.06), Vector2(-0.10, 0.20), Vector2(0.10, 0.20), Vector2(0.25, 0.06), Vector2(0.30, -0.06)],
		"gente": [Vector2(0.0, -0.44), Vector2(0.03, -0.26), Vector2(0.0, -0.04), Vector2(-0.01, 0.12), Vector2(0.03, 0.25), Vector2(0.10, 0.34)],
		"monstro": [Vector2(0.05, 0.42), Vector2(-0.05, 0.28), Vector2(0.04, 0.12), Vector2(-0.03, -0.06), Vector2(0.03, -0.24), Vector2(0.02, -0.46)]}[que]
	return liso(p)

## Uma linha redonda pelos pontos.
static func liso(p: Array) -> PackedVector2Array:
	var r := PackedVector2Array()
	for i in p.size() - 1:
		var a: Vector2 = p[maxi(i - 1, 0)]; var b: Vector2 = p[i]; var c: Vector2 = p[i + 1]; var d: Vector2 = p[mini(i + 2, p.size() - 1)]
		for k in 8: r.append(b.cubic_interpolate(c, a, d, k / 8.0))
	r.append(p[p.size() - 1]); return r

# ---------------------------------------------------------------- a mão
## Um traço curto, sem abrir o livro nem parar a conversa. `leva(u)` vai de 0 a 1.
func risca(plano: Node3D, t: PackedVector2Array, cores: Array, leva: Callable, escala := 0.42, camera := true) -> void:
	var j := Game.jogador; var c := j.corpo; var o := plano.global_position; m.recolhe(); m._pintando = true; riscando = true; Game.hud.oferece(""); j.entra_em_cena(); j.vira(o); c.base("pinta_pronto", 0.16); c.alvo_pena = 1.0; c.pincel_meio = o
	if camera: Game.cam.cena(o + Vector3(-j.lado * 0.45, 1.12, 5.0), o + Vector3(-j.lado * 0.45, 0.30, 0), 0.34, 36.0)      # o desenho fica abaixo do meio: em cima moram a fala e o objetivo
	var g := BrushGesture.new(); g.sozinho = Game.auto; g.escala = escala; g.larg = 0.40 * escala; plano.add_child(g); g.position.z = 0.04; g.cores(cores[0], cores[1]); var b := GreatBrush.new(); b.esc = 1.35 * escala; add_child(b); b.surge(c.ponta_da_pena()); g.prepara(t)
	var est := {"fim": false}; g.andou.connect(func(_k: int, u: float) -> void: leva.call(u)); g.fez.connect(func(_k: int, _n: float) -> void: est.fim = true)
	b.alvo = g.ponta; b.normal = plano.global_basis.z.normalized(); await m.get_tree().create_timer(0.10 if Game.auto else 0.24, false).timeout
	Game.aviso.emit("traco:1/1"); m.rito.pincelada.emit(0); m.rito._gesto = g; b.toca = true; g.traca(0); var som := 0.0; var gota := 0.0
	while not est.fim and is_inside_tree():
		await get_tree().process_frame; var dt := get_process_delta_time(); b.alvo = g.ponta; b.normal = plano.global_basis.z.normalized(); c.pincel = g.ponta; c.olhar = g.ponta
		if g.vel > 0.05 * escala: som -= dt; gota -= dt
		if som < 0.0: som = 0.16; Sound.toca("pena", -6.0, randf_range(0.95, 1.15))
		if gota < 0.0: gota = 0.06; Game.combate.fx.respingo(g.ponta, b.normal + Vector3.UP * 0.5, 1.5, 3, cores, 0.045, 0.4, 0.6)
	if not is_inside_tree(): await m.nunca
	b.toca = false; Game.aviso.emit("traco:"); m.rito._gesto = null; g.queue_free(); b.vai_embora(); c.pincel = Vector3.INF; c.alvo_pena = 0.0

func solta_mao(seg := 0.55) -> void: Game.cam.volta(seg); Game.jogador.sai_da_cena(); m._pintando = false; riscando = false

# ---------------------------------------------------------------- um rastro
func _nova(que: String, x: float, z: float, para: Vector3, vista := true) -> Marca:
	var n := Game.nivel; var k := Marca.new(que, para); n.add_child(k); k.position = Vector3(x, n.altura(x), z); k.name = "pegada"; if vista: _aparece(k)
	return k

func _aparece(k: Marca) -> void: k.anima("fraca", 0.0, 0.78, 0.5)

static func _rumo(a: Array, b: Array) -> Vector3: return Vector3(float(b[0]) - float(a[0]), 0, float(b[1]) - float(a[1])).normalized()

## Completa a pegada `k`: brilha, deita outra vez e, se houver outra, o fio corre até ela.
func _completa(k: Marca, prox: Variant) -> void:
	var j := Game.jogador; m._pintando = true; j.entra_em_cena()                          # já nesta hora: um baú aberto enquanto a pegada se levanta corria junto com a história e prendia a fala
	var s := signf(k.global_position.x - j.global_position.x); if absf(k.global_position.x - j.global_position.x) < 0.3: s = j.lado
	k.ao_lado = Vector3(j.global_position.x + s * 1.15 - k.global_position.x, 0, j.global_position.z + 0.15 - k.global_position.z); Game.invocacoes.limpa(); k.ergue(1.0, 0.22); await get_tree().create_timer(0.24, false).timeout; var cor: Array = CORES[k.que]; await risca(k.folha, traco(k.que), cor, func(u: float) -> void: k.param("feito", u * 1.1))
	k.feita = true; pintadas += 1; k.param("feito", 1.3); Sound.toca("nota", -1.0, PaintGap.ESCALA[ordem % 7]); if ordem % 7 == 6: Sound.toca("nota_alta", -6.0)
	ordem += 1; var fx := Game.combate.fx; fx.clarao(k.folha.global_position + Vector3(0, 0, 0.15), 1.7, 0.3, 1.0, 1.3); fx.respingo(k.folha.global_position, Vector3.UP, 3.2, 14, cor, 0.07, 0.6); fx.onda(k.global_position, 2.4, cor[0], 0.6); k.ergue(0.0, 0.3); k.anima("brilho", 1.6, 1.0, 0.8); clareia(k.global_position)
	_marcas.append(k); if _marcas.size() > 26: var velha: Node3D = _marcas.pop_front(); if is_instance_valid(velha): velha.queue_free()
	solta_mao()
	if prox is Marca: await _fio(k.global_position, (prox as Marca).global_position, cor); _aparece(prox)

## A neblina recua onde ele pintou.
func clareia(p: Vector3, r := 3.4) -> void: if m.mundo.has_method("abre_neblina"): m.mundo.call("abre_neblina", p, r)

## O fio de tinta corre rente ao chão até a próxima pegada, e fica lá.
func _fio(a: Vector3, b: Vector3, cor: Array, seg := 0.36) -> void:
	var f := InkTrail.new().estilo("luz"); f._cores(cor[1], cor[0], cor[0], 1.1, 0.5); f.vida = 0.0; f.max_pontos = 40; f.afila = 0.3; Game.nivel.add_child(f); _fios.append(f); var d := a.distance_to(b); var l := (b - a).normalized().cross(Vector3.UP); var n := maxi(int(d / 0.35), 6); Sound.toca("fio", -9.0, 1.1 + 0.05 * (ordem % 7))
	if _fios.size() > 22: var velho: InkTrail = _fios.pop_front(); if is_instance_valid(velho): velho.queue_free()
	for i in n + 1:
		var u := float(i) / n; var p := a.lerp(b, u) + l * sin(u * TAU * 1.5) * 0.16 * sin(PI * u); p.y = Game.nivel.altura(p.x) + 0.10; f.ponto(p, 0.15, 1.0, Vector3(0.0, 0.25, 1.0).normalized())
		if i % 3 == 2 and is_inside_tree(): await get_tree().create_timer(seg * 3.0 / n, false).timeout
	Game.combate.fx.clarao(b + Vector3(0, 0.25, 0.1), 1.2, 0.25, 0.9, 1.0); f.create_tween().tween_callback(f.set_process.bind(false)).set_delay(0.4)      # parado, não gasta nada

## {que, pontos: [[x, z]], falas: {"2": [quem, texto]}}: segue o rastro até o fim.
func pegadas(p: Dictionary) -> void: await _segue(p, null)

func _segue(p: Dictionary, primeira: Variant) -> void:
	var pts: Array = p.pontos; var j := Game.jogador; var marcas: Array[Marca] = []
	for i in pts.size():
		var d := _rumo(pts[maxi(i - 1, 0)] if i == pts.size() - 1 else pts[i], pts[i] if i == pts.size() - 1 else pts[i + 1]) if pts.size() > 1 else Vector3.RIGHT
		marcas.append(primeira if i == 0 and primeira != null else _nova(p.que, pts[i][0], pts[i][1], d, i == 0))
	for i in marcas.size():
		var k := marcas[i]; if not (i == 0 and primeira != null): await _chega(k, 0.0 if i == 0 or not p.get("vento", false) else marcas[i - 1].global_position.distance_to(k.global_position) / 3.4 + 0.9)
		await _completa(k, marcas[i + 1] if i + 1 < marcas.size() else null)
		var f: Array = p.get("falas", {}).get(str(i + 1), []); if not f.is_empty(): Game.hud.voz.fala(f[0], f[1])
	m.alvo_x = INF; m.alvo_z = 0.0
	if p.get("vento", false):
		if _voou == 0: j.brilho = minf(j.brilho + 30.0, 100.0); Sound.toca("sobe", -3.0)
		var r: Array = p.get("inteiro" if _voou == 0 else "voou", []); _voou = 0; if not r.is_empty(): Game.hud.voz.fala(r[0], r[1])

## Com `vento`, a pegada se apaga se ele demorar, e volta um instante depois: perde-se o embalo, nunca o caminho.
var _voou := 0
func _chega(k: Marca, seg := 0.0) -> void:
	var falta := seg; var j := Game.jogador; m.alvo_x = k.global_position.x; m.alvo_z = k.global_position.z
	while is_inside_tree():
		var d := k.global_position - j.global_position; if Vector2(d.x, d.z * 0.75).length() < PERTO and j.livre() and j.is_on_floor() and not m._pintando: k.param("fraca", 0.78); return
		if seg > 0.0:
			falta -= get_physics_process_delta_time(); k.param("fraca", 0.78 * smoothstep(0.0, seg * 0.7, falta) if falta > 0.0 else 0.0)
			if falta < -1.0: falta = seg; _voou += 1; Sound.toca("vento", -8.0, 1.3); _aparece(k)
		await get_tree().physics_frame
	await m.nunca

# ---------------------------------------------------------------- três rastros, um certo
## {certa, quais: [{que, pontos, falas, emboscada: {arena, ondas...}, fim: [falas], volta: [quem, texto]}], dica: [quem, texto]}.
## O começo de cada um se levanta quando ele chega perto: dá para olhar bem antes de escolher. O errado custa uma luta, nunca o caminho.
func trilhas(p: Dictionary) -> void:
	var j := Game.jogador; _opcoes.clear(); _quis = {}
	for t: Dictionary in p.quais: _opcoes.append({"t": t, "no": _nova(t.que, t.pontos[0][0], t.pontos[0][1], _rumo(t.pontos[0], t.pontos[1]))})
	while is_inside_tree():
		_quis = {}; var alvo := _para_o_robo(p)
		while is_inside_tree() and _quis.is_empty():
			m.alvo_x = alvo.no.global_position.x; m.alvo_z = alvo.no.global_position.z; var perto := ao_alcance(j.global_position)
			for o: Dictionary in _opcoes: var quer := 0.62 if o == perto else 0.0; if absf(o.no.levanta - quer) > 0.01: o.no.levanta = move_toward(o.no.levanta, quer, get_physics_process_delta_time() * 3.4)
			await get_tree().physics_frame
		if not is_inside_tree(): await m.nunca
		var t: Dictionary = _quis.t; var q := _quis; _opcoes.erase(q); var certa: bool = t.get("nome", t.que) == p.certa
		if certa: for o: Dictionary in _opcoes: (o.no as Marca).anima("some", 0.0, 1.0, 0.6); (o.no as Marca).ergue(0.0)
		var guarda := _opcoes; _opcoes = []; ordem = 0; await _segue(t, q.no); _opcoes = guarda
		while m._pintando and is_inside_tree(): await get_tree().process_frame                # um baú aberto no meio do rastro termina antes da conversa
		if t.has("fim"): m.entra_cena(); for f: Array in t.fim: await m.diz(f[0], f[1])
		if t.has("fim"): await m.sai_cena(0.6)
		if certa: break
		erros += 1; if t.has("emboscada"): await m._luta(t.emboscada)
		if t.has("volta"): Game.hud.voz.fala(t.volta[0], t.volta[1])
	for o: Dictionary in _opcoes: if is_instance_valid(o.no): (o.no as Node).queue_free()
	_opcoes = []; m.alvo_x = INF; m.alvo_z = 0.0

## O começo de rastro ao alcance da mão (missions_manager oferece "Pintar").
func ao_alcance(p: Vector3) -> Dictionary:
	var r := {}; var d0 := 1.25
	for o: Dictionary in _opcoes: var d: Vector3 = o.no.global_position - p; var d1 := Vector2(d.x, d.z * 0.8).length(); if d1 < d0: d0 = d1; r = o
	return r

func escolhe(o: Dictionary) -> void: _quis = o

## O robô vai na certa; com --erra ele cai em todas as erradas antes, e no passo de uma pessoa erra a primeira vez.
func _para_o_robo(p: Dictionary) -> Dictionary:
	var erra := Game.pedido("erra") or Game.pedido("ritmo") and erros == 0
	for o: Dictionary in _opcoes: if (o.t.get("nome", o.t.que) == p.certa) != erra: return o
	return _opcoes[0]

# ---------------------------------------------------------------- o fio vermelho
## {x, z, alto, raio}: um laço de fio em volta do tronco. Marca o caminho de volta e abre a neblina.
func amarra(p: Dictionary) -> void:
	var n := Game.nivel; var j := Game.jogador; var o := Vector3(p.x, n.altura(p.x) + float(p.get("alto", 1.15)), p.z); var r: float = p.get("raio", 0.34); m.alvo_x = p.x; m.alvo_z = minf(float(p.z) + 1.4, 1.4)
	m.recolhe(); if p.has("voz"): Game.hud.voz.ja(p.voz[0], p.voz[1])
	while is_inside_tree() and not (absf(j.global_position.x - float(p.x)) < 1.5 and j.livre() and j.is_on_floor()): await get_tree().physics_frame
	if not is_inside_tree(): await m.nunca
	m.alvo_x = INF; m.alvo_z = 0.0; var plano := Node3D.new(); n.add_child(plano); plano.global_position = o + Vector3(0, 0, r + 0.12); var t := PackedVector2Array(); for i in 33: var u := i / 32.0; t.append(Vector2(lerpf(-0.62, 0.62, u), -0.10 * sin(PI * u) + 0.05 * sin(TAU * u)))
	var laco := RedThread.new(r); n.add_child(laco); laco.global_position = o; await risca(plano, t, VERMELHO, laco.enrola, 0.5); plano.queue_free(); laco.aperta(); Sound.toca("fio", -2.0, 0.9); Sound.toca("nota", -3.0, 1.5); Game.combate.fx.respingo(o + Vector3(0, 0, r), Vector3.UP, 2.8, 12, VERMELHO, 0.06, 0.6); clareia(Vector3(p.x, n.altura(p.x), 0.0), 5.0); solta_mao()

## Já amarrado (missão recomeçada).
func amarrado(p: Dictionary) -> void:
	var n := m.mundo; var l := RedThread.new(p.get("raio", 0.34)); n.add_child(l); l.global_position = Vector3(p.x, n.altura(p.x) + float(p.get("alto", 1.15)), p.z); l.enrola(1.0); l.aperta(); clareia(Vector3(p.x, n.altura(p.x), 0.0), 5.0)
