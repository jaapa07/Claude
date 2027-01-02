class_name MomentStage
extends RefCounted
## As cenas paradas da cidade (capítulo 23): quem está em cada uma, o que ficou no ar, e como ela anda de novo. Os dados vêm do capítulo ("momentos" em data/missoes/cap23.json).
## momentos: {id: {x, gente: [[dx, z, giro, corpo, roupa, pele, movimento, instante, rosto, tamanho, mão]...], objeto: {peca, de: [dx, y, z], ate: [dx, y, z], arco, esc}, depois: [movimento de cada um]}}

static var cenas := {}                         # id -> {gente: [FrozenPerson], objeto: Node3D, acordada: bool}

static func dados(id: String) -> Dictionary: return Game.missoes.roteiro.momentos[id]
static func acordou(id: String) -> bool: return id in Game.dados.get("acordados", [])
static func lugar(id: String) -> Vector3: var x: float = dados(id).x; return Vector3(x, Game.nivel.altura(x), float(dados(id).get("z", -2.8)))

static func monta() -> void:
	for id: String in Game.missoes.roteiro.momentos:
		if cenas.has(id):
			for g: Variant in cenas[id].gente: if is_instance_valid(g): Game.nivel.gelo.gente.erase(g); g.queue_free()
			if is_instance_valid(cenas[id].objeto): cenas[id].objeto.queue_free()
		var d := dados(id); var l: Array = []; var x: float = d.x
		for q: Array in d.gente:
			var g := q.duplicate(); g[0] = x + float(q[0]); while g.size() < 12: g.append(0.0)
			g.append(true); var p := FrozenPerson.new(g); Game.nivel.gelo.add_child(p); p.position = Vector3(g[0], Game.nivel.altura(g[0]) + float(q[11] if q.size() > 11 else 0.0), g[1]); Game.nivel.gelo.gente.append(p); l.append(p)
			if d.get("cabelo", []).size() >= l.size() and d.cabelo[l.size() - 1] != "": p._cores[3] = Color(d.cabelo[l.size() - 1]); p.geada(1.0)
		CityWear.veste(l[0], id)
		if d.get("abraca", false): _abraca(l[0], 1.0); _abraca(l[1], 0.8)
		var o: Node3D = null; if d.has("objeto"): o = _objeto(d.objeto); Game.nivel.add_child(o); o.global_position = ponto(id, d.objeto.de)
		cenas[id] = {"gente": l, "objeto": o, "acordada": false}
		if acordou(id): solta(id, true)

## Os dois braços para a frente, em volta de alguém.
static func _abraca(p: FrozenPerson, k: float) -> void:
	for s: String in ["L", "R"]:
		p._lado = s; var f := 1.0 if p.corpo.skel.get_bone_global_rest(p._osso("arm_")).origin.x > 0.0 else -1.0; p._aponta("arm_", "fore_", Vector3(0.50 * f, -0.12, 1.0), k); p._aponta("fore_", "hand_", Vector3(-0.70 * f, 0.05, 0.75), k)

static func ponto(id: String, q: Array) -> Vector3: var d := dados(id); var x: float = float(d.x) + float(q[0]); return Vector3(x, Game.nivel.altura(x) + float(q[1]), float(q[2]))
static func _objeto(d: Dictionary) -> Node3D:
	var e: float = d.get("esc", 1.0); if d.peca != "bola": var p := WorldKit.peca(d.peca); p.scale = Vector3.ONE * e; p.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; return p
	var m := MeshInstance3D.new(); var s := SphereMesh.new(); s.radius = 0.11 * e; s.height = 0.21 * e; s.radial_segments = 14; s.rings = 8; m.mesh = s; var mt := StandardMaterial3D.new(); mt.albedo_color = Color("f4f8ff"); mt.roughness = 1.0; mt.emission_enabled = true; mt.emission = Color("8fa6d8"); mt.emission_energy_multiplier = 0.35; m.material_override = mt; m.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; return m

## O caminho do que ficou no ar, em metros a partir dele: de 0 a 1.
static func caminho(id: String, u: float) -> Vector3:
	var o: Dictionary = dados(id).objeto; var a := ponto(id, o.de); var b := ponto(id, o.ate); return a.lerp(b, u) + Vector3(0, float(o.get("arco", 0.4)) * 4.0 * u * (1.0 - u), 0)

## Dentro do quadro: a geada some e o instante balança, sem sair do lugar. Quem é "de gelo" não esquenta.
static func respira(id: String, sim: bool) -> void:
	var d := dados(id); var k := 0
	for p: FrozenPerson in cenas[id].gente:
		var fria: bool = k in d.get("de_gelo", []); k += 1; if not fria: p.create_tween().tween_method(p.geada, p._geada, 0.0 if sim else 1.0, 0.8)
		if p.has_meta("vai"): (p.get_meta("vai") as Tween).kill(); p.remove_meta("vai")
		if sim and not fria and not p.mov in ["ajoelhada"]: var t := p.corpo.ap.current_animation_position; var tw := p.create_tween().set_loops().set_trans(Tween.TRANS_SINE); tw.tween_method(func(v: float) -> void: p.corpo.ap.seek(v, true); if float(p._k) > 0.0: p.aceno(p._k), t, t + 0.10, 0.9); tw.tween_method(func(v: float) -> void: p.corpo.ap.seek(v, true); if float(p._k) > 0.0: p.aceno(p._k), t + 0.10, t, 0.9); p.set_meta("vai", tw)

## O instante seguinte chega: todos andam de novo.
static func solta(id: String, ja := false) -> void:
	var d := dados(id); if d.get("para", false): cenas[id].objeto.global_position = ponto(id, d.objeto.ate); return                # só andou um passo
	cenas[id].acordada = true; var k := 0
	for p: FrozenPerson in cenas[id].gente:
		if p.has_meta("vai"): (p.get_meta("vai") as Tween).kill(); p.remove_meta("vai")
		p._k = 0.0; p.geada(0.0); p.corpo.ap.active = true; for c in p.get_children(): if c is MeshInstance3D: c.visible = false
		var mov: String = d.get("depois", ["ri"])[mini(k, d.get("depois", ["ri"]).size() - 1)]; p.corpo.ap.play(p.mov); p.corpo.toca(mov, 0.0 if ja else 0.35); k += 1
		if not ja: Game.combate.fx.respingo(p.global_position + Vector3(0, 0.15, 0.3), Vector3.UP, 3.4, 12, [Color("eaf7ff"), Color("9fd4f4")], 0.13, 0.7)
	if ja and is_instance_valid(cenas[id].objeto):
		if d.objeto.get("fica", false): cenas[id].objeto.global_position = ponto(id, d.objeto.ate)
		else: cenas[id].objeto.visible = false

## O quadro em volta da tela: madeira, ouro e a luz do melhor dia.
class Quadro extends CanvasLayer:
	var k := 0.0: set = _poe
	var _c := Control.new()
	func _init() -> void: layer = 3; add_child(_c); _c.set_anchors_preset(Control.PRESET_FULL_RECT); _c.mouse_filter = Control.MOUSE_FILTER_IGNORE; _c.draw.connect(_desenha)
	func _poe(v: float) -> void: k = v; _c.queue_redraw()
	func _desenha() -> void:
		if k <= 0.0: return
		var s := _c.size; var b: float = Game.hud._faixas[0].size.y; var g := s.y * 0.052; var fora := (1.0 - k) * g * 1.6; _c.draw_rect(Rect2(Vector2.ZERO, s), Color(1.0, 0.80, 0.42, 0.13 * k)); var r := Rect2(Vector2(-fora, b - fora), s + Vector2(fora * 2.0, fora * 2.0 - b * 2.0))          # por dentro das tarjas da cena
		for q: Array in [[0.0, 1.0, "5e1c1f"], [0.16, 0.20, "d9a441"], [0.40, 0.10, "8f2f2c"], [0.80, 0.24, "f0c463"]]:
			var a: float = g * float(q[0]); var w: float = g * float(q[1]); var i := r.grow(-a - w / 2.0); _c.draw_rect(i, Color(q[2]), false, w)
		for p: Vector2 in [r.position, r.position + Vector2(r.size.x, 0), r.position + Vector2(0, r.size.y), r.end]: var c := p + (r.get_center() - p).sign() * g * 0.62; _c.draw_circle(c, g * 0.62, Color("d9a441")); _c.draw_circle(c, g * 0.40, Color("8f2f2c")); _c.draw_circle(c, g * 0.17, Color("f0c463"))
	func _process(_dt: float) -> void: _c.queue_redraw()
	func abre(seg := 0.9) -> void: Sound.toca("vira", -3.0, 0.8); create_tween().tween_property(self, "k", 1.0, seg).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
	func fecha(seg := 0.7) -> void: var tw := create_tween(); tw.tween_property(self, "k", 0.0, seg).set_trans(Tween.TRANS_SINE); tw.tween_callback(queue_free)
