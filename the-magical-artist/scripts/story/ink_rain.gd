extends StoryScene
## O segundo ato chove tinta. Quem passa sem guarda-chuva se apaga aos poucos, e a cortina grossa não deixa ninguém passar: é preciso pintar um e levá-lo por cima da cabeça.
## passo: {de, ate, pontos: [x...], dura, monstros: {"1": [[tipo, x, z]...]}, falas: {"0": [quem, texto]} (ao pintar), aviso: [quem, texto]}

const LARG := 26.0
const ALTO := 7.4
var _planos: Array[ShaderMaterial] = []
var _nos: Array[Node3D] = []
var _guarda: InkUmbrella
var _dura := 0.0
var _pinga := 0.0
var _canto := 0.0
var _forca := 0.0
var _cortina := 0.0
var p := {}

func _cena(passo: Dictionary) -> void:
	p = passo; _canto = float(p.de) - 1.0; await m.sai_cena(0.4)
	for z: float in [-3.0, 1.7]:
		var q := QuadMesh.new(); q.size = Vector2(LARG, ALTO); var mt := ShaderMaterial.new(); mt.shader = load("res://assets/shaders/chuva_tinta.gdshader"); mt.set_shader_parameter("tam", q.size); mt.set_shader_parameter("passo", 0.22 if z < 0.0 else 0.42); mt.render_priority = 2; var o := MeshInstance3D.new(); o.mesh = q; o.material_override = mt; o.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; Game.nivel.add_child(o); o.global_position = Vector3(_canto + LARG / 2.0, chao(p.de) + ALTO / 2.0, z); _planos.append(mt); _nos.append(o)
	Sound.toca("escorre", -2.0, 0.6); m.create_tween().tween_method(func(v: float) -> void: _forca = v, 0.0, 1.0, 1.2); var pontos: Array = p.pontos; hud.objetivo("Pinte um guarda-chuva"); if p.has("aviso"): hud.voz.ja(p.aviso[0], p.aviso[1])
	for k in pontos.size():
		var x: float = pontos[k]; _cortina = x + 1.5; j.limite = Vector2(float(p.de) - 9.0, _cortina); var g := InkUmbrella.new("sombrinha_%d" % k); Game.nivel.add_child(g); g.global_position = Vector3(x + 0.6, chao(x), 0.2)
		if p.get("monstros", {}).has(str(k)) and _guarda: await _briga(p.monstros[str(k)], x)
		m.alvo_x = x - 0.4
		while absf(j.global_position.x - m.alvo_x) > 1.3 or not j.is_on_floor() or not j.livre(): await _passa(); if not m.is_inside_tree(): return
		m.alvo_x = INF; if _guarda: _guarda.derrete(); _guarda = null
		await m._pinta_lacuna(g); _guarda = g; _dura = float(p.get("dura", 11.0)); if p.get("falas", {}).has(str(k)): hud.voz.ja(p.falas[str(k)][0], p.falas[str(k)][1])
		hud.objetivo("Atravesse a chuva")
	_cortina = 999.0; j.limite = Vector2(float(p.de) - 9.0, float(p.ate) + 6.0); m.alvo_x = p.ate
	while j.global_position.x < float(p.ate) - 0.5 or not j.is_on_floor() or not j.livre(): await _passa(); if not m.is_inside_tree(): return
	m.alvo_x = INF; if _guarda: _guarda.derrete(); _guarda = null
	m.create_tween().tween_method(func(v: float) -> void: _forca = v, _forca, 0.0, 1.0); for i in 70: await _passa()
	for o in _nos: o.queue_free()
	m._limites(); await m.entra_cena()

## Um quadro de chuva: o guarda-chuva vai com ele, e quem está sem ele se molha.
func _passa() -> void:
	await m.get_tree().process_frame; if not m.is_inside_tree() or m.get_tree().paused: return
	var dt := m.get_process_delta_time(); var c := j.global_position
	if _guarda and is_instance_valid(_guarda):
		if Game.combate.vivos() == 0: _dura -= dt
		_guarda.global_position = _guarda.global_position.lerp(Vector3(c.x + 0.12 * j.lado, c.y + 0.42 + 0.05 * sin(Time.get_ticks_msec() * 0.003), c.z - 0.1), 1.0 - exp(-dt * 9.0)); _guarda.rotation.z = lerpf(_guarda.rotation.z, clampf(-j.velocity.x * 0.03, -0.2, 0.2), minf(dt * 5.0, 1.0))
		if randf() < dt * 9.0: var a := randf_range(-1.0, 1.0) * InkUmbrella.RAIO; fx.respingo(_guarda.global_position + Vector3(a, 2.9 - 0.5 * absf(a), 0), Vector3(0, 1, 0), 1.6, 3, InkFx.SOMBRA, 0.05, 0.35)
		if _dura <= 0.0: _guarda.derrete(); _guarda = null
	elif c.x > float(p.de) and _forca > 0.6 and j.livre():
		_pinga -= dt
		if _pinga <= 0.0: _pinga = 0.8; j.vida = maxf(j.vida - 3.0, minf(j.vida, 18.0)); Sound.toca("pingo", -4.0, 0.8); fx.respingo(j.centro() + Vector3(0, 0.6, 0), Vector3(0, 0.3, 0.4), 2.0, 7, InkFx.SOMBRA, 0.07, 0.5); Game.mudou.emit()
	for mt in _planos: mt.set_shader_parameter("forca", _forca); mt.set_shader_parameter("cortina", _cortina - _canto); mt.set_shader_parameter("abrigo", Vector4(_guarda.global_position.x - _canto, _guarda.global_position.y + 2.35 - chao(p.de), InkUmbrella.RAIO, 1.0) if _guarda else Vector4.ZERO)

## Debaixo do guarda-chuva também se luta: ele fica aberto até o último cair.
func _briga(l: Array, x: float) -> void:
	var a := Vector2(maxf(float(p.de), x - 8.5), x + 1.5); m._arena(a, 10.6); hud.cala()
	while m.is_inside_tree():
		for k in l.size(): Game.combate.cria(l[k][0], Vector3(l[k][1], chao(l[k][1]), l[k][2]), {"arena": a, "nasce_t": 0.3 * k})
		while Game.combate.vivos() > 0 and j.estado != PlayerController.VENCIDO: await _passa(); if not m.is_inside_tree(): return
		if j.estado != PlayerController.VENCIDO: break
		await m._caiu(a, {"volta_x": a.x + 2.0})
	Game.dados.marcas.erase(m._chave_da_luta()); m._fim_arena({"depois": ""}); j.limite = Vector2(float(p.de) - 9.0, _cortina)
