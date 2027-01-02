class_name FightScroll
extends Node3D
## Um rolo estendido no chão da luta (capítulo 15, "Em cima do papel"). De tempos em tempos, ou quando apanha no carretel, ele treme e se enrola, e leva junto quem estiver em cima: monstro de papel vira papel, os outros saem tontos.
## O carretel mora em `casa` e corre até `fim`; depois volta pondo o papel no lugar. Quem pula passa por cima.

signal enrolou(e: InkEnemy)
signal levou_ele
signal avisou
const AVISA := 1.15
const AVISA_BATIDO := 0.40
const CORRE := 1.25
const ABRE := 1.3
const FECHADO := 1.0
const ALTO := 0.95                              # acima disto, pulou o carretel
var casa := 0.0
var fim := 0.0
var aberto := 8.5
var estado := "aberto"
var t := 0.0
var k := 0.0                                    # onde está o carretel, da casa (0) ao fim (1)
var acaba := false                              # a luta acabou: enrola e não volta
var _y := 0.0
var _mm := MultiMesh.new()
var _tiras := MultiMeshInstance3D.new()
var _rolo: MeshInstance3D
var _mat: ShaderMaterial
var _n := 1
var _avisa := AVISA
var _dentro: Array = []
var _ja_ele := false
var _brilha := 0.0

func _init(de: float, ate: float, seg := 8.5, atraso := 0.0) -> void: casa = de; fim = ate; aberto = seg; t = -atraso

func _ready() -> void:
	_y = Game.nivel.altura((casa + fim) * 0.5) + 0.035; _n = int(round(absf(fim - casa))); _mm.transform_format = MultiMesh.TRANSFORM_3D; _mm.mesh = WorldKit.malha("bb_tira"); _mm.instance_count = _n; _tiras.multimesh = _mm; _tiras.material_override = WorldKit.material(); _tiras.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; add_child(_tiras)
	var l := absf(fim - casa) / _n; for i in _n: _mm.set_instance_transform(i, Transform3D(Basis.from_scale(Vector3(l, 0.3, 1.0)), Vector3(minf(casa, fim) + i * l, _y, 0)))
	_rolo = WorldKit.peca("bb_carretel"); _mat = WorldKit.material().duplicate(); _mat.set_shader_parameter("sempre", 1.0); _rolo.material_override = _mat; add_child(_rolo); _poe(); Sound.toca("papel", -2.0, 0.7)

func rumo() -> float: return signf(fim - casa)
func rolo_x() -> float: return lerpf(casa, fim, k)
func em_cima(x: float) -> bool: return x > minf(rolo_x(), fim) - 0.1 and x < maxf(rolo_x(), fim) + 0.1

func _physics_process(dt: float) -> void:
	if Game.cena and estado == "aberto": return
	t += dt; var j := Game.jogador
	match estado:
		"aberto":
			if t > 0.6 and j.arma.estado in [MindWeapon.GOLPE, MindWeapon.PESADO] and absf(rolo_x() + 0.3 * rumo() - j.global_position.x) < 1.7 and signf(rolo_x() - j.global_position.x) == j.lado: _treme(AVISA_BATIDO); Sound.toca("impacto", -3.0, 0.8); Game.cam.treme(0.2); Game.combate.fx.respingo(_rolo.global_position + Vector3(0, 0.3, 0.5), Vector3.UP, 3.0, 12, [Color("f7eed6"), Color("e0b070")], 0.10, 0.6)
			elif t > aberto: _treme(AVISA)
		"avisa": if t > _avisa: _vai("corre"); _ja_ele = false; Sound.toca("papel", 0.0, 0.55)
		"corre": k = minf(pow(t / CORRE, 1.25), 1.0); _pega(j); if k >= 1.0: _fecha()
		"fechado":
			if acaba:
				if t > 0.8: queue_free()
				_rolo.scale *= maxf(1.0 - dt * 4.0, 0.0); _mat.set_shader_parameter("lume", 0.0); return
			if t > FECHADO: _vai("abre"); _solta(); Sound.toca("papel", -2.0, 0.75)
		"abre": k = 1.0 - smoothstep(0.0, 1.0, t / ABRE); if t > ABRE: k = 0.0; _vai("aberto")
	_poe()

func _vai(e: String) -> void: estado = e; t = 0.0
func _treme(seg: float) -> void: _avisa = seg; _vai("avisa"); Sound.toca("toldo", -4.0, 1.4); avisou.emit()

## O carretel engole quem ele alcança no chão.
func _pega(j: PlayerController) -> void:
	var x := rolo_x(); var r := rumo(); _limpa()
	for e: InkEnemy in Game.combate.inimigos.duplicate():
		if e in _dentro or not e.vivo() or not e.hostil or e.estado == "nasce" or e.tipo == "olho" or (e.global_position.x - x) * r > 0.7 or (e.global_position.x - x) * r < -1.0 or e.global_position.y - _y > ALTO: continue
		_dentro.append(e); e.visible = false; e.segura = true; e.alvejavel = false; e.vel = Vector3.ZERO; Sound.toca("papel", 0.0, 0.9); Game.combate.fx.respingo(e.centro(), Vector3(r, 0.8, 0.3), 4.0, 14, e.tinta(), 0.13, 0.6); enrolou.emit(e)
	for e: InkEnemy in _dentro: e.global_position.x = x; e.vel = Vector3.ZERO
	var d := (j.global_position.x - x) * r; if d > 0.85 or d < -0.8 or j.global_position.y - _y > ALTO or j.estado == PlayerController.VENCIDO or k >= 1.0: return
	if not _ja_ele: _ja_ele = true; if j.recebe(5.0, Vector3(x - r, _y + 0.5, j.global_position.z)) != "nada": levou_ele.emit()
	j.global_position.x = x + 0.85 * r                                                     # e ele vai junto, empurrado, até a beira

func _fecha() -> void:
	_limpa(); k = 1.0; _vai("fechado"); Game.cam.treme(0.35); Sound.toca("toldo", -2.0, 0.7)
	for e: InkEnemy in _dentro.duplicate():
		if e.tipo == "papel": _dentro.erase(e); e.visible = true; e.alvejavel = true; e.segura = false; e.recebe(99999.0, Vector3(rumo(), 0, 0), 2.0); Game.hud.palavras.diz("virou papel!", Vector3(fim, _y + 1.7, 0.4), Color("ffd873"), 44)
func _limpa() -> void: _dentro = _dentro.filter(func(e: Variant) -> bool: return is_instance_valid(e) and e.vivo())
func _solta() -> void:
	_limpa()
	for e: InkEnemy in _dentro:
		e.visible = true; e.segura = false; e.alvejavel = true; e.global_position.x = fim + 0.9 * rumo(); e.recebe(e.vida_max * 0.45, Vector3(rumo(), 0, 0), 5.0); if e.vivo(): e.derruba(2.0)
	_dentro.clear()
func _exit_tree() -> void: _solta()

func _poe() -> void:
	var feito := int(round(k * _n)); var tr := 0.0 if estado != "avisa" else 0.5 + 0.5 * t / _avisa; var l := absf(fim - casa) / _n; var c := 0
	for i in _n:
		var q := i if rumo() > 0.0 else _n - 1 - i; if i < feito: continue
		_mm.set_instance_transform(c, Transform3D(Basis.from_scale(Vector3(l, 0.3, 1.0)), Vector3(minf(casa, fim) + q * l, _y + 0.05 * sin(t * 46.0 + i * 1.9) * tr + 0.02 * tr, 0))); c += 1
	_mm.visible_instance_count = c; var r := lerpf(0.55, 1.15, sqrt(k)); _rolo.scale = Vector3(r, r, 1.0); _rolo.position = Vector3(rolo_x(), _y + 0.5 * r + 0.04 * absf(sin(t * 40.0)) * tr, 0); _rolo.rotation.z = -rumo() * k * absf(fim - casa) / (0.5 * r)
	_brilha = lerpf(_brilha, 1.0 if estado == "avisa" else 0.35 + 0.25 * sin(Time.get_ticks_msec() * 0.005) if estado == "aberto" else 0.0, 0.15); _mat.set_shader_parameter("lume", _brilha)
