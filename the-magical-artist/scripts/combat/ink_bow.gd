extends Node3D
## O Arco Ilustrado: flutua na frente dele, movido pela mente. Segurar atacar puxa a corda e mira sozinho no mais perto; soltar dispara a flecha-traço.
## Tem a mesma cara do MindWeapon para o PlayerController (parada, freio, trava_lado, avanco, mira_yaw, solta, comanda). Defender continua com a arma dele.

const FORMAS := preload("res://scripts/vfx/page_shapes.gd")
const CHEIO := 0.70                            # segundos até a corda esticar toda
const MIN := 0.12                              # um toque rápido ainda puxa isto antes de soltar
const ALCANCE := 13.0
const GRUPO := "alvo_de_flecha"
var dono: PlayerController
var ativo := false
var dobro := false                             # a Cópia: sai uma segunda flecha, roxa e dourada
var dano := 14.0
var puxando := false
var avanco := Vector3.ZERO
var mira_yaw: Variant = null
var mats: Array[ShaderMaterial] = []
var alvo: Node3D
var tiros := 0
var _seg := 0.0
var _solte := false
var _pausa := 0.0
var _encheu := false
var _dir := Vector3.RIGHT
var _p := Vector3.INF
var _coice := 0.0
var _no: MeshInstance3D
var _seta: MeshInstance3D
var _cordas: Array[MeshInstance3D] = []
var _linha: MeshInstance3D
var _t := 0.0

func _ready() -> void:
	top_level = true; visible = false; _no = FORMAS.peca("arco", mats, 2.2); add_child(_no); _seta = FORMAS.peca("flecha", mats, 1.6); add_child(_seta); var fio := BoxMesh.new(); fio.size = Vector3.ONE; var m := StandardMaterial3D.new(); m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; m.cull_mode = BaseMaterial3D.CULL_DISABLED; m.albedo_color = Color("9fe6ff")
	for i in 2: var c := MeshInstance3D.new(); c.mesh = fio; c.material_override = m; c.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; add_child(c); _cordas.append(c)
	var lm := WorldLevel.shader("clarao"); lm.set_shader_parameter("cor", Color(0.35, 0.75, 1.0)); lm.set_shader_parameter("raios", 0.0); _linha = MeshInstance3D.new(); _linha.mesh = QuadMesh.new(); _linha.material_override = lm; _linha.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; _linha.visible = false; add_child(_linha)

func pega(dano_: float) -> void: dano = dano_; ativo = true; visible = true; _p = Vector3.INF; _pausa = 0.15; _larga(); Sound.toca("corda", -4.0, 1.3)
func guarda() -> void: ativo = false; dobro = false; if puxando: solta()

func parada() -> bool: return not puxando
func guardando() -> bool: return false
func trava_lado() -> bool: return puxando
func freio() -> float: return 0.55 if puxando and dono.is_on_floor() else 1.0
func reinicia() -> void: _p = Vector3.INF
func solta() -> void: _larga(); dono.corpo.solta_gesto()
func carga() -> float: return clampf(_seg / CHEIO, 0.0, 1.0)
func _larga() -> void: puxando = false; _seg = 0.0; _solte = false; _encheu = false; mira_yaw = null; _linha.visible = false

func comanda(apertou: bool, segura: bool, guarda_: bool) -> void:
	if guarda_ and dono.arma.arma:
		if puxando: solta()
		dono.arma.comanda(false, false, true); return
	if not puxando:
		if (apertou or segura) and _pausa <= 0.0: puxando = true; _seg = 0.0; _solte = not segura; _encheu = false; alvo = null; _mira(); Sound.toca("corda", -6.0, 1.0); dono.corpo.gesto("guiar", 0.10, 1.0, dono.lado < 0.0)
	elif not segura: _solte = true

## O melhor alvo para a flecha: um monstro ou, sem nenhum por perto, o que a história pendurou no grupo.
func _acha() -> Node3D:
	var e := Game.combate.alvo_de(dono.global_position, dono.lado, ALCANCE); if e: return e
	var melhor: Node3D = null; var nota := ALCANCE + 2.0
	for n: Node3D in get_tree().get_nodes_in_group(GRUPO):
		if not n.is_visible_in_tree() or n is NightLamp and (n as NightLamp).estado == "acesa": continue      # lampião aceso não puxa mais a mira: o de trás roubava a flecha do próximo
		var d := n.global_position - dono.centro(); var l := d.length() * (1.0 if d.x * dono.lado > -0.2 else 1.8); if l < nota: nota = l; melhor = n
	return melhor

func _ponto(n: Node3D) -> Vector3: return (n as InkEnemy).centro() if n is InkEnemy else n.global_position

func _mira() -> void:
	if not is_instance_valid(alvo) or not alvo.is_inside_tree() or alvo is InkEnemy and not (alvo as InkEnemy).vivo(): alvo = _acha()
	var de := dono.global_position + Vector3(0, 1.22, 0.2); var d := _ponto(alvo) - de if alvo else Vector3(dono.lado, 0, 0)
	if alvo and absf(d.x) > 0.15: dono.lado = signf(d.x)
	_dir = d.normalized() if d.length() > 0.1 else Vector3(dono.lado, 0, 0); mira_yaw = clampf(absf(atan2(_dir.x, _dir.z)), deg_to_rad(40), deg_to_rad(125)) * dono.lado * 0.85

func _dispara() -> void:
	var k := carga(); var f := lerpf(0.55, 1.5, k * k * (3.0 - 2.0 * k)) * dano / 14.0; _mira(); var de := global_position + _dir * 0.35; var ate := _ponto(alvo) if alvo else de + _dir * 10.0; tiros += 1
	Game.combate.flecha(de, ate, f); if dobro: var y := _dir.cross(Vector3(0, 0, 1)).normalized() * dono.lado; Game.combate.flecha(de - y * 0.25, ate - y * 0.35, f * 0.5).roxa()
	_coice = 1.0; _pausa = 0.16; _larga(); Game.cam.treme(0.06 + 0.14 * k); dono.corpo.gesto("comandar_golpe", 0.05, 1.9, dono.lado < 0.0)
	get_tree().create_timer(0.26, false).timeout.connect(func() -> void: if not puxando and not Game.cena and dono.estado == PlayerController.LIVRE and dono.corpo.mix.cima.nome.begins_with("comandar_golpe"): dono.corpo.solta_gesto())

func _process(dt: float) -> void:
	if not visible: return
	_t += dt; _pausa -= dt; _coice = maxf(_coice - dt * 6.0, 0.0); if Game.cena and puxando: _larga()
	if puxando:
		_seg += dt; _mira(); if _seg >= CHEIO and not _encheu: _encheu = true; Sound.toca("mira", -8.0, 1.25); Game.combate.fx.clarao(global_position + _dir * 0.5, 1.6, 0.2, 1.0, 1.0)
		if _solte and _seg >= MIN: _dispara()
	var k := carga() if puxando else 0.0; var l := dono.lado; var vai := dono.global_position + (Vector3(0, 1.22, 0.30) + _dir * 0.78 if puxando else Vector3(0.62 * l, 1.18 + 0.05 * sin(_t * 2.4), 0.34)) - _dir * 0.16 * _coice
	var w := 1.0 - exp(-dt * 18.0); _p = vai if not _p.is_finite() or _p.distance_to(vai) > 4.0 else _p.lerp(vai, w); var frente := _dir if puxando or _coice > 0.0 else Vector3(l, 0.18, 0).normalized(); var x := global_basis.x.normalized(); x = x.lerp(frente, w).normalized() if x.dot(frente) > -0.9 else frente
	var z := Vector3(0, 0, 1); z = (z - x * z.dot(x)).normalized() if absf(x.z) < 0.98 else Vector3.RIGHT; global_transform = Transform3D(Basis(x, z.cross(x), z), _p)
	_no.scale = Vector3(1.0 + 0.9 * k, 1.0 - 0.10 * k, 1.0); var nx := -0.03 - 0.46 * k + 0.07 * _coice * sin(_t * 90.0); var ty := 0.95 * _no.scale.y
	for i in 2: var a := Vector3(-0.03 * _no.scale.x, ty * (1.0 if i == 0 else -1.0), 0); var d := Vector3(nx, 0, 0) - a; _cordas[i].transform = Transform3D(Basis(Quaternion(Vector3.UP, d.normalized())) * Basis.from_scale(Vector3(0.016, d.length(), 0.016)) if i == 1 else Basis(Quaternion(Vector3.DOWN, d.normalized())) * Basis.from_scale(Vector3(0.016, d.length(), 0.016)), a + d / 2.0)
	_seta.visible = puxando; _seta.position = Vector3(nx + 0.46, 0, 0.02); for m in mats: InkMaterials.ajusta(m, "energia", 1.3 + 2.4 * k)
	_linha.visible = puxando and k > 0.15 and is_instance_valid(alvo); if _linha.visible: _linha.global_transform = Transform3D(Basis.from_scale(Vector3.ONE * (1.3 - 0.55 * k + 0.08 * sin(_t * 12.0))), _ponto(alvo) + Vector3(0, 0, 0.5)); _linha.material_override.set_shader_parameter("forca", 0.55 * k)
