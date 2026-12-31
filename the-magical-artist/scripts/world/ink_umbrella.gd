class_name InkUmbrella
extends Node3D
## Um guarda-chuva de tinta: o Sakray risca o arco e o cabo, e ele o segura no ar com a mente enquanto a tinta aguenta.
## Tem o jeito das lacunas (id, que, feita, d, pinta), para a missão poder conduzir a pincelada.

const RAIO := 1.62
var id := ""
var tam := 1.0                                 # maior, para caber quem é grande
var que := "guarda_chuva"
var feita := false
var d := {"historia": true}
var _mi := MeshInstance3D.new()
var _mat: ShaderMaterial
var _tra: ShaderMaterial
var _frente := -0.05

func _init(id_: String, tam_ := 1.0) -> void: id = id_; name = id_; tam = tam_; scale = Vector3.ONE * tam
func _ready() -> void:
	_mi.mesh = WorldKit.malha("guarda_chuva"); _mi.scale = Vector3.ONE * RAIO / 1.45; _mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; add_child(_mi); var b := WorldKit.pintado("guarda_chuva"); if b == null: b = WorldKit.material()
	_mat = b.duplicate(); _mat.shader = load("res://assets/shaders/lacuna.gdshader"); _tra = ShaderMaterial.new(); _tra.shader = load("res://assets/shaders/lacuna_contorno.gdshader"); _tra.render_priority = 1; _mat.next_pass = _tra; _mat.set_shader_parameter("sempre", 1.0); _poe("que", 1); _mi.set_surface_override_material(0, _mat); leva(0.0)
func _poe(n: String, v: Variant) -> void: _mat.set_shader_parameter(n, v); _tra.set_shader_parameter(n, v)
func leva(u: float) -> void: _frente = maxf(_frente, u * 1.5 - 0.05); _poe("feito", Vector2(_frente, _frente))
func ja() -> void: pass
func perto(_p: Vector3) -> bool: return false

func pinta(rito: PaintRitual) -> float:
	var j := Game.jogador; var o := global_position; var plano := Node3D.new(); add_child(plano); plano.position = Vector3(0, 0, 1.0); Game.cam.cena(o + Vector3(0.5, 1.9 * tam, 7.4 * lerpf(1.0, tam, 0.8)), o + Vector3(0.2, 1.5 * lerpf(1.0, tam, 0.7), 0), 0.6, 38.0); await j.vai_para(Vector3(o.x - 1.7 * lerpf(1.0, tam, 0.6), o.y, 0.5), 4.0); j.vira(o + Vector3(0, 1.6, 0))
	var arco := PackedVector2Array(); for i in 41: var t := lerpf(-1.0, 1.0, i / 40.0); arco.append(Vector2(1.45 * t, 2.62 - 0.72 * t * t))
	var cabo := PackedVector2Array(); for i in 25: cabo.append(Vector2(0, lerpf(2.5, 0.25, i / 24.0)))
	var nota := await rito.conduz("", plano, [arco, cabo], leva, 1.0); leva(1.1); feita = true; rito.larga_pincel(); rito.guarda(); plano.queue_free(); Sound.toca("completo"); Game.combate.fx.clarao(o + Vector3(0, 2.2 * tam, 0.5), 3.2, 0.4, 1.0, 1.3); return nota

## A tinta acaba: ele murcha e pinga.
func derrete() -> void:
	Sound.toca("desfaz", -4.0, 1.2); Game.combate.fx.respingo(global_position + Vector3(0, 2.0, 0), Vector3.DOWN, 3.0, 22, InkFx.AZUL, 0.12, 0.8); var tw := create_tween().set_parallel(); tw.tween_property(self, "scale", Vector3(1.15, 0.05, 1.15) * scale.x, 0.4); tw.chain().tween_callback(queue_free)
