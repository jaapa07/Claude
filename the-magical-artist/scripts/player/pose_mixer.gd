class_name PoseMixer
extends RefCounted
## Mistura os movimentos osso a osso. Toda troca é inercial: a pose de partida vira um desvio
## que some aos poucos, então nada dá tranco, mesmo interrompendo um golpe no meio.
## Dois canais: `base` (corpo inteiro) e `cima` (gestos que podem acontecer enquanto ele corre).

const FPS := 30.0
const V_ANDAR := 1.25
const V_CORRER := 5.0
## Golpes que também existem espelhados (nome + "_e"): atacando para a esquerda, o peito dele continua virado para a câmera.
const ESPELHAR := ["ataque_1", "ataque_2", "ataque_3", "gesto_1", "gesto_2", "gesto_3", "guiar", "escudo"]
static var _guardados := {}

class Canal:
	var nome := ""
	var clip: Dictionary = {}
	var t := 0.0
	var vel := 1.0
	var acabou := false
	var fade_t := 1.0
	var fade_d := 0.15
	var desvio: Array[Quaternion] = []
	var desvio_h := Vector3.ZERO
	var pose: Array[Quaternion] = []
	var quadril := Vector3.ZERO

var skel: Skeleton3D
var clips: Dictionary
var ossos: PackedInt32Array
var base := Canal.new()
var cima := Canal.new()
var peso_cima := 0.0
var alvo_cima := 0.0
var corpo_inteiro := 0.0          # 1 = o gesto também manda nas pernas (parado)
var alvo_corpo := 0.0
var vel_chao := 0.0               # usado quando o canal base está em "loco"
var extra := {}                   # osso -> Quaternion aplicado por cima (mira, olhar, inclinação)
var _masc: PackedFloat32Array
var _i_quadril := -1
var _rest_quadril := Vector3.ZERO
var _fase := 0.0
var _t_parado := 0.0
var _ta: Array[Quaternion] = []
var _tb: Array[Quaternion] = []

func _init(s: Skeleton3D, ap: AnimationPlayer, chave: String) -> void:
	skel = s
	if not _guardados.has(chave): _guardados[chave] = _extrai(ap)
	var g: Dictionary = _guardados[chave]
	clips = g.clips; ossos = g.ossos
	_masc.resize(ossos.size())
	for i in ossos.size():
		var n := skel.get_bone_name(ossos[i]); var m := 1.0
		if n == "hips": _i_quadril = i; m = 0.0; _rest_quadril = skel.get_bone_rest(ossos[i]).origin
		elif n == "spine": m = 0.65
		elif n == "chest": m = 0.92
		elif n.begins_with("leg") or n.begins_with("shin") or n.begins_with("foot") or n.begins_with("toe") or n.begins_with("flap"): m = 0.0
		_masc[i] = m
	for c: Canal in [base, cima]:
		for v: Array[Quaternion] in [c.pose, c.desvio]: v.resize(ossos.size()); v.fill(Quaternion.IDENTITY)
	for v: Array[Quaternion] in [_ta, _tb]: v.resize(ossos.size()); v.fill(Quaternion.IDENTITY)

func _extrai(ap: AnimationPlayer) -> Dictionary:
	var out := {}; var idx := PackedInt32Array(); var ordem := {}
	for nome in ap.get_animation_list():
		var a := ap.get_animation(nome); var n := int(round(a.length * FPS)) + 1; var c := {"dur": a.length, "n": n, "rot": [], "h": PackedVector3Array()}; var rot := {}
		for tr in a.get_track_count():
			var b := skel.find_bone(String(a.track_get_path(tr).get_concatenated_subnames()))
			if b < 0: continue
			if a.track_get_type(tr) == Animation.TYPE_ROTATION_3D:
				var q: Array[Quaternion] = []; q.resize(n)
				for i in n: q[i] = a.rotation_track_interpolate(tr, minf(i / FPS, a.length))
				rot[b] = q
				if not ordem.has(b): ordem[b] = idx.size(); idx.append(b)
			elif a.track_get_type(tr) == Animation.TYPE_POSITION_3D and skel.get_bone_name(b) == "hips":
				var h := PackedVector3Array(); h.resize(n)
				for i in n: h[i] = a.position_track_interpolate(tr, minf(i / FPS, a.length))
				c.h = h
		c.rot = rot; out[String(nome).get_slice("/", String(nome).get_slice_count("/") - 1)] = c
	for nome in out:
		var l: Array = []
		for b in idx:
			if out[nome].rot.has(b): l.append(out[nome].rot[b])
			else: var q: Array[Quaternion] = []; q.resize(out[nome].n); q.fill(Quaternion.IDENTITY); l.append(q)
		out[nome].rot = l; out[nome].ciclo = nome in ["parado", "andar", "correr", "cair", "guiar", "escudo", "comandar", "falar", "ajoelhado", "pinta_pronto"]
	var par := PackedInt32Array()                                   # o mesmo osso do outro lado do corpo
	for i in idx.size():
		var n := skel.get_bone_name(idx[i]); var o := n.replace("_R", "_#").replace("_L", "_R").replace("_#", "_L")
		if n.begins_with("flap_"): o = n.left(-1) + ("L" if n.ends_with("R") else "R")
		var k := idx.find(skel.find_bone(o)); par.append(k if k >= 0 else i)
	for nome: String in ESPELHAR:
		if out.has(nome): out[nome + "_e"] = _espelha(out[nome], par)
	return {"clips": out, "ossos": idx}

func _espelha(c: Dictionary, par: PackedInt32Array) -> Dictionary:
	var l: Array = []; var h: PackedVector3Array = c.h.duplicate()
	for i in par.size():
		var de: Array = c.rot[par[i]]; var q: Array[Quaternion] = []; q.resize(de.size())
		for k in de.size(): var z: Quaternion = de[k]; q[k] = Quaternion(z.x, -z.y, -z.z, z.w)
		l.append(q)
	for k in h.size(): h[k].x = -h[k].x
	return {"dur": c.dur, "n": c.n, "rot": l, "h": h, "ciclo": c.ciclo}

## Movimentos que vêm de um arquivo de dados, e não do modelo. Os de mesmo nome tomam o lugar dos antigos. Uma vez por jogo.
func ensina(d: Dictionary) -> void:
	for n: String in d:
		var c: Dictionary = d[n]; var k: int = c.n; var l: Array = []; var h := PackedVector3Array()
		for b in ossos:
			var q: Array[Quaternion] = []; q.resize(k); q.fill(Quaternion.IDENTITY); var r: Array = c.rot.get(skel.get_bone_name(b), [])
			if not r.is_empty(): for i in k: q[i] = Quaternion(r[i * 4], r[i * 4 + 1], r[i * 4 + 2], r[i * 4 + 3]).normalized()
			l.append(q)
		for v: Array in c.h: h.append(Vector3(v[0], v[1], v[2]))
		clips[n] = {"dur": float(c.dur), "n": k, "rot": l, "h": h, "ciclo": bool(c.ciclo)}
		if c.has("metros"): _marcha(n, float(c.v), float(c.metros), int(c.voltas))

## Dois ossos até um ponto (no espaço do esqueleto). A mão guarda a direção que tinha.
static func alcanca(s: Skeleton3D, ossos: Array, alvo: Vector3, polo: Vector3, peso := 1.0) -> void:
	if peso <= 0.001: return
	var a := s.get_bone_global_pose(ossos[0]).origin; var b := s.get_bone_global_pose(ossos[1]).origin; var h := s.get_bone_global_pose(ossos[2]); var c := h.origin; var l1 := a.distance_to(b); var l2 := b.distance_to(c)
	var m := c.lerp(alvo, peso); var d := clampf(a.distance_to(m), absf(l1 - l2) + 0.01, (l1 + l2) * 0.985); var u := (m - a).normalized(); m = a + u * d; var k := clampf((l1 * l1 + d * d - l2 * l2) / (2.0 * l1 * d), -1.0, 1.0)
	var p := (b - a).normalized().lerp(polo.normalized(), 0.6 * peso); p = (p - u * p.dot(u)).normalized(); var cot := a + u * l1 * k + p * l1 * sqrt(1.0 - k * k)
	_vira(s, ossos[0], b - a, cot - a); b = s.get_bone_global_pose(ossos[1]).origin; c = s.get_bone_global_pose(ossos[2]).origin; _vira(s, ossos[1], c - b, m - b)
	s.set_bone_pose_rotation(ossos[2], (s.get_bone_global_pose(ossos[1]).basis.get_rotation_quaternion().inverse() * h.basis.get_rotation_quaternion()).normalized())

static func _vira(s: Skeleton3D, o: int, de: Vector3, para: Vector3) -> void:
	var q := Quaternion(de.normalized(), para.normalized()); var g := s.get_bone_global_pose(o).basis.get_rotation_quaternion(); var pai := s.get_bone_global_pose(s.get_bone_parent(o)).basis.get_rotation_quaternion(); s.set_bone_pose_rotation(o, (pai.inverse() * q * g).normalized())

## Os ritmos do passo, do mais lento ao mais rápido: [clipe, velocidade, metros por passada, passadas por segundo, quantas passadas o clipe tem].
static var _marchas: Array = [["andar", V_ANDAR, 1.209, 1.034, 1], ["correr", V_CORRER, 3.0, 1.6667, 1]]
var _volta := 0
func _marcha(nome: String, v: float, metros: float, voltas: int) -> void:
	_marchas = _marchas.filter(func(m: Array) -> bool: return m[0] != nome); _marchas.append([nome, v, metros, v / metros, voltas]); _marchas.sort_custom(func(a: Array, b: Array) -> bool: return a[1] < b[1])

## Entre dois ritmos vizinhos: [o de baixo, a mistura]. Metros por passada vezes passadas por segundo dá exatamente a velocidade, e o pé não escorrega.
func _entre(v: float) -> Array:
	var i := 0
	while i < _marchas.size() - 2 and v > float(_marchas[i + 1][1]): i += 1
	var x: Array = _marchas[i]; var y: Array = _marchas[i + 1]; var ds: float = y[2] - x[2]; var dc: float = y[3] - x[3]; var a := ds * dc; var b: float = x[2] * dc + ds * x[3]; var e := maxf(v - float(x[1]), 0.0)
	return [i, clampf(e / b if absf(a) < 0.001 else (-b + sqrt(maxf(b * b + 4.0 * a * e, 0.0))) / (2.0 * a), 0.0, 1.0)]

func _passo(i: int, out: Array[Quaternion]) -> Vector3:
	var m: Array = _marchas[i]; var c: Dictionary = clips[m[0]]; return _um(c, (_fase + _volta % int(m[4])) * float(c.dur) / float(m[4]), out)

func duracao(nome: String) -> float: return clips[nome].dur if clips.has(nome) else 0.0

## Troca o movimento de um canal.
func tocar(c: Canal, nome: String, fade := 0.15, vel := 1.0, ini := 0.0) -> void:
	c.nome = nome; c.clip = clips.get(nome, {}); c.t = ini; c.vel = vel; c.acabou = false; c.fade_t = 0.0; c.fade_d = maxf(fade, 0.001)
	var h := _amostra(c, _ta)
	for i in ossos.size(): c.desvio[i] = (c.pose[i] * _ta[i].inverse()).normalized()
	c.desvio_h = c.quadril - h

func _um(clip: Dictionary, t: float, out: Array[Quaternion]) -> Vector3:
	var f := t * FPS; var n: int = clip.n
	if clip.ciclo: f = fposmod(f, n - 1.0)
	else: f = clampf(f, 0.0, n - 1.0)
	var i := mini(int(f), n - 2); var u := f - i; var rot: Array = clip.rot
	for b in out.size(): var q: Array = rot[b]; out[b] = (q[i] as Quaternion).slerp(q[i + 1], u)
	var h: PackedVector3Array = clip.h
	return h[i].lerp(h[i + 1], u) if h.size() == n else _rest_quadril

func _amostra(c: Canal, out: Array[Quaternion]) -> Vector3:
	if c.nome != "loco": return _um(c.clip, c.t, out)
	var v := vel_chao
	if v < 0.04: return _um(clips.parado, _t_parado, out)
	var k: float; var ha: Vector3; var hb: Vector3; var v0: float = _marchas[0][1]
	if v < v0: k = v / v0; ha = _um(clips.parado, _t_parado, out); hb = _passo(0, _tb)
	else:
		var e := _entre(v); k = e[1]
		if k > 0.995: return _passo(e[0] + 1, out)
		ha = _passo(e[0], out)
		if k < 0.005: return ha
		hb = _passo(e[0] + 1, _tb)
	for i in out.size(): out[i] = out[i].slerp(_tb[i], k)
	return ha.lerp(hb, k)

func _avanca(c: Canal, dt: float) -> void:
	c.t += dt * c.vel; c.fade_t = minf(c.fade_t + dt / c.fade_d, 1.0)
	if c.nome == "loco":
		_t_parado += dt; var v := vel_chao; var cad: float = _marchas[0][3]
		if v > float(_marchas[0][1]): var e := _entre(v); cad = lerpf(_marchas[e[0]][3], _marchas[e[0] + 1][3], e[1]) * maxf(v / float(_marchas[-1][1]), 1.0)
		_fase += cad * dt
		if _fase >= 1.0: _volta = (_volta + int(_fase)) % 12; _fase = fposmod(_fase, 1.0)
	elif not c.clip.is_empty() and not c.clip.ciclo and c.t >= float(c.clip.dur): c.acabou = true
	c.quadril = _amostra(c, _ta)
	var x := c.fade_t; var w := 1.0 - x * x * x * (x * (x * 6.0 - 15.0) + 10.0)
	if w > 0.001:
		for i in ossos.size(): c.pose[i] = Quaternion.IDENTITY.slerp(c.desvio[i], w) * _ta[i]
		c.quadril += c.desvio_h * w
	else:
		for i in ossos.size(): c.pose[i] = _ta[i]

func atualiza(dt: float) -> void:
	_avanca(base, dt)
	peso_cima = move_toward(peso_cima, alvo_cima, dt * (9.0 if alvo_cima > peso_cima else 5.0)); corpo_inteiro = move_toward(corpo_inteiro, alvo_corpo, dt * 7.0)
	var com_gesto := peso_cima > 0.001 and cima.nome != ""
	if cima.nome != "": _avanca(cima, dt)
	var wp := peso_cima * peso_cima * (3.0 - 2.0 * peso_cima)
	for i in ossos.size():
		var q := base.pose[i]
		if com_gesto: q = q.slerp(cima.pose[i], wp * maxf(_masc[i], corpo_inteiro))
		if extra.has(ossos[i]): q = (extra[ossos[i]] as Quaternion) * q
		skel.set_bone_pose_rotation(ossos[i], q)
	if _i_quadril >= 0: skel.set_bone_pose_position(ossos[_i_quadril], base.quadril.lerp(cima.quadril, wp * corpo_inteiro) if com_gesto else base.quadril)
