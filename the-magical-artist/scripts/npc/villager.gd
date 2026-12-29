class_name Villager
extends Node3D
## Um morador. Apagado, é só lápis e papel, parado no meio de um gesto; pintado, volta a respirar, falar e olhar em volta.

signal pintado
var papel := ""
var apagado := true
var alto := 1.2
var lado := -1.0
var modelo: Node3D
var ap: AnimationPlayer
var skel: Skeleton3D
var mats: Array[ShaderMaterial] = []
var _clip := ""
var _olha: Variant = null
var _yaw := 0.0
var _lapis := 1.0
var _feliz := 0.0
var _falando := false
var _t := 0.0

func _init(quem: String) -> void:
	papel = quem; name = "morador_" + quem; var n := Cast.modelo(quem)
	if n == "": push_warning("morador sem modelo: " + quem); return
	var base := "res://assets/characters/moradores/%s" % n; modelo = (load(base + ".glb") as PackedScene).instantiate(); add_child(modelo); var cor: Texture2D = load(base + "_cor.png") if ResourceLoader.exists(base + "_cor.png") else null; var caixa := AABB()
	for m in InkMaterials.malhas(modelo):
		m.extra_cull_margin = 1.0; caixa = m.get_aabb() if caixa.size == Vector3.ZERO else caixa.merge(m.get_aabb())
		for s in m.mesh.get_surface_count():
			var tx := cor
			if tx == null: var o := m.mesh.surface_get_material(s); tx = (o as BaseMaterial3D).albedo_texture if o is BaseMaterial3D else null
			var mt := InkMaterials.toon(tx, 2.2); m.set_surface_override_material(s, mt); mats.append(mt)
	alto = maxf(caixa.end.y, 0.6); var aps := modelo.find_children("*", "AnimationPlayer", true, false); var sks := modelo.find_children("*", "Skeleton3D", true, false); if not sks.is_empty(): skel = sks[0]
	if not aps.is_empty():
		ap = aps[0]; ap.playback_default_blend_time = 0.25
		for c in ap.get_animation_list(): ap.get_animation(c).loop_mode = Animation.LOOP_LINEAR if c in ["parado", "fala", "feliz"] else Animation.LOOP_NONE
	cor_de(0.0)

func _ready() -> void:
	if apagado: _congela()
	else: toca("parado")

## 0 = lápis, 1 = com cor.
func cor_de(v: float) -> void:
	_lapis = 1.0 - v
	for m in mats: InkMaterials.ajusta(m, "desenho", _lapis)

func _congela() -> void:
	if ap and ap.has_animation("acorda"): ap.play("acorda", 0.0); ap.seek(0.0, true); ap.pause(); _clip = ""

func toca(nome: String, fade := 0.25) -> void:
	if ap == null or _clip == nome or not ap.has_animation(nome): return
	_clip = nome; ap.play(nome, fade)

## Já estava salvo (jogo carregado): aparece com cor, sem cena.
func ja_pintado() -> void: apagado = false; cor_de(1.0); if is_inside_tree(): toca("parado", 0.0)

## A cor volta: do lápis à tinta, e a pessoa termina o gesto que deixou no meio.
func pinta(seg := 1.6) -> void:
	apagado = false; var tw := create_tween(); tw.tween_method(cor_de, 1.0 - _lapis, 1.0, seg); await tw.finished; pintado.emit(); await acorda()

func acorda() -> void:
	if ap and ap.has_animation("acorda"): _clip = ""; toca("acorda", 0.1); await get_tree().create_timer(ap.get_animation("acorda").length * 0.92, false).timeout
	toca("parado", 0.35)

func fala(v: bool) -> void:
	_falando = v
	if apagado: return
	if _feliz <= 0.0: toca("fala" if v else "parado", 0.22)

func feliz(seg := 2.2) -> void: if not apagado: _feliz = seg; toca("feliz", 0.18)
func olha(p: Vector3) -> void: _olha = p
func centro() -> Vector3: return global_position + Vector3(0, alto * 0.6, 0)
func cabeca() -> Vector3: return global_position + Vector3(0, alto * 0.86, 0)

func poe(p: Vector3, l := -1.0) -> void: global_position = p; lado = l; _yaw = deg_to_rad(38.0) * l; rotation.y = _yaw

func _process(dt: float) -> void:
	_t += dt
	if _feliz > 0.0: _feliz -= dt; if _feliz <= 0.0: _clip = ""; toca("fala" if _falando else "parado")
	if apagado: return
	var quer := deg_to_rad(38.0) * lado
	if _olha != null: var d: Vector3 = _olha - global_position; quer = clampf(atan2(d.x, d.z), -1.15, 1.15)
	elif Game.jogador and absf(Game.jogador.global_position.x - global_position.x) < 6.0: quer = deg_to_rad(44.0) * signf(Game.jogador.global_position.x - global_position.x)
	_yaw = lerp_angle(_yaw, quer, 1.0 - exp(-dt * 4.0)); rotation.y = _yaw
