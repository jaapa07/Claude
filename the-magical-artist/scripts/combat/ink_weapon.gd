class_name InkWeapon
extends Node3D
## Uma arma de tinta: lança, espada ou escudo. Ponta em +Y, face em +Z, giro no centro. Quem move é a mente do Sakray ou um portal.

const TIPOS := {
	"lanca": {"glb": "res://assets/weapons/lanca.glb", "tex": "res://assets/weapons/lanca_cor.png", "ponta": 1.375, "base": -1.40, "largura": 0.42},
	"espada": {"glb": "res://assets/weapons/espada.glb", "tex": "res://assets/weapons/espada_cor.png", "ponta": 1.12, "base": -1.12, "largura": 0.62},
	"pincel": {"glb": "res://assets/weapons/pincel.glb", "tex": "res://assets/weapons/pincel_cor.png", "ponta": 1.375, "base": -1.40, "largura": 0.42},      # o da mãe do Sakray (capítulo 16)
	"escudo": {"glb": "res://assets/weapons/escudo.glb", "tex": "res://assets/weapons/escudo_cor.png", "ponta": 0.75, "base": -0.75, "largura": 0.5},
	"escudo2": {"glb": "res://assets/weapons/escudo2.glb", "tex": "res://assets/weapons/escudo2_cor.png", "ponta": 0.75, "base": -0.75, "largura": 0.5},
}
var tipo := "lanca"
var mats: Array[ShaderMaterial] = []
var rastro: InkTrail

func _init(t := "lanca") -> void:
	tipo = t; var d: Dictionary = TIPOS[t]; var o: Node3D = (load(d.glb) as PackedScene).instantiate(); add_child(o)
	for m in InkMaterials.malhas(o):
		m.extra_cull_margin = 1.0; m.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		for s in m.mesh.get_surface_count(): var mt := InkMaterials.vivo(load(d.tex) if m.mesh.surface_get_material(s).resource_name == "tinta" else preload("res://assets/weapons/armas_cor.png")); mt.set_shader_parameter("solto", 0.03); mt.set_shader_parameter("energia", 1.5); m.set_surface_override_material(s, mt); mats.append(mt)

func _ready() -> void: rastro = InkTrail.new().estilo("luz"); rastro.vida = 0.30; add_child(rastro)

func parametro(nome: StringName, v: Variant) -> void:
	for m in mats: InkMaterials.ajusta(m, nome, v)

func ponta() -> Vector3: return global_transform * Vector3(0, float(TIPOS[tipo].ponta), 0)
func base() -> Vector3: return global_transform * Vector3(0, float(TIPOS[tipo].base), 0)

## Esconde o que ainda está atrás do portal; `null` libera a arma inteira.
func atravessa(p: LightPortal) -> void: parametro("portal", p.plano() if p else Vector4.ZERO)
