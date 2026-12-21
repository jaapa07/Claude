@tool
class_name VisualRPGArcano
extends Node3D
## Visual estilizado do RPG Arcano para Godot 4.3+ (Forward+).
## Coloque este nó na raiz da cena e marque "Aplicar visual" no Inspetor.
## Baseado no script original da equipe, com sombras, profundidade e atmosfera ajustadas
## para bater com a versão web (Three.js): sol a 42°, ACES 1,05, neblina azulada, AO de contato.

enum Qualidade { BAIXA, MEDIA, ALTA }

@export var qualidade: Qualidade = Qualidade.ALTA
## Desfoque de distância (dá sensação de profundidade; desligue para jogo competitivo).
@export var profundidade_de_campo: bool = true
## Aplica sombreamento toon + contorno em todos os MeshInstance3D sob `raiz_dos_modelos`.
@export var aplicar_toon_nos_modelos: bool = false
@export var raiz_dos_modelos: NodePath

@export var aplicar_visual: bool = false:
	set(value):
		if value:
			configurar_cena()
		aplicar_visual = false

const COR_SOL := Color("#FFF1D6")
const COR_NEBLINA := Color("#C2DAF0")


func _ready() -> void:
	# Em jogo (fora do editor) o visual é montado ao iniciar.
	if not Engine.is_editor_hint():
		configurar_cena()


func configurar_cena() -> void:
	_configurar_projeto()
	_configurar_sol()
	var world_env := _obter_ou_criar(WorldEnvironment, "AmbienteRPG") as WorldEnvironment
	world_env.environment = _criar_ambiente()
	world_env.camera_attributes = _criar_atributos_de_camera()
	if aplicar_toon_nos_modelos and not raiz_dos_modelos.is_empty():
		var raiz := get_node_or_null(raiz_dos_modelos)
		if raiz:
			aplicar_toon(raiz)
	print("Visual estilizado do RPG Arcano aplicado (qualidade %s)." % Qualidade.keys()[qualidade])


# ---------------------------------------------------------------- sol e sombras
func _configurar_sol() -> void:
	var sun := _obter_ou_criar(DirectionalLight3D, "SolEstilizado") as DirectionalLight3D
	sun.rotation_degrees = Vector3(-42.0, 35.0, 0.0)  # tarde: sombras compridas dão volume
	sun.light_color = COR_SOL
	sun.light_energy = 1.25
	sun.light_indirect_energy = 1.0
	sun.light_angular_distance = 0.6  # penumbra: sombra mais suave longe do objeto
	sun.shadow_enabled = true
	sun.shadow_blur = 1.5
	sun.shadow_bias = 0.03
	sun.shadow_normal_bias = 1.2  # evita "acne" em telhados e escadas
	sun.directional_shadow_mode = DirectionalLight3D.SHADOW_PARALLEL_4_SPLITS
	sun.directional_shadow_blend_splits = true  # sem costura entre as cascatas
	sun.directional_shadow_fade_start = 0.85
	match qualidade:
		Qualidade.ALTA:
			sun.directional_shadow_max_distance = 140.0
			sun.directional_shadow_split_1 = 0.06
			sun.directional_shadow_split_2 = 0.18
			sun.directional_shadow_split_3 = 0.45
		Qualidade.MEDIA:
			sun.directional_shadow_max_distance = 90.0
		Qualidade.BAIXA:
			sun.directional_shadow_mode = DirectionalLight3D.SHADOW_PARALLEL_2_SPLITS
			sun.directional_shadow_max_distance = 60.0


func _configurar_projeto() -> void:
	# Tamanho do atlas de sombra e filtro suave. Vale para o projeto inteiro.
	var tamanho: int = {Qualidade.ALTA: 8192, Qualidade.MEDIA: 4096, Qualidade.BAIXA: 2048}[qualidade]
	var filtro: int = {Qualidade.ALTA: 4, Qualidade.MEDIA: 3, Qualidade.BAIXA: 1}[qualidade]  # 4 = ultra
	ProjectSettings.set_setting("rendering/lights_and_shadows/directional_shadow/size", tamanho)
	ProjectSettings.set_setting("rendering/lights_and_shadows/directional_shadow/soft_shadow_filter_quality", filtro)
	ProjectSettings.set_setting("rendering/lights_and_shadows/positional_shadow/soft_shadow_filter_quality", filtro)
	ProjectSettings.set_setting("rendering/anti_aliasing/quality/msaa_3d", 2 if qualidade != Qualidade.BAIXA else 0)
	ProjectSettings.set_setting("rendering/anti_aliasing/quality/screen_space_aa", 1)  # FXAA nas bordas finas da grama
	if not Engine.is_editor_hint():
		RenderingServer.directional_shadow_atlas_set_size(tamanho, true)
		RenderingServer.directional_soft_shadow_filter_set_quality(filtro)


# ---------------------------------------------------------------- ambiente
func _criar_ambiente() -> Environment:
	var env := Environment.new()

	# Céu estilizado com disco de sol
	var sky_mat := ProceduralSkyMaterial.new()
	sky_mat.sky_top_color = Color("#4A90E2")
	sky_mat.sky_horizon_color = Color("#C8E1F5")
	sky_mat.sky_curve = 0.12
	sky_mat.ground_bottom_color = Color("#5E7A52")
	sky_mat.ground_horizon_color = Color("#A8C5A0")
	sky_mat.sun_angle_max = 25.0
	sky_mat.sun_curve = 0.08
	var sky := Sky.new()
	sky.sky_material = sky_mat
	sky.radiance_size = Sky.RADIANCE_SIZE_256
	env.background_mode = Environment.BG_SKY
	env.sky = sky

	# Luz ambiente e reflexos vindos do céu
	env.ambient_light_source = Environment.AMBIENT_SOURCE_SKY
	env.ambient_light_sky_contribution = 0.65
	env.ambient_light_energy = 0.8
	env.reflected_light_source = Environment.REFLECTION_SOURCE_SKY

	# Tonemap: corrige cores lavadas sem estourar o rosto do personagem
	env.tonemap_mode = Environment.TONE_MAPPER_ACES
	env.tonemap_exposure = 0.92
	env.tonemap_white = 6.0

	# SSAO: sombra de contato (pés de parede, sob bancas, entre pedras)
	env.ssao_enabled = qualidade != Qualidade.BAIXA
	env.ssao_radius = 1.2
	env.ssao_intensity = 1.6
	env.ssao_power = 1.4
	env.ssao_detail = 0.6
	env.ssao_horizon = 0.06
	env.ssao_sharpness = 0.98
	env.ssao_light_affect = 0.12  # um pouco de AO também sob luz direta: mais volume
	env.ssao_ao_channel_affect = 0.5

	# SSIL: luz rebatida (grama tinge paredes, telhados tingem beirais) = mais profundidade
	env.ssil_enabled = qualidade == Qualidade.ALTA
	env.ssil_radius = 4.0
	env.ssil_intensity = 0.8
	env.ssil_sharpness = 0.98
	env.ssil_normal_rejection = 1.0

	# Reflexos em tela (água da fonte e do lago)
	env.ssr_enabled = qualidade == Qualidade.ALTA
	env.ssr_max_steps = 48
	env.ssr_fade_in = 0.15
	env.ssr_fade_out = 2.0

	# Glow controlado: só cristais, magias e água brilham
	env.glow_enabled = true
	env.glow_normalized = true
	for nivel in 7:
		env.set_glow_level(nivel, nivel in [1, 3, 5])
	env.glow_intensity = 0.3
	env.glow_strength = 1.0
	env.glow_bloom = 0.05
	env.glow_hdr_threshold = 1.7
	env.glow_hdr_scale = 1.6
	env.glow_blend_mode = Environment.GLOW_BLEND_MODE_SOFTLIGHT

	# Neblina atmosférica: separa castelo e montanhas do primeiro plano
	env.fog_enabled = true
	env.fog_light_color = COR_NEBLINA
	env.fog_light_energy = 1.0
	env.fog_sun_scatter = 0.25  # halo quente na direção do sol
	env.fog_density = 0.0032
	env.fog_aerial_perspective = 0.4  # distância puxa a cor do céu
	env.fog_sky_affect = 0.35
	env.fog_height = 0.0
	env.fog_height_density = 0.02  # neblina mais densa nos vales

	# Neblina volumétrica leve: raios de luz entre as árvores (só na qualidade alta)
	env.volumetric_fog_enabled = qualidade == Qualidade.ALTA
	env.volumetric_fog_density = 0.004
	env.volumetric_fog_albedo = COR_NEBLINA
	env.volumetric_fog_anisotropy = 0.35
	env.volumetric_fog_length = 80.0
	env.volumetric_fog_ambient_inject = 0.15

	# Ajuste fino de cor
	env.adjustment_enabled = true
	env.adjustment_brightness = 1.0
	env.adjustment_contrast = 1.08
	env.adjustment_saturation = 1.12
	# Navegador/celular (renderizador Compatibility): não há SSAO nem luz rebatida e as cores saem lavadas;
	# menos luz de céu e exposição devolvem o contraste
	if _compat():
		env.ambient_light_energy = 0.6
		env.tonemap_exposure = 0.8
		env.adjustment_saturation = 1.0
		env.adjustment_contrast = 1.12
	return env


static func _compat() -> bool:
	return RenderingServer.get_rendering_device() == null


func _criar_atributos_de_camera() -> CameraAttributesPractical:
	var cam := CameraAttributesPractical.new()
	cam.exposure_multiplier = 1.0
	cam.dof_blur_far_enabled = profundidade_de_campo and qualidade != Qualidade.BAIXA
	cam.dof_blur_far_distance = 55.0  # a vila fica nítida, castelo e montanhas suavizam
	cam.dof_blur_far_transition = 45.0
	cam.dof_blur_near_enabled = false
	cam.dof_blur_amount = 0.06
	return cam


# ---------------------------------------------------------------- toon + contorno
const TOON := preload("res://shaders/toon.gdshader")
const CONTORNO := preload("res://shaders/contorno.gdshader")

## Troca o material de cada malha por um toon com a mesma cor/textura e adiciona contorno.
func aplicar_toon(raiz: Node) -> void:
	for filho in raiz.find_children("*", "MeshInstance3D", true, false):
		var mi := filho as MeshInstance3D
		for i in mi.get_surface_override_material_count():
			var original := mi.get_active_material(i)
			var toon := ShaderMaterial.new()
			toon.shader = TOON
			if original is BaseMaterial3D:
				toon.set_shader_parameter("cor", original.albedo_color)
				if original.albedo_texture:
					toon.set_shader_parameter("textura", original.albedo_texture)
					toon.set_shader_parameter("usar_textura", true)
			var contorno := ShaderMaterial.new()
			contorno.shader = CONTORNO
			toon.next_pass = contorno
			mi.set_surface_override_material(i, toon)


# ---------------------------------------------------------------- utilitário
func _obter_ou_criar(tipo, nome: String) -> Node:
	var no := get_node_or_null(nome)
	if not no:
		no = tipo.new()
		no.name = nome
		add_child(no)
		if Engine.is_editor_hint() and is_inside_tree():
			no.owner = get_tree().edited_scene_root
	return no
