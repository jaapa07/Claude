class_name HammerBeat
extends StoryScene
## As três batidas ouvidas de longe (capítulo 26, missões 1 e 2). Na terceira tudo para, menos ele. `modo`:
## "primeira": todo mundo para no meio da conversa, e ele pinta um bigode em {quem}. passo: {x, quem, um, dois, parou, oferta, pinta, volta: falas}
## "teto": dois blocos se soltam em cima de {quem: [a, b]}; ele pinta um arco embaixo deles antes de o tempo voltar. passo: {x, quem, um, parou, oferta, pinta, volta}
## "vao": um vão onde o gelo despenca; só dá para passar quando o tempo para. passo: {vao, a, ate, seg, falas: {antes, caiu}, cruza, chama}
## "luta": uma luta com batidas de tempos em tempos. passo: {luta: o passo "luta" inteiro, cada, seg, falas: [[quem, texto]...]}
var _fim := false

func _cena(p: Dictionary) -> void: await call("_" + String(p.modo), p)
func passa() -> void: await m.get_tree().physics_frame; if not m.is_inside_tree(): await m.nunca
func longe() -> Vector3: var c := cam.cam.global_position; return Vector3(c.x + 2.6, c.y - 0.4, -1.0)
func toc(k: int, db := -3.0) -> void: SculptorBoss.toc(longe(), k, db); cam.treme(0.10 + 0.10 * k)

## Traço de tinta com corpo: uma fita grossa por uma fila de pontos (x, y), no plano do nó.
static func fita(pts: PackedVector2Array, larg: float, ate := 1.0, prof := 0.0, cor := Color("1b3fd0")) -> MeshInstance3D:
	var mi := MeshInstance3D.new(); mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; var mt := StandardMaterial3D.new(); mt.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; mt.albedo_color = cor; mt.cull_mode = BaseMaterial3D.CULL_DISABLED; mt.vertex_color_use_as_albedo = true; mi.material_override = mt; refita(mi, pts, larg, ate, prof); return mi
static func refita(mi: MeshInstance3D, pts: PackedVector2Array, larg: float, ate: float, prof := 0.0) -> void:
	var n := int(ate * (pts.size() - 1)); if n < 1: mi.mesh = null; return
	var st := SurfaceTool.new(); st.begin(Mesh.PRIMITIVE_TRIANGLES); var l: Array = []
	for i in n + 1:
		var a := pts[maxi(i - 1, 0)]; var b := pts[mini(i + 1, pts.size() - 1)]; var t := (b - a).normalized(); var w := larg * (0.25 + 0.75 * sin(PI * clampf(i / float(pts.size() - 1) * 0.9 + 0.05, 0, 1))) * 0.5; var q := Vector2(-t.y, t.x) * w
		l.append([pts[i] - q, pts[i] + q])
	for i in n:
		for z: float in ([0.0] if prof == 0.0 else [0.0, -prof]): st.set_color(Color.WHITE if z == 0.0 else Color(0.5, 0.5, 0.6)); for v: Vector2 in [l[i][0], l[i][1], l[i + 1][1], l[i][0], l[i + 1][1], l[i + 1][0]]: st.add_vertex(Vector3(v.x, v.y, z))
		if prof > 0.0: for k in 2: st.set_color(Color(0.65, 0.95, 1.0) if k else Color(0.4, 0.4, 0.55)); for v: Array in [[i, 0.0], [i, -prof], [i + 1, -prof], [i, 0.0], [i + 1, -prof], [i + 1, 0.0]]: var q: Vector2 = l[v[0]][k]; st.add_vertex(Vector3(q.x, q.y, v[1]))
	mi.mesh = st.commit()

## Até ele chegar perto de `x` e apertar: é a vez do jogador.
func _pede(x: float, nome: String) -> void:
	await m.sai_cena(0.7); m.alvo_x = x
	while true:
		await passa(); var perto := absf(j.global_position.x - x) < 1.1 and j.livre() and j.is_on_floor(); m.convite_extra = Cast.texto(nome) if perto else ""
		if perto and Input.is_action_just_pressed("usar"): break
	m.convite_extra = ""; m.alvo_x = INF; hud.oferece(""); m.entra_cena()

func _pinta(o: Vector3, pts: PackedVector2Array, larg: float, escala: float, prof := 0.0) -> Array:
	var plano := Node3D.new(); Game.nivel.add_child(plano); plano.global_position = o; var mi := fita(pts, larg, 0.0, prof); plano.add_child(mi); m.rito.sozinho = Game.auto; await m.rito.conduz("", plano, [pts], func(u: float) -> void: refita(mi, pts, larg, u, prof), escala); m.rito.guarda(); refita(mi, pts, larg, 1.0, prof); Sound.toca("completo", -3.0); j.corpo.base("loco", 0.3); return [plano, mi]

func _volta(st: StillTime) -> void: st.acaba(); await st.voltou

# ---------------------------------------------------------------- a primeira vez
func _primeira(p: Dictionary) -> void:
	m.entra_cena(); hud.cala(); var v: Villager = m.gente[p.quem]; var x: float = p.x; var y := chao(x); Sound.musica("", 1.0); await j.vai_para(Vector3(x, 0, 0.6), 3.0); j.vira(v.global_position); cam.cena(Vector3(x + 0.3, y + 2.1, 8.6), Vector3(x + 0.3, y + 0.95, -0.6), 1.0, 42.0); await espera(0.7)
	toc(1); await espera(0.5); await falas(p.um); hud.cala(); toc(2); await espera(0.5); await falas(p.dois); hud.cala(); toc(3, 0.0); var st := StillTime.para(99999.0); await espera(1.5); await falas(p.parou); hud.cala()
	await _pede(v.global_position.x + 1.15, p.oferta)
	var c := v.cabeca(); j.vira(v.global_position); cam.cena(c + Vector3(-0.35, 0.1, 3.0), c + Vector3(0.20, -0.10, 0), 0.9, 34.0); await falas(p.pinta); hud.cala(); var l := PackedVector2Array()
	for i in 41: var u := i / 40.0 * 2.0 - 1.0; l.append(Vector2(0.16 * u, -0.040 * sin(absf(u) * PI) + 0.055 * pow(absf(u), 3.0)))
	var q: Array = await _pinta(c + Vector3(0.0, -0.12, 0.25), l, 0.08, 0.28); (q[0] as Node3D).reparent(v); await espera(0.5); cam.cena(Vector3(x + 0.3, y + 2.0, 7.4), Vector3(x + 0.3, y + 1.0, -0.6), 1.0, 40.0); await espera(0.7); await _volta(st); Sound.musica("exploracao", 1.4); v.gesto("susto", 0.9); await falas(p.volta); hud.cala(); (q[0] as Node3D).set_meta("bigode", true)

# ---------------------------------------------------------------- o teto
func _teto(p: Dictionary) -> void:
	m.entra_cena(); hud.cala(); var a: Villager = m.gente[p.quem[0]]; var b: Villager = m.gente[p.quem[1]]; var mx := (a.global_position.x + b.global_position.x) * 0.5; var y := chao(mx); var x: float = p.x
	await j.vai_para(Vector3(x, 0, -0.2), 3.0); j.vira(a.global_position); cam.cena(Vector3(mx + 0.3, y + 2.1, 11.4), Vector3(mx + 0.3, y + 1.15, -0.6), 1.0, 44.0); toc(1); await espera(0.5); await falas(p.um); hud.cala(); toc(2); await espera(0.55); Sound.toca("racha_mascara", 0.0, 0.8); cam.treme(0.5)
	var bl: Array = []
	for v: Villager in [a, b]: var mi := MeshInstance3D.new(); mi.mesh = WorldKit.malha("of_cai"); mi.set_surface_override_material(0, WorldKit.nevado("of_cai")); Game.nivel.add_child(mi); mi.scale = Vector3.ONE * 0.62; mi.global_position = Vector3(v.global_position.x, y + 7.4, v.global_position.z); bl.append(mi)
	var cai := func(u: float) -> void: for k in 2: (bl[k] as Node3D).global_position.y = y + 7.4 - 3.35 * u * u; (bl[k] as Node3D).rotation.z = 0.16 * u * (1.0 if k else -1.0)
	var tw := m.create_tween(); tw.tween_method(cai, 0.0, 1.0, 0.55); await tw.finished; toc(3, 0.0); var st := StillTime.para(99999.0); await espera(1.0); await falas(p.parou); hud.cala()
	await _pede(mx + 0.2, p.oferta); cam.cena(Vector3(mx + 0.1, y + 2.1, 10.4), Vector3(mx + 0.1, y + 1.3, -0.6), 0.9, 42.0); j.vira(a.global_position + Vector3(0, 0, -2)); await falas(p.pinta); hud.cala()
	var l := PackedVector2Array(); for i in 41: var u := i / 40.0; l.append(Vector2(lerpf(-2.0, 2.0, u), 0.75 * sin(PI * u) - 0.35))
	var q: Array = await _pinta(Vector3(mx, y + 2.05, 0.15), l, 0.24, 0.8, 1.9); await espera(0.4); cam.cena(Vector3(mx + 0.9, y + 2.3, 9.0), Vector3(mx + 0.9, y + 1.4, -0.6), 0.8, 42.0); await espera(0.6); await _volta(st)
	var t := 0.0
	while t < 1.0: await m.get_tree().process_frame; t += m.get_process_delta_time() / 0.14; for mi: Node3D in bl: mi.global_position.y = y + lerpf(4.05, 3.5, minf(t, 1.0))
	Sound.toca("quebra_vaso", 0.0, 0.7); Sound.toca("pancada"); cam.treme(1.0); Game.congela(0.08)
	for mi: Node3D in bl:
		for k in 5: fx.respingo(mi.global_position + Vector3(randf_range(-0.8, 0.8), -0.5, 0.4), Vector3(randf_range(-0.8, 0.8), 0.8, 0.5), 6.0, 13, SculptorBoss.GELO, 0.2, 0.9)
		mi.queue_free()
	a.gesto("susto", 0.9); b.gesto("susto", 0.9); await espera(0.7); var n: Node3D = q[0]; fx.respingo(n.global_position, Vector3.UP, 3.0, 24, InkFx.AZUL, 0.14, 0.8); n.queue_free(); await falas(p.volta); hud.cala()

# ---------------------------------------------------------------- o vão
func _vao(p: Dictionary) -> void:
	for v: Villager in m.gente.values(): for c in v.get_children(): if c.has_meta("bigode"): c.queue_free()      # a neve da escada lavou
	var w := Workshop.uma; var a: float = p.a; var ate: float = p.ate; var t := 0.9; var k := 0; var caiu := false; var f: Dictionary = p.get("falas", {}); var vida := j.vida; if f.has("antes"): hud.voz.ja(f.antes[0], f.antes[1])
	while j.global_position.x < ate or not j.is_on_floor():
		await passa(); var st := StillTime.agora
		if st: m.alvo_x = ate + 0.3 if j.global_position.x > a - 0.3 or st.resta > float(p.seg) - 1.0 else a - 1.3; continue
		m.alvo_x = a - 1.3 if j.global_position.x < a else ate + 0.3
		if j.vida < vida - 4.0 and not caiu and f.has("caiu"): caiu = true; hud.voz.ja(f.caiu[0], f.caiu[1])
		vida = j.vida; t -= m.get_physics_process_delta_time(); if t > 0.0 or Game.menu or m._pintando: continue
		k += 1; toc(k); t = 0.78
		if k == 3: k = 0; t = 1.7; StillTime.para(float(p.seg))
	m.alvo_x = INF; if StillTime.agora: StillTime.agora.acaba(); await StillTime.agora.voltou
	while m._pintando: await passa()
	# do lado de lá, ele costura os blocos para os outros passarem
	m.entra_cena(); var v: Dictionary = w.vaos[int(p.vao)]; var mx: float = (v.a + v.b) * 0.5; var y := chao(mx); var larg: float = v.b - v.a; await j.vai_para(Vector3(v.b + 1.3, 0, 0.5), 3.0); j.vira(Vector3(mx, 0, 0.5)); cam.cena(Vector3(mx + 0.4, y + 2.9, 8.0 + larg * 0.55), Vector3(mx + 0.4, y + 0.9, 0), 1.0, 42.0); await falas(p.get("chama", [])); hud.cala(); toc(1); await espera(0.55); toc(2); await espera(0.55); toc(3, 0.0); var st2 := StillTime.para(99999.0); await espera(0.5)
	var l := PackedVector2Array(); for i in 49: var u := i / 48.0; l.append(Vector2(lerpf(larg * 0.5, -larg * 0.5, u), 0.16 * sin(u * 22.0)))
	var q: Array = await _pinta(Vector3(mx, y - 0.35, 1.36), l, 0.16, 0.9); w.prende(int(p.vao)); await espera(0.3); await _volta(st2); await espera(0.3); var i := 0
	for g: Villager in m.gente.values(): if g.visible: g.segue(0.0); g.corre(v.b + 3.2 - 0.9 * i); i += 1
	(q[0] as Node3D).reparent(w); cam.cena(Vector3(v.b + 0.2, y + 2.2, 9.0), Vector3(v.b + 0.2, y + 1.0, -0.4), 1.4, 44.0); await espera(1.7)
	i = 0; for g: Villager in m.gente.values(): if g.visible: if absf(g.global_position.x - (v.b + 3.2 - 0.9 * i)) > 0.8: g.poe(Vector3(v.b + 3.2 - 0.9 * i, chao(v.b + 3.0), -1.0), 1.0); i += 1
	await falas(p.get("cruza", [])); hud.cala()

# ---------------------------------------------------------------- a luta com batidas
func _luta(p: Dictionary) -> void:
	_bate(p); await m._luta(p.luta); _fim = true; if StillTime.agora: StillTime.agora.acaba()
func _bate(p: Dictionary) -> void:
	var n := 0; var l: Array = p.get("falas", [])
	while not _fim and m.is_inside_tree():
		await m.get_tree().create_timer(float(p.cada) * (0.55 if n == 0 else 1.0), false).timeout
		for k in [1, 2, 3]:
			if _fim or not m.is_inside_tree(): return
			toc(k); if k < 3: await m.get_tree().create_timer(0.75, false).timeout
		if Game.combate.vivos() == 0 or j.estado == PlayerController.VENCIDO: continue
		var st := StillTime.para(float(p.seg)); if n < l.size(): hud.voz.ja(l[n][0], l[n][1])
		n += 1; await st.voltou
