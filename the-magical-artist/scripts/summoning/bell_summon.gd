extends SummonAI
## O Sino de Bronze (capítulo 21): desce do alto pendurado num traço e toca três vezes. Cada toque solta um círculo que fere, atrasa e racha o que for de gelo.
const FORMAS := preload("res://scripts/vfx/page_shapes.gd")
const TOQUES := 3
const CADA := 1.45
const RAIO := 5.4
const ALTO := 3.5
var _no: MeshInstance3D
var _tora: MeshInstance3D
var _fio: MeshInstance3D
var _onde := Vector3.ZERO
var _n := 0
var _balanca := 0.0
var _t_bal := 0.0

func _corpo() -> void:
	rotation = Vector3.ZERO; _no = FORMAS.peca("sino", mats, 2.4); _no.scale = Vector3.ONE * ficha.escala; add_child(_no); _fio = FORMAS.peca("corrente", mats, 1.5); add_child(_fio); _fio.position.y = 0.02
	_tora = MeshInstance3D.new(); var c := CylinderMesh.new(); c.top_radius = 0.13; c.bottom_radius = 0.13; c.height = 1.3; c.radial_segments = 10; _tora.mesh = c; _tora.rotation.z = PI / 2; var mt := InkMaterials.vivo(load(FORMAS.GOTA), 2.0, Color("3f86ff")); _tora.material_override = mt; mats.append(mt); _tora.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; add_child(_tora)
	var j := Game.jogador; var a := alvo(9.0); var x := a.global_position.x if a else j.global_position.x + 2.4 * j.lado; x = lerpf(j.global_position.x, x, 0.6) + (0.9 * j.lado if duplo else 0.0); if ordem == "guarda": x = posto.x
	_onde = Vector3(x, 0, -0.35); muda("desce")

func centro() -> Vector3: return global_position + Vector3(0, -1.0, 0)
func _age(dt: float) -> void:
	var y := ALTO; _balanca = move_toward(_balanca, 0.0, dt * 0.16); _t_bal += dt
	match estado:
		"desce": y = ALTO + 5.0 * pow(1.0 - minf(t / 0.45, 1.0), 2.0); if t > 0.5: Sound.toca("corda", -7.0, 0.8); muda("toca")
		"toca":
			if t > CADA * (0.25 if _n == 0 else 1.0): _toca()
			if _n >= TOQUES and t > 0.9: muda("sobe")
		"sobe": y = ALTO + 6.0 * pow(minf(t / 0.6, 1.0), 2.0); if t > 0.6: resta = 0.0
	var perto := clampf(t / CADA if _n > 0 else t / (CADA * 0.25), 0.0, 1.0) if estado == "toca" and _n < TOQUES else 0.0; var recuo := sin(PI * smoothstep(0.35, 1.0, perto)) * 0.7 if perto < 1.0 else 0.0
	global_position = Vector3(_onde.x, Game.nivel.altura(_onde.x) + y, _onde.z); _no.rotation.z = _balanca * sin(_t_bal * 7.5); _tora.position = Vector3(-1.50 - recuo, -1.35, 0)

func _toca() -> void:
	_n += 1; t = 0.0; _balanca = 0.16; _t_bal = 0.0; SoundRing.solta(centro(), RAIO, ficha.dano, pagina, 0.94 + 0.05 * _n - 0.05, -4.0); Game.cam.treme(0.35)
	if Game.combate.coisas: Game.combate.coisas.estoura(Vector3(_onde.x, Game.nivel.altura(_onde.x), 0), 1.6)
