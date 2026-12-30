class_name SummonAI
extends Node3D
## Base do que sai do livro: nasce do desenho, age sozinho por um tempo e volta a ser traço.

signal acabou(quem: SummonAI)
var pagina := ""
var ficha: SummonData
var resta := 1.0
var t := 0.0
var estado := "segue"
var lado := 1.0
var yaw := 0.0
var vel := Vector3.ZERO
var mats: Array[ShaderMaterial] = []
var _some := 1.0
var _fim := false

func _ready() -> void:
	resta = ficha.duracao; lado = Game.jogador.lado; yaw = deg_to_rad(70.0) * lado; rotation.y = yaw; _corpo(); param("some", 1.0)

func _corpo() -> void: pass
func _age(_dt: float) -> void: pass
func _entra(_e: String) -> void: pass
func centro() -> Vector3: return global_position + Vector3(0, 0.9, 0)
func absorve(_dano: float, _de: Vector3) -> bool: return false
func muda(e: String) -> void: estado = e; t = 0.0; _entra(e)
func chao() -> float: return Game.nivel.altura(global_position.x)

func param(nome: StringName, v: Variant) -> void:
	for m in mats: InkMaterials.ajusta(m, nome, v)

func cores(c: Dictionary) -> void:
	for k: String in c: param(k, c[k])

func alvo(alcance := 9.0) -> InkEnemy: return Game.combate.alvo_de(global_position, lado, alcance)

## Acerta quem estiver em volta de um ponto. `com_ele`: o golpe acompanha o do Sakray e tem o mesmo peso.
func bate(p: Vector3, r: float, dano: float, forca: float, com_ele := false) -> int:
	var n := 0
	for e: InkEnemy in Game.combate.inimigos.duplicate():
		if e.vivo() and e.alvejavel and e.centro().distance_to(p) < r + e.raio: Game.combate.acerta(e, dano, forca, e.centro().lerp(p, 0.4), global_position, not com_ele, pagina); n += 1
	for o: InkOrb in Game.combate.orbes.duplicate():
		if o.hostil and o.global_position.distance_to(p) < r: o.rebate(p)
	return n

func vira_para(p: Vector3, dt: float, rap := 9.0) -> void:
	var d := p - global_position
	if absf(d.x) > 0.05: lado = signf(d.x)
	yaw = lerp_angle(yaw, atan2(d.x, d.z), 1.0 - exp(-dt * rap)); rotation.y = yaw

## A tinta se desfaz e volta para o livro.
func some() -> void:
	if _fim: return
	_fim = true; _some = 0.0; acabou.emit(self); var j := Game.jogador; Sound.toca("desfaz", -5.0, 1.2)
	Game.combate.fx.flui(centro(), func() -> Vector3: return j.corpo.mao("L"), 6, 0.75, "tinta", 0.11, 1.1); Game.combate.fx.respingo(centro(), Vector3.UP, 4.0, 18, InkFx.AZUL, 0.14, 0.7)

func _process(dt: float) -> void:
	t += dt
	if _fim:
		_some = minf(_some + dt * 1.7, 1.0); param("some", _some)
		if _some >= 1.0: queue_free()
		return
	if _some > 0.0: _some = maxf(_some - dt * 3.2, 0.0); param("some", _some)
	if not Game.cena: resta -= dt
	if resta <= 0.0: some(); return
	_age(dt)
