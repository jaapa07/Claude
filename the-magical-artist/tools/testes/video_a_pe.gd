extends "res://tools/testes/diversao.gd"
## Grava o Sakray a pé: parado, andar, correr, frear, virar, pular, pousar, esquivar e golpear, com o nome de cada um no canto.
## --robo --missao=8 --quadros=pasta --criterios=res://tools/testes/video_a_pe.gd [--so=parado,correr] (com --fixed-fps 30)
const PASSOS := [["parado", "Parado", 7.0], ["manias", "Esquecido parado", 11.0], ["andar", "Andar", 2.6], ["trotar", "Trotar", 2.4], ["correr", "Correr", 1.7], ["frear", "Frear", 2.0], ["virar", "Virar correndo", 2.6], ["pular", "Pular e pousar", 2.4], ["pular_corre", "Pular correndo", 1.9], ["esquivar", "Esquivar", 1.6], ["golpes", "Golpes", 3.4]]
var _dir := Vector2.ZERO
var _i := 0
var _i_cam := true
func _anda(x: float) -> void:
	for a: String in ["direita", "esquerda"]: Input.action_release(a)
	if x != 0.0: Input.action_press("direita" if x > 0.0 else "esquerda", absf(x))
func _aperta(a: String) -> void: Input.action_press(a); await _quadro(); await _quadro(); Input.action_release(a)
func _roda() -> void:
	while Game.hud == null or not Game.hud.em_jogo or Game.cena or Game.missoes == null or Game.missoes.alvo_x == INF: await _quadro()
	j = Game.jogador; c = Game.combate; pasta = Game.valor("quadros"); DirAccess.make_dir_recursive_absolute(pasta); Game.missoes.alvo_x = 9999.0; Game.hud.visible = false; base = j.global_position; await _seg(1.0)
	var cl := CanvasLayer.new(); add_child(cl); var t := Label.new(); t.position = Vector2(24, 16); t.add_theme_font_size_override("font_size", 34); t.add_theme_constant_override("outline_size", 10); t.add_theme_color_override("font_outline_color", Color("0b1030")); cl.add_child(t)
	RenderingServer.render_loop_enabled = true; var lado_cam := 0.0
	for q: Array in PASSOS:
		if Game.pedido("so") and not q[0] in Game.valor("so").split(","): continue
		j.aparece(base + Vector3(4.0 if q[0] in ["virar", "manias", "golpes"] else 0.0, 0, 0), 1.0); _i_cam = true
		t.text = q[1]; var n := int(float(q[2]) * 30.0)
		for f in n:
			var s := f / 30.0; j.inv = 1.0; j.tinta.soma(1.0)
			match q[0]:
				"manias": if f % 105 == 0: j._quieto = 9.1
				"andar": if f == 0: _anda(0.42)
				"trotar": if f == 0: _anda(0.62)
				"correr": if f == 0: _anda(1.0)
				"frear": if f == 0: _anda(1.0)
				"virar": if f % 26 == 0: _anda(1.0 if (f / 26) % 2 == 1 else -1.0)
				"pular": if f in [6, 42]: _aperta("pular")
				"pular_corre":
					if f == 0: _anda(1.0)
					if f == 24: _aperta("pular")
				"esquivar": if f == 8: _aperta("esquivar")
				"golpes": if f % 13 == 4: _aperta("atacar")
			if q[0] == "frear" and f == 24 or q[0] == "pular_corre" and f == 48: _anda(0.0)
			var p := j.global_position; lado_cam = p.x if _i_cam else lerpf(lado_cam, p.x, 0.25); _i_cam = false; Game.cam.cena(Vector3(lado_cam + 0.3, base.y + 1.35, p.z + 4.7), Vector3(lado_cam + 0.1, base.y + 1.0, p.z), 0.0, 36.0)
			await RenderingServer.frame_post_draw; get_viewport().get_texture().get_image().save_jpg("%s/%04d.jpg" % [pasta, _i], 0.9); _i += 1
		_anda(0.0)
	get_tree().quit()
