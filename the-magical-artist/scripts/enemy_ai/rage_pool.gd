class_name RagePool
extends Node3D
## Poça da tinta da raiva: arde e fere quem pisa, e não some sozinha. O Sakray a repinta de azul passando a arma, o pincel ou a Lanterna por cima;
## depois de azul ela ajuda: devolve tinta e um pouco de vida a quem fica nela, até secar.

const NO_CHAO := 10                            # mais do que isto pesa: a mais velha seca
const REPINTA := 1.7                           # quanto do azul entra por segundo de pincel em cima
const SECA := 9.0                              # segundos até a poça azul sumir
const TONS := {"vermelhao": [Color(0.88, 0.10, 0.055), Color(1.0, 0.36, 0.24)], "brasa": [Color(1.0, 0.24, 0.04), Color(1.0, 0.66, 0.22)]}
static var todas: Array[RagePool] = []
var tom := "vermelhao"
var tam := Vector2(2.8, 1.5)                   # ao longo da pincelada, e na largura
var dano := 6.0
var azul := 0.0
var t := 0.0
var _fim := 0.0
var _indo := false                             # já passou da metade: o azul termina sozinho
var _pinga := 0.0
var mat := ShaderMaterial.new()

static func nova(pai: Node, p: Vector3, tam_: Vector2, giro := 0.0, tom_ := "vermelhao", ja_azul := false) -> RagePool:
	var q := RagePool.new(); q.tam = tam_; q.tom = tom_; q.azul = 1.0 if ja_azul else 0.0; pai.add_child(q); q.global_position = Vector3(p.x, Game.nivel.altura(p.x) + 0.03 + 0.002 * (todas.size() % 6), p.z); q.rotation.y = giro; return q

func _ready() -> void:
	todas.append(self); mat.shader = preload("res://assets/creatures/raiva/poca.gdshader"); var m := MeshInstance3D.new(); var pl := PlaneMesh.new(); pl.size = tam * 1.25; m.mesh = pl; m.material_override = mat; m.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; add_child(m)
	for k: Array in [["semente", randf() * 9.0], ["larga", tam.x / tam.y], ["morna", TONS[tom][0]], ["quente", TONS[tom][1]], ["cresce", 0.0], ["azul", azul]]: mat.set_shader_parameter(k[0], k[1])
	if todas.size() > NO_CHAO: todas[0].seca()

func _exit_tree() -> void: todas.erase(self)
func arde() -> bool: return azul < 0.5 and _fim == 0.0
func seca() -> void: if _fim == 0.0: _fim = 0.001

## O ponto está em cima dela?
func dentro(p: Vector3, folga := 0.0) -> bool: var q := global_transform.affine_inverse() * p; return absf(q.y) < 0.45 + folga and Vector2(q.x / (tam.x * 0.46 + folga), q.z / (tam.y * 0.46 + folga)).length() < 1.0

## Mais um tanto de azul por cima.
func repinta(quanto: float) -> void:
	if azul >= 1.0: return
	azul = minf(azul + quanto, 1.0); mat.set_shader_parameter("azul", azul); if azul > 0.45: _indo = true
	if azul >= 1.0: Game.combate.fx.onda(global_position, tam.x * 0.6, Color("4a90ff"), 0.6, 0.12); Game.combate.fx.respingo(global_position + Vector3(0, 0.1, 0), Vector3.UP, 3.6, 14, InkFx.AZUL, 0.11, 0.6); Sound.toca("refeito", -6.0)

## O que o Sakray tem na mão está passando por cima?
func _pincel_em_cima() -> bool:
	var j := Game.jogador; if j == null: return false
	if j.ag is BrushStrike and (j.ag as BrushStrike).bate: return dentro(j.global_position + Vector3(j.lado * 1.1, 0.1, 0), 0.7)
	if j.ag == j.arma and j.arma.arma and j.arma.estado in [MindWeapon.GOLPE, MindWeapon.GUIA]: var a := j.arma.arma.ponta(); return dentro(Vector3(a.x, global_position.y, a.z), 0.35) and a.y - global_position.y < 1.3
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
