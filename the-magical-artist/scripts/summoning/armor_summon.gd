extends SummonAI
## A Armadura de Gelo (capítulo 26): cinco placas de luz giram em volta do Sakray. Cada uma segura um golpe e estoura em quem bateu.
## Quando a última quebra, tudo em volta congela por um instante. Não bate sozinha: é a página de quem vai para cima.
const FORMAS := preload("res://scripts/vfx/page_shapes.gd")
const PLACAS := 5
const ESTOURO := 2.3                           # até onde o estilhaço machuca
const FRIO := 5.2                              # o raio do congelamento da última
const CONGELA := 1.3
const CORES := [Color("ffffff"), Color("bfeaff"), Color("4f9cff")]
var _l: Array[MeshInstance3D] = []
var _gira := 0.0
var _nasceu := 0.0
var _folga := 0.0                              # dois golpes no mesmo instante gastam uma placa só
static var _malha: ArrayMesh

static func placa() -> ArrayMesh:
	if _malha: return _malha
	var s := SurfaceTool.new(); s.begin(Mesh.PRIMITIVE_TRIANGLES)
	for c: Array in [[0.34, 0.30, 0.06, 0.0], [0.22, 0.17, 0.05, 0.05]]: var m := CylinderMesh.new(); m.bottom_radius = c[0]; m.top_radius = c[1]; m.height = c[2]; m.radial_segments = 6; m.rings = 1; s.append_from(m, 0, Transform3D(Basis.from_euler(Vector3(PI / 2, 0, 0)).scaled(Vector3(0.82, 1.15, 1.0)), Vector3(0, 0, c[3])))
	_malha = s.commit(); return _malha

func _corpo() -> void:
	rotation = Vector3.ZERO
	for i in PLACAS - (2 if duplo else 0) + clampi(Game.grau(pagina) - 1, 0, 2):                # cada nível da página traz mais uma
		var o := MeshInstance3D.new(); o.mesh = placa(); o.extra_cull_margin = 2.0; o.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; var mt := InkMaterials.vivo(load(FORMAS.GOTA), 2.4, Color("9fe0ff")); mt.set_shader_parameter("energia", 1.5); o.material_override = mt; mats.append(mt); add_child(o); _l.append(o)
	Sound.toca("bloqueio", -4.0, 1.3)

func centro() -> Vector3: return Game.jogador.centro()
func _age(dt: float) -> void:
	_nasceu = minf(_nasceu + dt * 2.6, 1.0); _folga -= dt; _gira += dt * 1.5; var j := Game.jogador; global_position = j.centro()
	for i in _l.size():
		var a := _gira + TAU * i / _l.size(); var r := (0.95 + 0.04 * sin(t * 3.0 + i)) * ficha.escala * smoothstep(0.0, 1.0, _nasceu); var o := _l[i]
		o.position = o.position.lerp(Vector3(sin(a) * r, 0.10 * sin(t * 2.2 + i * 1.3), cos(a) * r * 0.72), 1.0 - exp(-dt * 14.0)); o.rotation = Vector3(0, a, 0); o.scale = Vector3.ONE * (0.6 + 0.4 * _nasceu) * (0.9 + 0.1 * cos(a))

## Um golpe chegou nele: a placa mais perto de quem bateu se põe na frente e quebra.
func absorve(_dano: float, de: Vector3) -> bool:
	if _fim or _l.is_empty(): return _folga > 0.0
	if _folga > 0.0: return true
	_folga = 0.35; var melhor := _l[0]
	for o in _l: if o.global_position.distance_to(de) < melhor.global_position.distance_to(de): melhor = o
	var p := melhor.global_position; var d := Vector3(signf(de.x - centro().x), 0.25, 0.2); mats.erase(melhor.material_override); _l.erase(melhor); melhor.queue_free()
	Sound.toca("quebra_vaso", -3.0, 1.4); Sound.toca("bloqueio", -4.0, 1.2); var fx := Game.combate.fx; fx.clarao(p, 1.8, 0.2, 1.2, 1.4); fx.respingo(p, d, 6.0, 16, CORES, 0.13, 0.6); Game.cam.treme(0.25); Game.jogador.tinta.soma(3.0)
	for e: InkEnemy in Game.combate.inimigos.duplicate(): if e.vivo() and e.alvejavel and absf(e.centro().x - p.x) < ESTOURO + e.raio and (e.centro().x - centro().x) * d.x > -0.4: Game.combate.acerta(e, ficha.dano, 4.0, e.centro().lerp(p, 0.4), centro(), true, pagina)
	if _l.is_empty(): _gela(); resta = 0.0
	else: Game.hud.palavras.diz("%d" % _l.size(), centro() + Vector3(0, 1.3, 0), Color("bfeaff"), 54)
	return true

func _gela() -> void:
	var c := centro(); var fx := Game.combate.fx; Sound.toca("racha_mascara", 0.0, 1.3); Sound.toca("bronze", -6.0, 1.3); fx.onda(Vector3(c.x, Game.nivel.altura(c.x) + 0.05, c.z), FRIO, Color("bfeaff"), 0.6, 0.3); Game.cam.treme(0.5); Game.hud.palavras.diz("congelou!", c + Vector3(0, 1.3, 0), Color("bfeaff"), 62)
	for e: InkEnemy in Game.combate.inimigos.duplicate():
		if not e.vivo() or not e.alvejavel or e.centro().distance_to(c) > FRIO + e.raio: continue
		e.prende(CONGELA); fx.respingo(e.centro(), Vector3.UP, 2.4, 14, CORES, 0.14, 0.8, 0.5); Game.combate.acerta(e, ficha.dano * 1.5, 1.0, e.centro(), c, true, pagina)
	for o: InkOrb in Game.combate.orbes.duplicate(): if o.hostil and o.global_position.distance_to(c) < FRIO: o.rebate(c)
