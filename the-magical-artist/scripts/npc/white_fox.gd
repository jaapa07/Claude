class_name WhiteFox
extends Node3D
## A raposa branca: a forma de quem roubou o laranja. Usa o corpo de quatro patas do Lobo de Tinta, pequeno, leve e branco.

const COR := {"cor": Color("e9f1fb"), "borda": Color("8fb4e6"), "veio": Color("ff9a4a"), "plano": Color("a9c2e2"), "fundo": Color("46597c")}
var corpo: WolfBody

func _init(tam := 0.46) -> void:
	corpo = WolfBody.new(tam); add_child(corpo); for m in corpo.mats: for k: String in COR: InkMaterials.ajusta(m, k, COR[k])
	corpo.toca("sentado", 0.0)

func olha_para(p: Vector3) -> void: var d := p - global_position; rotation.y = atan2(d.x, d.z)

## Corre e some por cima de um telhado: uma arrancada e um salto comprido.
func foge(ate: Vector3, seg := 1.5) -> void:
	var de := global_position; olha_para(Vector3(ate.x, de.y, ate.z)); corpo.toca("corre", 0.05, 1.3); var fx := Game.combate.fx
	var tw := create_tween(); tw.tween_method(func(u: float) -> void:
		var p := de.lerp(ate, u); var s := smoothstep(0.42, 1.0, u); p.y = lerpf(de.y, ate.y, s) + 1.1 * sin(PI * s); global_position = p
		if u > 0.42 and corpo.clipe != "salto": corpo.toca("salto", 0.08); fx.respingo(p, Vector3.UP, 2.4, 10, [Color("ffffff"), Color("cfe0f4")], 0.10, 0.8)
		, 0.0, 1.0, seg)
