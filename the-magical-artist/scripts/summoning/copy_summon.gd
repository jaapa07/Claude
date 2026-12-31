extends SummonAI
## A página Cópia: duas gemas de tinta, uma roxa e uma dourada, giram ao lado dele. A próxima página chamada sai em dobro (SummonManager._dobra) e elas viram a cópia.

const FORMAS := preload("res://scripts/vfx/page_shapes.gd")
var _gemas: Array[MeshInstance3D] = []
var _fitas: Array[InkTrail] = []

func _corpo() -> void:
	rotation = Vector3.ZERO; Sound.toca("copia", -3.0, 1.2)
	for k in 2:
		var g := FORMAS.peca("gema", mats, 2.0); add_child(g); _gemas.append(g); var f := InkTrail.new().estilo("sombra" if k == 0 else "luz"); f.vida = 0.42; f.max_pontos = 36; add_child(f); _fitas.append(f)
	param("energia", 2.4); InkMaterials.ajusta(mats[0], "cor", Color("9a5cff")); InkMaterials.ajusta(mats[1], "cor", Color("ffc23d")); InkMaterials.ajusta(mats[0], "veio", Color("d9b8ff")); InkMaterials.ajusta(mats[0], "plano", Color("4a1a8c")); InkMaterials.ajusta(mats[0], "borda", Color("9a5cff")); InkMaterials.ajusta(mats[1], "plano", Color("5a3408")); InkMaterials.ajusta(mats[1], "borda", Color("ffc23d")); InkMaterials.ajusta(mats[1], "veio", Color("ffe6a0"))

func centro() -> Vector3: return global_position

func _age(dt: float) -> void:
	var j := Game.jogador; global_position = global_position.lerp(j.global_position + Vector3(-j.lado * 0.75, 1.75 + 0.06 * sin(t * 2.0), 0.15), 1.0 - exp(-dt * 8.0))
	for k in 2: var a := t * 3.4 + PI * k; var p := Vector3(cos(a) * 0.42, 0.13 * sin(a * 2.0), sin(a) * 0.30); _gemas[k].position = p; _gemas[k].rotation.y = t * 2.0; _gemas[k].scale = Vector3.ONE * (1.55 + 0.10 * sin(t * 6.0 + k)); _fitas[k].ponto(global_position + p, 0.10, 0.9)

## Entregou a cópia: as gemas voam para onde ela nasce.
func usa(onde: Vector3) -> void:
	if _fim: return
	for k in 2: Game.combate.fx.flui(_gemas[k].global_position, func() -> Vector3: return onde, 3, 0.35, "luz" if k else "sombra", 0.12, 0.6)
	some()
