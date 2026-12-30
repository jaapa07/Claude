class_name SplatEnemy
extends StainEnemy
## Respingo: um pingo de tinta que roubou uma cor. Vem em bando, pula em cima dele e estoura no primeiro golpe, devolvendo a cor ao chão.

const TONS := [Color("ff4f93"), Color("ffc21a"), Color("17c3b2"), Color("ff7a1f"), Color("86d61f")]
const JUNTOS := 2                               # quantos dão o bote ao mesmo tempo
static var _vez := 0
var tom := Color.WHITE

func _init() -> void: _vez += 1; tom = TONS[_vez % TONS.size()]; pequena = true; _pulo = 2.7; _salto = 5.0; _prepara = 0.45; _folego = 0.95

func _molde() -> String: return "mancha_viva"
func tinta() -> Array: return [tom.darkened(0.45), tom]

## A cor roubada aparece no corpo dele; só os olhos continuam da sombra.
func cores(_c: Dictionary) -> void: super.cores({"cor": tom.darkened(0.6), "borda": tom.lightened(0.18), "veio": Color(2.4, 2.2, 1.9), "plano": tom.darkened(0.15), "fundo": tom.darkened(0.50), "usa_tex": 0.42})

func _pode_atacar() -> bool:
	var n := 0
	for e in Game.combate.inimigos: if e != self and e is SplatEnemy and e.estado in ["arma", "bote"]: n += 1
	return n < JUNTOS

func _entra(e: String) -> void:
	if e == "arma": Sound.toca("guincho", -3.0, randf_range(0.9, 1.25)); return
	super._entra(e); if e == "espera": _espera = randf_range(0.05, 0.40)

func _brota() -> void: var f := Game.combate.fx; f.mancha(Vector3(global_position.x, chao(), global_position.z), 0.9, tinta(), 2.0); f.respingo(global_position, Vector3.UP, 3.6, 10, tinta(), 0.10, 0.55, 0.5); Sound.toca("guincho", -6.0, randf_range(1.0, 1.4)); _vy = 4.2

func _desfaz() -> void:
	var f := Game.combate.fx; var p := Vector3(global_position.x, chao(), global_position.z); Sound.toca("estoura", -1.0, randf_range(0.9, 1.25)); f.respingo(centro(), Vector3.UP, 5.0, 22, tinta(), 0.13, 0.75); f.clarao(centro() + Vector3(0, 0, 0.3), 1.1, 0.14, 0.9, 1.0); f.mancha(p, randf_range(1.5, 2.1), tinta(), 14.0)
	if Game.combate.gotas: Game.combate.gotas.solta(centro(), 1, false, Vector3.ZERO, [tom])
	for e in Game.combate.inimigos:                                                      # os outros levam um susto e pulam para longe
		if e is SplatEnemy and e != self and e.vivo() and e.global_position.distance_to(global_position) < 2.0 and e.estado in ["espera", "pula", "recupera"]: var d: Vector3 = e.global_position - global_position; d.y = 0.0; e.vel = d.normalized() * 3.4; e._vy = 3.0; e.estado = "tonta"; e.t = -0.1
