class_name Thaw
extends Node3D
## O degelo (capítulo 27). Só existe em fases com "degelo" no arquivo (tools/arte/nivel_degelo.py): {lagos: [[de, até, altura, nome]...], placas: [[id, x, comprimento, tipo, z, largura]...], perfil, bandeiras: [[placa, lado]...]}.
## Lagos são a água de cada vão. A enxurrada é uma frente de água que desce a ladeira e segue o chão. Quem cai na água gelada perde calor, mas volta para a última placa firme ou para a beira: a água nunca derrota ninguém.

const COR_AGUA := [Color("eaf7ff"), Color("9fd4f4"), Color("5fa6d8")]
const FRIO := 22.0                              # quanto a água gelada soma ao frio
var nivel: WorldLevel
var lagos := {}                                 # nome -> {a, b, y, no, mat}
var placas := {}                                # id -> IceFloe
var placa_firme: IceFloe
var mergulhos := 0
var frente := -INF                              # até onde a enxurrada chegou (-INF = não há)
var _onda := MeshInstance3D.new()
var _mat_onda: ShaderMaterial
var _cacos := MultiMeshInstance3D.new()
var _t := 0.0
var _molhou := 0.0
var balsa: IceFloe

static func material() -> ShaderMaterial: var m := ShaderMaterial.new(); m.shader = load("res://assets/environments/gelo/degelo.gdshader"); return m

func monta(w: WorldLevel, d: Dictionary) -> void:
	nivel = w; name = "Degelo"; w.degelo = self
	for q: Array in d.lagos: _lago(q)
	for q: Array in d.placas:
		var p := IceFloe.new(q); for l: Dictionary in lagos.values(): if p.x > l.a and p.x < l.b: p.agua = l.y
		add_child(p); placas[p.id] = p
	placas.keys().map(func(k: String) -> void: if placas[k].tipo != "firme": w.feitos.append(placas[k])); placas.keys().map(func(k: String) -> void: if placas[k].tipo == "firme": w.feitos.append(placas[k]))          # a que segura responde primeiro por aquele x
	for q: Array in d.get("bandeiras", []): _bandeira(placas[q[0]])
	_mat_onda = material(); var pts := PackedVector2Array(); for q: Array in d.perfil: pts.append(Vector2(q[0], q[1]))
	_mat_onda.set_shader_parameter("pontos", pts.size()); while pts.size() < 20: pts.append(Vector2(9999, 0))
	_mat_onda.set_shader_parameter("perfil", pts); _mat_onda.set_shader_parameter("corre", 1.0); var pm := PlaneMesh.new(); pm.size = Vector2(40, 18); pm.subdivide_width = 150; pm.subdivide_depth = 30; _onda.mesh = pm; _onda.material_override = _mat_onda; _onda.extra_cull_margin = 16.0; _onda.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; _onda.visible = false; add_child(_onda)
	var mm := MultiMesh.new(); mm.transform_format = MultiMesh.TRANSFORM_3D; mm.mesh = WorldKit.malha("dg_caco"); mm.instance_count = 26; _cacos.multimesh = mm; _cacos.material_override = WorldKit.nevado("dg_caco"); _cacos.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; _cacos.extra_cull_margin = 30.0; _cacos.visible = false; add_child(_cacos)

func _lago(q: Array) -> void:
	var a: float = q[0]; var b: float = q[1]; var p := PlaneMesh.new(); p.size = Vector2(b - a + 3.4, 64); p.subdivide_width = clampi(int((b - a) * 1.2), 6, 90); p.subdivide_depth = 34; var mi := MeshInstance3D.new(); var mt := material(); mi.mesh = p; mi.material_override = mt; mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; mi.extra_cull_margin = 2.0; add_child(mi); mi.position = Vector3((a + b) * 0.5, q[2], -24.0)
	if q[3] == "porto": mt.set_shader_parameter("preso", 1.0)                       # o mar só solta no fim da história
	lagos[q[3]] = {"a": a, "b": b, "y": float(q[2]), "no": mi, "mat": mt}

func _bandeira(p: IceFloe) -> void: var n := WorldKit.peca("dg_bandeira"); n.set_surface_override_material(0, WorldKit.nevado("dg_bandeira")); p.corpo.add_child(n); n.position = Vector3(1.05, 0, -0.95); n.rotation_degrees.y = -12.0; n.scale = Vector3.ONE * 1.05

## As placas finas voltam todas para cima.
func refaz() -> void: for p: IceFloe in placas.values(): if p.tipo == "fina": p.afunda = 0.0; p.pisada = -1.0
func lago_em(x: float) -> Dictionary:
	for l: Dictionary in lagos.values(): if x > l.a and x < l.b: return l
	return {}
## A água de um lago muda de altura, e o que boia nele vai junto. Espere com await.
func nivela(nome: String, y: float, seg: float) -> void:
	if seg <= 0.0: _poe_nivel(nome, y); return
	var tw := create_tween(); tw.tween_method(func(v: float) -> void: _poe_nivel(nome, v), float(lagos[nome].y), y, seg).set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_IN_OUT); await tw.finished
func _poe_nivel(nome: String, y: float) -> void: var l: Dictionary = lagos[nome]; l.y = y; (l.no as Node3D).position.y = y; for p: IceFloe in placas.values(): if p.x > l.a and p.x < l.b: p.agua = y

## Uma poça que o degelo deixou: água rasa, de beirada torta. `cresce` vai de 0 (seca) a 1.
class Poca extends MeshInstance3D:
	var rx := 1.5
	var rz := 1.1
	var cresce := 0.0: set = _poe
	func _init(p: Vector3, x_: float, z_: float) -> void:
		rx = x_; rz = z_; position = p; cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; var st := SurfaceTool.new(); st.begin(Mesh.PRIMITIVE_TRIANGLES); var l: Array[Vector3] = []
		for i in 48: var a := TAU * i / 48.0; var r := 1.0 + 0.11 * sin(a * 3.0 + p.x) + 0.07 * sin(a * 5.0 - p.x * 2.0); l.append(Vector3(cos(a) * r * rx, 0, sin(a) * r * rz))
		for i in 48: for v: Vector3 in [Vector3.ZERO, l[i], l[(i + 1) % 48]]: st.add_vertex(v)
		mesh = st.commit(); material_override = Thaw.material(); (material_override as ShaderMaterial).set_shader_parameter("raso", 1.0); _poe(0.0)
	func _poe(v: float) -> void: cresce = v; visible = v > 0.02; scale = Vector3(maxf(v, 0.02), 1.0, maxf(v, 0.02))
	func tem(p: Vector3) -> bool: return visible and p.y < global_position.y + 0.25 and Vector2((p.x - global_position.x) / (rx * cresce), (p.z - global_position.z) / (rz * cresce)).length() < 1.0
	func _process(_dt: float) -> void: (material_override as ShaderMaterial).set_shader_parameter("hora", Time.get_ticks_msec() * 0.001)
var pocas: Array[Poca] = []
func poca(x: float, z: float, rx: float, rz: float) -> Poca: var p := Poca.new(Vector3(x, nivel.terreno(x) + 0.035, z), rx, rz); add_child(p); pocas.append(p); return p
func na_poca(p: Vector3) -> bool: return pocas.any(func(q: Poca) -> bool: return q.tem(p))
func enxuga(seg := 1.5) -> void:
	for q in pocas: var tw := q.create_tween(); tw.tween_property(q, "cresce", 0.0, seg); tw.tween_callback(q.queue_free)
	pocas.clear()

## Toda a gente parada desta fase: a multidão e as cenas.
func gente() -> Array: return nivel.gelo.gente.filter(func(g: Node3D) -> bool: return is_instance_valid(g) and not g.has_meta("neto"))
static func acordada(p: FrozenPerson) -> bool: return p.has_meta("acordou")
## O calor chegou: a cor volta ao rosto, o gelo dos pés cai, e o movimento continua de onde parou.
static func acorda(p: FrozenPerson, mov := "", ja := false) -> void:
	if acordada(p): return
	p.set_meta("acordou", true); var b := p.corpo; p.geada(0.0); for c in p.get_children(): if c is MeshInstance3D: c.visible = false
	b.ap.playback_active = true; b.ap.active = true; b.ap.play(p.mov); b.ap.speed_scale = 1.0; if mov == "": mov = ["ri", "palmas", "alivio", "fala_b"][absi(roundi(p.position.x * 3.0)) % 4]
	b.toca(mov, 0.0 if ja else 0.45)
	if ja: return
	p._k = 0.0; var fx := Game.combate.fx; fx.respingo(p.global_position + Vector3(0, 0.2, 0.3), Vector3.UP, 3.2, 14, COR_AGUA, 0.12, 0.7); fx.clarao(p.global_position + Vector3(0, 1.0 * p.scale.y, 0.3), 1.8, 0.4, 0.8, 1.0); Sound.toca("nota", -6.0, 0.9 + 0.07 * (absi(roundi(p.position.x)) % 7))

## O mar do porto já solto, sem a onda parada: quem passeia depois, ou começa o fim daqui.
func mar_solto() -> void: (lagos.porto.mat as ShaderMaterial).set_shader_parameter("preso", 0.0); for o: Node3D in nivel.pecas.get("ge_onda_mestra", []): o.visible = false

# ---------------------------------------------------------------- a enxurrada
var _alto := 2.0
func enche(x: float, alto := 2.0) -> void: frente = x; _alto = alto; _mat_onda.set_shader_parameter("alto", alto); _onda.visible = true; _cacos.visible = true; _poe_onda()
func seca() -> void: frente = -INF; _onda.visible = false; _cacos.visible = false
func _poe_onda() -> void:
	_onda.global_position = Vector3(snappedf(frente, 0.5) - 17.0, 0, -2.5); _mat_onda.set_shader_parameter("frente", frente); _mat_onda.set_shader_parameter("hora", _t)
	for i in 26:
		var f := i * 2.399; var d := 0.9 + fposmod(i * 0.83, 1.0) * 6.5; var z := -5.0 + fposmod(i * 0.617, 1.0) * 8.5; var x := frente - d - 0.02 * z * z; var y := nivel.terreno(x) + _alto * (0.55 + 0.5 * exp(-pow((d - 1.5) / 1.3, 2.0))) + 0.22 * sin(_t * 4.0 + f); _cacos.multimesh.set_instance_transform(i, Transform3D(Basis.from_euler(Vector3(_t * (2.2 + 0.2 * (i % 5)) + f, f, -_t * 2.6 + f)).scaled(Vector3.ONE * (0.30 + 0.55 * fposmod(f, 1.0))), Vector3(x, y, z)))

## Um bloco do beiral se solta: a sombra cresce no chão antes de ele chegar. Acompanha a balsa, se cair em cima dela.
func derruba(x: float, z: float, seg: float, dano := 4.0) -> void:
	var s := StoryScene.quadro(Bonfire._luz_no_chao().albedo_texture, Vector2(3.2, 2.6)); var ms: StandardMaterial3D = s.material_override; ms.albedo_color = Color(0.03, 0.06, 0.18, 0.0); ms.render_priority = 1; add_child(s); s.rotation.x = -PI / 2
	var n := MeshInstance3D.new(); n.mesh = WorldKit.malha("of_cai"); n.set_surface_override_material(0, WorldKit.nevado("of_cai")); add_child(n); n.scale = Vector3.ONE * 0.9; Sound.toca("seca", -3.0, 0.8); var t := 0.0; var o := Vector3(x, nivel.altura(x), z)
	while t < seg:
		await get_tree().physics_frame; t += get_physics_process_delta_time(); var u := minf(t / seg, 1.0); o.y = nivel.altura(x); ms.albedo_color.a = 0.85 * smoothstep(0.0, 0.7, u); s.scale = Vector3.ONE * (0.4 + 0.6 * u); s.global_position = o + Vector3(0, 0.05, 0.2); n.global_position = Vector3(x, o.y + 1.2 + 11.8 * (1.0 - u * u), z); n.rotation = Vector3(0.3 * sin(t * 4.0), 0, 0.25 * sin(t * 3.0 + x))
	var fx := Game.combate.fx; Sound.toca("quebra_vaso", -1.0, 0.6); Sound.toca("pancada", -5.0, 0.8); Game.cam.treme(0.5); for k in 3: fx.respingo(o + Vector3((k - 1) * 0.8, 0.5, 0.4), Vector3(k - 1, 1.1, 0.4), 6.0, 16, COR_AGUA, 0.24, 0.9)
	fx.onda(o + Vector3(0, 0.06, 0), 2.6, Color("d8efff"), 0.5, 0.14); s.queue_free(); n.queue_free(); if Game.jogador.vida > Game.dados.vida_max * 0.3 + 9.0: Game.combate.golpe_em(o + Vector3(0, 0.6, 0), 1.15, dano, o)

# ---------------------------------------------------------------- todo quadro
func _process(dt: float) -> void:
	_t += dt; var c := get_viewport().get_camera_3d(); var x := c.global_position.x if c else 0.0
	for l: Dictionary in lagos.values(): var no: MeshInstance3D = l.no; no.visible = x > l.a - 26.0 and x < l.b + 26.0; if no.visible: (l.mat as ShaderMaterial).set_shader_parameter("hora", _t)
	if frente > -INF: _poe_onda()
	if Game.missoes and nivel == Game.nivel: for v: Villager in Game.missoes.gente.values(): if not v.na_garupa: _pula(v)

## Quem vem junto salta os vãos: o chão deles é uma linha só, o corpo é que sobe.
func _pula(v: Villager) -> void:
	var x := v.global_position.x; var b := nivel.buraco_em(x); var h := 0.0
	if balsa == null: balsa = placas.get("balsa")
	if balsa and x > balsa.de and x < balsa.ate: v.global_position.y = balsa.em(x); v.modelo.position.y = 0.0; return
	if not b.is_empty() and float(b[1]) - float(b[0]) < 4.0: var u: float = (x - float(b[0])) / (float(b[1]) - float(b[0])); h = 1.15 * 4.0 * u * (1.0 - u)
	elif not b.is_empty() and not nivel.lacunas.values().any(func(g: Node3D) -> bool: return g is PaintGap and g.feita and x > g.d.de and x < g.d.ate):          # de placa em placa: um salto em cada espaço
		var de: float = b[0]; var ate: float = b[1]
		for p: IceFloe in placas.values():
			if p.de <= x and p.ate >= x: de = INF; break
			if p.ate < x: de = maxf(de, p.ate)
			elif p.de > x: ate = minf(ate, p.de)
		if de != INF: var u := (x - de) / maxf(ate - de, 0.1); h = (0.55 + 0.25 * (ate - de)) * 4.0 * u * (1.0 - u)
	v.modelo.position.y = h if h > 0.0 else move_toward(v.modelo.position.y, 0.0, get_process_delta_time() * 6.0) if v.modelo.position.y > 0.01 else v.modelo.position.y

## Depois que a comporta encheu, a rua que boia vira elevador: desce para quem está embaixo e sobe com quem entra. Assim dá para voltar à ladeira e sair dela.
var elevador := false
var _lado := 1.0
func _eleva(dt: float, x: float) -> void:
	var l: Dictionary = lagos.comporta; if x < l.a: _lado = -1.0
	elif x > l.b: _lado = 1.0
	var em_cima: bool = x >= l.a and x <= l.b; var alto := (_lado < 0.0) == em_cima; var y := move_toward(float(l.y), 8.70 if alto else 3.70, dt * 1.7); if y != float(l.y): _poe_nivel("comporta", y)

func _physics_process(dt: float) -> void:
	if elevador and nivel == Game.nivel and absf(Game.jogador.global_position.x - 132.0) < 40.0: _eleva(dt, Game.jogador.global_position.x)
	_molhou = maxf(_molhou - dt, 0.0); var j := Game.jogador; if j == null or nivel != Game.nivel or Game.cena: return
	var l := lago_em(j.global_position.x); if l.is_empty() or _molhou > 0.0 or j.global_position.y > float(l.y) - 0.45 or nivel.buraco_em(j.global_position.x).is_empty(): return
	_molhou = 0.6; mergulhos += 1; Game.combate.fx.respingo(Vector3(j.global_position.x, l.y, j.global_position.z), Vector3.UP, 7.0, 30, COR_AGUA, 0.18, 0.9); Game.combate.fx.onda(Vector3(j.global_position.x, float(l.y) + 0.05, j.global_position.z), 2.4, Color("bfe6ff"), 0.8, 0.12)
	if placa_firme and l.a < placa_firme.x and l.b > placa_firme.x and absf(placa_firme.x - j.global_position.x) < 9.0: j._seguro = Vector3(placa_firme.x, placa_firme.corpo.position.y + 0.05, placa_firme.z)
	j._resgata(); if nivel.gelo: nivel.gelo.valor = minf(nivel.gelo.valor + FRIO, 100.0)
