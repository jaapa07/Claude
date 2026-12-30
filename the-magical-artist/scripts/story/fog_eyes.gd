extends StoryScene
## Olhos no branco (jogada): enquanto a neblina dorme, anda; quando os olhos acendem, ninguém se mexe. Quem se mexe leva um Uivo.
## passo: {ate: [x, x...], arena: [a, b], falas: [[quem, texto]], pego: [[quem, texto]], quem: [ids das sombras que vêm atrás]}

const FOLGA := 0.70                            # do rosnado até valer
const ABERTOS := 2.0
var _nos: Array[Node3D] = []
var _pegos := 0

func _cena(p: Dictionary) -> void:
	var lim := j.limite; var s := signf(float(p.ate[0]) - j.global_position.x); var i := 0
	while i < (p.ate as Array).size():
		var x: float = p.ate[i]; j.limite = Vector2(lim.x, x) if s > 0.0 else Vector2(x, lim.y); m.quieto = false; m.alvo_x = x - s * 0.1; var t := 0.0; var calmo := randf_range(1.6, 2.4)
		var k := 0; for id: String in p.get("quem", []): k += 1; var v := m.bichos.quem(id); if v: v.vai_para(m.bichos.ponto(x - s * (1.2 * k + 0.4), 0.45 * (k % 3) - 0.5), 2.6)
		while t < calmo or absf(j.global_position.x - x) > 0.8 or not j.is_on_floor(): await _quadro(); t += m.get_physics_process_delta_time()
		m.quieto = true; _acende(x, 4 + i); Sound.toca("rosna", -3.0, 0.8); hud.palavras.diz("!", j.centro() + Vector3(0, 1.3, 0.2), Color("ff9a5a"), 60, 0.9); await m.get_tree().create_timer(FOLGA, false).timeout; t = 0.0; var ok := true
		while t < ABERTOS and ok: await _quadro(); t += m.get_physics_process_delta_time(); ok = Vector2(j.velocity.x, j.velocity.z).length() < 1.0 and j.is_on_floor() and j.livre()
		m.quieto = false; _apaga()
		if ok: hud.voz.fala(p.falas[i % (p.falas as Array).size()][0], p.falas[i % (p.falas as Array).size()][1]); Sound.toca("nota", -5.0, PaintGap.ESCALA[i + 1]); i += 1; continue
		m.sustos += 1; var a: Array = p.pego[_pegos % (p.pego as Array).size()]; _pegos += 1; hud.voz.ja(a[0], a[1]); m.alvo_x = INF; await m._luta({"arena": p.arena, "musica": "combate", "depois": Sound.tocando, "ondas": [[["uivo", x + 4.5 * s, 0.3]]]})
	j.limite = lim; m.alvo_x = INF; m.quieto = false

func _quadro() -> void: await m.get_tree().physics_frame; if not m.is_inside_tree(): await m.nunca

func _acende(x: float, n: int) -> void:
	var qm := SphereMesh.new(); qm.radius = 0.15; qm.height = 0.20; var mt := StandardMaterial3D.new(); mt.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; mt.albedo_color = Color("ffc21f"); mt.disable_fog = true; var cm := _cabeca(); var sm := StandardMaterial3D.new(); sm.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; sm.albedo_color = Color("10142e"); sm.disable_fog = true; sm.cull_mode = BaseMaterial3D.CULL_DISABLED
	for i in n:
		var par := Node3D.new(); Game.nivel.add_child(par); var px := x + lerpf(-7.0, 7.0, (i + randf_range(0.2, 0.8)) / n); par.global_position = Vector3(px, chao(px) + randf_range(0.75, 1.7), randf_range(-3.0, -1.9)); par.rotation.z = randf_range(-0.12, 0.12); par.scale = Vector3(1, 0.05, 1)
		var vulto := MeshInstance3D.new(); vulto.mesh = cm; vulto.material_override = sm; vulto.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; par.add_child(vulto); vulto.position = Vector3(0, 0, -0.10)
		for l: float in [-1.0, 1.0]: var o := MeshInstance3D.new(); o.mesh = qm; o.material_override = mt; o.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; par.add_child(o); o.position.x = 0.27 * l; o.rotation.z = -0.35 * l; o.scale = Vector3(1.35, 0.8, 0.4)
		par.create_tween().tween_property(par, "scale:y", 1.0, 0.22).set_delay(0.06 * i); fx.clarao(par.global_position + Vector3(0, 0, 0.2), 0.9, 0.3, 0.6, 0.6); _nos.append(par)

func _apaga() -> void:
	for q in _nos: if is_instance_valid(q): var tw := q.create_tween(); tw.tween_property(q, "scale:y", 0.02, 0.14).set_delay(randf() * 0.2); tw.tween_callback(q.queue_free)
	_nos.clear()

## A cabeça de lobo mal copiada que segura os olhos.
func _cabeca() -> ArrayMesh:
	var b := PackedVector2Array([Vector2(-0.62, 0.02), Vector2(-0.58, 0.72), Vector2(-0.26, 0.34), Vector2(0.24, 0.36), Vector2(0.60, 0.66), Vector2(0.60, 0.0), Vector2(0.34, -0.34), Vector2(0.18, -0.70), Vector2(-0.12, -0.78), Vector2(-0.30, -0.36)]); var st := SurfaceTool.new(); st.begin(Mesh.PRIMITIVE_TRIANGLES)
	for i in b.size(): for q: Vector2 in [Vector2(0, -0.05), b[i], b[(i + 1) % b.size()]]: st.add_vertex(Vector3(q.x, q.y, 0))
	return st.commit()
