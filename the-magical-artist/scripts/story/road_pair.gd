class_name RoadPair
extends Node3D
## A lembrança da estrada (capítulo 9): a menina anda ao lado do Sakray e o guarda-chuva vai com os dois, inclinado para o lado dela. O nó vive entre os passos de scripts/story/rain_road.gd.

var menina: FestivalBody
var guarda: InkUmbrella
var segue := true
var atras := 1.05                              # metros ao lado dele
var cansada := 0.0                             # 1 = devagar
var _vel := 0.0
var _pulo := 0.0
var _anda := false

static func acha() -> RoadPair: return Game.nivel.get_node_or_null("estrada") as RoadPair if Game.nivel else null
func _init() -> void: name = "estrada"

func poe_menina(p: Vector3) -> void:
	menina = FestivalBody.new("festeira", -1, 2, 0); add_child(menina); menina.tinta(0.0); menina.ganha_rosto(3); menina.scale = Vector3.ONE * 0.70; menina.global_position = p; menina.rotation.y = 0.7
func pula() -> void: _pulo = 0.001
func senta(p: Vector3, giro := 0.2) -> void: segue = false; menina.global_position = p; menina.rotation.y = giro; menina.toca("sentada", 0.4)
func centro() -> Vector3: return menina.global_position + Vector3(0, 0.75, 0)

func _process(dt: float) -> void:
	var j := Game.jogador; if j == null: return
	if menina and segue:
		var alvo := j.global_position + Vector3(atras, 0, -0.35); alvo.z = clampf(alvo.z, -1.6, 1.4); var d := alvo - menina.global_position; d.y = 0.0; var v := clampf(d.length() * 3.0, 0.0, 6.0) * (1.0 - 0.35 * cansada); var anda := d.length() > 0.12
		if anda: menina.global_position += d.normalized() * minf(v * dt, d.length()); menina.rotation.y = lerp_angle(menina.rotation.y, atan2(d.x, d.z) if absf(d.x) > 0.3 else 0.6, 1.0 - exp(-dt * 7.0))
		if anda != _anda and (anda or d.length() < 0.10): _anda = anda; menina.toca("anda" if anda else "parado", 0.2)
		if anda: menina.ap.speed_scale = clampf(v / 1.0, 0.8, 2.4)
		if _pulo > 0.0: _pulo += dt; if _pulo > 0.55: _pulo = 0.0
		menina.global_position.y = Game.nivel.altura(menina.global_position.x) + 0.75 * sin(PI * clampf(_pulo / 0.55, 0.0, 1.0))
	if is_instance_valid(guarda):
		var c := j.global_position; if menina and segue: c = c.lerp(menina.global_position, 0.62)
		guarda.global_position = guarda.global_position.lerp(Vector3(c.x, maxf(c.y, Game.nivel.altura(c.x)) + 0.25 + 0.05 * sin(Time.get_ticks_msec() * 0.003), c.z - 0.3), 1.0 - exp(-dt * 7.0)); guarda.rotation.z = lerpf(guarda.rotation.z, -0.20, minf(dt * 4.0, 1.0))
		if randf() < dt * 10.0: var a := randf_range(-1.0, 1.0) * InkUmbrella.RAIO; Game.combate.fx.respingo(guarda.global_position + Vector3(a, 2.9 - 0.5 * absf(a), 0), Vector3.UP, 1.5, 3, [Color("16244e"), Color("9fc4f4")], 0.04, 0.3)
