class_name ColorDrops
extends MultiMeshInstance3D
## Gotas de cor: as do caminho (data/brindes) e as que saltam de vasos, capim e respingos. Um lote só, para o celular.
## Vêm sozinhas quando ele passa perto; apanhadas em seguida, sobem a escala das músicas.

signal pegou(seguidas: int, dourada: bool)
const CORES := [Color("ff4f93"), Color("ffc21a"), Color("17c3b2"), Color("ff7a1f"), Color("86d61f"), Color("a05cff")]
const LUME := Color("d8ff5a")                   # vaga-lume
const OURO := Color("ffd45e")
const SOLTAS := 40                              # quantas podem estar pelo ar ao mesmo tempo
const TAM := 0.36
const IMA := 1.25                               # distância em que uma gota do caminho vem até ele
enum {FORA, PARADA, SOLTA, VEM}
var v: Dictionary = Game.ajuste.gotas
var fixas := 0
var seguidas := 0
var _p := PackedVector3Array()
var _casa := PackedVector3Array()
var _v := PackedVector3Array()
var _est := PackedInt32Array()
var _t := PackedFloat32Array()
var _cor := PackedColorArray()
var _chave := PackedInt32Array()                # grupo * 100 + lugar; -1 nas soltas
var _ouro := PackedByteArray()
var _raras := {}                                # lugar das douradas que ficam no caminho
var _vaga := {}                                # lugar -> a missão em que ele aparece ("" = todas as noites): os vaga-lumes
var _faltam := {}                               # grupo -> quantas ainda estão lá
var _vizinhas := PackedInt32Array()
var _ronda := 0.0
var _agora := 0.0
var _ultima := -9.0

func _init() -> void:
	var mm := MultiMesh.new(); mm.transform_format = MultiMesh.TRANSFORM_3D; mm.use_colors = true; mm.use_custom_data = true; mm.mesh = QuadMesh.new(); multimesh = mm; material_override = UiKit.shader("ui_gota"); cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; custom_aabb = AABB(Vector3(-100, -20, -20), Vector3(900, 60, 40))

## Cada grupo: {id, n, de: [x, y, z], ate: [x, y, z], arco, onda, ouro}. O y é contado do chão; `ouro` faz dele gotas douradas.
func poe(grupos: Array) -> void:
	for g: Dictionary in grupos:
		for k in int(g.n):
			var u := float(k) / maxf(float(g.n) - 1.0, 1.0); var x := lerpf(g.de[0], g.ate[0], u); var y := lerpf(g.de[1], g.ate[1], u) + float(g.get("arco", 0.0)) * 4.0 * u * (1.0 - u); var z := lerpf(g.de[2], g.ate[2], u) + float(g.get("onda", 0.0)) * sin(u * TAU)
			_casa.append(Vector3(x, Game.nivel.altura(x) + y, z)); _chave.append(int(g.id) * 100 + k); _cor.append(OURO if g.get("ouro", false) else CORES[(int(g.id) + k) % CORES.size()]); if g.get("ouro", false): _raras[_casa.size() - 1] = true
			if g.get("vaga", false): _vaga[_casa.size() - 1] = String(g.get("so", "")); _cor[-1] = LUME
	fixas = _casa.size()
	for i in SOLTAS: _casa.append(Vector3.ZERO); _chave.append(-1); _cor.append(CORES[0])
	var n := _casa.size(); _p = _casa.duplicate(); _v.resize(n); _est.resize(n); _t.resize(n); _ouro.resize(n); multimesh.instance_count = n; refaz()

## As que já foram apanhadas neste jogo não voltam.
func refaz() -> void:
	var ja := {}; _faltam.clear(); seguidas = 0
	for q: Variant in Game.dados.gotas: ja[int(q)] = true
	for i in _est.size():
		var tem := i < fixas and not ja.has(_chave[i]); _est[i] = PARADA if tem else FORA; _p[i] = _casa[i]; _ouro[i] = int(_raras.has(i))
		if tem: _faltam[_chave[i] / 100] = int(_faltam.get(_chave[i] / 100, 0)) + 1
		multimesh.set_instance_color(i, _cor[i]); multimesh.set_instance_custom_data(i, Color(randf(), 1.0 if tem else 0.0, float(_ouro[i]), float(_vaga.has(i)))); _move(i)
	_ronda = 0.0

func _move(i: int, tam := 1.0) -> void: multimesh.set_instance_transform(i, Transform3D(Basis.from_scale(Vector3.ONE * (TAM * tam * (1.5 if _ouro[i] else 1.0) if _est[i] != FORA and na_hora(i) else 0.0)), _p[i]))

## Gotas que saltam de algum lugar. Se já houver gente demais no ar, a tinta vai direto para ele.
func solta(p: Vector3, n := 2, dourada := false, dir := Vector3.ZERO, cores: Array = CORES) -> void:
	for i in range(fixas, _est.size()):
		if n <= 0: return
		if _est[i] != FORA: continue
		n -= 1; _est[i] = SOLTA; _t[i] = 0.0; _p[i] = p; _ouro[i] = int(dourada); _cor[i] = OURO if dourada else cores.pick_random(); _v[i] = Vector3(randf_range(-2.0, 2.0), randf_range(4.0, 6.2), randf_range(-1.3, 1.3)) + dir * 1.5
		multimesh.set_instance_color(i, _cor[i]); multimesh.set_instance_custom_data(i, Color(randf(), 0.0, 1.0 if dourada else 0.0, 0.0)); _move(i)
	if n > 0: Game.jogador.tinta.soma(float(v.tinta_solta) * n)

## Vaga-lume só existe de noite, e os que a história guarda só na missão deles.
func na_hora(i: int) -> bool:
	if not _vaga.has(i): return true
	var m := Game.missoes; return m != null and m.noite.ativa and (_vaga[i] == "" or m.atual >= 0 and _vaga[i] == m.lista()[mini(m.atual, m.lista().size() - 1)].id)

## Quantas de um grupo ele já apanhou, e onde está a mais perto que falta.
func apanhadas(grupo: int) -> int: return (Game.dados.gotas as Array).filter(func(q: Variant) -> bool: return int(q) / 100 == grupo).size()
func proxima(grupo: int, x: float) -> float:
	var r := INF
	for i in fixas: if _chave[i] / 100 == grupo and _est[i] == PARADA and (r == INF or absf(_casa[i].x - x) < absf(r - x)): r = _casa[i].x
	return r

func tem_ouro() -> bool:
	for i in range(fixas, _est.size()): if _ouro[i] and _est[i] != FORA: return true
	return false

var _qual := -9
func _process(dt: float) -> void:
	if not _vaga.is_empty() and Game.missoes: var q: int = Game.missoes.atual if Game.missoes.noite.ativa else -1; if q != _qual: _qual = q; for i: int in _vaga: _move(i)
	_agora += dt; var j := Game.jogador; if j == null or dt <= 0.0: return
	var c := j.centro(); var pode := j.estado != PlayerController.VENCIDO; _ronda -= dt
	if _ronda <= 0.0:                          # só confere de perto as que estão por perto
		_ronda = 0.2; _vizinhas.clear()
		for i in fixas: if _est[i] == VEM or _est[i] == PARADA and absf(_casa[i].x - c.x) < 5.0: _vizinhas.append(i)
	for i in _vizinhas: _anda(i, dt, c, pode)
	for i in range(fixas, _est.size()): if _est[i] != FORA: _anda(i, dt, c, pode)

func _anda(i: int, dt: float, c: Vector3, pode: bool) -> void:
	match _est[i]:
		PARADA: if pode and _p[i].distance_to(c) < IMA: _chama(i, c)
		SOLTA:
			_t[i] += dt; var q := _v[i]; q.y -= 15.0 * dt; var p := _p[i] + q * dt; var solo := Game.nivel.altura(p.x) + 0.20
			if p.y < solo and q.y < 0.0: p.y = solo; q = Vector3(q.x * 0.55, -q.y * 0.42, q.z * 0.55)
			p.z = clampf(p.z, -3.2, 2.6); _p[i] = p; _v[i] = q; _move(i, minf(_t[i] * 7.0, 1.0) * (1.0 if _t[i] < 16.0 else maxf(17.0 - _t[i], 0.0)))
			if pode and _t[i] > 0.42 and p.distance_to(c) < (7.0 if _ouro[i] else 4.2): _chama(i, c)
			elif _t[i] > 17.0: _est[i] = FORA; _move(i)
		VEM:
			_t[i] += dt; var d := c - _p[i]; _v[i] = _v[i].lerp(d.normalized() * (9.0 + 26.0 * _t[i]), 1.0 - exp(-dt * 10.0)); _p[i] += _v[i] * dt; _move(i, 1.0 - 0.35 * minf(_t[i] * 2.0, 1.0))
			if d.length() < 0.45 or _t[i] > 1.1: _pega(i)

## Sai do lugar dela com um pulinho para trás e corre até ele.
func _chama(i: int, c: Vector3) -> void:
	if not na_hora(i): return
	_est[i] = VEM; _t[i] = 0.0; _v[i] = (_p[i] - c).normalized() * 2.4 + Vector3(0, 2.0, 0); multimesh.set_instance_custom_data(i, Color(randf(), 0.0, float(_ouro[i]), float(_vaga.has(i))))

func _pega(i: int) -> void:
	var j := Game.jogador; var cor := _cor[i]; var p := _p[i]; _est[i] = FORA; _move(i); seguidas = seguidas + 1 if _agora - _ultima < float(v.seguida) else 0; _ultima = _agora
	if _ouro[i]:
		if i < fixas: Game.dados.gotas.append(_chave[i])
		_dourada(p); return
	var e: Array = v.escala; _nota(float(e[mini(seguidas, e.size() - 1)])); Game.combate.fx.respingo(p, Vector3.UP, 2.6, 7, [cor.darkened(0.45), cor], 0.075, 0.4); j.tinta.soma(float(v.tinta if i < fixas else v.tinta_solta)); pegou.emit(seguidas, false)
	if i >= fixas: return
	Game.dados.gotas.append(_chave[i]); var g := _chave[i] / 100; _faltam[g] = int(_faltam[g]) - 1
	if _faltam[g] <= 0: j.tinta.soma(float(v.tinta_grupo)); Sound.toca("sobe", -8.0, 1.12); Game.combate.fx.clarao(j.centro() + Vector3(0, 0.3, 0.4), 2.0, 0.3, 0.8, 1.4); Game.combate.fx.onda(j.global_position, 1.8, cor, 0.5, 0.14)

func _nota(s: float) -> void: Sound.toca("pingo" if s < 12.0 else "pingo_alto", -4.0, pow(2.0, (s if s < 12.0 else s - 12.0) / 12.0))

func _dourada(p: Vector3) -> void:
	var j := Game.jogador; Game.dados.douradas = int(Game.dados.douradas) + 1; Game.dados.tinta_max = float(Game.dados.tinta_max) + float(v.dourada); j.tinta.maximo = Game.dados.tinta_max; j.tinta.soma(40.0); Sound.toca("cheio"); Sound.toca("pingo_alto", -4.0, 2.0); Game.congela(0.10, 0.12); Game.combate.fx.clarao(p + Vector3(0, 0, 0.4), 3.4, 0.45, 1.3, 1.6); Game.combate.fx.onda(j.global_position, 2.6, OURO, 0.6, 0.16); Game.combate.fx.respingo(p, Vector3.UP, 5.0, 24, [Color("8a4a00"), OURO], 0.11, 0.8)
	Game.aviso.emit("Gota dourada: tinta máxima +%d" % int(v.dourada)); if Game.hud: Game.hud.palavras.diz("+%d" % int(v.dourada), p + Vector3(0, 0.7, 0), OURO, 56, 1.0)
	Game.ensina("dourada"); Game.mudou.emit(); pegou.emit(seguidas, true)
