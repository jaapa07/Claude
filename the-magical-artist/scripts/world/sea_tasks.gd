class_name SeaTasks
extends Node3D
## Pequenas missões de tinta no mar de baixo (data/mar.json, "missoes"). Nenhuma prende: quem passa direto segue a história.
## lanternas: um golpe de tinta acende cada uma. tartaruga: cada golpe corta uma fita de nanquim. cardume: segui-lo até o baú. nome: nadar por cima das letras as pinta de volta.
## Cada uma paga uma vez só; o que já foi feito fica em Game.dados.lacunas.

var m: SeaPlace
var l: Array[Dictionary] = []
var pena := false                              # ganhou uma pena: o livro se abre quando ele voltar à areia
var _t := 0.0

func monta(lista: Array) -> void:
	for q: Dictionary in lista:
		var o := {"d": q, "que": q.que, "feita": q.id in Game.dados.lacunas, "falou": false, "n": 0}; l.append(o)
		match q.que:
			"lanternas": o.partes = []; for s: Array in q.lugares: var k := m.cena.lanterna(s[0], -1.6, s[1], 4.0 * signf(s[0]), o.feita); k.vale = not o.feita; k.q = Vector2(k.p.x, -k.p.y - 0.3); k.q.y = minf(k.q.y, m.piso(k.q.x)); o.partes.append(k)
			"tartaruga": if not o.feita: o.q = Vector2(q.x, q.y); o.no = SeaTurtle.new(); o.no.position = Vector3(q.x, -float(q.y), -0.9); add_child(o.no)
			"cardume": if not o.feita: _cardume(o)
			"nome": _nome(o)

func _cardume(o: Dictionary) -> void:
	var q: Dictionary = o.d; var r := RandomNumberGenerator.new(); r.seed = 3; var b: Array = []; o.i = 0; o.q = Vector2(q.pontos[0][0], q.pontos[0][1])
	for i in 16: b.append([Transform3D(Basis().scaled(Vector3.ONE * r.randf_range(0.42, 0.62)), Vector3(r.randfn(0.0, 0.35), r.randfn(0.0, 0.42), r.randfn(0.0, 0.3))), Color(r.randf(), r.randf_range(0.5, 1.1), 2.1, 0)])
	o.no = m.cena.bando(SeaScene.peixe(), m.cena.mat("mar_vida", {"que": 0, "cor": Color(0.10, 0.42, 0.90), "borda": Color(0.80, 0.97, 1.0)}), b); o.no.position = Vector3(o.q.x, -o.q.y, -0.6); var h := SeaScene.quadro(4.2, Color(0.25, 0.65, 1.0, 0.55)); o.no.add_child(h); h.position.z = -0.6
	var x: float = q.bau; o.bau = m.cena.poe("bau", x, -0.9, 1.3); o.tampa = m.cena.poe("bau_tampa", x, -0.9, 1.3, 0.0, 0.0, 0.0); o.tampa.position += Vector3(0, 0.55, -0.45) * 1.3; o.fim = Vector2(x, m.piso(x) + 0.1)

## k = 0: o que sobrou dela na madeira; 1: pintada de novo.
static func letra(c: String, k: int) -> Label3D: var n := Label3D.new(); n.text = c; n.font = UiKit.fonte("titulo"); n.font_size = 75; n.pixel_size = 0.015; n.outline_size = 0 if k == 0 else 13; n.shaded = false; n.double_sided = false; n.modulate = Color(0.30, 0.42, 0.72, 0.42) if k == 0 else Color("eafaff"); n.outline_modulate = Color("1c56ff"); return n
func _nome(o: Dictionary) -> void:
	var q: Dictionary = o.d; var s: String = q.nome; o.partes = []; var passo := 0.86; var x0: float = float(q.x) - passo * (s.length() - 1) * 0.5
	for i in s.length():
		var p := Vector2(x0 + passo * i, float(q.y) + 0.22 * sin(i * 0.8)); var a: Array = []
		for k in 2: var n := letra(s[i], k); n.position = Vector3(p.x, -p.y, -1.25 + 0.03 * k); n.visible = k == 0 or o.feita; add_child(n); a.append(n)
		o.partes.append({"q": p, "vale": not o.feita, "no": a[1]})

# ---------------------------------------------------------------- quadro a quadro
func passa(dt: float, p: Vector2) -> void:
	_t += dt
	for o in l:
		if o.que == "tartaruga" and o.has("no") and is_instance_valid(o.no) and o.no.livre:
			o.no.position += (o.no.vai as Vector3) * dt; if o.no.position.y > -1.0 or absf(o.no.position.x) > m.meio: o.no.queue_free()
		if o.feita: continue
		if not o.falou and _perto(o, p) < 5.2 and not Game.hud.voz.ocupada(): o.falou = true; Game.hud.voz.ja(o.d.convite[0], o.d.convite[1]); if o.que in ["lanternas", "tartaruga"]: Game.hud.dica("atacar", "Acende a lanterna" if o.que == "lanternas" else "Corta a fita")
		if o.que == "nome":
			for k: Dictionary in o.partes: if k.vale and p.distance_to(k.q) < 0.95: k.vale = false; k.no.visible = true; var c := m.no(k.q); Sound.toca("pincelada", -4.0, 1.0 + 0.07 * o.n); Game.combate.fx.respingo(c, Vector3.UP, 2.4, 8, InkFx.AZUL, 0.10, 0.6); Game.combate.fx.clarao(c, 1.3, 0.25, 0.8, 1.0); _conta(o, o.partes.size())
		elif o.que == "cardume": _segue(o, p, dt)

func _segue(o: Dictionary, p: Vector2, dt: float) -> void:
	var pts: Array = o.d.pontos; var alvo := Vector2(pts[o.i][0], pts[o.i][1]); var ult: bool = o.i == pts.size() - 1
	if p.distance_to(o.q) < 3.6 and not ult and o.q.distance_to(alvo) < 0.6: o.i += 1; Sound.toca("pingo_alto", -8.0, 1.0 + 0.12 * o.i); if o.i == 1: Game.aviso.emit(o.d.faz)
	o.q = (o.q as Vector2).move_toward(alvo, dt * 6.2); o.no.position = Vector3(o.q.x, -o.q.y + 0.15 * sin(_t * 1.7), -0.6)
	if p.distance_to(o.fim) < 1.9: create_tween().tween_property(o.tampa, "rotation:x", -1.5, 0.5).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT); Sound.toca("destranca"); m.cena.brilho(o.bau.position + Vector3(0, 0.8, 0.3), 3.4, Color(1.0, 0.75, 0.3, 0.8)); _faz(o, m.no(o.fim))

## Ele golpeou a água em `p`.
func golpe(p: Vector2) -> void:
	for o in l:
		if o.feita: continue
		if o.que == "lanternas":
			for k: Dictionary in o.partes: if k.vale and p.distance_to(k.q) < 2.7: k.vale = false; m.cena.acende(k); var c: Vector3 = m.global_position + k.p; Sound.toca("lanterna"); Game.combate.fx.clarao(c, 3.4, 0.4, 1.1, 1.3); Game.combate.fx.flui(Game.jogador.centro(), func() -> Vector3: return c, 4, 0.35); Game.combate.fx.respingo(c, Vector3.UP, 3.0, 14, InkFx.AZUL, 0.11, 0.8); _conta(o, o.partes.size()); break
		elif o.que == "tartaruga" and p.distance_to(o.q) < 2.9: o.no.corta(); var c := m.no(o.q); Sound.toca("corda", 0.0, 1.1); Game.combate.fx.respingo(c, Vector3(Game.jogador.lado, 0.6, 0.3), 4.5, 16, InkFx.SOMBRA, 0.13, 0.7); _conta(o, 3)

func _conta(o: Dictionary, de: int) -> void:
	o.n += 1; if o.n < de: Game.aviso.emit(String(o.d.faz) % [o.n, de]); return
	if o.que == "tartaruga": o.no.solta()
	_faz(o, Game.jogador.centro())

func _faz(o: Dictionary, onde: Vector3) -> void:
	o.feita = true; if o.d.id not in Game.dados.lacunas: Game.dados.lacunas.append(o.d.id)
	Sound.toca("premio"); Game.combate.fx.clarao(onde, 3.6, 0.6, 1.1, 1.4); Game.combate.fx.flui(onde, func() -> Vector3: return Game.jogador.corpo.mao("L"), 6, 0.7); Game.hud.voz.ja(o.d.feito[0], o.d.feito[1])
	if o.d.premio == "pena": pena = true; Game.aviso.emit("Uma pena! Ela espera você na areia")
	else: Game.missoes._da_premio(o.d.premio, onde)

# ---------------------------------------------------------------- para o robô
func _perto(o: Dictionary, p: Vector2) -> float: return _menor(o, p) if o.que in ["lanternas", "nome"] else p.distance_to(o.q)
func _menor(o: Dictionary, p: Vector2) -> float:
	var b := INF; for k: Dictionary in o.partes: if k.vale: b = minf(b, p.distance_to(k.q))
	return b
func alvo(p: Vector2, lado: float) -> Vector2:
	var r := Vector2.INF; var perto := INF
	for o in l:
		if o.feita: continue
		var qs: Array = [o.fim if o.i == o.d.pontos.size() - 1 else o.q] if o.que == "cardume" else [o.q] if o.que == "tartaruga" else o.partes.filter(func(k: Dictionary) -> bool: return k.vale).map(func(k: Dictionary) -> Vector2: return k.q)
		for q: Vector2 in qs: var e := absf(q.x - p.x); if e < perto and (q.x - p.x) * lado > -9.0: perto = e; r = q
	return r
func pede_golpe(p: Vector2) -> bool: return l.any(func(o: Dictionary) -> bool: return not o.feita and (o.que == "tartaruga" and p.distance_to(o.q) < 2.4 or o.que == "lanternas" and _menor(o, p) < 2.2))
