class_name RagePool
extends Node3D
## Poça da tinta da raiva: arde e fere quem pisa, e não some sozinha. O Sakray a repinta de azul passando a arma, o pincel ou a Lanterna por cima;
## depois de azul ela ajuda: devolve tinta e um pouco de vida a quem fica nela, até secar.

const NO_CHAO := 10                            # mais do que isto pesa: a mais velha seca
const REPINTA := 1.7                           # quanto do azul entra por segundo de pincel em cima
const SECA := 9.0                              # segundos até a poça azul sumir
static var todas: Array[RagePool] = []
var tam := Vector2(2.8, 1.5)                   # ao longo da pincelada, e na largura
var dano := 6.0
var azul := 0.0
var t := 0.0
var _fim := 0.0
var _indo := false                             # já passou da metade: o azul termina sozinho
var _pinga := 0.0
var mat := ShaderMaterial.new()

static func nova(pai: Node, p: Vector3, tam_: Vector2, giro := 0.0, ja_azul := false) -> RagePool:
	var q := RagePool.new(); q.tam = tam_; q.azul = 1.0 if ja_azul else 0.0; pai.add_child(q); q.global_position = Vector3(p.x, Game.nivel.altura(p.x) + 0.03 + 0.002 * (todas.size() % 6), p.z); q.rotation.y = giro; return q

func _ready() -> void:
	todas.append(self); mat.shader = preload("res://assets/creatures/raiva/poca.gdshader"); deita.call_deferred()
	for k: Array in [["semente", randf() * 9.0], ["larga", tam.x / tam.y], ["cresce", 0.0], ["azul", azul]]: mat.set_shader_parameter(k[0], k[1])
	if todas.size() > NO_CHAO: todas[0].seca()

## Só depois de estar no lugar e virada: num declive ela se deita no chão, em vez de ficar meio enterrada.
func deita() -> void: add_child(no_chao(tam * 1.25, global_position, rotation.y, mat))

## Um pano rente ao chão, que sobe e desce com ele.
static func no_chao(tam_: Vector2, p: Vector3, giro: float, m: Material) -> MeshInstance3D:
	var pl := PlaneMesh.new(); pl.size = tam_; var n := MeshInstance3D.new(); n.material_override = m; n.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; n.mesh = pl; var y0 := Game.nivel.altura(p.x); var c := cos(giro); var s := sin(giro); var raio := tam_.length() * 0.5; var plano := true
	for k in 9: if absf(Game.nivel.altura(p.x + raio * (k / 4.0 - 1.0)) - y0) > 0.01: plano = false
	if plano: return n
	pl.subdivide_width = int(tam_.x * 5.0); pl.subdivide_depth = int(tam_.y * 5.0); var a := pl.get_mesh_arrays(); var v: PackedVector3Array = a[Mesh.ARRAY_VERTEX]
	for i in v.size(): v[i].y = clampf(Game.nivel.altura(p.x + v[i].x * c + v[i].z * s) - y0, -1.2, 1.2)
	a[Mesh.ARRAY_VERTEX] = v; var am := ArrayMesh.new(); am.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, a); n.mesh = am; n.extra_cull_margin = 1.0; return n

## A onda que corre pelo chão quando o pincel bate.
static func onda(p: Vector3, raio: float, dur := 0.55, grosso := 0.22) -> void:
	var m := ShaderMaterial.new(); m.shader = preload("res://assets/creatures/raiva/onda.gdshader"); m.set_shader_parameter("grosso", grosso); var n := no_chao(Vector2.ONE * raio * 2.2, p, 0.0, m); Game.combate.fx.add_child(n); n.global_position = Vector3(p.x, Game.nivel.altura(p.x) + 0.05, p.z)
	var tw := n.create_tween(); tw.tween_method(func(u: float) -> void: m.set_shader_parameter("t", u), 0.0, 1.0, dur); tw.tween_callback(n.queue_free)

func _exit_tree() -> void: todas.erase(self)
func _sobe(x: float) -> float: return Game.nivel.altura(x) - Game.nivel.altura(global_position.x)
func arde() -> bool: return azul < 0.5 and _fim == 0.0
func seca() -> void: if _fim == 0.0: _fim = 0.001

## O ponto está em cima dela?
func dentro(p: Vector3, folga := 0.0) -> bool: var q := global_transform.affine_inverse() * p; return absf(p.y - global_position.y - Game.nivel.altura(p.x) + Game.nivel.altura(global_position.x)) < 0.45 + folga and Vector2(q.x / (tam.x * 0.46 + folga), q.z / (tam.y * 0.46 + folga)).length() < 1.0

## Mais um tanto de azul por cima.
func repinta(quanto: float) -> void:
	if azul >= 1.0: return
	azul = minf(azul + quanto, 1.0); mat.set_shader_parameter("azul", azul); if azul > 0.45: _indo = true
	if azul >= 1.0: Game.combate.fx.onda(global_position, tam.x * 0.6, Color("4a90ff"), 0.6, 0.12); Game.combate.fx.respingo(global_position + Vector3(0, 0.1, 0), Vector3.UP, 3.6, 14, InkFx.AZUL, 0.11, 0.6); Sound.toca("refeito", -6.0)

## O que o Sakray tem na mão está passando por cima?
func _pincel_em_cima() -> bool:
	var j := Game.jogador; if j == null: return false
	if j.ag is BrushStrike and (j.ag as BrushStrike).bate: return dentro(j.global_position + Vector3(j.lado * 1.1, _sobe(j.global_position.x + j.lado * 1.1) - _sobe(j.global_position.x) + 0.1, 0), 0.7)
	if j.ag == j.arma and j.arma.arma and j.arma.estado in [MindWeapon.GOLPE, MindWeapon.GUIA]: var a := j.arma.arma.ponta(); return dentro(Vector3(a.x, global_position.y + _sobe(a.x), a.z), 0.35) and a.y - global_position.y - _sobe(a.x) < 1.3
	if Game.invocacoes: for n: Node in Game.invocacoes.get_children(): if n is LanternSummon and Vector2(n.global_position.x - global_position.x, n.global_position.z - global_position.z).length() < LanternSummon.RAIO * 0.5: return true
	return false

func _process(dt: float) -> void:
	t += dt; if t < 0.6: mat.set_shader_parameter("cresce", clampf(t / 0.42, 0.0, 1.0))
	if _fim > 0.0:
		_fim += dt; mat.set_shader_parameter("forca", clampf(1.0 - _fim / 0.9, 0.0, 1.0)); if _fim > 0.9: queue_free()
		return
	if azul < 1.0:
		if _indo or _pincel_em_cima(): repinta(dt * REPINTA)
	elif t > SECA: seca()
	if azul >= 1.0 and t < SECA and _pinga == 0.0: t = 0.6; _pinga = 0.001                        # o tempo de secar conta de quando ficou azul
	var j := Game.jogador; if j == null or Game.cena or not j.is_on_floor() or not dentro(j.global_position): return
	if arde(): j.recebe(dano, global_position + Vector3(signf(global_position.x - j.global_position.x) * 0.5, 0, 0))
	elif azul >= 1.0: j.tinta.soma(7.0 * dt); j.cura(1.6 * dt)
