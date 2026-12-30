class_name AirPainting
extends Node3D
## O desenho feito no ar: a tinta salta da página, o pincel grande risca traço por traço e só então o desenho ganha corpo.

## Há traços guardados para este desenho?
static func sabe(nome: String) -> bool: return not PaintRitual.linhas(nome).is_empty() and ResourceLoader.exists("res://assets/parchment/ordem_%s.png" % nome)

## Pinta `nome` com o centro em `meio`. `livro` diz de onde a tinta sai. Devolve o desenho pronto, ainda plano.
func pinta(nome: String, meio: Vector3, altura: float, livro: Callable, seg := 0.46, espelha := false) -> FlyingDrawing:
	var d := FlyingDrawing.new(nome, altura); d.mat.set_shader_parameter("ordem", load("res://assets/parchment/ordem_%s.png" % nome)); d.mat.set_shader_parameter("progresso", -0.1); d.mat.set_shader_parameter("acende", 0.10); d.mat.set_shader_parameter("contorno", 0.9); d.mat.set_shader_parameter("ondula", 0.012); get_parent().add_child(d); d.global_position = meio
	var x := -1.0 if espelha else 1.0; d.scale.x = x; var fx := Game.combate.fx; var linhas := PaintRitual.linhas(nome); var tam: Array[float] = []; var total := 0.0
	for l: Array in linhas:
		var c := 0.0
		for i in range(1, l.size()): c += Vector2((l[i][0] - l[i - 1][0]) * d.tam.x, (l[i][1] - l[i - 1][1]) * d.tam.y).length()
		tam.append(maxf(c, 0.2 * altura)); total += tam[-1]
	var b := GreatBrush.new(); b.esc = clampf(altura * 0.62, 0.8, 2.2); b.direto = true; b.normal = Vector3(0, 0, 1); add_child(b); b.surge(livro.call()); b._nasce = 0.7; b.toca = true
	fx.flui(livro.call(), func() -> Vector3: return meio, 3, seg * 0.8, "tinta", 0.09, 0.45); var gota := 0.0
	for k in linhas.size():
		var l: Array = linhas[k]; var t := 0.0; var dur := seg * tam[k] / total; var f := InkTrail.new().estilo("tinta" if k % 2 == 0 else "luz"); f.vida = 0.34; f.max_pontos = 70; f.entra = 0.25; add_child(f)
		while t < dur:
			t = minf(t + get_process_delta_time(), dur); var u := t / dur; var g := u * (l.size() - 1); var i := mini(int(g), l.size() - 2); var q := Vector2(l[i][0], l[i][1]).lerp(Vector2(l[i + 1][0], l[i + 1][1]), g - i)
			var p := meio + Vector3((q.x - 0.5) * d.tam.x * x, (0.5 - q.y) * d.tam.y, 0.08); b.alvo = p; f.ponto(p, altura * 0.13, 1.0); d.mat.set_shader_parameter("progresso", (k + u) / linhas.size() * 1.02); gota -= get_process_delta_time()
			if gota <= 0.0: gota = 0.045; fx.respingo(p, Vector3(randf_range(-1, 1), 0.7, 0.5), 2.6, 4, InkFx.AZUL, minf(0.034 * altura, 0.075), 0.45)
			await get_tree().process_frame
	d.mat.set_shader_parameter("progresso", 1.1); b.vai_embora(); get_tree().create_timer(0.7, false).timeout.connect(queue_free); return d
