class_name MapWork
extends Node3D
## O que nasce do mapa: ele risca no papel e a ponte, a escada ou a crista aparece na montanha com a forma do traço (capítulo 5).
## Funciona como uma lacuna (PaintGap): vem da lista "lacunas" da fase ou do capítulo, e quem abre o papel é scripts/ui/map_sheet.gd.
## dados: {id, que, de, ate, guia: [[u, desvio]...], gotas: [u...], borroes: [[u, desvio, raio]...], livre: o fim fica onde ele quiser}

signal pronta(id: String)
const QUE := ["travessia", "escada", "crista", "telhado"]
const COL := 0.25                              # uma altura a cada 25 cm
const LADEIRA := {"travessia": 0.72, "escada": 1.0, "crista": 0.74, "telhado": 1.1}      # o quanto a tinta sobe
const PECA := {"travessia": "tabua", "escada": "degrau_serra", "crista": "crista", "telhado": "tabua"}
const VAO := {"travessia": 0.5, "escada": 0.5, "crista": 1.0, "telhado": 0.5}
const CAI := 0.9
var id := ""
var que := "travessia"
var d := {}
var feita := false
var de := 0.0
var ate := 1.0
var ya := 0.0
var yb := 0.0
var hs := PackedFloat32Array()                 # as alturas do traço
var tem := 0.0                                 # até que x já nasceu
var nota := 0.0
var _tinta := MultiMeshInstance3D.new()
var _peca := MultiMeshInstance3D.new()
var _estacas := MultiMeshInstance3D.new()
var _corda: MeshInstance3D
var _n := 0
var _a := PackedFloat32Array()                 # tamanho da peça de tinta, 0 a 1
var _b := PackedFloat32Array()                 # tamanho da peça de verdade
var _c := PackedFloat32Array()                 # há quanto tempo ela cai (-1 = no lugar)
var _quer_b := PackedFloat32Array()            # quando ela vira de verdade
var _t := 0.0
var _corpo: StaticBody3D
var _muro: StaticBody3D
var _trechos := {}                             # coluna -> formas de colisão
var _tocou := -1

func _init(dados: Dictionary) -> void:
	d = dados; id = d.id; que = d.que; de = d.de; ate = de + roundi((float(d.ate) - de) / COL) * COL; name = "mapa_" + id

func _ready() -> void:
	var mundo := get_parent() as WorldLevel; _n = roundi((ate - de) / float(VAO[que])); _mede(mundo)
	for q: Array in [[_tinta, PECA[que], WorldKit.tinta_viva()], [_peca, PECA[que], null], [_estacas, "estaca", null]]:
		var mm := MultiMesh.new(); mm.transform_format = MultiMesh.TRANSFORM_3D; mm.mesh = WorldKit.malha(q[1]); mm.instance_count = _n if q[0] != _estacas else _lista_estacas().size()
		var no: MultiMeshInstance3D = q[0]; no.multimesh = mm; no.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; no.extra_cull_margin = 4.0; if q[2]: no.material_override = q[2]
		add_child(no)
	_a.resize(_n); _b.resize(_n); _c.resize(_n); _quer_b.resize(_n); _c.fill(-1.0); _quer_b.fill(-1.0); _estacas.visible = que == "travessia"; set_process(false)
	for i in _n: _poe(i)
	_mostra_estacas(false); _tinta.visible = false; _peca.visible = false                  # o que ainda não existe não pesa
	if que == "travessia" or que == "crista":                                              # ninguém cai antes de haver chão
		_muro = StaticBody3D.new(); _muro.collision_layer = 1; add_child(_muro); PaintGap._caixa(_muro, Vector3(de + 0.35, ya + 3.5, 0), Vector3(0.3, 9.0, 16.0)); PaintGap._caixa(_muro, Vector3(ate - 0.35, yb + 3.5, 0), Vector3(0.3, 9.0, 16.0))
	for n: String in ["tabua", "pedregulho"]: WorldKit.malha(n)                              # nada se carrega com a pedra já rolando
	for n: String in ["papel_carta.webp", "papel_nota.webp", "selo.png"]: UiKit.tx(n)
	UiKit.icone("pena_grande")
	if d.has("depois_de"): visible = false; if _muro: _muro.process_mode = Node.PROCESS_MODE_DISABLED

## As pontas encostam no chão que houver agora (que pode ser outra coisa riscada).
func _mede(mundo: WorldLevel) -> void:
	ya = mundo.altura(de - 0.04) + float(d.get("sobe_a", 0.0)); yb = mundo.altura(ate + 0.04) + float(d.get("sobe_b", 0.0)); hs.resize(roundi((ate - de) / COL) + 1)
	for i in hs.size(): hs[i] = guia(float(i) / (hs.size() - 1))

func _chao(x: float) -> float: return Game.nivel.terreno(x) if Game.nivel else (get_parent() as WorldLevel).terreno(x)
func _espera(seg: float) -> void: await get_tree().create_timer(seg, false).timeout

## Altura do que foi riscado.
func em(x: float) -> float:
	var u := clampf((x - de) / COL, 0.0, hs.size() - 1.001); var i := int(u); return lerpf(hs[i], hs[i + 1], u - i)
func reta(u: float) -> float: return lerpf(ya, yb, u)
## Um bom caminho, para quem pede ajuda (e para o robô): passa pelas gotas e foge dos borrões.
func guia(u: float) -> float:
	var l: Array = d.get("guia", [[0.5, 0.5]]); var a := [0.0, 0.0]; var h := 0.0
	for q: Array in l + [[1.0, float(d.get("sobe", 0.0)) if d.get("livre", false) else 0.0]]:
		if u <= float(q[0]): return reta(u) + lerpf(a[1], q[1], smoothstep(0.0, 1.0, (u - float(a[0])) / maxf(float(q[0]) - float(a[0]), 0.001)))
		a = q; h = q[1]
	return reta(u) + h

func perto(p: Vector3) -> bool:
	if feita or not visible: return false
	return absf(p.y - Game.nivel.altura(p.x)) < 1.6 and p.x > de - 2.6 and p.x < (ate if que == "escada" else de + 0.9)

# ---------------------------------------------------------------- as peças
func _x(i: int) -> float: return de + (i + 0.5) * float(VAO[que])
func _lista_estacas() -> Array:
	if que != "travessia": return []
	var l := []; var n := maxi(roundi((ate - de) / 2.2), 2); for i in n + 1: for z: float in [-1.42, 1.42]: l.append(Vector2(lerpf(de - 0.15, ate + 0.15, float(i) / n), z))
	return l

func _lugar(i: int, tam: float) -> Transform3D:
	if tam < 0.01: return Transform3D(Basis.from_scale(Vector3.ONE * 0.0001), Vector3(_x(i), ya - 0.3, -1.0))
	var x := _x(i); var y := em(x); var v: float = VAO[que] * 0.5; var g := 0.0 if que in ["escada", "crista"] else atan2(em(x + v) - em(x - v), v * 2.0); if que == "escada": y = em(x + v * 0.4)
	var b := Basis(Vector3.BACK, g); var o := Vector3(x, y, 0.0)
	if que == "crista": o.y -= (1.0 - tam) * 3.4; b = Basis(Vector3.UP, 0.05 * sin(i * 2.4))
	if _c[i] >= 0.0: o.y -= 5.5 * _c[i] * _c[i]; b = b * Basis(Vector3(0.6, 0.1, 0.8).normalized(), _c[i] * (2.0 + i % 3) * (1.0 if i % 2 == 0 else -1.0)); tam *= 1.0 - smoothstep(CAI * 0.6, CAI, _c[i])
	return Transform3D(b.scaled(Vector3.ONE * maxf(tam, 0.0001) if que != "crista" else Vector3.ONE * (0.75 + 0.25 * tam)), o)

func _poe(i: int) -> void: _tinta.multimesh.set_instance_transform(i, _lugar(i, _a[i])); _peca.multimesh.set_instance_transform(i, _lugar(i, _b[i]))

## Só as das pontas ficam de pé antes da ponte: é onde já houve uma.
func _mostra_estacas(todas: bool) -> void:
	var l := _lista_estacas()
	for i in l.size():
		var q: Vector2 = l[i]; var ponta := i < 2 or i >= l.size() - 2; var y := em(clampf(q.x, de, ate)); var torta := Basis(Vector3.BACK, 0.0 if todas else 0.22 * (1.0 if i % 2 == 0 else -0.7)); _estacas.multimesh.set_instance_transform(i, Transform3D(torta if todas or ponta else Basis.from_scale(Vector3.ONE * 0.0001), Vector3(q.x, y, q.y)))

## O papel chama a cada quadro: a tinta já chegou até `x`. O que ficou para trás dele volta a não existir.
func nasce_ate(x: float) -> void: tem = x; _tinta.visible = true; set_process(true)

func _process(dt: float) -> void:
	_t += dt; var mexe := false; var ligeiro := 0
	for i in _n:
		var a := _a[i]; var b := _b[i]
		if _c[i] >= 0.0: if _c[i] < CAI: _c[i] += dt; mexe = true; _poe(i)
		if _c[i] >= 0.0: continue
		if not feita:
			var quer := 1.0 if _x(i) <= tem - 0.1 else 0.0
			if quer > 0.5 and a <= 0.0: ligeiro += 1; if ligeiro > 2: mexe = true; continue
			if quer > 0.5 and a <= 0.0: _chega(i)
			a = minf(a + dt * 7.0, 1.0) if quer > 0.5 else maxf(a - dt * 9.0, 0.0)
		elif _quer_b[i] >= 0.0 and _t >= _quer_b[i]:
			if b <= 0.0: _firma_uma(i)
			b = minf(b + dt * 6.0, 1.0); a = maxf(1.0 - b * 1.6, 0.0)
		elif _quer_b[i] >= 0.0: mexe = true
		if a != _a[i] or b != _b[i] or not feita and a > 0.0: _a[i] = a; _b[i] = b; mexe = true; _tinta.multimesh.set_instance_transform(i, _lugar(i, _pulinho(a))); _peca.multimesh.set_instance_transform(i, _lugar(i, _pulinho(b)))
	if not mexe and feita: set_process(false); _tinta.visible = _a.count(0.0) < _n and _c.count(-1.0) > 0

static func _pulinho(v: float) -> float: return v if v <= 0.0 or v >= 1.0 else v * (1.0 + 0.45 * sin(v * PI))

func _chega(i: int) -> void:
	var p := Vector3(_x(i), em(_x(i)), 0.9); var f := float(i) / _n; Sound.toca("nota", -9.0, 0.75 * PaintGap.ESCALA[int(f * 13.0) % 7] * (2.0 if f > 0.54 else 1.0)); Game.combate.fx.respingo(p, Vector3(0.2, 0.9, 0.5), 2.2, 4 if que != "crista" else 9, InkFx.AZUL, 0.08, 0.6, 0.6)
	if que == "crista": Sound.toca("pouso", -9.0, 0.7); Game.cam.treme(0.10)

func _firma_uma(i: int) -> void:
	if i % 2 == 0: var som := "tampa" if que == "travessia" else "laje"; Sound.toca(som, -13.0, 0.9 + 0.4 * i / _n)

# ---------------------------------------------------------------- riscar
## A história (ou o botão "Pintar") abre o mapa aqui. Devolve quanto das gotas ele pegou, de 0 a 1.
func pinta(rito: PaintRitual) -> float:
	if feita: return 1.0
	var j := Game.jogador; _mede(Game.nivel); await j.vai_para(Vector3(de - 1.0, Game.nivel.altura(de - 1.0), 0.6), 3.4); j.vira(Vector3(ate, ya, 0.9)); var s := MapSheet.pega(); enquadra(1.1); await s.abre(self); nota = await s.risca(rito.sozinho); await firma(s)
	if not s.fica: await s.fecha()
	Game.cam.volta(1.0); return nota

## A montanha em cima, o papel embaixo.
func enquadra(seg := 1.1, folga := 1.34) -> void:
	var tam := Game.hud.area.size; var asp := tam.x / maxf(tam.y, 1.0); var fov := 36.0; var meia := tan(deg_to_rad(fov) * 0.5); var dist := clampf(((ate - de) * folga + 3.0) / (2.0 * meia * asp), 10.0, 30.0); dist = maxf(dist, (absf(yb - ya) + 4.6) / (2.0 * meia * 0.52)); var o := Vector3((de + ate) / 2.0, (ya + yb) / 2.0 + 0.5 - 0.44 * meia * dist, 0); Game.cam.cena(o + Vector3(0, dist * 0.10, dist), o, seg, fov)

## Deixa de ser tinta: vira madeira e pedra, tábua por tábua, com chão para pisar.
func firma(s: MapSheet = null) -> void:
	feita = true; _peca.visible = true; tem = ate + 1.0; _suaviza(); Game.dados.mapa[id] = Array(hs).map(func(v: float) -> int: return roundi(v * 100.0)); _chao_firme(); if de < ate: _poe_no_mundo()
	Sound.toca("completo"); Game.cam.treme(0.25); for i in _n: _a[i] = 1.0; _quer_b[i] = _t + 0.035 * i
	set_process(true); if s: s.comemora()
	_mostra_estacas(true); _faz_corda(); await _espera(0.035 * _n + 0.35); var fx := Game.combate.fx; for x: float in [de, ate]: fx.onda(Vector3(x, em(x) + 0.05, 0.4), 1.7, Color("9fe0ff"), 0.6, 0.12)
	_chama_a_proxima(); pronta.emit(id)

func _poe_no_mundo() -> void: if self not in Game.nivel.feitos: Game.nivel.feitos.append(self)

## Já existia (jogo salvo ou missão adiante).
func ja() -> void:
	if feita and not _sumiu: return
	if _sumiu: _sumiu = false; _c.fill(-1.0); _quer_b.fill(-1.0); if _corpo: _corpo.queue_free(); _trechos.clear()
	var mundo := get_parent() as WorldLevel; _mede(mundo); var l: Array = Game.dados.mapa.get(id, []); if l.size() == hs.size(): for i in l.size(): hs[i] = float(l[i]) / 100.0
	elif d.get("livre", false): yb = hs[hs.size() - 1]
	feita = true; _peca.visible = true; for i in _n: _a[i] = 0.0; _b[i] = 1.0; _poe(i)
	if self not in mundo.feitos: mundo.feitos.append(self)
	_chao_firme(); _mostra_estacas(true); _faz_corda(); _chama_a_proxima()

## A que começa onde esta termina: agora ela tem de onde sair.
func _chama_a_proxima() -> void:
	for g: Node3D in (get_parent() as WorldLevel).lacunas.values():
		if g is MapWork and g.d.get("depois_de", "") == id and not g.feita: g._mede(get_parent()); g.visible = true; if g._muro: g._muro.process_mode = Node.PROCESS_MODE_INHERIT

func _suaviza() -> void:
	for _k in 2:
		var q := hs.duplicate(); for i in range(1, hs.size() - 1): hs[i] = (q[i - 1] + q[i] * 2.0 + q[i + 1]) * 0.25
	for i in _n: _poe(i)

func _chao_firme() -> void:
	if _muro: _muro.queue_free(); _muro = null
	_corpo = StaticBody3D.new(); _corpo.collision_layer = 1; add_child(_corpo); var lz := 1.5 if que == "travessia" else 2.95; var passo := 2; var pontos: Array = [[de - 0.5, ya - 0.02, de, hs[0]]]; var i := 0
	while i < hs.size() - 1: var k := mini(i + passo, hs.size() - 1); pontos.append([de + i * COL, hs[i], de + k * COL, hs[k]]); i = k
	pontos.append([ate, hs[hs.size() - 1], ate + 0.5, hs[hs.size() - 1] - 0.02])
	for q: Array in pontos:
		var s := ConvexPolygonShape3D.new(); var pts := PackedVector3Array(); var baixo := 0.5 if que in ["travessia", "telhado"] else 2.2
		for z: float in [-lz, lz]:
			for e: Array in [[q[0], q[1]], [q[2], q[3]]]: pts.append(Vector3(e[0], e[1], z)); pts.append(Vector3(e[0], maxf(float(e[1]) - baixo, _chao(clampf(e[0], de, ate - 0.05)) - 1.0) if que == "escada" else float(e[1]) - baixo, z))
		s.points = pts; var cs := CollisionShape3D.new(); cs.shape = s; _corpo.add_child(cs); _trechos[(float(q[0]) + float(q[2])) * 0.5] = cs
	if que != "travessia": return
	var b := Vector2(INF, -INF); for v in hs: b.x = minf(b.x, v); b.y = maxf(b.y, v)
	for z: float in [-1.0, 1.0]:
		PaintGap._caixa(_corpo, Vector3((de + ate) / 2.0, (b.x + b.y) / 2.0 + 1.2, z * 1.42), Vector3(ate - de + 0.2, b.y - b.x + 3.6, 0.12))            # a corda segura
		for l: Array in [[de - 0.55, ya, -1.0], [ate + 0.55, hs[hs.size() - 1], 1.0]]: PaintGap._caixa(_corpo, Vector3(l[0], float(l[1]) + 0.9, z * (1.42 + 0.60)), Vector3(1.8, 2.6, 0.12), deg_to_rad(45.0) * float(l[2]) * z)

## A corda é da tinta dele: continua azul para sempre.
func _faz_corda() -> void:
	if que != "travessia": return
	var st := SurfaceTool.new(); st.begin(Mesh.PRIMITIVE_TRIANGLES); var l := _lista_estacas(); var lados := 5; var v := 0
	for z: float in [-1.42, 1.42]:
		var n := (l.size() / 2 - 1) * 5
		for i in n + 1:
			var u := float(i) / n; var x := lerpf(de - 0.15, ate + 0.15, u); var y := em(clampf(x, de, ate)) + 1.02 - 0.16 * absf(sin(u * PI * (l.size() / 2 - 1)))
			for k in lados + 1: var a := TAU * k / lados; var nn := Vector3(0, sin(a), cos(a)); st.set_normal(nn); st.set_uv(Vector2(x * 0.6, float(k) / lados)); st.add_vertex(Vector3(x, y, z) + nn * 0.034)
		for i in n:
			for k in lados: var o := v + i * (lados + 1) + k; for q in [0, lados + 1, 1, 1, lados + 1, lados + 2]: st.add_index(o + q)
		v += (n + 1) * (lados + 1)
	_corda = MeshInstance3D.new(); _corda.mesh = st.commit(); _corda.material_override = WorldKit.tinta_viva(); _corda.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; add_child(_corda)

# ---------------------------------------------------------------- desfazer
## Alguém riscou por cima: entre x0 e x1 não há mais nada.
func apaga(x0: float, x1: float, mostra := true) -> void:
	for i in _n:
		var x := _x(i); if x < x0 or x > x1 or _c[i] >= 0.0: continue
		_c[i] = 0.0 if mostra else CAI; if not mostra: _a[i] = 0.0; _b[i] = 0.0; _poe(i)
		elif i % 2 == 0: Game.combate.fx.respingo(Vector3(x, em(x), 0.6), Vector3.DOWN, 2.0, 6, InkFx.SOMBRA, 0.10, 0.7)
	for x: float in _trechos.keys(): if x >= x0 and x <= x1: (_trechos[x] as Node).queue_free(); _trechos.erase(x)
	if _corda: _corda.visible = false
	var l := _lista_estacas(); for i in l.size(): if l[i].x >= x0 - 0.2 and l[i].x <= x1 + 0.2: _estacas.multimesh.set_instance_transform(i, Transform3D(Basis.from_scale(Vector3.ONE * 0.0001), Vector3(l[i].x, ya, 0)))
	if mostra: Sound.toca("quebra_madeira", -3.0, 0.8); Game.cam.treme(0.35); set_process(true)

## Deixa de existir de uma vez (a outra mão já passou por aqui).
var _sumiu := false
func some() -> void: apaga(de - 1.0, ate + 1.0, false); _sumiu = true; visible = false; Game.nivel.feitos.erase(self); if _corpo: _corpo.queue_free(); _corpo = null

## Não há mais tábua em `x`?
func caiu(x: float) -> bool:
	for i in _n: if absf(_x(i) - x) < 0.3: return _c[i] >= 0.0
	return false

## Como ficou o traço: reta, arco, rede ou cobra.
func jeito() -> String:
	var alto := 0.0; var baixo := 0.0; var viradas := 0; var ant := 0.0; var ult := hs[0]
	for i in hs.size():
		var v := hs[i] - reta(float(i) / (hs.size() - 1)); alto = maxf(alto, v); baixo = minf(baixo, v)
		if i % 3 == 0 and i > 0: var s := hs[i] - reta(float(i) / (hs.size() - 1)) - ult; if absf(s) > 0.10: viradas += int(ant != 0.0 and signf(s) != ant); ant = signf(s)
		if i % 3 == 0: ult = v
	return "cobra" if viradas >= 3 else "rede" if baixo < -0.7 and -baixo > alto else "arco" if alto > 0.95 else "reta"
