class_name ControlesToque
extends Control
## Desenho do joystick virtual (celular). A lógica dos dedos fica em main.gd; aqui só se desenha.

const RAIO := 84.0

## Parte do centro que não move nada (o dedo nunca fica parado de verdade).
const ZONA_MORTA := 0.16

var ativo := false:
	set(v):
		ativo = v
		usos += int(v)
var usos := 0  # a dica some depois de alguns usos
var base := Vector2.ZERO
var dedo := Vector2.ZERO


func vetor() -> Vector2:
	if not ativo:
		return Vector2.ZERO
	var v := (dedo - base) / RAIO
	return v.limit_length(1.0)


## Comando para andar: zona morta no centro e resposta progressiva (pouco dedo = passo lento).
func comando() -> Vector2:
	var v := vetor()
	var f := v.length()
	if f <= ZONA_MORTA:
		return Vector2.ZERO
	return v / f * pow((f - ZONA_MORTA) / (1.0 - ZONA_MORTA), 1.35)


func _process(_dt: float) -> void:
	if visible:
		queue_redraw()


func _draw() -> void:
	var b := base if ativo else Vector2(150, size.y - 150)
	var a := 1.0 if ativo else 0.45
	draw_circle(b, RAIO, Color(0.05, 0.07, 0.2, 0.35 * a))
	draw_arc(b, RAIO, 0, TAU, 48, Color(1.0, 0.85, 0.45, 0.55 * a), 3.0, true)
	draw_arc(b, RAIO * 0.55, 0, TAU, 32, Color(1, 1, 1, 0.12 * a), 1.5, true)
	var k := b + vetor() * RAIO
	draw_circle(k, 34, Color(1.0, 0.88, 0.55, 0.55 * a))
	draw_arc(k, 34, 0, TAU, 32, Color(1, 1, 1, 0.7 * a), 2.0, true)
	if not ativo and usos < 6:
		var f := get_theme_default_font()
		draw_string(f, b + Vector2(-60, RAIO + 24), "mover", HORIZONTAL_ALIGNMENT_CENTER, 120, 15, Color(1, 1, 1, 0.5))
		draw_string(f, Vector2(size.x * 0.55, size.y * 0.5), "arraste: câmera   ·   toque num bicho: mira", HORIZONTAL_ALIGNMENT_CENTER, 340, 15, Color(1, 1, 1, 0.28))
