class_name MaskSummon
extends SummonAI
## Máscara Risonha: a isca. Ele a joga, ela ri e dança no compasso da festa, e os monstros esquecem dele e correm atrás dela.
## Quando o tempo acaba, ou depois de apanhar demais, ela incha de tanto rir e estoura em tinta. Chefes não caem nela.

signal estourou
const LANCE := 0.45                            # segundos do arremesso
const ALTO := 1.55
const TAM := 1.55
var _no: Node3D
var _skel: Skeleton3D
var _de := Vector3.ZERO
var _para := Vector3.ZERO
var _fitas: Array[InkTrail] = []
var _riso := 1.4                               # até a próxima gargalhada
var _boca := 0.0
var _levou := 0
var _calma := 0.0                              # não apanha duas vezes no mesmo golpe
var _treme := 0.0
var _giro := 0.0
var _fim_t := -1.0

func _corpo() -> void:
	_no = (load("res://assets/creatures/mascara.glb") as PackedScene).instantiate(); add_child(_no); _no.scale = Vector3.ONE * 0.2; _skel = _no.find_children("*", "Skeleton3D", true, false)[0]
	for m in InkMaterials.malhas(_no): m.extra_cull_margin = 2.0; m.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; var mt := InkMaterials.vivo(load("res://assets/creatures/mascara_cor.png"), 2.4, Color("3f86ff")); mt.set_shader_parameter("energia", 1.25); m.set_surface_override_material(0, mt); mats.append(mt)
	for i in 4: var f := InkTrail.new().estilo("tinta"); f.vida = 0.55; f.max_pontos = 40; f.afila = 0.5; add_child(f); _fitas.append(f)
	var j := Game.jogador; _de = global_position + Vector3(0, 1.0, 0); var a := Game.combate.alvo_de(j.global_position, j.lado, 9.0); var x := j.global_position.x + j.lado * 4.0
	if a: var ax := a.global_position.x; x = j.global_position.x + clampf(ax - j.global_position.x, -4.6, 4.6)          # cai do lado de quem ele quer distrair
	if j.limite.x > -1e8: x = clampf(x, j.limite.x + 1.0, j.limite.y - 1.0)
	if not Game.nivel.buraco_em(x).is_empty(): x = global_position.x
	_para = Vector3(x, 0, clampf(j.global_position.z - 0.2, -1.6, 1.4)); global_position = _de; Sound.toca("vira", -3.0, 1.3)

## Mandada para um posto: ela pula para lá e continua rindo.
func _ordenada() -> void: if ordem == "guarda": _de = global_position; _para = Vector3(posto.x, 0, 0.2); t = 0.0; _fim_t = -1.0

func centro() -> Vector3: return global_position
func rindo() -> bool: return t >= LANCE and not _fim

func _exit_tree() -> void: if InkEnemy.isca == self: InkEnemy.isca = null

func _age(dt: float) -> void:
	DrumBeat.passa(dt); _calma -= dt; _treme = maxf(_treme - dt * 2.5, 0.0); _para.y = Game.nivel.altura(_para.x) + ALTO
	if t < LANCE:
		var u := t / LANCE; global_position = _de.lerp(_para, u) + Vector3(0, 1.5 * sin(u * PI), 0); _giro += dt * 16.0; _no.scale = Vector3.ONE * lerpf(0.25, 1.0, u) * TAM * ficha.escala; _no.global_rotation = Vector3(0, _giro, 0); _fita(); return
	if InkEnemy.isca != self: InkEnemy.isca = self; Game.combate.fx.onda(Vector3(_para.x, _para.y - ALTO + 0.05, _para.z), 2.6, Color("4fb4ff"), 0.6, 0.14); _gargalha()
	var b := DrumBeat.fase; var pisa := absf(sin(b * PI)); var vai := sin(b * PI * 0.5); global_position = _para + Vector3(vai * 0.42, 0.34 * pisa, 0.15 * cos(b * PI * 0.5)); lado = signf(vai) if absf(vai) > 0.2 else lado
	var volta := smoothstep(0.88, 1.0, fposmod(b / 8.0, 1.0)) * TAU; var cheio := _enchendo(); _no.global_rotation = Vector3(-0.12 + 0.10 * pisa, volta + 0.30 * vai, -0.32 * vai + 0.10 * sin(t * 40.0) * (_treme + cheio)); var e := (1.0 + 0.10 * (pisa - 0.5) + 0.45 * cheio) * TAM * ficha.escala; _no.scale = Vector3(e * (1.0 + 0.10 * (0.5 - pisa)), e, e); param("energia", 1.25 + 2.6 * cheio + 0.5 * _boca); param("flash", 0.5 * clampf(_treme - 0.6, 0.0, 0.4) + 0.3 * cheio * absf(sin(t * 22.0)))
	_boca = move_toward(_boca, 0.0, dt * 0.9); var ab := (0.35 + 0.65 * absf(sin(t * 15.0))) * minf(_boca * 2.0, 1.0); var q := _skel.find_bone("queixo"); _skel.set_bone_pose_rotation(q, Quaternion(Vector3.RIGHT, 0.34 * ab)); _skel.set_bone_pose_position(q, _skel.get_bone_rest(q).origin + Vector3(0, -0.075 * ab, 0))
	_riso -= dt; if _riso <= 0.0: _gargalha()
	_fita()

## Os últimos instantes: ela incha.
func _enchendo() -> float: return smoothstep(0.55, 0.0, resta)

func _gargalha() -> void:
	_riso = 1.35; _boca = 1.0; Sound.toca("riso", -2.0, randf_range(0.95, 1.08)); var c := global_position + Vector3(0, 0.45, 0.25)
	Game.combate.fx.respingo(c, Vector3.UP, 3.4, 9, InkFx.AZUL, 0.10, 0.6); if Game.hud and not Game.cena: Game.hud.palavras.diz(["ha ha!", "hi hi!", "ha!"][randi() % 3], c + Vector3(randf_range(-0.4, 0.4), 0.35, 0), Color("a8e4ff"), 36)

func _fita() -> void:
	for i in 4: var l := -1.0 if i % 2 == 0 else 1.0; var p := _no.global_transform * Vector3(0.44 * l, 0.06 - 0.16 * (i / 2), -0.10); _fitas[i].ponto(p + Vector3(0, 0.05 * sin(t * 7.0 + i * 2.0), 0), 0.10 - 0.03 * (i / 2), 0.9)

## Um monstro acertou nela: ri mais alto e dura menos.
func apanha(_de_onde: Vector3) -> void:
	if _fim or _calma > 0.0: return
	_calma = 0.45; _levou += 1; _treme = 1.0; resta = minf(resta, maxf(resta - 0.5, 0.55)) if _levou < 5 else minf(resta, 0.55); Sound.toca("pancada", -7.0, 1.4); Game.combate.fx.respingo(global_position, Vector3.UP, 4.0, 12, InkFx.AZUL, 0.12, 0.6); _boca = 1.0

func some() -> void:
	if _fim: return
	if InkEnemy.isca == self: InkEnemy.isca = null
	if t > LANCE and Game.combate.vivos() > 0:
		var p := global_position; Game.combate.explode(p - Vector3(0, 0.6, 0), 3.1 * ficha.escala, ficha.dano, 7.0, pagina); Game.combate.fx.mancha(Vector3(p.x, chao(), p.z), 3.4, InkFx.AZUL, 5.0); for k in 10: var a := TAU * k / 10.0; Game.combate.fx.respingo(p, Vector3(cos(a), sin(a) * 0.8 + 0.3, 0.2), 7.0, 5, InkFx.AZUL, 0.18, 0.8, 0.25)
		Sound.toca("estoura", 0.0, 0.85); estourou.emit(); _some = 0.7
	super()
