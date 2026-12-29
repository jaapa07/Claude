class_name PostFx
extends Node
## Acabamento de cinema: profundidade de campo no 3D e brilho, cor e vinheta por cima. A câmera do jogo cria um e avisa a distância do foco.

var fundo := MeshInstance3D.new()
var tela := ColorRect.new()
var _camada := CanvasLayer.new()

func _init(cam: Camera3D) -> void:
	name = "PostFx"
	var q := QuadMesh.new()
	q.size = Vector2.ONE
	fundo.mesh = q
	fundo.extra_cull_margin = 16384.0
	fundo.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	var m := ShaderMaterial.new()
	m.shader = load("res://assets/shaders/pos_fundo.gdshader")
	m.render_priority = -120
	fundo.material_override = m
	fundo.position.z = -1.0
	cam.add_child(fundo)
	_camada.layer = -10
	add_child(_camada)
	tela.set_anchors_preset(Control.PRESET_FULL_RECT)
	tela.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var f := ShaderMaterial.new()
	f.shader = load("res://assets/shaders/pos_final.gdshader")
	tela.material = f
	_camada.add_child(tela)

## 0 = desligado, 1 = só cor e vinheta, 2 = completo.
func nivel(n: int) -> void:
	fundo.visible = n > 1
	tela.visible = n > 0
	tela.material.set_shader_parameter("brilho", 0.55 if n > 1 else 0.0)

## Distância do que está nítido; perto e longe amolecem na mesma proporção, como numa lente.
func foco(d: float) -> void:
	var m: ShaderMaterial = fundo.material_override
	m.set_shader_parameter("plano", d)
	m.set_shader_parameter("longe", Vector2(0.38, 2.5) * d)
	m.set_shader_parameter("perto", Vector2(0.30, 0.66) * d)
