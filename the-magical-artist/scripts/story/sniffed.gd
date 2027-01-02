extends StoryScene
## Alguém fareja (capítulo 28, jogada): os olhos do menino lobo acompanham de longe. Enquanto ele fareja o chão, dá para riscar e ver os espinhos; quando os olhos acendem, quem estiver aceso leva o bote.
## Andar pode. Riscar é que não. Uma pilha de folhas ardendo chama os olhos para ela: caminho livre enquanto queimar.
## passo: {ate: [x...], falas: [[quem, texto]...] uma por trecho, pego: [[quem, texto]...], isca: [quem, texto]}
const FOLGA := 0.95
const OLHA := 2.5
var _nos: Node3D
var _pegos := 0
var _iscou := false

func _cena(p: Dictionary) -> void:
	var b := DeepDark.aqui(); var lim := j.limite; _olhos(); var i := 0; var calmo := 1.6
	for x: float in p.ate:
		j.limite = Vector2(lim.x, x + 0.4); m.alvo_x = x; if i < (p.falas as Array).size(): hud.voz.fala(p.falas[i][0], p.falas[i][1])
		i += 1; var t := 0.0; var olhou := false                                              # cada trecho só abre depois de ele ter olhado uma vez e não visto nada
		while j.global_position.x < x - 0.5 or not j.is_on_floor() or not olhou:
			await _quadro(); t += m.get_physics_process_delta_time(); if t < calmo: continue
			var q := _ardendo(b)
			if q:                                                                                # a isca: ele vai ver o que é
				if not _iscou and p.has("isca"): _iscou = true; hud.voz.ja(p.isca[0], p.isca[1])
				_poe(q.global_position + Vector3(0.9, 0.5, -1.3)); _acende(1.0); olhou = true; while _ardendo(b) == q and j.global_position.x < x - 0.5: await _quadro()
				_apaga(); t = 0.0; continue
			_poe(Vector3(j.global_position.x + 1.9, chao(j.global_position.x) + 1.35, -3.3)); _acende(0.35); Sound.toca("rosna", -4.0, 1.25); hud.palavras.diz("!", j.centro() + Vector3(0, 1.3, 0.2), Color("ffc21f"), 56, 0.8)
			await _passa(FOLGA); _acende(1.0); var u := 0.0; var visto := 0.0
			while u < OLHA: await _quadro(); var dt := m.get_physics_process_delta_time(); u += dt; visto = visto + dt if b.k > 0.42 and j.livre() else 0.0; if visto > 0.22: break
			if visto > 0.22: await _bote(b, p); calmo = 3.0
			else: calmo = randf_range(1.9, 2.6); olhou = true
			_apaga(); t = 0.0
	j.limite = lim; m.alvo_x = INF; _apaga(); if is_instance_valid(_nos): var n := _nos; n.create_tween().tween_callback(n.queue_free).set_delay(0.5)

func _ardendo(b: DeepDark) -> Node3D:
	for q in b.pilhas: if q.acesa() and absf(q.global_position.x - j.global_position.x) < 9.0: return q
	return null
func _quadro() -> void: await m.get_tree().physics_frame; if not m.is_inside_tree(): await m.nunca
func _passa(seg: float) -> void: var t := 0.0; while t < seg: await _quadro(); t += m.get_physics_process_delta_time()

func _bote(b: DeepDark, p: Dictionary) -> void:
	m.sustos += 1; var f: Array = p.pego[_pegos % (p.pego as Array).size()]; _pegos += 1; Sound.toca("bote", 0.0, 1.1); var de := _nos.global_position; var t := 0.0
	while t < 0.28: await _quadro(); t += m.get_physics_process_delta_time(); _nos.global_position = de.lerp(j.centro() + Vector3(0.3, 0.1, 0.2), t / 0.28)
	DeepDark.fere(j, 7.0, _nos.global_position); j.velocity = Vector3(-7.0, 3.0, 0); cam.treme(0.6); fx.clarao(j.centro() + Vector3(0, 0, 0.4), 2.2, 0.2, 1.0, 1.0); b.apaga_tudo(); hud.voz.ja(f[0], f[1]); _apaga(); await _passa(0.9)

var _mt_olho := StandardMaterial3D.new()
func _olhos() -> void:
	_nos = Node3D.new(); Game.nivel.add_child(_nos); _mt_olho.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; _mt_olho.albedo_color = Color("ffc21f"); _mt_olho.disable_fog = true; var s := SphereMesh.new(); s.radius = 0.085; s.height = 0.13; s.radial_segments = 10; s.rings = 5
	var v := MeshInstance3D.new(); v.mesh = _vulto(); var e := StandardMaterial3D.new(); e.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; e.albedo_color = Color("04050f"); e.disable_fog = true; e.cull_mode = BaseMaterial3D.CULL_DISABLED; e.vertex_color_use_as_albedo = true; e.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA; v.material_override = e; v.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; _nos.add_child(v); v.position = Vector3(0, -0.02, -0.08)
	for l: float in [-1.0, 1.0]: var o := MeshInstance3D.new(); o.mesh = s; o.material_override = _mt_olho; o.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; _nos.add_child(o); o.position = Vector3(0.15 * l, 0.02, 0.0); o.rotation.z = 0.35 * l; o.scale = Vector3(1.3, 0.8, 0.4)
	_nos.visible = false
func _poe(p: Vector3) -> void: _nos.global_position = p
func _acende(k: float) -> void: _nos.visible = true; var tw := _nos.create_tween(); tw.tween_property(_nos, "scale", Vector3(1.4, 1.4 * maxf(k, 0.02), 1.4) if k < 0.9 else Vector3.ONE * 1.4, 0.16); _mt_olho.albedo_color = Color("ffc21f") * lerpf(0.6, 1.25, k)
func _apaga() -> void: if is_instance_valid(_nos): _nos.visible = false
## Menino agachado, com as orelhas do capuz.
func _vulto() -> ArrayMesh:
	var st := SurfaceTool.new(); st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var f: Array = [[0.36, 0.10], [0.33, 0.24], [0.24, 0.33], [0.06, 0.36], [-0.10, 0.32], [-0.20, 0.30], [-0.27, 0.46], [-0.40, 0.64], [-0.62, 0.74], [-0.85, 0.72], [-1.15, 0.62]]      # altura, meia largura: cabeça, ombros, e some embaixo
	for k in f.size() - 1:
		for q: Array in [[k, -1], [k, 1], [k + 1, 1], [k, -1], [k + 1, 1], [k + 1, -1]]: var y: float = f[q[0]][0]; st.set_color(Color(1, 1, 1, smoothstep(-1.1, -0.45, y))); st.add_vertex(Vector3(f[q[0]][1] * q[1], y, 0))
	st.set_color(Color.WHITE)
	for l: float in [-1.0, 1.0]: for q: Vector2 in [Vector2(0.33, 0.05), Vector2(0.37, 0.58), Vector2(0.09, 0.34)]: st.add_vertex(Vector3(q.x * l, q.y, 0))
	return st.commit()
