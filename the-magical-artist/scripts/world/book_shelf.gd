class_name BookShelf
extends WallGate
## Uma estante de pé no pátio (capítulo 17). Para os monstros é um portão: eles vão atrás dos livros, não do Sakray. Caída, ela só tomba; ninguém perde a luta por isso.
## O rasgo no meio dela se costura depois (sew_shelves.gd).

const ESC := 0.48
var rasgo: MeshInstance3D
var _barra: MeshInstance3D
var _peca: MeshInstance3D
var _fundo: MeshInstance3D
var _halo: MeshInstance3D                     # a luz de tinta atrás dela: azul em paz, roxa e pulsando quando estão em cima
var _luz := 0.0
var vigiada := false                           # no meio da luta: a barra fica à vista

func _ready() -> void:
	add_to_group("estante_de_pe"); _peca = WorldKit.peca("bb_estante" if numero % 2 else "bb_estante_b"); _de_longe(_peca, _peca.name); _peca.scale = Vector3.ONE * ESC; _peca.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; add_child(_peca)
	var f := StoryScene.quadro(null, Vector2(2.72, 0.3)); (f.material_override as StandardMaterial3D).albedo_color = Color("1a1230"); _barra = StoryScene.quadro(null, Vector2(2.6, 0.18)); (_barra.material_override as StandardMaterial3D).albedo_color = Color("4f9cff"); add_child(_barra); add_child(f); _fundo = f; _barra.position = Vector3(0, 4.4, 0.52); f.position = Vector3(0, 4.4, 0.5); _barra.visible = false; f.visible = false
	_halo = StoryScene.quadro(mancha(), Vector2(10.4, 7.6)); _halo.position = Vector3(0, 1.9, -0.75); _halo.visible = false; add_child(_halo)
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
	var perigo := clampf(1.6 - cerca, 0.0, 1.0); _luz = move_toward(_luz, 1.0 if vigiada and not caido else 0.0, dt * 1.6); _halo.visible = _luz > 0.01
	if _halo.visible: (_halo.material_override as StandardMaterial3D).albedo_color = Color(Color("4f9cff").lerp(Color("e040ff"), perigo), _luz * lerpf(0.62, 0.75 + 0.25 * sin(_t * 11.0), perigo)); _fundo.scale.y = 1.0 + 0.9 * perigo * (0.5 + 0.5 * sin(_t * 11.0)); (_fundo.material_override as StandardMaterial3D).albedo_color = Color("1a1230").lerp(Color("e040ff"), perigo)
	_peca.rotation = Vector3(-0.42 * k, 0, 0.03 * _treme * sin(_t * 44.0) + 0.10 * k); _barra.visible = (vigiada or cerca < 4.0) and not caido; _fundo.visible = _barra.visible; var f := fracao(); _barra.scale.x = maxf(f, 0.02); (_barra.material_override as StandardMaterial3D).albedo_color = Color("4f9cff").lerp(Color("ff4a7a"), 1.0 - f)
## Volta a ficar de pé, sem luta.
func ergue() -> void: caido = false; vida = vida_max

func em_perigo() -> bool: return not caido and cerca < 1.6
static var _tx: GradientTexture2D
static func mancha() -> GradientTexture2D:
	if _tx == null:
		var g := Gradient.new(); g.colors = PackedColorArray([Color.WHITE, Color.WHITE, Color(1, 1, 1, 0)]); g.offsets = PackedFloat32Array([0.0, 0.45, 1.0]); _tx = GradientTexture2D.new(); _tx.gradient = g; _tx.fill = GradientTexture2D.FILL_RADIAL; _tx.fill_from = Vector2(0.5, 0.5); _tx.fill_to = Vector2(1.0, 0.5); _tx.width = 64; _tx.height = 64
	return _tx

## O pátio visto de perto não precisa do fundo inteiro: as torres e as estantes de trás eram 150 mil triângulos. De frente nada muda (tools/arte/longe.gd).
static func alivia_fundo() -> void:
	for nome: String in ["bb_torre", "bb_estante", "bb_estante_b"]:
		for mi: Node in Game.nivel.pecas.get(nome, []): if mi is MeshInstance3D and mi.position.z < -9.0: _de_longe(mi, nome)
	for no: Node in Game.nivel.get_children(): if no is MultiMeshInstance3D and no.cast_shadow == GeometryInstance3D.SHADOW_CASTING_SETTING_SHADOWS_ONLY and no.multimesh.mesh is ArrayMesh: no.lod_bias = minf(no.lod_bias, 0.12)
	for q: String in Game.missoes.gente: simples(Game.missoes.gente[q], 0.3)
	for n: Node in Game.nivel.get_children(): if String(n.name).begins_with("fechadura_") or String(n.name).begins_with("rolo_"): simples(n, 0.15)
## Peça longe da ação perde o contorno por um tempo (é a mesma malha desenhada duas vezes). Devolve [malha, superfície, como estava] para `com_contorno`.
static func sem_contorno(nos: Array) -> Array:
	var l := []
	for n: Node in nos:
		var malhas: Array = n.find_children("*", "MeshInstance3D", true, false); if n is MeshInstance3D: malhas.append(n)
		for g: MeshInstance3D in malhas:
			if g.mesh == null: continue
			if g.material_override:
				if g.material_override.next_pass: l.append([g, -1, g.material_override]); g.material_override = g.material_override.duplicate(); g.material_override.next_pass = null
				continue
			for s in g.mesh.get_surface_count():
				var mt := g.get_active_material(s); if mt == null or mt.next_pass == null: continue
				l.append([g, s, g.get_surface_override_material(s)]); var so := mt.duplicate(); so.next_pass = null; g.set_surface_override_material(s, so)
	return l
static func com_contorno(l: Array) -> void:
	for q: Array in l:
		if not is_instance_valid(q[0]): continue
		if int(q[1]) < 0: q[0].material_override = q[2]
		else: q[0].set_surface_override_material(q[1], q[2])

static func simples(n: Node, k: float) -> void: for g: Node in n.find_children("*", "MeshInstance3D", true, false): g.lod_bias = minf(g.lod_bias, k)
static func _de_longe(mi: MeshInstance3D, nome: String) -> void:
	if mi.has_meta("longe"): return
	mi.set_meta("longe", true); var m: ShaderMaterial = mi.get_active_material(0); var so: ShaderMaterial = m.duplicate(); so.next_pass = null; mi.set_surface_override_material(0, null); mi.mesh = load("res://assets/environments/pecas/longe/%s.res" % nome); mi.set_surface_override_material(0, so); mi.set_surface_override_material(1, m.next_pass)

## As três do pátio. Quem chega por um jogo salvo as encontra no lugar.
static func todas(l: Array) -> Array:
	var ja := Game.get_tree().get_nodes_in_group("estante_de_pe"); if ja.size() >= l.size(): ja.sort_custom(func(a: BookShelf, b: BookShelf) -> bool: return a.position.x < b.position.x); return ja
	var r: Array = []
	for i in l.size(): var e := BookShelf.new({"id": "estante_%d" % (i + 1), "x": l[i][0], "y": Game.nivel.altura(l[i][0]), "z": l[i][1]}); Game.nivel.add_child(e); e.rotation.y = deg_to_rad(l[i][2]); r.append(e)
	return r
