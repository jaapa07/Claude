class_name Villager
extends Node3D
## Um morador da vila. Aqui ficou só a sombra dele, uma alma em cacos, parada no meio de um gesto: a pessoa está presa do outro lado.
## A tinta do Sakray segura os cacos e devolve a voz; o rosto e o nome só voltam quando cai o monstro que os guarda.

const ASPECTO := [[1.0, 1.0], [0.45, 1.0], [0.0, 0.0]]      # sombra e sem_rosto de cada estado
## Centro da cabeça no modelo parado e o raio dela, para o anel de luz do cabelo. O do Aidan já vem pintado, como no retrato.
const CABECA := {"guardiao": Vector4(-0.002, 1.37, -0.02, 0.17), "mapeiro": Vector4(-0.033, 1.51, -0.07, 0.19)}
const RECORTE := 0.30                          # o sol na beirada: com a força do Sakray, estourava em riscos brancos na pele clara e nos panos deles
const BEIRA := Color(0.75, 0.85, 1.0, 0.22)
const TRACO := [1.6, 2.2]                      # contorno da pessoa inteira e o da sombra
var papel := ""
var estado := 0                                # 0 sombra, 1 voz, 2 rosto
var alto := 1.2
var lado := -1.0
var modelo: Node3D
var ap: AnimationPlayer
var skel: Skeleton3D
var mats: Array[ShaderMaterial] = []
var corpo_sombra: MeshInstance3D                # faz a sombra dele depois que os cacos se juntam (ShadowKit)
var _mapa: Texture2D
var _passada := 1.0
var _h_c := -1
var _centro := Vector4.ZERO                    # centro da cabeça visto do osso, e o raio
var _clip := ""
var _olha: Variant = null
var _yaw := 0.0
var _sombra := 1.0
var _vazio := 1.0
var _feliz := 0.0
var _falando := false
var _t := 0.0
var na_garupa := false                          # vai montado: quem o leva é a Onça

func _init(quem: String) -> void:
	papel = quem; name = "morador_" + quem; var base := "res://assets/characters/moradores/%s" % Cast.modelo(quem); modelo = (load(base + ".glb") as PackedScene).instantiate(); add_child(modelo); var cor: Texture2D = load(base + "_cor.png") if ResourceLoader.exists(base + "_cor.png") else null; var caixa := AABB()
	for m in InkMaterials.malhas(modelo):
		m.extra_cull_margin = 1.0; caixa = m.get_aabb() if caixa.size == Vector3.ZERO else caixa.merge(m.get_aabb())
		for s in m.mesh.get_surface_count():
			var tx := cor
			if tx == null: var o := m.mesh.surface_get_material(s); tx = (o as BaseMaterial3D).albedo_texture if o is BaseMaterial3D else null
			var mt := InkMaterials.toon(tx, TRACO[1]); mt.set_shader_parameter("recorte", RECORTE); mt.set_shader_parameter("rim", BEIRA); m.set_surface_override_material(s, mt); mats.append(mt)
	alto = maxf(caixa.end.y, 0.6); var aps := modelo.find_children("*", "AnimationPlayer", true, false); var sks := modelo.find_children("*", "Skeleton3D", true, false); if not sks.is_empty(): skel = sks[0]
	if not aps.is_empty():
		ap = aps[0]; _passada = PASSO.get(Cast.modelo(quem), 1.0); ap.playback_default_blend_time = 0.25; ap.deterministic = ap.has_animation("anda")      # quem tem pernas: o gesto que não mexe nelas as devolve ao lugar
		for c in ap.get_animation_list(): ap.get_animation(c).loop_mode = Animation.LOOP_LINEAR if c in ["parado", "fala", "feliz", "anda"] else Animation.LOOP_NONE
	if skel and CABECA.has(Cast.modelo(quem)) and ResourceLoader.exists(base + "_mapa.png"):
		_mapa = load(base + "_mapa.png"); _h_c = skel.find_bone("head"); var q: Vector4 = CABECA[Cast.modelo(quem)]
		if _h_c >= 0: var l := skel.get_bone_global_rest(_h_c).affine_inverse() * Vector3(q.x, q.y, q.z); _centro = Vector4(l.x, l.y, l.z, q.w)
	corpo_sombra = ShadowKit.corpo(modelo, base); _pinta(1.0, 1.0)

func _ready() -> void:
	if estado == 0: _congela()
	else: toca("parado")

func _pinta(sombra: float, vazio: float) -> void:
	_sombra = sombra; _vazio = vazio
	if corpo_sombra: poe_sombra(not na_garupa)
	for m in mats: InkMaterials.ajusta(m, "sombra", sombra); InkMaterials.ajusta(m, "sem_rosto", vazio); _acaba(m, sombra)
	_anel()

## Em cacos, a sombra é a dos cacos; inteiro (e sempre no celular), a do corpo simples.
func poe_sombra(sim: bool) -> void:
	var inteiro := corpo_sombra != null and (_sombra < 0.3 or PostFx.celular()); if corpo_sombra: corpo_sombra.visible = sim and inteiro
	for m in InkMaterials.malhas(modelo): if m != corpo_sombra: m.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON if sim and not inteiro else GeometryInstance3D.SHADOW_CASTING_SETTING_OFF

## A sombra guarda o traço grosso e escuro dela; quem volta ganha contorno fino da cor da peça e o brilho do cabelo, como o Sakray.
func _acaba(m: ShaderMaterial, sombra: float) -> void:
	var o := m.next_pass as ShaderMaterial
	if o: o.set_shader_parameter("largura", lerpf(TRACO[0], TRACO[1], sombra)); o.set_shader_parameter("cor_da_peca", 0.5 * (1.0 - sombra))
	m.set_shader_parameter("mapa", _mapa if sombra < 0.99 else null)

## Enquanto o Sakray pinta: de 0 (sombra) a 1 (voz).
func cor_de(v: float) -> void: _pinta(lerpf(1.0, ASPECTO[1][0], v), 1.0)

## Enquanto o Sakray devolve o rosto: de 0 (só a voz) a 1 (a pessoa inteira).
func rosto_de(v: float) -> void: _pinta(lerpf(ASPECTO[1][0], 0.0, v), 1.0 - smoothstep(0.10, 1.0, v))

func _congela() -> void:
	if ap and ap.has_animation("acorda"): ap.play("acorda", 0.0); ap.seek(0.0, true); ap.pause(); _clip = ""

func toca(nome: String, fade := 0.25) -> void:
	if ap == null or _clip == nome or not ap.has_animation(nome): return
	_clip = nome; ap.speed_scale = 1.0; ap.play(nome, fade)

## Jogo carregado: aparece do jeito que estava, sem cena.
func poe_estado(n: int) -> void:
	if n <= estado and n > 0: return
	estado = n; _pinta(ASPECTO[n][0], ASPECTO[n][1]); if n > 0 and is_inside_tree(): toca("parado", 0.0)

## Primeiro as fendas começam a fechar; um instante depois os cacos do rosto voam de volta para o lugar.
func _anima(n: int, seg: float) -> void:
	estado = n; var tw := create_tween().set_parallel().set_trans(Tween.TRANS_SINE); tw.tween_method(func(v: float) -> void: _pinta(v, _vazio), _sombra, ASPECTO[n][0], seg); tw.tween_method(func(v: float) -> void: _pinta(_sombra, v), _vazio, ASPECTO[n][1], seg).set_delay(0.3 if _vazio != ASPECTO[n][1] else 0.0); await tw.finished

## A voz volta e a pessoa termina o gesto que deixou no meio.
func volta_voz(seg := 1.0) -> void: await _anima(1, seg); await acorda()
## O rosto volta.
func volta_rosto(seg := 1.8) -> void: await _anima(2, seg)

func acorda() -> void:
	if ap and ap.has_animation("acorda"): _clip = ""; toca("acorda", 0.1); await get_tree().create_timer(ap.get_animation("acorda").length * 0.92, false).timeout
	toca("parado", 0.35)

func fala(v: bool) -> void:
	_falando = v
	if estado == 0: return
	if _feliz <= 0.0: toca("fala" if v else "parado", 0.22)

func feliz(seg := 2.2) -> void: if estado > 0: _feliz = seg; toca("feliz", 0.18)
func olha(p: Vector3) -> void: _olha = p
func centro() -> Vector3: return global_position + Vector3(0, alto * 0.6, 0)
func cabeca() -> Vector3: return global_position + Vector3(0, alto * 0.86, 0)

## Quem tem o movimento de andar pisa de verdade; os outros ainda vão balançando o corpo.
const PASSO := {"menino": 1.14, "menina": 1.02, "mapeiro": 1.03, "guardiao": 0.62}     # m/s em que o pé não escorrega (tools/arte/aidan.py e elenco.py, m_anda)
func _balanca(v: float) -> void:
	if ap and ap.has_animation("anda"): toca("anda", 0.16); ap.speed_scale = clampf(v / _passada, 0.9, 2.7); return
	modelo.rotation.z = 0.085 * sin(_passo); modelo.position.y = 0.07 * absf(sin(_passo))
func _para() -> void:
	_vai_x = INF; _passo = 0.0; modelo.rotation.z = lerpf(modelo.rotation.z, 0.0, 0.2); modelo.position.y = lerpf(modelo.position.y, 0.0, 0.2)
	if _clip == "anda": toca("fala" if _falando else "parado", 0.2)

## Vai com o Sakray, `atras` metros atrás dele (0 = para de seguir). Nas lutas, fica onde está.
var _atras := 0.0
var _passo := 0.0
func segue(atras: float) -> void: _atras = atras
## Anda sozinho até `x`.
var _vai_x := INF
func vai(x: float) -> void: _vai_x = x

func _anda(dt: float) -> void:
	var j := Game.jogador; if j == null or Game.missoes == null: return
	var x := _vai_x if _vai_x != INF else j.global_position.x - _atras * j.lado if _atras > 0.0 and not Game.missoes.em_luta and not Game.cena else global_position.x
	if _vai_x == INF: x = minf(x, maxf(j.global_position.x - 0.9, global_position.x))               # nunca passa na frente: é ele quem conhece o chão
	var d := x - global_position.x; if absf(d) < (0.08 if _vai_x != INF or _passo > 0.0 else 1.0): _para(); return
	var v := clampf(absf(d) * 1.6, 1.4, 5.6); _passo += dt * (5.0 + v * 1.7); global_position.x += signf(d) * minf(v * dt, absf(d)); global_position.y = lerpf(global_position.y, Game.nivel.altura(global_position.x), minf(dt * 14.0, 1.0)); lado = signf(d); _olha = null; _balanca(v)

func poe(p: Vector3, l := -1.0) -> void: _para(); global_position = p; lado = l; _yaw = deg_to_rad(38.0) * l; rotation.y = _yaw

func _process(dt: float) -> void:
	_t += dt
	if _feliz > 0.0: _feliz -= dt; if _feliz <= 0.0: _clip = ""; toca("fala" if _falando else "parado")
	if na_garupa: _anel(); return
	if estado == 0: return
	if _atras > 0.0 or _vai_x != INF or _passo > 0.0: _anda(dt)
	var quer := deg_to_rad(38.0 if _passo <= 0.0 else 68.0) * lado
	if _olha != null: var d: Vector3 = _olha - global_position; quer = clampf(atan2(d.x, d.z), -1.15, 1.15)
	elif _passo <= 0.0 and Game.jogador and absf(Game.jogador.global_position.x - global_position.x) < 6.0: quer = deg_to_rad(44.0) * signf(Game.jogador.global_position.x - global_position.x)
	_yaw = lerp_angle(_yaw, quer, 1.0 - exp(-dt * 4.0)); rotation.y = _yaw
	_anel()

## O anel de luz do cabelo acompanha o osso da cabeça e só cresce enquanto a sombra sai, para não aparecer de repente.
func _anel() -> void:
	if _h_c < 0 or _mapa == null or not is_inside_tree(): return
	var c := skel.global_transform * skel.get_bone_global_pose(_h_c) * Vector3(_centro.x, _centro.y, _centro.z)
	for m in mats: m.set_shader_parameter("cabeca", Vector4(c.x, c.y, c.z, maxf(0.001, _centro.w * global_transform.basis.get_scale().x * (1.0 - _sombra))))
