extends StoryScene
## A última ronda (pedido do capítulo 14): três linhas do diário de bordo, apagadas pela água. O dedo passa o Azul por cima, e o que foi escrito acontece outra vez no porão, em sombra, no compasso da letra.
## passo: {linhas: [3 textos], antes, depois: [falas de cada linha], fim: falas}
const DE := 138.4
const LAMPIAO := 145.4
const CAMA := 147.2
var s: ShadePerson
var _mao: NightFlame
var _camas: Array = []
var _n := 0

func _cena(p: Dictionary) -> void:
	var w: WatchLog = m.pedidos.vivo("watch_log"); var y := chao(142.0); var x0 := j.global_position.x; m.entra_cena(); hud.cala(); m._pintando = true; Game.combate.gotas.visible = false; var onde := {}
	await j.vai_para(Vector3(w.global_position.x + 0.9, y, -0.9), 2.8); j.vira(w.global_position); cam.cena(w.global_position + Vector3(0.4, 1.9, 5.0), w.global_position + Vector3(0.1, 0.95, 0), 1.0, 40.0); j.corpo.base("pegar", 0.2); await espera(0.7); await falas(p.antes); hud.cala(); j.corpo.base("pinta_pronto", 0.3)
	for k: String in m.gente: var g: Villager = m.gente[k]; onde[k] = [g.global_position, g.lado]; if g.global_position.x < 149.0: g.visible = false
	cam.cena(Vector3(143.0, y + 2.1, 8.6), Vector3(143.0, y + 0.72, -1.0), 1.4, 44.0); s = ShadePerson.new("adulto", "de_pe", 1); Game.nivel.add_child(s); s.global_position = Vector3(DE, y, -0.7); s._some = 1.0; s._some_quer = 1.0; s.visible = false; _mao = NightFlame.new(0.26, 1.1); Game.nivel.add_child(_mao); _mao.cor(Color("2f7bff"), Color("eafcff"), Color(1.0, 0.66, 0.36)); _mao.forca = 0.0
	if Game.nivel.lampadas.alto_7.estado == "acesa": Game.nivel.lampadas.alto_7.apaga()
	await espera(1.2)
	for i in 3:
		hud.acaba_pressa(); var l := LogLine.new(p.linhas[i]); hud.area.add_child(l); var antes := -1.0; if i == 0: s.aparece()
		while l.u < 1.0: await passa(); var u := l.u; _faz(i, u, u > antes, w); antes = u
		_faz(i, 1.0, false, w); Sound.toca("completo", -6.0); await espera(0.5); l.some(); await espera(0.45); await falas(p.depois[i]); hud.cala()
	s.pose("de_pe"); s.rotation.y = 0.0; await espera(0.9); NightLight.tira(_mao); _mao.forca = 0.0; fx.respingo(s.centro(), Vector3.UP, 2.4, 22, InkFx.AZUL, 0.09, 1.1, -0.3); s.some(1.2); Sound.toca("nota", -4.0, PaintGap.ESCALA[4]); await espera(1.3); w.refaz(); m.noite.poe("salao_3", "azul")
	cam.cena(Vector3(w.global_position.x + 0.2, y + 1.9, 5.4), Vector3(w.global_position.x, y + 0.95, -0.6), 1.2, 40.0); await falas(p.fim); hud.cala()
	s.queue_free(); _mao.queue_free(); for f: NightFlame in _camas: f.queue_free()
	for k: String in onde: var g: Villager = m.gente[k]; g.visible = true
	Game.combate.gotas.visible = true; j.corpo.base("loco", 0.3); m._pintando = false; cam.volta(0.9)

func passa() -> void: await m.get_tree().process_frame; if not m.is_inside_tree(): await m.nunca

## O que a linha `i` faz acontecer quando `u` dela já voltou.
func _faz(i: int, u: float, anda: bool, w: WatchLog) -> void:
	var y := chao(s.global_position.x); var x := s.global_position.x; var lado := 1.0
	match i:
		0:                                                                                 # a primeira volta: do pé da porta até o lampião do meio
			x = lerpf(DE, LAMPIAO - 0.5, smoothstep(0.0, 0.78, u)); if u > 0.84 and Game.nivel.lampadas.alto_7.estado != "acesa": Game.nivel.lampadas.alto_7.de_azul = true; Game.nivel.lampadas.alto_7.acende_ja()
			anda = anda and u < 0.78
		1:                                                                                 # conta quem dorme: uma luzinha por cama
			x = lerpf(LAMPIAO - 0.5, DE + 0.6, smoothstep(0.0, 0.95, u)); lado = -1.0; var q := mini(int(u * 31.5), 31)
			while _n < q: _deita(_n, y); _n += 1
		2:                                                                                 # a cama pequena: ele se ajoelha e deixa a própria lanterna
			for f: NightFlame in _camas: f.forca = maxf(f.forca - 0.02, 0.0)
			x = lerpf(DE + 0.6, CAMA - 0.9, smoothstep(0.0, 0.62, u)); anda = anda and u < 0.62
			if u > 0.68 and w.pequena == null: s.pose("ajoelhada"); w.deixa_luz(); Sound.toca("lanterna", -6.0); fx.clarao(w.pequena.global_position + Vector3(0, 0.4, 0.3), 2.0, 0.6, 0.9, 1.1)
	s.global_position = Vector3(x, y, -0.7); var ajoelha := i == 2 and w.pequena != null; if not ajoelha: var quer := "andando" if anda else "de_pe"; if s._pose != quer: s.pose(quer, 0.25)
	s.rotation.y = lerp_angle(s.rotation.y, 1.35 * lado, 0.2); var mao := Vector3(x + 0.34 * lado, y + 0.85, -0.45); _mao.global_position = _mao.global_position.lerp(mao, 0.3) if _mao.global_position.distance_to(mao) < 3.0 else mao; _mao.forca = 0.0 if ajoelha else 0.9; NightLight.poe(_mao, mao, 0.0 if ajoelha else 1.9)

func _deita(k: int, y: float) -> void:
	var f := NightFlame.new(0.20, 0.5); Game.nivel.add_child(f); f.cor(Color("1c49c8"), Color("bfeaff"), Color("4a96ff")); _camas.append(f); var col := k % 11; f.global_position = Vector3(145.6 - 0.66 * col, y + 0.28 + 0.55 * (k / 11), -1.5 - 0.35 * (k / 11)); if k % 2 == 0: Sound.toca("nota", -11.0, PaintGap.ESCALA[(k / 2) % PaintGap.ESCALA.size()])
