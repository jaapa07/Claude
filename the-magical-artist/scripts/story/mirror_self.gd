extends StoryScene
## O gelo do castelo mostra o que cada um não quer ver (capítulo 25). Ele leva o grupo de espelho em espelho; em cada um, o reflexo de alguém não é o que devia.
## passo: {pessoas: [{quem, x: centro do vão, mostra: cacos | nada | luta | rosto, falas, fim: falas com o espelho já calmo, convite}], rouba: o último reflexo perde o rosto, falas_rouba, depois}
var e: Mirror
var _dup: Villager
var _onde := Vector3.ZERO

func _cena(p: Dictionary) -> void:
	e = Mirror.daqui(); var n := 0
	for q: Dictionary in p.pessoas:
		var x: float = q.x; m.alvo_x = x - 1.2
		while m.is_inside_tree():
			await m.get_tree().physics_frame; var perto := absf(j.global_position.x - x) < 2.2 and j.livre() and j.is_on_floor(); m.convite_extra = "Olhar o espelho" if perto else ""
			if perto and Input.is_action_just_pressed("usar"): break
		m.convite_extra = ""; hud.oferece(""); m.alvo_x = INF; m.entra_cena(); hud.cala(); await _um(q, p if n == p.pessoas.size() - 1 else {}); n += 1; await m.sai_cena(0.8)

func _um(q: Dictionary, fim: Dictionary) -> void:
	var v: Villager = m.gente[q.quem]; var x: float = q.x; var y := chao(x); var z := -1.5; await hud.pincel.cobre(0.35); var k := 0
	j.aparece(Vector3(x - 2.5, y + 0.05, 0.1), 1.0)
	for o: Villager in m.gente.values():
		if o == v: continue
		o.segue(0.0); var gx: float = x + [-3.5, -5.2 if q.mostra == "rosto" else 2.7, -4.4, 3.7][k]; o.poe(Vector3(gx, y, [-0.5, -0.7, -0.9, -0.4][k]), 1.0 if gx < x else -1.0); o.olha(Vector3(x, y + 1.4, -1.0)); k += 1
	v.segue(0.0); v.poe(Vector3(x - 1.1, y, z), 1.0); v.set_process(false); v.rotation.y = PI * 0.72; v.toca("parado", 0.1); _espelha(v, q.mostra, Vector3(x + 0.75, y, z))
	cam.cena(Vector3(x - 0.15, y + 2.15, 7.0), Vector3(x - 0.1, y + 1.05, -3.0), 0.1, 40.0); await espera(0.25); await hud.pincel.lava(0.4); Sound.toca("racha_mascara", -14.0, 1.9); await espera(0.5); await falas(q.falas); hud.cala()
	if fim.get("rouba", false): await _rouba(v, x, y, z, fim)
	else: await _calma(v)
	if q.has("fim"): await falas(q.fim); hud.cala()
	if is_instance_valid(_dup): e.larga(_dup); _dup.queue_free()
	e.poe_modo(v); v.set_process(true); k = 0
	for o: Villager in m.gente.values(): o._olha = null; o.segue(1.4 + 1.05 * k); k += 1

func _espelha(v: Villager, mostra: String, p: Vector3) -> void:
	e.poe_modo(v, "so_ca"); _onde = p; if mostra != "nada": _imagem(v, mostra)
## O reflexo fica um passo ao lado, como num vidro visto de canto: de frente, a pessoa taparia a própria imagem.
func _imagem(v: Villager, mostra: String) -> void:
	var p := _onde; _dup = Villager.new(v.papel); var d := _dup; Game.nivel.add_child(d); d.poe_estado(1 if mostra == "cacos" else 2); d.poe(p, 1.0); d.set_process(false); d.rotation.y = -PI * 0.72; e.reflete(d, "so_la"); d.toca("parado", 0.0)
	if mostra == "luta": _briga(d)
func _briga(d: Villager) -> void:
	var k := 0
	while is_instance_valid(d) and d.is_inside_tree(): d._clip = ""; d.toca("luta1" if k % 2 == 0 else "luta2", 0.12); k += 1; await m.get_tree().create_timer(1.05, false).timeout

## O gelo desiste: o reflexo certo volta.
func _calma(v: Villager) -> void:
	e.embaca(_onde.x, 0.85, 0.5); await espera(0.55); if is_instance_valid(_dup): e.larga(_dup); _dup.queue_free()
	_imagem(v, "rosto"); e.embaca(_onde.x, 0.0, 0.7); Sound.toca("sininho", -6.0, 1.2); await espera(0.6)

## Alguém entra no espelho, e só no espelho. Quando sai, leva o rosto.
func _rouba(v: Villager, x: float, y: float, z: float, p: Dictionary) -> void:
	Sound.musica("", 1.0); var b := MirrorBoss.ator_em(Game.nivel, Vector3(x + 7.0, y, z - 0.1), -1.0); b.toca("anda", 0.1, 0.9); b.vel = Vector3(-1.15, 0, 0); cam.cena(Vector3(x + 1.5, y + 2.1, 7.4), Vector3(x + 1.5, y + 1.05, -3.0), 1.6, 42.0); var f: Array = p.falas_rouba; var t := 0.0; var passo := 0.0; var disse := false
	while b.global_position.x > x + 3.7:
		await m.get_tree().process_frame; var dt := m.get_process_delta_time(); t += dt; passo -= dt
		if passo <= 0.0: passo = 0.62; Sound.toca("passo_golem", -10.0, 1.7); fx.onda(Vector3(b.global_position.x, y + 0.05, -0.9), 0.6, Color("dff3ff"), 0.6, 0.10)
		if t > 1.2 and not disse: disse = true; hud.voz.ja(f[0][0], f[0][1])
	b.vel = Vector3.ZERO; b.toca("parado", 0.3); await espera(0.8); var rosto := Mirror.la(_onde + Vector3(0, v.alto * 0.86, 0)); var elmo := Mirror.la(b.global_position + Vector3(0, 2.3, 0)); b.toca("dano", 0.2, 0.5); Sound.toca("fio", 0.0, 0.7)
	for i in 12: fx.flui(rosto, func() -> Vector3: return elmo, 1, 0.9, "luz", 0.10, 0.5); await espera(0.06)
	if is_instance_valid(_dup): _dup._pinta(0.45, 1.0); _dup.toca("triste", 0.3)
	Sound.toca("racha_mascara", 2.0, 0.7); cam.treme(0.5); fx.clarao(elmo + Vector3(0, 0, 0.6), 2.4, 0.5, 1.2, 1.3); await espera(0.6); await falas(f.slice(1)); hud.cala(); b.lado = 1.0; b._vira_ja(); b.toca("anda", 0.2, 1.1); b.vel = Vector3(1.9, 0, 0); await espera(2.4); b.queue_free(); await falas(p.get("depois", [])); hud.cala()
