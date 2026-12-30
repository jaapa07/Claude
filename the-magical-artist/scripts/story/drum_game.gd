extends HandGame
## O tambor grande (jogada): as baquetas voam sozinhas, guiadas pela mente; o jogador só dá a hora. passo: {x, z, tambor: [x, y, z], n, por_seg, falas: {"3": [quem, texto]}, fora: [[quem, texto]], bem, mal}

const JANELA := 0.17
func _cena(p: Dictionary) -> void:
	var t: Array = p.tambor; var c := m.bichos.ponto(t[0], t[2]) + Vector3(0, t[1], 0); var antes := m.festa.por_seg; m.festa.por_seg = 0.0; await comeca(m.bichos.ponto(p.x, p.z), c); cam.cena(c + Vector3(-0.2, 0.35, 9.2), c + Vector3(-0.2, -0.25, 0), 1.0, 38.0); hud.dica("atacar", "Bater quando o anel fechar")
	var b := WorldKit.peca("baquetas"); Game.nivel.add_child(b); b.global_position = j.corpo.ponta_da_pena(); b.scale = Vector3.ONE * 0.2; var pronto := c + Vector3(0, 0.1, 1.1); var tw := b.create_tween().set_parallel().set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT); tw.tween_property(b, "global_position", pronto, 0.7); tw.tween_property(b, "scale", Vector3.ONE * 1.6, 0.7); Sound.toca("invoca", -5.0); fx.respingo(b.global_position, Vector3.UP, 3.0, 14, InkFx.AZUL, 0.07, 0.5); await espera(0.9)
	var anel := RingTime.new(0.85); Game.nivel.add_child(anel); anel.global_position = c + Vector3(0, 0, 0.35); var bons := 0; var seguidos := 0; var fora := 0; var passo_: float = 1.0 / float(p.por_seg)
	for i in int(p.n):
		var ate := passo_ * (2.0 if i == 0 else 1.0) * lerpf(1.0, 0.72, float(i) / maxf(p.n, 1)); var u := ate; var bateu := false; var tocou := false
		while u > -JANELA:
			await passa(); u -= dt(); anel.poe(u / passo_ if not bateu else -1.0); m.pede_golpe = absf(u) < 0.05 and not bateu
			if u <= 0.0 and not tocou: tocou = true; DrumBeat.bate(1.0); if not bateu: Sound.toca("tambor", -16.0)
			if not bateu and u < passo_ * 0.55 and apertou():
				bateu = true; var bom := absf(u) < JANELA; anel.acerta(bom); _bate(b, pronto, c); Sound.toca("tambor", 0.0 if bom else -8.0, 1.0 if bom else 1.35)
				if bom: bons += 1; seguidos += 1; fx.clarao(c + Vector3(0, 0, 0.3), 2.6, 0.3, 0.9, 1.0); cam.treme(0.20); hud.palavras.diz("No tempo!" if seguidos < 4 else "Seguidas: %d" % seguidos, c + Vector3(0, 1.0, 0.4), Color("ffd98a"), 46, 0.5); Sound.toca("nota", -7.0, PaintGap.ESCALA[mini(seguidos, 6)])
				else: seguidos = 0; if fora < (p.get("fora", []) as Array).size(): hud.voz.ja(p.fora[fora][0], p.fora[fora][1]); fora += 1
		m.pede_golpe = false; if not bateu: seguidos = 0
		var k := str(i + 1); if p.get("falas", {}).has(k): hud.voz.ja(p.falas[k][0], p.falas[k][1])
	anel.queue_free(); fx.respingo(b.global_position, Vector3.UP, 3.0, 18, InkFx.AZUL, 0.08, 0.6); b.queue_free(); var fim: Array = p.bem if bons >= int(p.n) * 0.6 else p.mal; hud.voz.ja(fim[0], fim[1]); if bons >= int(p.n) * 0.6: j.brilho = 100.0 if Game.dados.especial else j.brilho; Sound.toca("premio")
	m.festa.por_seg = antes; await acaba()

func _bate(b: Node3D, pronto: Vector3, c: Vector3) -> void:
	var tw := b.create_tween(); tw.tween_property(b, "global_position", c + Vector3(0, 0, 0.45), 0.05); tw.parallel().tween_property(b, "rotation:x", 0.5, 0.05); tw.tween_property(b, "global_position", pronto, 0.16); tw.parallel().tween_property(b, "rotation:x", -0.2, 0.16)
