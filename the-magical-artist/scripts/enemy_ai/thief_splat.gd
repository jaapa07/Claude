class_name ThiefSplat
extends SplatEnemy
## O respingo que fugiu com o tinteiro da loja: provoca, corre deixando gotas pelo caminho e cansa. Três toques e ele devolve.

var rota: Array = []                            # x por onde ele passa, um depois do outro, em volta
var toques := 3
var _i := 0
var _tempo := 0.0
var _gota := 0.0
var _calma := 0.0                               # logo depois de um toque ninguém o acerta
var _carga: Node3D

func _init() -> void: super._init(); tom = TONS[0]

func _corpo() -> void:
	super._corpo(); _carga = Node3D.new(); add_child(_carga); var v := WorldKit.peca("vaso"); _carga.add_child(v); v.scale = Vector3.ONE * 0.46

func _pode_atacar() -> bool: return false

func recebe(_dano: float, dir: Vector3, _forca: float) -> void:
	if _morto or _calma > 0.0 or estado == "nasce": return
	toques -= 1; _calma = 1.0; _flash = 1.0; _est_v = -8.0; Sound.toca("guincho", 2.0, 1.25); Game.combate.gotas.solta(centro(), 4 if toques > 0 else 7, false, dir)
	if toques <= 0: _entrega(); morre(); return
	Game.hud.palavras.diz(["", "só mais uma!", "mais duas!"][mini(toques, 2)], centro() + Vector3(0, 0.9, 0), tom.lightened(0.35), 44, 0.8); vel = dir * 5.0; _vy = 4.4; muda("foge")

## O tinteiro volta voando para a mão de quem correu atrás.
func _entrega() -> void:
	var c := _carga; var de := c.global_position; remove_child(c); Game.combate.add_child(c); c.global_position = de; var j := Game.jogador; var tw := c.create_tween()
	tw.tween_method(func(u: float) -> void: c.global_position = de.lerp(j.centro() + Vector3(0, 0.2, 0.35), u) + Vector3(0, 1.5 * sin(PI * u), 0); c.rotation.z = u * TAU, 0.0, 1.0, 0.75).set_trans(Tween.TRANS_SINE)
	tw.tween_callback(func() -> void: Sound.toca("cheio", -3.0); Game.combate.fx.clarao(j.centro() + Vector3(0, 0.2, 0.5), 2.2, 0.35, 1.0, 1.4); Game.combate.fx.respingo(j.centro(), Vector3.UP, 4.0, 20, InkFx.AZUL, 0.10, 0.7); c.queue_free())

func _ia(dt: float) -> void:
	_tempo += dt; _calma = maxf(_calma - dt, 0.0); alvejavel = _calma <= 0.0; var j := Game.jogador; var longe := absf(j.global_position.x - global_position.x); var chao_ := _y <= 0.001
	match estado:
		"espera", "tonta":                                                                      # dança na frente dele até ele vir
			vel = vel.move_toward(Vector3.ZERO, dt * 14.0); if chao_ and fmod(t, 0.6) < dt: _vy = 2.6; if t > 0.6 and randf() < 0.5: Sound.toca("guincho", -9.0, randf_range(1.2, 1.5))
			if (longe < 4.6 and t > 0.5) or t > 6.0: muda("foge")
		"foge":
			var l := float(rota[_i]) - global_position.x; if absf(l) < 0.6: _i = (_i + 1) % rota.size()
			var v := clampf(7.8 - longe * 0.62, 3.0, 6.6) * (1.0 if _tempo < 22.0 else 0.5); vel.x = move_toward(vel.x, signf(l) * v, dt * 34.0); vel.z = 1.7 * cos(_tempo * 2.7)
			if chao_ and t > 0.05: _vy = 4.8 if longe < 1.7 and signf(j.global_position.x - global_position.x) == signf(l) else 2.3; _est_v = 5.0          # passa por cima de quem estiver no caminho
			_gota -= absf(vel.x) * dt; if _gota <= 0.0: _gota = 1.7; Game.combate.gotas.solta(centro(), 1, false, Vector3(-signf(vel.x) * 0.6, 0, 0))
			if t > 2.4 and chao_: muda("cansa")
		"cansa":
			vel = vel.move_toward(Vector3.ZERO, dt * 18.0); _est_v += sin(t * 17.0) * dt * 46.0
			if t > (1.15 if _tempo < 22.0 else 2.0): muda("foge")
		_: muda("foge")

func _pose(dt: float) -> void:
	super._pose(dt)
	if is_instance_valid(_carga) and _carga.get_parent() == self: _carga.position = Vector3(0, alto * 0.86 * (1.0 + _est), 0); _carga.rotation.z = 0.16 * sin(_tempo * 11.0); _carga.visible = _some < 0.5
