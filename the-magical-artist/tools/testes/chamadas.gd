extends "res://tools/testes/diversao.gd"
## Desmonta as chamadas de desenho de uma luta (3 inimigos e 3 chamados): interface, sombras, contornos, efeitos, personagens e cenário, no pior de vários instantes.
## Com tela: --robo --capitulo=10 --missao=4 --fotos=pasta --pontos=30,60 --toque [--bicho=sedento] [--lista] --criterios=res://tools/testes/chamadas.gd   (para o celular, rode numa cópia com PostFx.celular() ligado e tools/web/celular.py)
var _r := RenderingServer
func _medida() -> Vector2i:
	_r.render_loop_enabled = true; for i in 3: await _quadro()
	return Vector2i(_r.get_rendering_info(_r.RENDERING_INFO_TOTAL_DRAW_CALLS_IN_FRAME), _r.get_rendering_info(_r.RENDERING_INFO_TOTAL_PRIMITIVES_IN_FRAME))
func _materiais(raiz: Node) -> Array:
	var l := []
	for g: GeometryInstance3D in raiz.find_children("*", "GeometryInstance3D", true, false):
		var a: Array = [g.material_override]
		if g is MeshInstance3D and g.mesh: for s in g.mesh.get_surface_count(): a.append(g.get_surface_override_material(s)); a.append(g.mesh.surface_get_material(s))
		if g is MultiMeshInstance3D and g.multimesh and g.multimesh.mesh: for s in g.multimesh.mesh.get_surface_count(): a.append(g.multimesh.mesh.surface_get_material(s))
		for m: Variant in a: if m is Material and m.next_pass and not l.has(m): l.append(m)
	return l
func _esconde(l: Array) -> Array: return l.filter(func(n: Node) -> bool: return is_instance_valid(n) and n.visible).map(func(n: Node) -> Node: n.visible = false; return n)
func _desmonta() -> Dictionary:
	var g := Game; var raiz := get_tree().root; var d := {}; var t := await _medida(); d.total = t.x; d.tri = t.y; var h := t.x
	g.hud.visible = false; var c := await _medida(); d.interface = h - c.x; h = c.x
	var sois := raiz.find_children("*", "Light3D", true, false).filter(func(l: Light3D) -> bool: return l.shadow_enabled); for l: Light3D in sois: l.shadow_enabled = false
	c = await _medida(); d.sombras = h - c.x; h = c.x
	var ms := _materiais(raiz); var np := ms.map(func(m: Material) -> Material: return m.next_pass); for m: Material in ms: m.next_pass = null
	c = await _medida(); d.contornos = h - c.x; h = c.x
	var gente := g.combate.inimigos + g.invocacoes.ativos + [g.jogador]; if g.missoes: gente += g.missoes.gente.values()
	var fx := g.combate.get_children().filter(func(n: Node) -> bool: return n is Node3D and not n in gente and not n is Breakables); fx += raiz.find_children("*", "InkTrail", true, false)
	var a := _esconde(fx); c = await _medida(); d.efeitos = h - c.x; h = c.x
	var b := _esconde(gente); c = await _medida(); d.personagens = h - c.x; d.cenario = c.x
	for n: Variant in a + b: if is_instance_valid(n): n.visible = true
	for i in ms.size(): ms[i].next_pass = np[i]
	for l: Light3D in sois: l.shadow_enabled = true
	g.hud.visible = true; return d
## Quanto custa cada parte da interface: some com uma de cada vez.
func _telinhas() -> void:
	var c := await _medida(); var l: Array = Game.hud.area.get_children(); l.append_array(Game.hud.jogo.get_children()); l.append_array(Game.hud.heroi.get_children()); var r := []
	for n: Node in l:
		if n is CanvasItem and n.is_visible_in_tree(): n.visible = false; var d := await _medida(); n.visible = true; if c.x != d.x: r.append([c.x - d.x, "%s <- %s %s" % [n.name, n.get_parent().name, (n.get_script() as Script).resource_path.get_file() if n.get_script() else n.get_class()]])
	r.sort_custom(func(a: Array, b: Array) -> bool: return a[0] > b[0]); for q: Array in r: print("  UI %d %s" % q)
func _nomes() -> void:
	var cont := {}; var fr := get_viewport().get_camera_3d(); var pl := fr.get_frustum()
	for m: GeometryInstance3D in get_tree().root.find_children("*", "GeometryInstance3D", true, false):
		if not m.is_visible_in_tree() or m.transparency >= 1.0: continue
		var bb := m.global_transform * m.get_aabb().grow(m.extra_cull_margin); if pl.any(func(p: Plane) -> bool: return p.is_point_over(bb.get_support(-p.normal))): continue
		var so := m.cast_shadow == GeometryInstance3D.SHADOW_CASTING_SETTING_SHADOWS_ONLY; var pai := m.get_parent(); var dono := pai; while dono and dono.get_script() == null: dono = dono.get_parent()
		var mt: Material = m.material_override; if mt == null and m is MeshInstance3D and m.mesh and m.mesh.get_surface_count() > 0: mt = m.get_active_material(0)
		var nome := "%s <- %s%s mat %s%s" % [String(m.name).rstrip("0123456789@"), (dono.get_script() as Script).resource_path.get_file() if dono else "?", " SOMBRA" if so else "" , (mt as ShaderMaterial).shader.resource_path.get_file() if mt is ShaderMaterial else str(mt).left(12), " +contorno" if mt and mt.next_pass else ""]
		var sup := 1; if m is MeshInstance3D and m.mesh: sup = m.mesh.get_surface_count()
		cont[nome] = cont.get(nome, 0) + sup
	var l := cont.keys(); l.sort_custom(func(u: String, v: String) -> bool: return cont[u] > cont[v]); for n: String in l.slice(0, 60): print("  %d %s" % [cont[n], n])
func _roda() -> void:
	while not is_instance_valid(Game.hud) or not Game.hud.em_jogo or not is_instance_valid(Game.missoes): await _quadro()
	seed(7); pasta = Game.valor("fotos"); DirAccess.make_dir_recursive_absolute(pasta); Game.auto = true; await _seg(1.5)
	while Game.cena or Game.jogador == null or not Game.jogador.livre(): await _quadro()
	Game.auto = false; var j := Game.jogador; var ms := Game.missoes; ms._muro = 300.0; ms._atras = -100.0; ms._limites(); var bicho := Game.valor("bicho") if Game.pedido("bicho") else "marionete"
	if Game.nivel.get("deserto"): for k: String in Game.nivel.lacunas: Game.nivel.lacunas[k].ja()
	for q: String in Game.valor("pontos").split(","):
		var x := float(q); Game.combate.limpa(); Game.invocacoes.limpa(); Game.invocacoes.descanso.zera(); j.aparece(Vector3(x, Game.nivel.altura(x) + 0.05, 0.2), 1.0); await _seg(0.4); Game.cam.salta(); j.inv = 999.0; await _seg(4.0)
		for k: Array in [[bicho, 3.0], [bicho, -3.0], ["marionete", 5.0]]: var e := Game.combate.cria(k[0], Vector3(x + k[1], Game.nivel.altura(x + k[1]), 0.2), {}); e.vida_max = 9999.0; e.vida = 9999.0
		await _seg(2.5)
		for n: String in ["onca", "lobo", "defensor"]: j.tinta.valor = 999.0; Game.invocacoes.invoca(n); await _seg(0.8)
		var pior := {"total": 0}; var soma := {}; var n := 0
		for i in 8:
			Input.action_press("atacar"); await _seg(0.08); Input.action_release("atacar"); await _seg(0.3); j.inv = 99.0; Engine.time_scale = 0.0001; var d := await _desmonta(); n += 1
			for k: String in d: soma[k] = soma.get(k, 0) + d[k]
			if d.total > pior.total:
				pior = d; for w in 14: await _medida()                                       # os botões do celular voltam aos poucos depois de escondidos
				await _foto("c_%s" % q); if Game.pedido("lista"): print("LISTA"); _nomes(); await _telinhas()
			Engine.time_scale = 1.0
		for k: String in soma: soma[k] = roundi(float(soma[k]) / n)
		print("CONTA cap %s x %s pior %s" % [Game.valor("capitulo"), q, pior]); print("CONTA cap %s x %s media %s | textura %.0f MB, chamados %d" % [Game.valor("capitulo"), q, soma, _r.get_rendering_info(_r.RENDERING_INFO_TEXTURE_MEM_USED) / 1048576.0, Game.invocacoes.ativos.size()])
	get_tree().quit()
