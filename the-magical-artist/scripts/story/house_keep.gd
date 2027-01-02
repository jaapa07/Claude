extends StoryScene
## O que a casa guardou (pedido do capítulo 11): em três casas enterradas há uma coisa batendo embaixo da areia. Ele encosta o ouvido, as ondas do som vêm do lado certo, e perto do lugar o botão vira Cavar. Em cada coisa falta um pedaço, que ele pinta em Azul.
## Ninguém erra: ouvir longe só diz para que lado andar.
## passo: {casas: [{de, ate, alvo, som, longe: [quem, texto], acha: falas, dele: falas}], z, antes, fim}
const TOM := Color("9fd4ff")
var _v: HouseThings

func _cena(p: Dictionary) -> void:
	_v = m.pedidos.vivo("house_things"); hud.cala(); for q: String in m.gente: BookShelf.simples(m.gente[q], 0.3)
	var fundo: Array = []; for k: String in ["ds_nau_de_pe", "torre_canto", "ds_mastro_vela_b"]: fundo.append_array(Game.nivel.pecas.get(k, []))
	for c: Node in Game.nivel.get_children(): if String(c.name).begins_with("fechadura_"): fundo.append(c)
	var longe := BookShelf.sem_contorno(fundo)                                   # o fundo fica sem contorno enquanto o pedido dura: a vila já é cheia para o telefone
	if not p.antes.is_empty():
		m.entra_cena(); var d: Villager = m.gente.get(p.quem); if d: m.conversa(d.centro() + Vector3(0, 0.15, 0), j.centro(), 1.0, 3.4, 0.25, 0.4)
		await falas(p.antes); hud.cala(); await m.sai_cena(0.5)
	for i in p.casas.size(): await _casa(i, p.casas[i], p)
	m.alvo_x = INF; m.convite_extra = ""; m.entra_cena(); var y := chao(68.2); cam.cena(Vector3(68.2, y + 2.2, 7.6), Vector3(68.2, y + 1.1, -2.4), 1.2, 46.0); await j.vai_para(Vector3(72.7, 0, -0.6), 3.0); j.vira(Vector3(67.0, 0, -2.4)); await espera(0.4); await falas(p.fim); hud.cala(); BookShelf.com_contorno(longe)

func _casa(i: int, c: Dictionary, p: Dictionary) -> void:
	var z: float = p.z; var ouviu := INF; var achou := false; var vezes := 0; j.limite = Vector2(float(p.casas[0].de) - 1.0, c.ate); hud.objetivo("Encoste o ouvido na areia (%d de %d)" % [i + 1, p.casas.size()])
	while true:
		await m.get_tree().physics_frame; if not m.is_inside_tree(): await m.nunca
		var x := j.global_position.x; var d := absf(float(c.alvo) - x); var quer := ""; m.alvo_x = c.alvo
		if j.livre() and j.is_on_floor() and not m._pintando: quer = "Cavar" if achou and d < 1.2 else ("Encostar o ouvido" if absf(x - ouviu) > 0.8 else "")
		m.convite_extra = quer; if quer == "" or not Input.is_action_just_pressed("usar"): continue
		m.convite_extra = ""; hud.oferece("")
		if quer == "Cavar": break
		ouviu = x; vezes += 1; achou = await _ouve(c, d, z, vezes) or achou; hud.objetivo("Cave aqui" if achou else "Siga o som (%d de %d)" % [i + 1, p.casas.size()])
	m.alvo_x = INF; hud.objetivo(""); m.entra_cena(); await _cava(i, c, z); await m.sai_cena(0.6)

## De joelhos, um ouvido no chão. Os anéis nascem do lado do som e correm até ele; de perto, são fortes e juntos.
func _ouve(c: Dictionary, d: float, z: float, vezes: int) -> bool:
	m.montado = true; j.entra_em_cena(); Game.cena = false; var lado := signf(float(c.alvo) - j.global_position.x); if d > 0.5: j.lado = lado
	j.corpo.base("ajoelhar", 0.12, 1.5); await espera(0.45); j.corpo.base("ajoelhado", 0.15); var forte := clampf(1.0 - d / 5.5, 0.12, 1.0); var longe := minf(d, 4.0)
	for k in 3:
		Sound.toca(c.som, lerpf(-20.0, 0.0, forte), 0.82 + 0.06 * k); Sound.toca("areia", lerpf(-26.0, -10.0, forte), 0.6)
		var x := j.global_position.x + lado * longe * (1.0 - k / 3.0) * float(d > 0.95); fx.onda(Vector3(x, chao(x) + 0.07, z), 0.5 + 1.5 * forte, TOM, 0.9, 0.05 + 0.07 * forte)
		if d < 0.95: fx.respingo(Vector3(x, chao(x) + 0.1, z), Vector3.UP, 1.8 + k, 7, [Color("f0dcae"), Color("cdb08a")], 0.08, 0.5, 0.5)
		await espera(0.34)
	hud.palavras.diz("aqui!" if d < 0.95 else ("perto" if d < 2.6 else "longe"), j.centro() + Vector3(0.9 * lado, 0.9, 0.3), Color("fff0b8") if d < 0.95 else TOM, 54 if d < 0.95 else 42, 1.0)
	if d >= 0.95 and vezes == 1: hud.voz.ja(c.longe[0], c.longe[1])
	j.corpo.base("levantar", 0.1, 1.5); await espera(0.4); j.corpo.base("loco", 0.2); m.montado = false; j.sai_da_cena(); return d < 0.95

func _cava(i: int, c: Dictionary, z: float) -> void:
	var x: float = c.alvo; var o := Vector3(x, chao(x), z); await j.vai_para(Vector3(x - 1.15, 0, z + 0.1), 3.4); j.vira(o); cam.cena(o + Vector3(-0.3, 1.9, 4.6), o + Vector3(-0.3, 0.75, 0), 0.7, 40.0)
	var monte := MeshInstance3D.new(); var e := SphereMesh.new(); e.radius = 0.62; e.height = 0.5; e.radial_segments = 14; e.rings = 6; monte.mesh = e; monte.material_override = load("res://scripts/world/desert.gd").areia(); monte.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; Game.nivel.add_child(monte); monte.position = o - Vector3(0, 0.28, 0); monte.create_tween().tween_property(monte, "position:y", o.y - 0.02, 0.5)
	for k in 3: j.corpo.base("pegar", 0.1, 1.5); Sound.toca("areia", 0.0, 0.9 + 0.08 * k); fx.respingo(o + Vector3(0, 0.15, 0), Vector3(0.3 * (k - 1), 1, 0.2), 3.0, 14, [Color("f0dcae"), Color("cdb08a")], 0.10, 0.6, 0.6); await espera(0.40)
	var n := HouseThings.quebrada(i); _v.add_child(n); var pl: Node3D = n.get_node("Plano"); var alto: float = [0.95, 0.55, 0.42][i]; n.global_position = o - Vector3(0, 0.9, 0); Sound.toca(c.som, -2.0, 1.0); j.corpo.base("loco", 0.3)
	var tw := n.create_tween(); tw.tween_property(n, "global_position", o + Vector3(0, alto, 0), 1.0).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT); monte.create_tween().tween_property(monte, "scale", Vector3(1.2, 0.1, 1.2), 0.9); await espera(1.0); fx.respingo(o + Vector3(0, alto, 0), Vector3.DOWN, 1.4, 12, [Color("f0dcae"), Color("cdb08a")], 0.07, 0.8, 0.3)
	await falas(c.acha); hud.cala(); var riscos := HouseThings.riscos(i); var meio := Vector2.ZERO; for l: PackedVector2Array in riscos: for q in l: meio += q / (l.size() * riscos.size())
	var w := pl.to_global(Vector3(meio.x, meio.y, 0)); var perto: float = [2.0, 2.5, 3.2][i]; cam.cena(w + Vector3(-0.15, 0.2, perto), w + Vector3(-0.15, 0, 0), 0.8, 40.0); await espera(0.7)
	var fs := HouseThings.fitas(i, pl); for f: MeshInstance3D in fs: f.visible = false
	var t := riscos.size()
	var leva := func(u: float) -> void:
		for k in t:
			var q := clampf(u * t - k, 0.0, 1.0); fs[k].visible = q > 0.04
			if q > 0.04: HammerBeat.refita(fs[k], riscos[k], HouseThings.COISAS[i].larg, q)
	m.rito.sozinho = Game.auto; await m.rito.conduz("", pl, riscos, leva, [0.34, 0.42, 0.6][i])
	for k in t: fs[k].visible = true; HammerBeat.refita(fs[k], riscos[k], HouseThings.COISAS[i].larg, 1.0)
	m.rito.larga_pincel(); m.rito.guarda(); Sound.toca("completo", -4.0); fx.clarao(w, 1.8, 0.5, 0.9, 1.2); await espera(0.4)
	cam.cena(o + Vector3(0.5, 1.9, 5.4), o + Vector3(-0.4, 0.95, -0.6), 0.9, 42.0); await falas(c.dele); hud.cala(); monte.queue_free()
	var f := HouseThings.lugar(i); cam.cena(Vector3(x - 0.3, o.y + 2.2, 6.6), Vector3(f.origin.x * 0.6 + x * 0.4, o.y + 1.0, -2.4), 1.0, 42.0); var tv := n.create_tween(); tv.tween_property(n, "global_transform", f, 1.1).set_trans(Tween.TRANS_SINE); await espera(1.15); _v.guarda(i, n); Sound.toca("pouso" if i == 1 else "areia", -6.0); await espera(0.5)
