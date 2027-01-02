class_name BookShelf
extends WallGate
## Uma estante de pé no pátio (capítulo 17). Para os monstros é um portão: eles vão atrás dos livros, não do Sakray. Caída, ela só tomba; ninguém perde a luta por isso.
## O rasgo no meio dela se costura depois (sew_shelves.gd).

const ESC := 0.48
var rasgo: MeshInstance3D
var _barra: MeshInstance3D
var _peca: MeshInstance3D
var _fundo: MeshInstance3D
var vigiada := false                           # no meio da luta: a barra fica à vista

func _ready() -> void:
	add_to_group("estante_de_pe"); _peca = WorldKit.peca("bb_estante" if numero % 2 else "bb_estante_b"); _peca.scale = Vector3.ONE * ESC; _peca.lod_bias = 0.22; _peca.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; add_child(_peca)
	var f := StoryScene.quadro(null, Vector2(2.72, 0.3)); (f.material_override as StandardMaterial3D).albedo_color = Color("1a1230"); _barra = StoryScene.quadro(null, Vector2(2.6, 0.18)); (_barra.material_override as StandardMaterial3D).albedo_color = Color("4f9cff"); add_child(_barra); add_child(f); _fundo = f; _barra.position = Vector3(0, 4.4, 0.52); f.position = Vector3(0, 4.4, 0.5); _barra.visible = false; f.visible = false
func centro() -> Vector3: return global_position + Vector3(0, 1.5, 0.6)
func frente(dx := 0.0) -> Vector3: return Vector3(global_position.x + clampf(dx, -1.9, 1.9), global_position.y, global_position.z + 1.5)
func toca(p: Vector3, r: float) -> bool: return not caido and absf(p.x - global_position.x) < 2.9 + r * 0.5 and p.z - r < global_position.z + 1.3 and p.y < global_position.y + 3.6
func perto(_p: Vector3) -> bool: return false
func arruma(maximo := 100.0) -> void: vida_max = maximo; vida = maximo; caido = false; feita = true; cerca = 9.0; _tomba = 0.0
func cai() -> void:
	if caido: return
	caido = true; vida = 0.0; _solta(26); Sound.toca("pancada", 0.0, 0.7); Sound.toca("papel", 0.0, 0.7); Game.cam.treme(0.8); caiu.emit()
## Páginas que voam dela.
func _solta(n: int) -> void: Game.combate.fx.respingo(centro(), Vector3(0, 0.9, 0.7), 5.0, n, [Color("fff3d6"), Color("e8d6a8"), Color("c9a86a")], 0.16, 1.1, 0.5)
func apanha(dano: float, de: Vector3) -> void:
	if caido or _calma > 0.0: return
	_calma = 0.12; cerca = 0.0; _treme = 1.0; vida -= dano; _solta(5); Sound.toca("papel", -3.0, 0.8); apanhou.emit(dano)
	if vida <= 0.0: cai()
func _process(dt: float) -> void:
	_t += dt; cerca += dt; _calma -= dt; _treme = maxf(_treme - dt * 3.4, 0.0); _tomba = move_toward(_tomba, 1.0 if caido else 0.0, dt * 2.4); var k := _tomba * _tomba
	_peca.rotation = Vector3(-0.42 * k, 0, 0.03 * _treme * sin(_t * 44.0) + 0.10 * k); _barra.visible = (vigiada or cerca < 4.0) and not caido; _fundo.visible = _barra.visible; var f := fracao(); _barra.scale.x = maxf(f, 0.02); (_barra.material_override as StandardMaterial3D).albedo_color = Color("4f9cff").lerp(Color("ff4a7a"), 1.0 - f)
## Volta a ficar de pé, sem luta.
func ergue() -> void: caido = false; vida = vida_max

## As três do pátio. Quem chega por um jogo salvo as encontra no lugar.
static func todas(l: Array) -> Array:
	var ja := Game.get_tree().get_nodes_in_group("estante_de_pe"); if ja.size() >= l.size(): ja.sort_custom(func(a: BookShelf, b: BookShelf) -> bool: return a.position.x < b.position.x); return ja
	var r: Array = []
	for i in l.size(): var e := BookShelf.new({"id": "estante_%d" % (i + 1), "x": l[i][0], "y": Game.nivel.altura(l[i][0]), "z": l[i][1]}); Game.nivel.add_child(e); e.rotation.y = deg_to_rad(l[i][2]); r.append(e)
	return r
