extends HandGame
## Ouvir a areia (capítulo 11, jogada): ele encosta o ouvido e, a cada onda que passa por baixo, aperta o botão quando o anel fecha. Sem pressa: quem erra ouve a mesma onda outra vez, mais devagar.
## passo: {x, z, vezes, falas: {"1": [quem, texto]...}}

func _cena(p: Dictionary) -> void:
	var o := Vector3(p.x, chao(p.x), p.get("z", 0.5)); await comeca(o, o + Vector3(1, 0, 0.6)); cam.cena(o + Vector3(1.4, 2.0, 5.2), o + Vector3(0.7, 0.3, 0), 0.9, 40.0); j.corpo.base("ajoelhar", 0.2); await espera(0.7); j.corpo.base("ajoelhado", 0.2)
	var alvo := _anel(Color("bfe6ff")); var vem := _anel(Color("4aa8ff")); var c := o + Vector3(0.75, 0.06, 0.25); alvo.global_position = c; vem.global_position = c + Vector3(0, 0.01, 0); alvo.scale = Vector3.ONE * 0.55; var n := 0; var erros := 0; hud.objetivo("Aperte quando o anel fechar"); hud.dica("atacar", "Aperte quando o anel fechar")
	while n < int(p.vezes):
		var seg := 2.1 + 0.5 * minf(erros, 3); var t := 0.0; var fez := false; Sound.toca("onda_longe", -6.0 + 2.0 * n, 0.95 + 0.08 * n)
		while t < seg * 1.22:
			await passa(); t += dt(); var r := lerpf(3.4, 0.55, t / seg); vem.scale = Vector3.ONE * maxf(r, 0.1); var perto := absf(r - 0.55) < 0.34 + 0.08 * erros; (alvo.material_override as StandardMaterial3D).albedo_color.a = 1.0 if perto else 0.45; m.pede = "atacar" if perto else ""
			if apertou():
				if perto: fez = true
				break
		m.pede = ""
		if fez:
			n += 1; Sound.toca("nota", -2.0, PaintGap.ESCALA[n]); fx.onda(c, 2.2 + 0.6 * n, Color("7fd0ff"), 1.1); fx.respingo(c, Vector3.UP, 2.0 + n, 8 * n, InkFx.AZUL, 0.08, 0.7)
			if p.falas.has(str(n)): hud.voz.ja(p.falas[str(n)][0], p.falas[str(n)][1])
		else: erros += 1; Sound.toca("areia", -8.0); if erros == 2: hud.voz.ja("tinta", "Espere o anel grande encostar no pequeno. Eu ouço com você.")
		await m.get_tree().create_timer(1.0, false).timeout
	alvo.queue_free(); vem.queue_free(); j.corpo.base("levantar", 0.15); await espera(0.6); j.corpo.base("loco", 0.2); await acaba()

func _anel(c: Color) -> MeshInstance3D:
	var n := MeshInstance3D.new(); var t := TorusMesh.new(); t.inner_radius = 0.93; t.outer_radius = 1.0; t.rings = 40; t.ring_segments = 4; n.mesh = t; var mt := StandardMaterial3D.new(); mt.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; mt.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA; mt.no_depth_test = true; mt.albedo_color = c; n.material_override = mt; n.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; Game.nivel.add_child(n); return n
