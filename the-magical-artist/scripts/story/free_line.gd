extends StoryScene
## O fim da luta e do mundo 2: um traço livre, que ninguém tinha feito, e uma folha em branco. O desenho do jogador fica na folha, e ele assina o próprio nome.
## passo: {x, antes, pede, depois, folha, escreve, adeus}
func _cena(p: Dictionary) -> void:
	Game.invocacoes.limpa(); var e := m.chefe_e; if is_instance_valid(e): Game.combate.tira(e); e.queue_free()
	var x: float = p.x; var y := chao(x); var c: CopyBoss = MASCARA.ator(Vector3(x, y, -0.6), "ergue"); await j.vai_para(Vector3(x - 4.2, y, 0.3), 3.0); j.vira(c.global_position); cam.cena(Vector3(x - 2.0, y + 1.8, 8.2), Vector3(x - 1.8, y + 1.5, -0.4), 1.0, 40.0); await falas(p.antes); hud.cala(); c.toca("paginas", 0.3)
	hud.acaba_pressa(); j.corpo.base("pinta_pronto", 0.3); hud.objetivo("Desenhe qualquer coisa"); hud.dica("mover", p.pede); penumbra(0.5); var t := FreeStroke.new(); hud.add_child(t); await t.pronto; hud.tira_dica(); hud.objetivo(""); var des := t.na_folha(); penumbra(0.0); Sound.toca("em_cheio", 2.0); Sound.toca("obra", 0.0); Game.congela(0.12); t.create_tween().tween_property(t, "modulate:a", 0.0, 0.5); var risco := traco(des, 0.11, Color("4f9cff")); Game.nivel.add_child(risco); risco.scale = Vector3.ONE * 1.4; risco.global_position = j.centro() + Vector3(0.6, 0.6, 0.4)
	j.corpo.base("comandar", 0.2); risco.create_tween().tween_property(risco, "global_position", c.global_position + Vector3(0, 1.5, 0.6), 0.55).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_IN); await espera(0.55); cam.treme(1.2); Sound.toca("pancada", 2.0); fx.clarao(c.global_position + Vector3(0, 1.5, 0.6), 9.0, 1.0, 1.6, 2.0); fx.onda(c.global_position, 9.0, Color("ffd35a"), 1.4, 0.2); c.toca("tonto", 0.2); await espera(0.5); t.queue_free(); await falas(p.depois); hud.cala(); j.corpo.base("loco", 0.3)
	# de dentro da tinta sai o amigo, sem os chifres. A máscara já quebrou: ele fica com a caveira à mostra, a mesma do retrato "quebrado"
	c.toca("morre", 0.2); await espera(1.4); risco.queue_free(); for k in 12: fx.respingo(c.global_position + Vector3(0, 0.2 * k, 0.2), Vector3.UP, 5.0, 8, InkFx.SOMBRA, 0.2, 0.9); await espera(0.06)
	var v: Villager = m.gente["kellan"]; c.queue_free(); for q in v.skel.get_children(): if q is BoneAttachment3D: q.queue_free()
	var no := BoneAttachment3D.new(); v.skel.add_child(no); no.bone_name = "head"; var cacos := CopyBoss.veste(no, v.modelo, v.mats, false, "racha"); cacos.seek(cacos.current_animation_length, true); for q: ShaderMaterial in v.mats: InkMaterials.ajusta(q, "tex", load("res://assets/characters/moradores/kellan_branco_cor.png"))
	v.visible = true; v.poe(Vector3(x, y, -0.4), -1.0); v.gesto("triste", 90.0); fx.clarao(v.centro(), 3.0, 0.6, 1.0, 1.2); Game.nivel.mar.agita = 0.8; MURO.tira_muros(); Sound.musica("triste", 1.5); await j.vai_para(Vector3(x - 1.5, y, 0.1), 2.4); j.vira(v.global_position); var i := 0
	for q: String in m.gente: if q != "kellan": (m.gente[q] as Villager).poe(Vector3(x - 3.6 - 1.0 * i, y, -1.2 + 0.2 * (i % 2)), 1.0); i += 1
	cam.cena(Vector3(x - 0.8, y + 1.7, 4.8), Vector3(x - 0.7, y + 1.15, -0.4), 1.2, 38.0); await falas(p.folha); hud.cala()
	var o := Vector3(x - 0.7, y + 1.55, 0.7); var folha := quadro(UiKit.tx("papel_nota.webp"), Vector2(1.5, 1.95)); Game.nivel.add_child(folha); folha.global_position = o; folha.scale = Vector3.ONE * 0.05; folha.create_tween().tween_property(folha, "scale", Vector3.ONE, 0.5).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT); Sound.toca("papel"); cam.cena(o + Vector3(0, 0.0, 3.3), o, 1.0, 38.0)
	var meu := traco(des, 0.09, Color("1746d8")); folha.add_child(meu); meu.position = Vector3(0, 0.28, 0.02); meu.scale = Vector3.ONE * 0.48; await espera(1.1); v.gesto("le", 90.0); await falas(p.escreve); hud.cala()
	var nome := Label3D.new(); nome.font = UiKit.fonte("titulo"); nome.font_size = 128; nome.pixel_size = 0.0024; nome.modulate = Color("2a1460"); nome.outline_size = 0; nome.shaded = false; folha.add_child(nome); nome.position = Vector3(0, -0.52, 0.03); var letras := String(Cast.ficha("kellan").nome)
	for k in letras.length(): nome.text = letras.left(k + 1); Sound.toca("letra", 0.0, 0.9 + 0.04 * k); Sound.toca("nota", -8.0, PaintGap.ESCALA[k % 5]); await espera(0.42)
	Sound.toca("completo"); fx.clarao(o, 3.4, 0.8, 1.0, 1.4); await espera(1.0); folha.create_tween().tween_property(folha, "scale", Vector3.ONE * 0.02, 0.4); await espera(0.4); folha.queue_free(); cam.cena(Vector3(x - 0.7, y + 1.7, 4.6), Vector3(x - 0.7, y + 1.15, -0.4), 1.0, 38.0); await falas(p.adeus); hud.cala()
	# ele se dobra em barcos de papel, e o mar o leva
	Sound.toca("vira", 0.0, 0.7); v.create_tween().tween_property(v, "scale", Vector3.ONE * 0.02, 1.1).set_trans(Tween.TRANS_SINE)
	for k in 26: fx.flui(v.centro() + Vector3(randf_range(-0.4, 0.4), randf_range(-0.8, 0.6), 0.2), func() -> Vector3: return Vector3(x + randf_range(-6, 9), y + 0.6, -12.0), 1, 1.6, "luz", 0.12, 1.4); if k % 5 == 0: Sound.toca("vira", -6.0, randf_range(0.9, 1.3)); await espera(0.06)
	v.visible = false; cam.cena(Vector3(x - 1.6, y + 2.4, 8.0), Vector3(x + 1.5, y + 1.0, -14.0), 2.0, 46.0); Sound.toca("onda_longe"); await espera(2.0)

const MASCARA := preload("res://scripts/story/mask_shatters.gd")
const MURO := preload("res://scripts/story/asks_book.gd")
## O desenho do jogador como uma fita chata no mundo.
static func traco(l: PackedVector2Array, larg: float, cor: Color) -> MeshInstance3D:
	var im := ImmediateMesh.new(); var o := MeshInstance3D.new(); o.mesh = im; var mt := StandardMaterial3D.new(); mt.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; mt.albedo_color = cor; mt.cull_mode = BaseMaterial3D.CULL_DISABLED; o.material_override = mt; o.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; var t := PackedVector2Array()
	for q in l + PackedVector2Array([Vector2.INF]):
		if q != Vector2.INF: t.append(q); continue
		if t.size() > 1:
			im.surface_begin(Mesh.PRIMITIVE_TRIANGLE_STRIP)
			for i in t.size(): var d := (t[mini(i + 1, t.size() - 1)] - t[maxi(i - 1, 0)]).normalized().orthogonal() * larg * (0.35 + 0.65 * sin(PI * clampf(i / float(t.size() - 1), 0.04, 0.96))); im.surface_add_vertex(Vector3(t[i].x + d.x, t[i].y + d.y, 0)); im.surface_add_vertex(Vector3(t[i].x - d.x, t[i].y - d.y, 0))
			im.surface_end()
		t = PackedVector2Array()
	return o
