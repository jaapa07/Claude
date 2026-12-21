class_name Minimapa
extends Control
## Minimapa circular que gira com a câmera (caminhos, praça, lago, casas, castelo, arena e o jogador).

var info: Dictionary
var jogador := Vector3.ZERO
var yaw_jogador := 0.0
var yaw_camera := 0.0
var escala := 0.0
var marcador_norte: Control
var centro_tela: Control
var missoes: Array = []
var _t := 0.0


func _draw() -> void:
	var tam := size
	var c := tam * 0.5
	escala = tam.x / 2.0 / 110.0 * 1.4
	draw_rect(Rect2(Vector2.ZERO, tam), Color("4a8a34"))
	# mundo girado: o "para cima" do mapa é a direção da câmera
	draw_set_transform(c, yaw_camera, Vector2.ONE)
	var o := Vector2(-jogador.x, -jogador.z) * escala
	for id in Cenario.REGIOES:
		var g: Dictionary = Cenario.REGIOES[id]
		draw_circle(Vector2(g["x"], g["z"]) * escala + o, float(g["r"]) * escala, {"bosque": Color("1f6a4a"), "ruinas": Color("b8a468"), "gelo": Color("e6f2ff"), "fenda": Color("4a2350")}[id])
		var tr := PackedVector2Array()
		for p in Cenario.trilha(id):
			tr.append(p * escala + o)
		draw_polyline(tr, Color("c9a46a"), 3.5, true)
	draw_circle(Cenario.SANTUARIO * escala + o, 10.5 * escala, Color("a8b0e0"))
	draw_arc(Cenario.SANTUARIO * escala + o, 6.0 * escala, 0, TAU, 24, Color("5a6ad8"), 2.0)
	for cam in info.get("caminhos", []):
		var pts := PackedVector2Array()
		for p in cam["pontos"]:
			pts.append(Vector2(p[0], p[1]) * escala + o)
		draw_polyline(pts, Color("d9ccae") if cam["pavimentado"] else Color("c9a46a"), 5.0 if cam["pavimentado"] else 3.5, true)
	draw_circle(o, float(info.get("praca_raio", 13)) * escala, Color("cfc4ae"))
	for m in info.get("marcas_mapa", []):
		var p := Vector2(m["x"], m["z"]) * escala + o
		match str(m["type"]):
			"lake":
				draw_circle(p, float(m["r"]) * escala, Color("3aa0e8"))
			"fountain":
				draw_circle(p, 4, Color("5cc8ff"))
			"castle":
				draw_rect(Rect2(p - Vector2(11, 11), Vector2(22, 22)), Color("e4ddcd"))
				for d in [Vector2(-1, -1), Vector2(1, -1), Vector2(-1, 1), Vector2(1, 1)]:
					draw_circle(p + d * 11, 4, Color("3556c8"))
			"house":
				draw_rect(Rect2(p - Vector2(3.5, 3.5), Vector2(7, 7)), Color("8a4a2a"))
			"stall":
				draw_rect(Rect2(p - Vector2(2, 2), Vector2(4, 4)), Color("e2c060"))
			"mill":
				draw_circle(p, 3.5, Color("f0e6cc"))
			"train":
				draw_circle(p, 4, Color("e23b2e"))
				draw_arc(p, 4, 0, TAU, 16, Color.WHITE, 1.5)
	# missões ainda abertas: losango pulsante (preso na borda se estiver longe)
	_t = Time.get_ticks_msec() / 1000.0
	var borda := tam.x * 0.5 - 12
	for m in missoes:
		if m["feito"]:
			continue
		var p := Vector2(m["x"], m["z"]) * escala + o
		var longe := p.length() > borda
		if longe:
			p = p.normalized() * borda
		if longe and m.get("livre", false):
			continue  # tarefas livres só aparecem quando estão no alcance do mapa
		var r := (5.0 if m.get("livre", false) else 7.0) + sin(_t * 4.0) * 1.5
		var los := PackedVector2Array([p + Vector2(0, -r), p + Vector2(r, 0), p + Vector2(0, r), p + Vector2(-r, 0)])
		draw_colored_polygon(los, m["cor"])
		los.append(los[0])
		draw_polyline(los, Color("1a1030"), 2.0, true)
	draw_set_transform(c, 0, Vector2.ONE)
	# cone de visão e seta do jogador
	var cone := PackedVector2Array([Vector2.ZERO])
	for k in 9:
		var a := -PI / 2 - 0.5 + k / 8.0
		cone.append(Vector2(cos(a), sin(a)) * tam.x * 0.45)
	draw_colored_polygon(cone, Color(1, 1, 1, 0.13))
	var ang := -(yaw_jogador - yaw_camera) + PI
	var seta := PackedVector2Array([Vector2(0, -12), Vector2(8, 9), Vector2(0, 5), Vector2(-8, 9)])
	var rot := PackedVector2Array()
	for v in seta:
		rot.append(v.rotated(ang))
	draw_colored_polygon(rot, Color("ffd36a"))
	rot.append(rot[0])
	draw_polyline(rot, Color("2a1a05"), 2.0, true)
	# marcador do norte na borda
	if marcador_norte and centro_tela:
		var centro := centro_tela.global_position + centro_tela.size * 0.5
		var r := centro_tela.size.x * 0.5
		marcador_norte.global_position = centro + Vector2(sin(yaw_camera), -cos(yaw_camera)) * r - marcador_norte.size * 0.5
