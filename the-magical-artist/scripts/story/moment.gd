extends HandGame
## Entrar numa cena parada e mudar um detalhe, como num quadro (capítulo 23, jogada).
## passo: {ids: [...], quantos: quantas cenas ele ainda vai acordar, objetivo, monta: só põe as cenas no lugar, recusa: {x, falas, nome}: quem pede para esperar}
## momento (no capítulo): {nome, dentro: falas, detalhes: [[nome, dx, y, z, texto se não for este]...], certo, sussurro: [quem, texto], sai: falas, leva: papel de quem recebe o que estava no ar}

func _cena(p: Dictionary) -> void:
	if p.get("monta", false): MomentStage.monta(); return
	var feitas := 0; var recusou := false
	while feitas < int(p.quantos):
		var l: Array = (p.ids as Array).filter(func(id: String) -> bool: return not MomentStage.acordou(id)); if l.is_empty(): break
		await passa(); var x := j.global_position.x; l.sort_custom(func(a: String, b: String) -> bool: return absf(MomentStage.dados(a).x - x) < absf(MomentStage.dados(b).x - x)); var id: String = l[0]; var mx: float = MomentStage.dados(id).x; var nega: bool = p.has("recusa") and not recusou and absf(float(p.recusa.x) - x) < 1.4
		m.alvo_x = mx - 0.6; var perto := (nega or absf(mx - 0.6 - x) < 1.5) and j.livre() and j.is_on_floor(); m.convite_extra = Cast.texto(p.recusa.nome if nega else "Entrar na cena") if perto else ""
		if not perto or not Input.is_action_just_pressed("usar"): continue
		m.convite_extra = ""; m.alvo_x = INF; hud.oferece("")
		if nega: recusou = true; await _pede_para_esperar(p.recusa); continue
		await _entra(id); feitas += 1; if feitas < int(p.quantos): hud.objetivo(Cast.texto(p.objetivo))
	m.convite_extra = ""; m.alvo_x = INF

func _pede_para_esperar(r: Dictionary) -> void:
	m.entra_cena(); hud.cala(); var o := Vector3(r.x, chao(r.x), -2.8); cam.cena(o + Vector3(0.9, 1.6, 6.0), o + Vector3(0.5, 0.75, 0), 0.9, 40.0); j.vira(o); var q := MomentStage.Quadro.new(); m.add_child(q); q.abre(); await espera(0.9); await falas(r.falas); hud.cala(); q.fecha(); await m.sai_cena(0.6)

func _entra(id: String) -> void:
	var d := MomentStage.dados(id); var o := MomentStage.lugar(id); var c := Vector3(o.x, o.y, o.z); m.entra_cena(); hud.cala(); var cm := [c + Vector3(-0.5, 1.95, 8.3), c + Vector3(-0.35, 0.78, 0)]
	for v: Villager in m.gente.values(): v.segue(0.0)
	cam.cena(cm[0], cm[1], 1.0, 42.0); _arruma(o.x - 3.9, d.get("perto", "")); await j.vai_para(Vector3(o.x - 2.7, chao(o.x - 2.7), -1.5), 3.4); j.vira(c); var q := MomentStage.Quadro.new(); m.add_child(q); q.abre(); MomentStage.respira(id, true); await espera(1.0); await falas(d.dentro); hud.cala()
	await _escolhe(id, d)
	# ---- o traço
	var ob: Dictionary = d.objeto; var de := MomentStage.ponto(id, ob.de); var plano := Node3D.new(); Game.nivel.add_child(plano); plano.global_position = de + Vector3(0, 0, 0.25); var l := PackedVector2Array(); for i in 33: var w := MomentStage.caminho(id, i / 32.0) - de; l.append(Vector2(w.x, w.y))
	m.entra_cena(); cam.cena(cm[0] + Vector3(0, -0.1, -1.0), cm[1], 0.7, 42.0); m.rito.sozinho = Game.auto; await m.rito.conduz("", plano, [l], func(u: float) -> void: if randf() < 0.3: fx.respingo(MomentStage.caminho(id, u), Vector3.UP, 1.0, 1, [Color("ffe2a0"), Color("ffffff")], 0.06, 0.5), 0.75); m.rito.guarda(); plano.queue_free(); j.corpo.base("loco", 0.3)
	# ---- o instante seguinte
	Game.dados.acordados.append(id); var obj: Node3D = MomentStage.cenas[id].objeto; Sound.toca("perfeita", -3.0, 1.1); fx.clarao(de + Vector3(0, 0, 0.4), 3.0, 0.5, 1.0, 1.2); var fim := MomentStage.ponto(id, ob.ate); var longe: Villager = m.gente.get(d.get("leva", "")) if d.has("leva") else null
	var tw := obj.create_tween(); tw.tween_method(func(u: float) -> void: obj.global_position = MomentStage.caminho(id, u); obj.rotation.z = u * float(ob.get("gira", 0.0)), 0.0, 1.0, ob.get("seg", 0.5)); await tw.finished
	if longe: var a := obj.global_position; var t2 := obj.create_tween(); t2.tween_method(func(u: float) -> void: obj.global_position = a.lerp(longe.cabeca(), u) + Vector3(0, 0.5 * sin(PI * u), 0), 0.0, 1.0, 0.45); await t2.finished; fx.respingo(longe.cabeca() + Vector3(0, 0, 0.3), Vector3(0.4, 0.6, 0.5), 3.4, 26, [Color("ffffff"), Color("dcebf8")], 0.14, 0.9); Sound.toca("pouso", 0.0, 1.3); longe.gesto("susto", 1.0); obj.visible = false
	elif not ob.get("fica", false): obj.visible = false
	match String(ob.get("toca", "")):
		"som": SoundRing.solta(fim + Vector3(0, 0, 0.3), 9.0, 0.0, "som", 1.1, -8.0); Sound.toca("tambor", 2.0); Sound.musica("festa_longe", 2.0)
		"": Sound.toca("pouso", -4.0, 1.2)
	if d.get("para", false):                                                                   # anda um passo e para de novo
		var g: FrozenPerson = MomentStage.cenas[id].gente[0]; MomentStage.respira(id, true); g.corpo.ap.active = true; g.corpo.ap.play("alivio", 0.3); await espera(1.3); g.corpo.ap.pause(); g.corpo.ap.active = false; g.geada(0.0); g.create_tween().tween_method(g.geada, 0.0, 1.0, 0.7); Sound.toca("seca", -7.0, 1.2)
	MomentStage.solta(id); Game.cam.treme(0.2); await espera(0.9); q.fecha(); await falas(d.sai); hud.cala(); if SaveManager.salva(Game.dados): hud.salvou()
	var k := 1.5; for v: Villager in m.gente.values(): v.segue(k); k += 1.05
	await m.sai_cena(0.7)

## Ninguém na frente da cena.
func _arruma(x: float, antes := "") -> void:
	var l: Array = m.gente.values(); if antes != "" and m.gente.has(antes): l.erase(m.gente[antes]); l.push_front(m.gente[antes])
	var k := 0; for v: Villager in l: if v.visible: var gx := x - 0.95 * k; v.poe(Vector3(gx, chao(gx), -0.7 - 0.5 * (k % 2)), 1.0); k += 1

## Três detalhes brilham; só um anda. Errar não custa nada, e depois de dois erros o certo se mostra.
func _escolhe(id: String, d: Dictionary) -> int:
	var ms: Array[Node3D] = []; for q: Array in d.detalhes: var a := Marca.new(Cast.texto(q[0])); Game.nivel.add_child(a); a.global_position = MomentStage.ponto(id, [q[1], q[2], q[3]]); ms.append(a)
	hud.dica("mover", "Escolha o que mudar no quadro"); await espera(0.15); m._em_cena = false; Game.cena = false; m.montado = true; var cur := 1 if int(d.certo) != 1 else 0; var erros := 0; var t := 0.0; var parado := 0.0; ms[cur].viva = true; m.pede = ""
	while true:
		await passa(); t += dt(); parado += dt(); var antes := cur; var dir := (1 if Input.is_action_just_pressed("direita") else 0) - (1 if Input.is_action_just_pressed("esquerda") else 0)
		if dir != 0 and t > 0.12: t = 0.0; cur = posmod(cur + dir, ms.size())
		if Game.auto and parado > 1.2: cur = maxi(int(d.certo), 0)
		if erros >= 2: ms[int(d.certo)].chama = true; if Game.pedido("robo") and parado > 1.0: cur = int(d.certo)
		if cur != antes: Sound.toca("papel", -12.0, 1.5); hud.voz.limpa(); for k in ms.size(): ms[k].viva = k == cur
		m.pede = "usar" if parado > 1.5 else ""
		if not apertou() or parado < 0.25: continue
		if cur == int(d.certo) or int(d.certo) < 0: break
		erros += 1; parado = -0.6; ms[cur].nega(); Sound.toca("nega", -8.0); hud.voz.ja(d.detalhes[cur][4][0], d.detalhes[cur][4][1]); if erros == 2: hud.voz.fala(d.sussurro[0], d.sussurro[1])
	hud.voz.limpa(); m.montado = false; m.pede = ""; hud.tira_dica(); m.entra_cena(); Game.cena = true; Sound.toca("nota", -2.0, 1.2); for k in ms.size(): ms[k].some(k == cur)
	await espera(0.35); return cur

## Um detalhe que dá para mudar: um anel de tinta e o nome dele.
class Marca extends Node3D:
	var viva := false
	var chama := false
	var _anel := MeshInstance3D.new()
	var _nome := Label3D.new()
	var _mt := StandardMaterial3D.new()
	var _t := randf() * 5.0
	var _sai := false
	func _init(nome: String) -> void:
		var tm := TorusMesh.new(); tm.inner_radius = 0.25; tm.outer_radius = 0.30; tm.rings = 28; tm.ring_segments = 6; _anel.mesh = tm; _anel.rotation.x = PI / 2; _mt.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; _mt.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA; _mt.no_depth_test = true; _mt.render_priority = 2; _anel.material_override = _mt; _anel.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; add_child(_anel)
		_nome.text = nome; _nome.font = UiKit.fonte("titulo"); _nome.font_size = 64; _nome.pixel_size = 0.0042; _nome.outline_size = 18; _nome.modulate = Color("fff6dc"); _nome.outline_modulate = Color("1b2450"); _nome.no_depth_test = true; _nome.render_priority = 4; _nome.outline_render_priority = 3; _nome.position = Vector3(0, -0.52, 0.1); add_child(_nome)
	func _process(dt: float) -> void:
		if _sai: return
		_t += dt; var k := 1.22 + 0.07 * sin(_t * 5.0) if viva else 0.82 + (0.22 * absf(sin(_t * 4.0)) if chama else 0.0); _anel.scale = _anel.scale.lerp(Vector3.ONE * k, 1.0 - exp(-dt * 12.0)); _mt.albedo_color = Color("ffd25e") if viva else Color("ffe9b0", 0.95) if chama else Color("8fc4ff", 0.75); _nome.visible = viva
	func nega() -> void: var tw := create_tween(); for s: float in [0.07, -0.07, 0.05, 0.0]: tw.tween_property(_anel, "position:x", s, 0.06)
	func some(certo: bool) -> void: _sai = true; var tw := create_tween().set_parallel(); tw.tween_property(_anel, "scale", Vector3.ONE * (1.9 if certo else 0.05), 0.35); tw.tween_property(_mt, "albedo_color:a", 0.0, 0.35); _nome.visible = false; tw.chain().tween_callback(queue_free)
