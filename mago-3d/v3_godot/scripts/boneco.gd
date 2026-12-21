class_name Boneco
extends Node3D
## Boneco de treino: balança como mola quando atingido e pisca ao receber dano.

var modelo: Node3D
var mats: Array[ShaderMaterial] = []
var inclinacao := Vector2.ZERO
var vel := Vector2.ZERO
var brilho := 0.0
# alvo para as magias (mira e colisão)
var raio_alvo := 0.7
var altura_alvo := 1.45
var meia_altura := 1.15
var miravel := true


func _ready() -> void:
	modelo = (load("res://assets/mundo/boneco_treino.glb") as PackedScene).instantiate()
	add_child(modelo)
	mats = Materiais.converter(modelo, true, true)


func acertar(dir: Vector3, forca: float) -> void:
	brilho = 1.0
	var d := Vector2(dir.x, dir.z)
	if d.length() > 0.01:
		vel += d.normalized() * forca


func _process(dt: float) -> void:
	vel += (-40.0 * inclinacao - 5.0 * vel) * dt
	inclinacao += vel * dt * 0.25
	# inclinação no espaço do boneco (ele está girado para a praça)
	var local := Vector3(inclinacao.x, 0, inclinacao.y).rotated(Vector3.UP, -rotation.y)
	modelo.rotation.x = clampf(local.z, -0.5, 0.5)
	modelo.rotation.z = -clampf(local.x, -0.5, 0.5)
	if brilho > 0:
		brilho = maxf(0, brilho - dt * 4)
		var c := Color(brilho, brilho * 0.9, brilho * 0.8)
		for m in mats:
			m.set_shader_parameter("realce", c)
