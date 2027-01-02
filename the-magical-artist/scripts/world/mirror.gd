class_name Mirror
extends Node3D
## O castelo de espelhos (capítulo 25): parede e chão de gelo que refletem de verdade, sem segunda câmera.
## Quem anda na sala é desenhado outra vez pelo servidor de desenho, com a mesma malha, o mesmo esqueleto e a mesma tinta: uma cópia do outro lado da parede e outra embaixo do chão.
## Não gasta textura nenhuma; custa uma chamada por malha e só perto da câmera. A parede tem vãos de verdade (tools/arte/espelhos.py) com um vidro semitransparente na frente.
## Modos de quem aparece: "igual" (nos dois lados), "so_la" (só no espelho: o Reflexo, os sininhos) e "so_ca" (na sala sim, no espelho não).

const PAREDE := -4.2                            # z do espelho
const FUNDO := -6.0                             # onde fica, do outro lado, quem está em z = 0
const ACHATA := 0.6                             # a sala de lá tem menos fundo: a imagem fica maior e o erro de lado, menor
const PERTO := 15.0                             # metros da câmera em que alguém ganha reflexo
const PASTA := "res://assets/environments/gelo/"
var nivel: WorldLevel
var salas: Array = []                           # [x de, x até, vidro]: onde a parede reflete
var chaos: Array = []                           # [x de, x até]: onde o chão reflete
var atores := {}                                # nó -> Ator
var modos := {}                                 # nó -> "so_la" ou "so_ca" (quem não está aqui aparece igual)
var outros: Array[Node3D] = []                  # coisas que a cena pede para refletir
var ecos: Array = []                            # a parede mente: cópias a mais do chefe, a tantos metros dele (o chão mostra uma só)
var _copias: Array = []
var _mat_chao: ShaderMaterial
var _de_baixo: Array[Node3D] = []
var _t := 1.0

class Ator:
	var no: Node3D
	var itens: Array = []                       # [malha, cópia da parede, cópia do chão, esqueleto]
	var modo := "igual"

static func daqui() -> Mirror: return Game.nivel.espelho if Game.nivel else null

func monta(w: WorldLevel, d: Dictionary) -> void:
	nivel = w; name = "Espelho"; process_priority = 200; _mat_chao = ShaderMaterial.new(); _mat_chao.shader = load(PASTA + "vidro.gdshader"); _mat_chao.set_shader_parameter("e_chao", 1.0); _mat_chao.render_priority = -1
	for s: Array in d.salas: _sala(s[0], s[1], s[2], s[3])
	for c: Array in d.chao:
		chaos.append([float(c[0]), float(c[1])]); var mi := MeshInstance3D.new(); var q := PlaneMesh.new(); q.size = Vector2(c[1] - c[0], 6.35); mi.mesh = q; mi.material_override = _mat_chao; mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; add_child(mi); mi.position = Vector3((c[0] + c[1]) * 0.5, w.altura((c[0] + c[1]) * 0.5) + 0.005, -0.62)
		var f := MeshInstance3D.new(); var b := QuadMesh.new(); b.size = Vector2(c[1] - c[0], 7.0); f.mesh = b; var mt := StandardMaterial3D.new(); mt.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; mt.disable_fog = true; mt.albedo_color = Color("2b4478"); f.material_override = mt; f.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; add_child(f); f.position = mi.position + Vector3(0, -3.5, PAREDE - 0.1 + 0.62)
	for n: String in d.get("embaixo", []): for p: Node3D in w.pecas.get(n, []): _vira(p, n)

## Os vidros de um trecho: uma malha só, com um retângulo por vão. `vaos`: [centro, largura, altura].
func _sala(a: float, b: float, y0: float, vaos: Array) -> void:
	var st := SurfaceTool.new(); st.begin(Mesh.PRIMITIVE_TRIANGLES); var m := (a + b) * 0.5
	for v: Array in vaos:
		var l := float(v[1]) * 0.5; var q := [Vector2(-l, 0), Vector2(l, 0), Vector2(l, v[2]), Vector2(-l, v[2])]; var uv := [Vector2(0, 1), Vector2(1, 1), Vector2(1, 0), Vector2(0, 0)]
		for i: int in [0, 2, 1, 0, 3, 2]: st.set_uv(uv[i]); st.set_uv2(Vector2(v[1], v[2])); st.add_vertex(Vector3(float(v[0]) + q[i].x, y0 + q[i].y, 0))
	var mi := MeshInstance3D.new(); mi.mesh = st.commit(); var mt := ShaderMaterial.new(); mt.shader = load(PASTA + "vidro.gdshader"); mt.render_priority = -1; mi.material_override = mt; mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; add_child(mi); mi.position = Vector3(m, nivel.altura(m), PAREDE - 0.03); salas.append([a, b, mt, vaos, m])

## A parede da sala, de cabeça para baixo, embaixo do chão.
func _vira(p: MeshInstance3D, n: String) -> void:
	var c := MeshInstance3D.new(); c.mesh = WorldKit.malha(n + "_b") if WorldKit.existe(n + "_b") else p.mesh; var s := p.get_surface_override_material(0); var sem: ShaderMaterial = (s if s else p.mesh.surface_get_material(0)).duplicate(); sem.next_pass = null; c.set_surface_override_material(0, sem); c.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; add_child(c)
	var y := p.position.y; c.transform = Transform3D(Basis.from_scale(Vector3(1, -1, 1)) * p.transform.basis, Vector3(p.position.x, y - 0.02, p.position.z)); _de_baixo.append(c)

func sala_em(x: float) -> Array:
	for s: Array in salas: if x >= s[0] and x < s[1]: return s
	return []
func tem_chao(x: float) -> bool: return chaos.any(func(c: Array) -> bool: return x > c[0] and x < c[1])
## Quanto os vidros da sala estão embaçados: 0 limpo, 1 não se vê nada.
func embaca(x: float, k: float, seg := 1.0) -> void:
	var s := sala_em(x); if s.is_empty(): return
	var mt: ShaderMaterial = s[2]; var de: float = mt.get_shader_parameter("embaca") if mt.get_shader_parameter("embaca") != null else 0.0; create_tween().tween_method(func(v: float) -> void: mt.set_shader_parameter("embaca", v), de, k, maxf(seg, 0.01))
## O vão mais perto de x: o centro dele, no mundo.
func vao(x: float) -> float:
	var s := sala_em(x); if s.is_empty(): return x
	var m := x; var d := INF
	for v: Array in s[3]: if absf(s[4] + v[0] - x) < d: d = absf(s[4] + v[0] - x); m = s[4] + v[0]
	return m

## Um ponto da sala visto do outro lado da parede.
static func la(p: Vector3) -> Vector3: return Vector3(p.x, p.y, FUNDO - ACHATA * p.z)

func poe_modo(no: Node3D, modo := "igual") -> void:
	if modo == "igual": modos.erase(no)
	else: modos[no] = modo
	if atores.has(no): _modo(atores[no], modo)
	_t = 1.0
func reflete(no: Node3D, modo := "igual") -> void:
	if no not in outros: outros.append(no)
	poe_modo(no, modo)
func larga(no: Node3D) -> void: outros.erase(no); modos.erase(no); _tira(no)

func _modo(a: Ator, modo: String) -> void:
	a.modo = modo
	for i: Array in a.itens: if is_instance_valid(i[0]): _camada(i[0], modo)
func _camada(mi: MeshInstance3D, modo: String) -> void:
	if modo == "so_la":
		if mi.layers != 0: mi.set_meta("camada", mi.layers); mi.layers = 0
	elif mi.has_meta("camada"): mi.layers = mi.get_meta("camada"); mi.remove_meta("camada")

func _tira(no: Variant) -> void:
	if not atores.has(no): return
	var a: Ator = atores[no]; atores.erase(no)
	for i: Array in a.itens:
		if is_instance_valid(i[0]): _camada(i[0], "igual")
		for k in [1, 2]: RenderingServer.free_rid(i[k])
		if i.size() > 5: for r: RID in i[5]: _copias.erase(r); RenderingServer.free_rid(r)

func _procura() -> void:
	var quer := {}; var j := Game.jogador; if j == null or nivel == null: return
	var cx := Game.cam.cam.global_position.x if Game.cam else j.global_position.x; var l: Array = [j]; if "arma" in j and j.arma: l.append(j.arma)
	if Game.missoes: l.append_array(Game.missoes.gente.values())
	if Game.combate: l.append_array(Game.combate.inimigos)
	l.append_array(outros.filter(func(o: Variant) -> bool: return is_instance_valid(o)))
	for no: Node3D in l:
		if not is_instance_valid(no) or not no.is_inside_tree(): continue
		if no != j.arma and absf(no.global_position.x - cx) > PERTO + 3.0 and modos.get(no, "") != "so_la": continue
		quer[no] = true; var a: Ator = atores.get(no); var ms: Array = no.find_children("*", "MeshInstance3D", true, false).filter(func(q: MeshInstance3D) -> bool: return q.mesh != null and q.cast_shadow != GeometryInstance3D.SHADOW_CASTING_SETTING_SHADOWS_ONLY and not q.has_meta("sem_reflexo")); if no is MeshInstance3D: ms.append(no)
		if a != null and a.itens.size() == ms.size() and a.itens.all(func(i: Array) -> bool: return is_instance_valid(i[0]) and i[0] in ms and i[4] == i[0].mesh): _veste(a); continue
		_tira(no); a = Ator.new(); a.no = no; a.modo = modos.get(no, "igual"); atores[no] = a
		for q: MeshInstance3D in ms:
			var i := [q, _copia(q), _copia(q), RID(), q.mesh]; a.itens.append(i); _camada(q, a.modo)
		_veste(a)
	for no: Variant in atores.keys(): if not quer.has(no): _tira(no)

func _copia(q: MeshInstance3D) -> RID:
	var r := RenderingServer.instance_create2(q.mesh.get_rid(), get_world_3d().scenario); RenderingServer.instance_geometry_set_cast_shadows_setting(r, RenderingServer.SHADOW_CASTING_SETTING_OFF); RenderingServer.instance_set_extra_visibility_margin(r, 3.0); var sk := q.get_skin_reference()
	if sk: RenderingServer.instance_attach_skeleton(r, sk.get_skeleton())
	RenderingServer.instance_set_visible(r, false); return r

## A tinta das cópias é a mesma do dono: quando ele troca de material (a casca que racha, o clarão do golpe), elas trocam junto.
func _veste(a: Ator) -> void:
	for i: Array in a.itens:
		var q: MeshInstance3D = i[0]
		for k in [1, 2]:
			RenderingServer.instance_geometry_set_material_override(i[k], q.material_override.get_rid() if q.material_override else RID())
			if q.material_override == null: for s in q.mesh.get_surface_count(): var mt := q.get_active_material(s); if mt: RenderingServer.instance_set_surface_override_material(i[k], s, mt.get_rid())

func _process(dt: float) -> void:
	_t += dt; if _t > 0.4: _t = 0.0; _procura()
	if Game.cam == null or Game.jogador == null: return
	var cx := Game.cam.cam.global_position.x; for p in _de_baixo: p.visible = absf(p.position.x - cx) < 22.0
	for r: RID in _copias: RenderingServer.instance_set_visible(r, false)
	for no: Variant in atores.keys():
		if not is_instance_valid(no): _tira(no); continue
		var a: Ator = atores[no]; var x := a.no.global_position.x; var perto := absf(x - cx) < PERTO; var parede := perto and a.modo != "so_ca" and not sala_em(x).is_empty(); var y0 := nivel.altura(x); var baixo := perto and a.modo != "so_ca" and tem_chao(x)
		for i: Array in a.itens:
			if not is_instance_valid(i[0]): continue
			var q: MeshInstance3D = i[0]; var ve := q.is_visible_in_tree(); RenderingServer.instance_set_visible(i[1], ve and parede); RenderingServer.instance_set_visible(i[2], ve and baixo); if not ve: continue
			var g := q.global_transform
			if parede: RenderingServer.instance_set_transform(i[1], Transform3D(Basis.from_scale(Vector3(1, 1, -ACHATA)), Vector3(0, 0, FUNDO)) * g)
			if parede and not ecos.is_empty() and no is BigBoss and a.modo == "so_la": _mente(i, g)
			if baixo: RenderingServer.instance_set_transform(i[2], Transform3D(Basis.from_scale(Vector3(1, -1, 1)), Vector3(0, 2.0 * y0, 0)) * g)

## As cópias falsas de uma malha do chefe. Elas dão a volta na arena: quem sai de um lado aparece do outro.
func _mente(i: Array, g: Transform3D) -> void:
	if i.size() == 5: i.append([])
	var l: Array = i[5]
	while l.size() < ecos.size(): var r := _copia(i[0]); l.append(r); _copias.append(r)
	var s := sala_em(g.origin.x); var mt: Material = i[0].material_override
	for k in ecos.size():
		var x: float = g.origin.x + ecos[k]; var v := float(ecos[k]); if not s.is_empty(): var w: float = s[1] - s[0]; if x > s[1] - 1.0: v -= w - 2.0
		if not s.is_empty() and x < s[0] + 1.0: v += s[1] - s[0] - 2.0
		RenderingServer.instance_set_visible(l[k], true); RenderingServer.instance_geometry_set_material_override(l[k], mt.get_rid() if mt else RID()); if mt == null: for q in i[4].get_surface_count(): RenderingServer.instance_set_surface_override_material(l[k], q, i[0].get_active_material(q).get_rid())
		RenderingServer.instance_set_transform(l[k], Transform3D(Basis.from_scale(Vector3(1, 1, -ACHATA)), Vector3(v, 0, FUNDO)) * g)

func _exit_tree() -> void: for no: Variant in atores.keys(): _tira(no)
