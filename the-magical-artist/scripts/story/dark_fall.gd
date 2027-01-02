extends StoryScene
## A queda (capítulo 28): ele cai sem ver nada. Três traços, e cada um acende por um instante o que está caindo junto; o último vira a rede em que ele pousa.
## passo: {x: onde pousa, abre: falas no escuro, vistas: [{traco, peca, falas}], rede: falas, pousa: falas}
const ALTO := 34.0
const TRACOS := {"risco": [[[-0.9, 0.25], [-0.3, -0.1], [0.3, 0.1], [0.9, -0.2]]], "onda": [[[-1.0, 0.0], [-0.5, 0.4], [0.0, 0.0], [0.5, -0.4], [1.0, 0.0]]], "rede": [[[-1.1, 0.45], [-0.6, -0.15], [0.0, -0.35], [0.6, -0.15], [1.1, 0.45]], [[1.0, 0.1], [0.4, 0.35], [-0.4, 0.35], [-1.0, 0.1]]]}
var o := Vector3.ZERO
var _cai := true

func _cena(p: Dictionary) -> void:
	var b := DeepDark.aqui(); o = Vector3(p.x, chao(p.x) + ALTO, 0.0); j.set_physics_process(false); j.velocity = Vector3.ZERO; j.global_position = o; j.corpo.base("nadar", 0.0, 0.5); b.preso = 0.12; var mt: ShaderMaterial = b.folhas_no.material_override; mt.set_shader_parameter("queda", -9.0)
	_buraco(0.10); Sound.musica("", 0.1); Sound.toca("vento", 2.0, 0.7); _balanca(); cam.cena(o + Vector3(0.8, 1.2, 6.6), o + Vector3(0.8, 0.55, 0), 0.05, 42.0); cam.salta(); await hud.pincel.lava(0.5); await espera(0.6); await falas(p.abre); hud.cala()
	m.rito.sozinho = Game.auto; var i := 0; _buraco(0.085)
	for v: Dictionary in p.vistas:
		if i == 0: hud.voz.fala("tinta", p.get("pede", "Risca, {heroi}! Qualquer coisa!"))
		var coisa := _coisa(v); await _risca(v.get("traco", "risco"), func(u: float) -> void: b.preso = 0.12 + 0.3 * u)
		b.preso = 1.0; coisa.visible = true; Sound.toca("nota_alta", -4.0, 0.8 + 0.12 * i); await falas(v.falas); hud.cala(); i += 1
		_buraco(0.085 - 0.022 * i); b.preso = 0.12; Sound.toca("sopro", -3.0, 0.8); var tw := coisa.create_tween(); tw.tween_property(coisa, "position:y", coisa.position.y + 11.0, 0.9).set_ease(Tween.EASE_IN).set_trans(Tween.TRANS_QUAD); tw.tween_callback(coisa.queue_free); await espera(0.5)
	await falas(p.rede); hud.cala(); await _risca("rede", func(u: float) -> void: b.preso = 0.12 + 0.88 * u); Sound.toca("completo")
	_cai = false; await hud.pincel.cobre(0.35); Game.nivel._lua = DeepDark.BURACO; Game.nivel.lua(1.0); m.rito.guarda(); mt.set_shader_parameter("queda", 1.0); j.global_position = Vector3(p.x, chao(p.x) + 0.06, 0.2); j.set_physics_process(true); j.corpo.rotation.z = 0.0; j.corpo.base("ajoelhado", 0.0); b.preso = -1.0; b.k = 1.0; cam.cena(Vector3(p.x + 0.9, chao(p.x) + 1.9, 6.4), Vector3(p.x + 0.9, chao(p.x) + 1.0, -0.4), 0.05, 42.0); cam.salta()
	Sound.toca("papel", 2.0, 0.8); Sound.toca("pouso", 0.0, 0.7); for k in 5: fx.respingo(Vector3(p.x + (k - 2) * 0.5, chao(p.x) + 0.1, 0.3), Vector3.UP, 4.0, 8, [Color("cedce8"), Color("8fb0d8")], 0.16, 1.1)
	await hud.pincel.lava(0.5); await espera(0.5); j.corpo.base("levantar", 0.2); await espera(0.9); j.corpo.base("loco", 0.3); await falas(p.pousa); hud.cala()

## O buraco por onde ele caiu: no alto, e cada vez menor.
func _buraco(r: float) -> void: var l := Vector4(0.60, -0.12, r, 1.0); (Game.nivel._mat_fundo as ShaderMaterial).set_shader_parameter("lua", l)
func _balanca() -> void:
	var t := 0.0
	while _cai and m.is_inside_tree(): await m.get_tree().process_frame; t += m.get_process_delta_time(); if not _cai: break; j.global_position = o + Vector3(0.12 * sin(t * 1.3), 0.16 * sin(t * 2.1), 0); j.corpo.rotation.z = 0.10 * sin(t * 1.7); j.corpo.sopra(Vector3(0, 9.0, 0))

func _risca(qual: String, leva: Callable) -> void:
	var plano := Node3D.new(); Game.nivel.add_child(plano); plano.global_position = o + Vector3(1.9, 0.75, 0.3); var l: Array = []
	for t: Array in TRACOS[qual]: l.append(_macio(PackedVector2Array(t.map(func(a: Array) -> Vector2: return Vector2(a[0], a[1])))))
	await m.rito.conduz("", plano, l, leva, 0.75); m.rito.guarda(); j.corpo.base("nadar", 0.25, 0.5); plano.queue_free()

## O que está caindo ao lado: uma peça do mundo, ou um bando de folhas.
func _coisa(v: Dictionary) -> Node3D:
	var n := Node3D.new(); Game.nivel.add_child(n); n.global_position = o + Vector3(2.5, 0, -3.4)
	for q: Array in v.pecas:
		if q[0] == "folha": var d := MeshInstance3D.new(); var mq := QuadMesh.new(); mq.size = Vector2(float(q[4]), float(q[4])); d.mesh = mq; var mt := DeepDark._tinta("seta"); mt.set_shader_parameter("casa", Vector2(float(q[5]), 1)); d.material_override = mt; d.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; n.add_child(d); d.position = Vector3(q[1], q[2], q[3]); d.rotation_degrees.z = q[6]
		else: var s := WorldKit.peca(q[0]); s.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; n.add_child(s); s.position = Vector3(q[1], q[2], q[3]); s.scale = Vector3.ONE * float(q[4]); s.rotation_degrees = Vector3(float(q[5]), float(q[6]), float(q[7]))
	n.visible = false; return n

static func _macio(p: PackedVector2Array) -> PackedVector2Array:
	var r := PackedVector2Array()
	for i in p.size() - 1: for k in 10: r.append(p[i].cubic_interpolate(p[i + 1], p[maxi(i - 1, 0)], p[mini(i + 2, p.size() - 1)], k / 10.0))
	r.append(p[-1]); return r
