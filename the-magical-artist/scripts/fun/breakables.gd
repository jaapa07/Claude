class_name Breakables
extends Node3D
## Vasos, barris e caixotes que quebram de verdade: a peça se parte nos próprios cacos, solta gotas de cor e, às vezes, uma dourada.
## Os lugares ficam em data/brindes/<mundo>.json; os vasos do cenário que estão ao alcance também entram. O que quebrou continua quebrado.

signal quebrou(peca: String)
const TIPOS := {
	"vaso": {"r": 0.30, "alto": 0.50, "som": "quebra_vaso", "cacos": 8, "gotas": 2, "po": [Color("6b3a24"), Color("e9a06a")]},
	"pote": {"r": 0.36, "alto": 1.40, "som": "quebra_vaso", "cacos": 10, "gotas": 3, "firme": true, "po": [Color("3a2a30"), Color("d8b48c")]},
	"barril": {"r": 0.38, "alto": 1.02, "som": "quebra_madeira", "cacos": 9, "gotas": 3, "firme": true, "po": [Color("4a2812"), Color("d19a5b")]},
	"caixote": {"r": 0.43, "alto": 0.88, "som": "quebra_madeira", "cacos": 10, "gotas": 3, "firme": true, "po": [Color("4a2812"), Color("e0b070")]},
}
const DURA := 1.15                              # segundos que um caco fica em cena
const FUNDO := Vector3(1.0, 1.0, 0.42)          # em profundidade o golpe é generoso: a câmera é de lado, ninguém mede isso a olho
var v: Dictionary = Game.ajuste.potes
var lista: Array[Dictionary] = []
var _voando: Array[Dictionary] = []
static var _moldes := {}

## Cada item: [peça, x, z, giro, escala, altura do chão, grupo]. Quem é de um grupo só quebra depois que a história pede (passo "quebra").
func poe(itens: Array, nivel: WorldLevel) -> void:
	for k in itens.size():
		var q: Array = itens[k]; var no := WorldKit.peca(q[0], k); add_child(no); var y: float = q[5] if q.size() > 5 else 0.0
		no.position = Vector3(q[1], nivel.altura(q[1]) + y, q[2]); no.rotation_degrees.y = q[3]; no.scale = Vector3.ONE * float(q[4]); no.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON; no.visibility_range_end = 46.0; _guarda("b%d" % k, q[0], no, float(q[4]), true, q[6] if q.size() > 6 else "")
	for tipo: String in TIPOS:                                                               # os que já enfeitam o caminho
		for no: MeshInstance3D in nivel.pecas.get(tipo, []):
			if no.position.z > -4.4 and no.position.z < 2.9: _guarda("c%s%d" % [tipo, roundi(no.position.x * 10.0)], tipo, no, no.scale.x, false)
	refaz()

func _guarda(id: String, tipo: String, no: MeshInstance3D, esc: float, meu: bool, grupo := "") -> void:
	var f: Dictionary = TIPOS[tipo]; var d := {"id": id, "tipo": tipo, "no": no, "p": no.position, "r": float(f.r) * esc, "alto": float(f.alto) * esc, "vivo": true, "cs": null, "caindo": false, "vy": 0.0, "grupo": grupo, "trava": grupo != "", "golpes": 2 if grupo != "" else 1}
	if meu and f.get("firme", false):
		var c := StaticBody3D.new(); c.collision_layer = 1; c.collision_mask = 0; var cs := CollisionShape3D.new(); var b := CylinderShape3D.new(); b.radius = d.r * 0.92; b.height = d.alto; cs.shape = b; cs.position.y = d.alto / 2.0; c.add_child(cs); add_child(c); c.position = no.position; d.cs = cs
	lista.append(d)

func refaz() -> void:
	for d: Dictionary in lista: d.vivo = d.id not in Game.dados.quebrados; d.caindo = false; d.no.visible = d.vivo; d.no.position = d.p; if d.cs: d.cs.disabled = not d.vivo
	for q: Dictionary in _voando: q.no.queue_free()
	_voando.clear()

## Os que a história guarda: soltos, podem ser quebrados.
func do_grupo(grupo: String) -> Array[Dictionary]: return lista.filter(func(d: Dictionary) -> bool: return d.grupo == grupo and d.vivo)
func destrava(grupo: String) -> void: for d: Dictionary in lista: if d.grupo == grupo: d.trava = false
## A história já passou por aqui: some sem alarde.
func tira(grupo: String) -> void:
	for d: Dictionary in do_grupo(grupo): d.vivo = false; d.no.visible = false; if d.cs: d.cs.disabled = true

func inteiros(de: float, ate: float) -> int: return lista.filter(func(d: Dictionary) -> bool: return d.vivo and d.p.x > de and d.p.x < ate).size()

## O mais perto dele, para a mão achar o alvo.
func perto(p: Vector3, lado: float, alcance: float) -> Dictionary:
	var melhor := {}; var nota := alcance
	for d: Dictionary in lista:
		if not d.vivo or d.trava or absf(d.no.position.x - p.x) > alcance + 1.0: continue
		var q: Vector3 = d.no.position - p; if q.y > 1.6: continue
		q.y = 0.0; var l := q.length() - float(d.r); if q.x * lado < -0.25: l += 1.2
		if l < nota: nota = l; melhor = d
	return melhor

## Um trecho de lâmina, pincel ou garra passou por aqui.
func toca(a: Vector3, b: Vector3, r: float, de: Vector3) -> int:
	var n := 0; var x0 := minf(a.x, b.x) - r - 0.6; var x1 := maxf(a.x, b.x) + r + 0.6
	for d: Dictionary in lista:
		if not d.vivo or d.trava or d.no.position.x < x0 or d.no.position.x > x1: continue
		var p: Vector3 = d.no.position * FUNDO; var q := Geometry3D.get_closest_points_between_segments(a * FUNDO, b * FUNDO, p + Vector3(0, d.r * 0.5, 0), p + Vector3(0, maxf(d.alto - d.r * 0.5, d.r * 0.6), 0))
		if q[0].distance_to(q[1]) < r + float(d.r): quebra(d, de); n += 1
	return n

## Explosões e pancadas de monstro.
func estoura(p: Vector3, r: float) -> int:
	var n := 0
	for d: Dictionary in lista: if d.vivo and not d.trava and absf(d.no.position.x - p.x) < r + 1.0 and (d.no.position + Vector3(0, float(d.alto) * 0.5, 0)).distance_to(p) < r + float(d.r): quebra(d, p, false); n += 1
	return n

func quebra(d: Dictionary, de: Vector3, dele := true) -> void:
	if not d.vivo: return
	d.golpes -= 1; if d.golpes > 0: _racha(d, de); return
	d.vivo = false; var f: Dictionary = TIPOS[d.tipo]; var no: MeshInstance3D = d.no; var p := no.position; var meio := p + Vector3(0, float(d.alto) * 0.5, 0); no.visible = false; if d.cs: d.cs.set_deferred("disabled", true)
	var dir := p - de; dir.y = 0.0; dir = dir.normalized() if dir.length() > 0.05 else Vector3.RIGHT; Game.dados.quebrados.append(d.id); Game.dados.quebras = int(Game.dados.quebras) + 1
	_parte(d, dir); var fx := Game.combate.fx; var cor := Game.missoes == null or p.x < Game.missoes.frente or p.distance_to(Game.jogador.global_position) < Game.jogador.aura
	fx.respingo(meio + Vector3(0, 0, 0.3), dir + Vector3(0, 0.6, 0.2), 4.2, 14, f.po if cor else [Color("8d8690"), Color("f1e6cd")], 0.09, 0.55); fx.respingo(meio, Vector3.UP, 4.6, 14, InkFx.AZUL, 0.10, 0.6); fx.clarao(meio + Vector3(0, 0, 0.35), 1.2, 0.14, 0.9, 1.0); Sound.toca(f.som, -1.0, randf_range(0.9, 1.14))
	if dele: Game.congela(0.035); Game.cam.treme(0.20)
	_brinde(d, meio, dir)
	for o: Dictionary in lista:                                                              # quem estava em cima cai, e quebra ao chegar no chão
		if o.vivo and o.no.position.y > p.y + float(d.alto) * 0.7 and Vector2(o.no.position.x - p.x, o.no.position.z - p.z).length() < float(d.r) + float(o.r) * 0.6: o.caindo = true; o.vy = 1.0; if o.cs: o.cs.set_deferred("disabled", true)
	quebrou.emit(d.tipo)

## Pregado pela história: o primeiro golpe só sacode e levanta o pó de anos.
func _racha(d: Dictionary, de: Vector3) -> void:
	var f: Dictionary = TIPOS[d.tipo]; var no: MeshInstance3D = d.no; var s := signf(no.position.x - de.x); var tw := create_tween(); Sound.toca(f.som, -9.0, 1.45); Game.congela(0.03); Game.cam.treme(0.12)
	Game.combate.fx.respingo(no.position + Vector3(0, float(d.alto) * 0.6, 0.3), Vector3.UP, 2.6, 10, f.po, 0.07, 0.6)
	for k in 4: tw.tween_property(no, "rotation:z", -s * [0.10, -0.06, 0.03, 0.0][k], 0.055)

## Sempre sai alguma coisa: gotas de cor e, uma vez em vinte, a dourada. A primeira dourada chega no máximo no 12º.
func _brinde(d: Dictionary, meio: Vector3, dir: Vector3) -> void:
	var g := Game.combate.gotas; if g == null: return
	var ouro := randf() < float(v.chance) or (int(Game.dados.douradas) == 0 and int(Game.dados.quebras) >= int(v.garantido) and not g.tem_ouro())
	if ouro: g.solta(meio, 1, true, dir * 0.4)
	g.solta(meio, int(TIPOS[d.tipo].gotas), false, dir)

# ---------------------------------------------------------------- cacos
## Divide a malha da peça em pedaços: tábuas inteiras quando ela é feita de tábuas, cacos quando é uma peça só. Cada pedaço ganha o lado de dentro.
static func molde(tipo: String) -> Array:
	if _moldes.has(tipo): return _moldes[tipo]
	var saida: Array = []; _moldes[tipo] = saida; var me := WorldKit.malha(tipo); if me == null or me.get_surface_count() == 0: return saida
	var a := me.surface_get_arrays(0); if a.is_empty() or a[Mesh.ARRAY_VERTEX] == null: return saida
	var vs: PackedVector3Array = a[Mesh.ARRAY_VERTEX]; var ns: PackedVector3Array = a[Mesh.ARRAY_NORMAL]; var uv := PackedVector2Array(); var cs := PackedColorArray(); var ix := PackedInt32Array()
	if a[Mesh.ARRAY_TEX_UV] != null: uv = a[Mesh.ARRAY_TEX_UV]
	if a[Mesh.ARRAY_COLOR] != null: cs = a[Mesh.ARRAY_COLOR]
	if a[Mesh.ARRAY_INDEX] != null: ix = a[Mesh.ARRAY_INDEX]
	else: ix = PackedInt32Array(range(vs.size()))
	var nt := ix.size() / 3; var quer: int = TIPOS[tipo].cacos; if nt < quer: return saida
	var ids := {}; var ch := PackedInt32Array(); var pai := PackedInt32Array()               # une os triângulos que se tocam: cada tábua vira um grupo
	for q in vs:
		var s := Vector3i((q * 400.0).round())
		if not ids.has(s): ids[s] = ids.size(); pai.append(pai.size())
		ch.append(ids[s])
	for t in nt:
		for k in [1, 2]: var r0 := _raiz(pai, ch[ix[t * 3]]); pai[_raiz(pai, ch[ix[t * 3 + k]])] = r0
	var grupo := {}; var dono := PackedInt32Array(); var ct := PackedVector3Array()
	for t in nt:
		var r := _raiz(pai, ch[ix[t * 3]])
		if not grupo.has(r): grupo[r] = grupo.size()
		dono.append(grupo[r]); ct.append((vs[ix[t * 3]] + vs[ix[t * 3 + 1]] + vs[ix[t * 3 + 2]]) / 3.0)
	var tabuas := grupo.size() >= quer; var pts := ct
	if tabuas:
		pts = PackedVector3Array(); pts.resize(grupo.size()); var pes := PackedFloat32Array(); pes.resize(grupo.size())
		for t in nt: pts[dono[t]] += ct[t]; pes[dono[t]] += 1.0
		for i in pts.size(): pts[i] /= pes[i]
	var sem := PackedVector3Array([pts[0]]); var dist := PackedFloat32Array(); dist.resize(pts.size()); dist.fill(INF)       # sementes bem espalhadas
	while sem.size() < quer:
		var longe := 0
		for i in pts.size():
			dist[i] = minf(dist[i], pts[i].distance_squared_to(sem[sem.size() - 1]))
			if dist[i] > dist[longe]: longe = i
		sem.append(pts[longe])
	var de := PackedInt32Array()
	for q in pts:
		var m := 0
		for k in sem.size(): if q.distance_squared_to(sem[k]) < q.distance_squared_to(sem[m]): m = k
		de.append(m)
	for k in sem.size():
		var st := SurfaceTool.new(); st.begin(Mesh.PRIMITIVE_TRIANGLES); var c := Vector3.ZERO; var meus := PackedInt32Array()
		for t in nt: if de[dono[t] if tabuas else t] == k: c += ct[t]; meus.append(t)
		if meus.is_empty(): continue
		for t in meus:
			for lado in ([0] if tabuas else [0, 1]):                                          # a casca de um vaso tem avesso
				for w: int in ([0, 1, 2] if lado == 0 else [0, 2, 1]):
					var i := ix[t * 3 + w]; var co := cs[i] if cs.size() > i else Color(1, 1, 0, 0); if lado == 1: co.r *= 0.35; co.g = 0.0
					st.set_color(co); st.set_uv(uv[i] if uv.size() > i else Vector2.ZERO); st.set_normal(ns[i] if lado == 0 else -ns[i]); st.add_vertex(vs[i] if lado == 0 else vs[i] - ns[i] * 0.03)
		saida.append([st.commit(), c / meus.size()])
	return saida

static func _raiz(pai: PackedInt32Array, x: int) -> int:
	while pai[x] != x: x = pai[x]
	return x

func _parte(d: Dictionary, dir: Vector3) -> void:
	var no: MeshInstance3D = d.no; var mat: Material = no.get_surface_override_material(0); if mat == null and no.mesh and no.mesh.get_surface_count() > 0: mat = no.mesh.surface_get_material(0)
	for m: Array in molde(d.tipo):
		var mi := MeshInstance3D.new(); mi.mesh = m[0]; mi.material_override = mat; mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; add_child(mi); var c: Vector3 = no.transform * (m[1] as Vector3); var fora := c - no.position - Vector3(0, float(d.alto) * 0.35, 0)
		_voando.append({"no": mi, "c": m[1], "p": c, "q": no.quaternion, "e": no.scale.x, "v": fora.normalized() * randf_range(1.6, 3.4) + dir * randf_range(1.2, 3.6) + Vector3(0, randf_range(1.8, 4.6), randf_range(0.0, 0.8)), "eixo": Vector3(randf_range(-1, 1), randf_range(-0.6, 0.6), randf_range(-1, 1)).normalized(), "g": randf_range(6.0, 15.0), "t": randf_range(-0.15, 0.0)}); _coloca(_voando[-1])

func _coloca(q: Dictionary) -> void: var e: float = q.e * (1.0 - smoothstep(DURA * 0.62, DURA, q.t)); q.no.transform = Transform3D(Basis(q.q as Quaternion).scaled(Vector3.ONE * maxf(e, 0.001)), q.p) * Transform3D(Basis.IDENTITY, -(q.c as Vector3))

func _process(dt: float) -> void:
	for i in range(_voando.size() - 1, -1, -1):
		var q: Dictionary = _voando[i]; q.t += dt; q.v.y -= 14.0 * dt; q.p += q.v * dt; q.q = (Quaternion(q.eixo, float(q.g) * dt) * (q.q as Quaternion)).normalized(); var solo := Game.nivel.altura(q.p.x) + 0.06
		if q.p.y < solo and q.v.y < 0.0: q.p.y = solo; q.v = Vector3(q.v.x * 0.55, -q.v.y * 0.32, q.v.z * 0.55); q.g = float(q.g) * 0.55
		if q.t >= DURA: q.no.queue_free(); _voando.remove_at(i)
		else: _coloca(q)
	for d: Dictionary in lista:
		if not d.caindo: continue
		d.vy -= 16.0 * dt; d.no.position.y += d.vy * dt; if d.no.position.y > Game.nivel.altura(d.p.x) + 0.02: continue
		d.no.position.y = Game.nivel.altura(d.p.x); d.caindo = false; quebra(d, Game.jogador.global_position)
