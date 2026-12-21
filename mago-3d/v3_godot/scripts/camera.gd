class_name CameraJogo
extends Node3D
## Câmera em terceira pessoa (mesma lógica da versão web): órbita com arrastar do mouse, zoom na roda,
## Q/E giram, nunca entra no chão; antes de começar, gira devagar em volta do mago (vitrine).

var mundo: Mundo
var alvo: Jogador
var cam: Camera3D
var yaw := 0.0
var pitch := 0.2
var dist := 6.4
var cy := 0.0
var cd := 3.2
var cp := 0.05
var lado := 0.0
var tx := Vector3.ZERO
var vitrine := true
var tremor := 0.0
## Em combate a câmera sai de trás do mago para ele não tapar a criatura.
var combate := false
var _t := 0.0


func _ready() -> void:
	cam = Camera3D.new()
	cam.fov = 55
	cam.near = 0.1
	cam.far = 900
	add_child(cam)
	cam.current = true


func iniciar(pos: Vector3, yaw_jogador: float) -> void:
	tx = pos + Vector3(0, 1.12, 0)
	cy = yaw_jogador + 0.45


func _d(a: float, b: float, taxa: float, dt: float) -> float:
	return lerpf(a, b, 1.0 - exp(-taxa * dt))


func _process(dt: float) -> void:
	if alvo == null:
		return
	_t += dt
	_girar_suave(dt)
	var pv := vitrine
	if pv:
		yaw = alvo.yaw + 0.45 + sin(_t * 0.3) * 0.75
	cy += wrapf(yaw - cy, -PI, PI) * (1.0 - exp(-(6.0 if pv else 20.0) * dt))
	cd = _d(cd, 3.2 if pv else dist, 6 if pv else 3, dt)
	cp = _d(cp, 0.05 if pv else pitch, 6 if pv else 3, dt)
	var tela := get_viewport().get_visible_rect().size
	lado = _d(lado, 1.3 if pv and tela.x / tela.y > 1.15 else (0.0 if pv else (0.95 if combate else 0.0)), 3, dt)
	var p := alvo.global_position
	tx.x = _d(tx.x, p.x, 10, dt)
	tx.y = _d(tx.y, p.y + (1.12 if pv else 1.45), 5, dt)
	tx.z = _d(tx.z, p.z, 10, dt)
	var lx := tx.x - cos(cy) * lado
	var lz := tx.z + sin(cy) * lado
	var c := cos(cp)
	var pos := Vector3(lx + sin(cy) * c * cd, tx.y + sin(cp) * cd + (0.1 if pv else 0.4), lz + cos(cy) * c * cd)
	pos.y = maxf(pos.y, mundo.altura(pos.x, pos.z) + 0.6)
	tremor = maxf(0, tremor - dt * 1.5)
	var sh := tremor * tremor * 0.5
	pos += Vector3(randf() - 0.5, randf() - 0.5, randf() - 0.5) * sh
	cam.global_position = pos
	cam.look_at(Vector3(lx, tx.y + 0.1, lz))
	alvo.yaw_camera = yaw


## Sensibilidade escolhida nas opções (0,3 a 2,5; 1 = padrão).
var sensibilidade := 1.0


func girar(dx: float, dy: float) -> void:
	yaw -= dx * 0.0085 * sensibilidade
	pitch = clampf(pitch + dy * 0.0055 * sensibilidade, -0.15, 1.1)


## Sensibilidade do dedo (celular), separada da do mouse: atravessar a tela inteira gira pouco mais de meia volta.
var sensibilidade_toque := 1.0
var _sobra := Vector2.ZERO


func girar_toque(dx: float, dy: float) -> void:
	_sobra += Vector2(dx * 0.0026, dy * 0.0016) * sensibilidade_toque


## O giro do dedo entra aos poucos: tira os trancos do toque sem perder o ponto final.
func _girar_suave(dt: float) -> void:
	if _sobra.length_squared() < 0.0000001:
		return
	var parte := _sobra * (1.0 - exp(-16.0 * dt))
	_sobra -= parte
	yaw -= parte.x
	pitch = clampf(pitch + parte.y, -0.15, 1.1)


func zoom(sinal: float) -> void:
	dist = clampf(dist * (1 + sinal * 0.1), 3.5, 16)
