extends StoryScene
## Procurar a raposa que virou coisa (capítulo 20, jogada): várias coisas iguais, uma delas é ela. "usar" joga tinta na que estiver perto.
## passo: {"monta": true} põe na rua as coisas de todas as rodadas do capítulo (primeiro passo de cada missão); as rodadas já vencidas voltam sem a falsa.
## rodada: {id, coisas: [[peça, x, z, giro, tamanho]...] ou [["@fogueira"]...], grupos: [[0, 1, 2]] (em cada grupo, uma é falsa), pistas: ["neve", "pegadas", "rabo", "treme", "frio"],
##   objetivo, erra: [[quem, texto]...], dica: [quem, texto], achou: [[falas da 1ª falsa], [da 2ª]...], foge: [dx, dy, z], cor: até onde a cor do mundo volta, tinta: [cores que ela larga], parada: true = não foge (a cena seguinte mostra quem era)}
## Errar não custa nada: a coisa fica pintada e sai da conta. Depois de dois erros alguém cochicha a pista, e a falsa passa a tremer.

const PERTO := 1.05
const GRUPO := "disfarce"

# ---------------------------------------------------------------- as coisas na rua
static func _rodadas(mm: MissionManager) -> Array:
	var l: Array = []; for i in mm.lista().size(): for p: Dictionary in mm.lista()[i].passos: if p.tipo == "jogo" and p.nome == "disguise_hunt" and p.has("coisas"): l.append([i, p])
	return l

func _monta() -> void:
	for n: Node in Game.nivel.get_tree().get_nodes_in_group(GRUPO): n.queue_free(); n.remove_from_group(GRUPO)
	var sorte := RandomNumberGenerator.new(); sorte.seed = 20 if Game.auto else randi()
	for r: Array in _rodadas(m):
		var p: Dictionary = r[1]; var passou: bool = r[0] < m.atual; var falsas: Array = (p.grupos as Array).map(func(g: Array) -> int: return int(g[sorte.randi_range(0, g.size() - 1)]))
		for i in (p.coisas as Array).size(): if not (passou and i in falsas): _coisa(p, i, i in falsas)

func _coisa(p: Dictionary, i: int, falsa: bool) -> void:
	var c: Array = p.coisas[i]; var no := Node3D.new(); Game.nivel.add_child(no); no.add_to_group(GRUPO); no.set_meta("rodada", p.id); no.set_meta("falsa", falsa); no.set_meta("i", i)
	if String(c[0]).begins_with("@"): var f: Node3D = Game.nivel.lampadas[String(c[0]).substr(1)]; no.global_position = f.global_position; no.set_meta("fogo", f); return
	var x: float = c[1]; no.position = Vector3(x, chao(x), c[2]); var o := WorldKit.peca(c[0]); o.rotation_degrees.y = c[3]; o.scale = Vector3.ONE * float(c[4]); no.add_child(o); no.set_meta("peca", o); var pistas: Array = p.pistas
	if not (falsa and "neve" in pistas): o.set_surface_override_material(0, WorldKit.nevado(c[0]))                # a neve cai em tudo, menos em quem está quente
	if not falsa: return
	if "neve" in pistas: no.add_child(_poca())
	if "rabo" in pistas: no.add_child(_rabo(signf(float(c[3]) + 0.1)))
	if "pegadas" in pistas: no.add_child(_pegadas(x, float(c[2])))

## Neve derretida em volta: uma mancha molhada no chão.
func _poca() -> MeshInstance3D:
	var g := GradientTexture2D.new(); g.width = 64; g.height = 64; g.fill = GradientTexture2D.FILL_RADIAL; g.fill_from = Vector2(0.5, 0.5); g.fill_to = Vector2(1.0, 0.5); var r := Gradient.new(); r.offsets = PackedFloat32Array([0.0, 0.62, 0.80, 1.0]); r.colors = PackedColorArray([Color("3c4f6e"), Color("46597a"), Color(0.62, 0.74, 0.88, 0.8), Color(0.8, 0.88, 0.96, 0.0)]); g.gradient = r
	var o := quadro(g, Vector2(2.1, 1.35)); (o.material_override as StandardMaterial3D).render_priority = -1; o.rotation.x = -PI / 2; o.position = Vector3(0, 0.03, 0.2); return o

static var _malha_rabo: ArrayMesh
## O rabo que sobrou do lado de fora.
func _rabo(l: float) -> Node3D:
	var f: GDScript = load("res://scripts/vfx/page_shapes.gd")
	if _malha_rabo == null:
		var s := SurfaceTool.new(); s.begin(Mesh.PRIMITIVE_TRIANGLES); f.call("_galho", s, [[0.0, 0.0, 0.0, 0.05], [0.16, 0.05, 0.03, 0.10], [0.36, 0.17, 0.05, 0.155], [0.52, 0.38, 0.05, 0.15], [0.58, 0.60, 0.03, 0.09], [0.54, 0.76, 0.0, 0.012]]); s.index(); _malha_rabo = s.commit()
	var eixo := Node3D.new(); var o := MeshInstance3D.new(); o.mesh = _malha_rabo; var im := Image.create(4, 4, false, Image.FORMAT_RGB8); im.fill(Color("f4f8ff")); var mt := InkMaterials.toon(ImageTexture.create_from_image(im), 2.0)
	o.material_override = mt; o.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; eixo.add_child(o); eixo.position = Vector3(0.24 * l, 0.16, 0.16); eixo.scale = Vector3(l, 1, 1) * 1.05; eixo.name = "rabo"
	var tw := eixo.create_tween().set_loops(); tw.tween_interval(1.3); for k in 3: tw.tween_property(o, "rotation:z", 0.28, 0.13); tw.tween_property(o, "rotation:z", -0.12, 0.13)
	tw.tween_property(o, "rotation:z", 0.0, 0.2); return eixo

## Pegadas de raposa que chegam até ela e acabam ali.
func _pegadas(x: float, z: float) -> Node3D:
	var no := Node3D.new(); no.top_level = true; var marcas: GDScript = load("res://scripts/story/sand_marks.gd"); var mt: StandardMaterial3D = marcas.call("_mat", UiKit.painel("pegada"), Color("4f6f97")); var q := QuadMesh.new(); q.size = Vector2(0.25, 0.25)
	for i in 13:
		var u := i / 12.0; var px := x + 4.3 * (1.0 - u) + 0.35; var pz := lerpf(1.7, z + 0.55, smoothstep(0.1, 1.0, u)) + 0.11 * (1.0 if i % 2 else -1.0); var o := MeshInstance3D.new(); o.mesh = q; o.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; o.material_override = mt; no.add_child(o); o.position = Vector3(px, chao(px) + 0.035, pz); o.rotation = Vector3(-PI / 2, 0, PI / 2)
	return no

# ---------------------------------------------------------------- a procura
func _cena(p: Dictionary) -> void:
	if p.get("monta", false): _monta(); return
	var l: Array = Game.nivel.get_tree().get_nodes_in_group(GRUPO).filter(func(n: Node) -> bool: return n.get_meta("rodada") == p.id)
	if l.is_empty(): _monta(); l = Game.nivel.get_tree().get_nodes_in_group(GRUPO).filter(func(n: Node) -> bool: return n.get_meta("rodada") == p.id)
	var faltam := (p.grupos as Array).size(); var erros := 0; var achadas := 0; var t := 0.0; var treme := 1.2; hud.objetivo(p.objetivo)
	while faltam > 0:
		await m.get_tree().physics_frame; if not m.is_inside_tree(): await m.nunca
		var dt := m.get_physics_process_delta_time(); t += dt; treme -= dt; var x := j.global_position.x; var falsas := l.filter(func(n: Node3D) -> bool: return n.get_meta("falsa"))
		if treme <= 0.0: treme = 2.4; if "treme" in p.pistas or erros >= 2: for n: Node3D in falsas: _treme(n)
		falsas.sort_custom(func(a: Node3D, b: Node3D) -> bool: return absf(a.global_position.x - x) < absf(b.global_position.x - x)); m.alvo_x = (falsas[0] as Node3D).global_position.x; m.alvo_z = minf((falsas[0] as Node3D).global_position.z + 1.3, 1.2)
		var perto: Node3D = null; for n: Node3D in l: if absf(n.global_position.x - x) < PERTO and (perto == null or absf(n.global_position.x - x) < absf(perto.global_position.x - x)): perto = n
		if not j.livre() or not j.is_on_floor(): perto = null
		m.convite_extra = "Jogar tinta" if perto else ""
		if perto == null or not Input.is_action_just_pressed("usar"): continue
		m.convite_extra = ""; hud.oferece(""); var era: bool = perto.get_meta("falsa"); await _joga_tinta(perto); l.erase(perto)
		if era:
			await _achou(p, perto, achadas); achadas += 1; faltam -= 1
			if faltam > 0: hud.objetivo(p.objetivo)
			continue
		erros += 1; _pinta(perto)
		if erros == 2 and p.has("dica"): hud.voz.ja(p.dica[0], p.dica[1])
		elif p.has("erra"): var e: Array = p.erra[(erros - 1) % (p.erra as Array).size()]; hud.voz.ja(e[0], e[1])
	m.convite_extra = ""; m.alvo_x = INF; m.alvo_z = 0.0

## O pincel joga uma bola de tinta na coisa.
func _joga_tinta(n: Node3D) -> void:
	var o := n.global_position + Vector3(0, 0.85, 0.15); m.alvo_x = INF; j.velocity = Vector3.ZERO; j.vira(o); j.corpo.gesto("comandar", 0.06, 1.3); Sound.toca("pincel", -2.0); var de := j.corpo.mao("R"); fx.respingo(de, (o - de).normalized(), 4.0, 8, InkFx.AZUL, 0.09, 0.4)
	fx.flui(de, func() -> Vector3: return o, 3, 0.34, "tinta", 0.20, 0.7); await m.get_tree().create_timer(0.36, false).timeout; Sound.toca("estoura", -5.0, 1.3); fx.respingo(o, Vector3(0, 0.6, 1.0), 4.2, 20, InkFx.AZUL, 0.13, 0.7); fx.clarao(o + Vector3(0, 0, 0.4), 1.8, 0.2)

## Era só uma coisa: a neve cai dela e a tinta fica.
func _pinta(n: Node3D) -> void:
	var o := n.global_position; fx.mancha(Vector3(o.x, o.y + 0.03, o.z + 0.5), 1.5, InkFx.AZUL, 9.0); fx.respingo(o + Vector3(0, 1.5, 0.1), Vector3.DOWN, 1.4, 14, [Color("ffffff"), Color("dcebf8")], 0.11, 0.8); Sound.toca("nega", -12.0, 1.2)
	if not n.has_meta("peca"): return
	var q: MeshInstance3D = n.get_meta("peca"); var tw := q.create_tween(); for k in 4: tw.tween_property(q, "rotation:z", 0.06 * (1.0 if k % 2 else -1.0) * (1.0 - k / 4.0), 0.07)
	tw.tween_property(q, "rotation:z", 0.0, 0.08); var s := quadro(UiKit.tx("respingo.png"), Vector2(0.75, 0.75)); (s.material_override as StandardMaterial3D).albedo_color = Color("2450e6"); n.add_child(s); s.position = Vector3(0, 0.85, 0.52)

func _treme(n: Node3D) -> void:
	if not n.has_meta("peca"): return
	var q: MeshInstance3D = n.get_meta("peca"); var tw := q.create_tween(); for k in 6: tw.tween_property(q, "position:x", 0.035 * (1.0 if k % 2 else -1.0), 0.045)
	tw.tween_property(q, "position:x", 0.0, 0.05); fx.respingo(n.global_position + Vector3(0, 0.9, 0.2), Vector3.UP, 1.3, 5, [Color("ffffff"), Color("cfe0f4")], 0.07, 0.6); Sound.toca("arranha", -16.0, 1.5)

## Era ela: o disfarce estoura, a raposa larga uma cor e foge.
func _achou(p: Dictionary, n: Node3D, k: int) -> void:
	var o := n.global_position; m.entra_cena(); var ladrao: Array = (p.get("tinta", [["ff8a2a", "ffd08a"]]) as Array); var c: Array = (ladrao[k % ladrao.size()] as Array).map(func(s: String) -> Color: return Color(s)); var parada: bool = p.get("parada", false)
	cam.cena(o + Vector3(1.0, 1.7, 7.0), o + Vector3(0.9, 1.1, 0), 0.45, 42.0); Sound.toca("desfaz", 0.0, 1.3); Sound.toca("bote", -4.0, 1.5); fx.clarao(o + Vector3(0, 0.9, 0.4), 3.2, 0.5, 1.0, 1.3); for i in 3: fx.respingo(o + Vector3(0, 0.4 + 0.4 * i, 0.2), Vector3.UP, 3.6, 12, [Color("ffffff"), Color("cfe0f4"), c[0]], 0.14, 0.9)
	if parada: n.remove_from_group(GRUPO); await espera(0.5); return
	n.remove_from_group(GRUPO); n.queue_free(); var r := WhiteFox.new(); Game.nivel.add_child(r); r.global_position = Vector3(o.x, o.y, o.z + 0.4); r.olha_para(j.global_position + Vector3(0, 0, 1)); await espera(0.55); var f: Array = p.foge
	fx.flui(o + Vector3(0, 0.6, 0.4), func() -> Vector3: return o + Vector3(3.0, 5.0, -5.0), 5, 1.2, "luz", 0.16, 1.4); for i in 4: fx.respingo(o + Vector3(0, 0.5, 0.4), Vector3(randf_range(-0.7, 0.9), 1.0, 0.2), 4.6, 8, c, 0.13, 1.1)
	Sound.toca("completo", -5.0, 1.2); if p.has("cor"): m.pinta_mundo((p.cor[k] if p.cor is Array else p.cor), 2.2)
	r.foge(Vector3(o.x + float(f[0]), chao(o.x + float(f[0])) + float(f[1]), f[2]), 1.5); await espera(1.3); r.queue_free(); await falas(p.achou[k % (p.achou as Array).size()]); hud.cala(); await m.sai_cena(0.6)
