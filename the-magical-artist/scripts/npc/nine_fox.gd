class_name NineFox
extends Node3D
## A raposa branca de nove caudas que anda com o grupo: a amiga, na forma de bicho. Modelo próprio (tools/arte/raposa_nove.py), com os movimentos do lobo; as caudas abrem quando ela para e se juntam quando ela corre.
## Não é a raposa do livro (FoxSummon), que é desenho de tinta escura. Ainda não entra em nenhum capítulo: espera o autor aprovar.

const ARQ := "res://assets/creatures/raposa_nove"
const CICLOS := ["parado", "anda", "trota", "corre", "sentado", "deitado", "fareja"]
const ANDA := 0.36                             # m/s em que a pata de cada passo não escorrega (tamanho 1)
const TROTA := 1.05
const CORRE := 2.6
var modelo: Node3D
var ap: AnimationPlayer
var skel: Skeleton3D
var mats: Array[ShaderMaterial] = []
var clipe := ""
var _tam := 1.0

func _init(tam := 1.12) -> void:
	_tam = tam; modelo = (load(ARQ + ".glb") as PackedScene).instantiate(); add_child(modelo); modelo.scale = Vector3.ONE * tam; ap = modelo.find_children("*", "AnimationPlayer", true, false)[0]; skel = modelo.find_children("*", "Skeleton3D", true, false)[0]; ap.playback_default_blend_time = 0.2
	for n in ap.get_animation_list(): ap.get_animation(n).loop_mode = Animation.LOOP_LINEAR if n in CICLOS else Animation.LOOP_NONE
	for m in InkMaterials.malhas(modelo):
		m.extra_cull_margin = 1.5; var mt := InkMaterials.toon(load(ARQ + "_cor.png"), 1.6); mt.set_shader_parameter("recorte", 0.30); mt.set_shader_parameter("rim", Villager.BEIRA); InkMaterials.ajusta(mt, "cor_da_peca", 0.5); m.material_override = mt; mats.append(mt)
	ShadowKit.bicho(modelo, ARQ, mats[0]); toca("parado", 0.0)

func toca(nome: String, fade := 0.2, vel := 1.0, de_novo := false) -> void:
	clipe = nome; if ap.current_animation == nome and not de_novo: ap.speed_scale = vel; return
	if de_novo: ap.stop(true)
	ap.play(nome, fade); ap.speed_scale = vel

## Escolhe o passo pela velocidade, em m/s, sem patinar no chão.
func passo(v: float) -> void:
	var u := v / _tam
	if u > 1.8: toca("corre", 0.16, clampf(u / CORRE, 0.7, 1.9))
	elif u > 0.7: toca("trota", 0.16, clampf(u / TROTA, 0.7, 1.7))
	else: toca("anda", 0.18, clampf(u / ANDA, 0.45, 1.7))

func param(nome: StringName, v: Variant) -> void: for m in mats: InkMaterials.ajusta(m, nome, v)
func olha_para(p: Vector3) -> void: var d := p - global_position; rotation.y = atan2(d.x, d.z)
func osso(nome: String) -> Vector3: return skel.global_transform * skel.get_bone_global_pose(skel.find_bone(nome)).origin

# ================================================================ a virada: raposa -> gente (u de 0 a 1) e de volta (u de 1 a 0). `gente` é o Villager dela ou a InkLady do super especial.
var _fitas: Array[InkTrail] = []
func vira(gente: Node3D, u: float) -> void:
	var sai := smoothstep(0.10, 0.66, u); var vem := smoothstep(0.34, 0.90, u); var luz := 0.10 * sin(PI * clampf((u - 0.15) / 0.70, 0.0, 1.0)); visible = true; modelo.visible = sai < 1.0; param(&"some", 0.0 if sai <= 0.0 else 0.16 + 0.44 * sai); param(&"flash", luz); modelo.position.y = 0.55 * sin(PI * clampf(u / 0.62, 0.0, 1.0)); modelo.scale = Vector3(1.0 - 0.18 * sai, 1.0 + 0.55 * sai, 1.0 - 0.18 * sai) * _tam
	gente.visible = vem > 0.0
	if gente is InkLady: gente.nasce(vem)
	else:
		for m: ShaderMaterial in gente.mats: InkMaterials.ajusta(m, "some", 0.0 if vem >= 1.0 else 0.62 - 0.46 * vem); InkMaterials.ajusta(m, "flash", luz)
		if gente.corpo_sombra: gente.corpo_sombra.visible = vem > 0.5
	_poe_fitas(u, "tinta" if gente is InkLady else "luz")

## Três pinceladas em volta dela, do chão para cima: é dentro delas que a forma muda.
func _poe_fitas(u: float, estilo: String) -> void:
	var k := sin(PI * clampf((u - 0.06) / 0.88, 0.0, 1.0))
	if k <= 0.01:
		for f in _fitas: f.queue_free()
		_fitas.clear(); return
	if _fitas.is_empty(): for i in 3: var f := InkTrail.new().estilo(estilo); f.vida = 0.0; f.max_pontos = 60; add_child(f); _fitas.append(f)
	for i in _fitas.size():
		var f := _fitas[i]; f.limpa(); var cabeca := u * 1.5 + 0.10 * i
		for q in 40:
			var s := cabeca - 0.62 * k * (1.0 - q / 39.0); var a := TAU * (1.35 * s + i / 3.0); var y := 0.05 + 1.75 * clampf(s, 0.0, 1.15) * (0.72 + 0.14 * i); var r := (0.50 + 0.28 * sin(PI * clampf(s, 0.0, 1.0))) * (0.92 + 0.10 * i); f.ponto(global_position + Vector3(cos(a) * r, y, sin(a) * r * 0.8), (0.15 - 0.03 * i) * k)
