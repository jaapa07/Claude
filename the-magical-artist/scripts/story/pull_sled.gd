extends HandGame
## Puxar o trenó a dois (capítulo 27, jogada): "Um, dois, JÁ". A força de um só não anda; no tempo certo, o trenó desliza.
## passo: {n: quantos puxões, ate: x final, falas: {"2": [quem, texto]...}, fora: [[quem, texto]...], fim: falas}
const BATE := 0.58
static var treno: Node3D
static var homem: FrozenPerson
static var _corda: MeshInstance3D

## O trenó com o pescador parado no meio do aceno.
static func poe(x: float, como := "parado") -> void:
	if not is_instance_valid(treno):
		treno = WorldKit.peca("pl_treno"); (treno as MeshInstance3D).set_surface_override_material(0, WorldKit.nevado("pl_treno")); Game.nivel.add_child(treno); homem = FrozenPerson.new([0.0, 0.0, 18, "festeiro", 4, 2, "ri", 0.27, 2, 1.06, 0.55, 0.0, true]); Game.nivel.gelo.add_child(homem); Game.nivel.gelo.gente.append(homem); homem.set_meta("neto", true)
		_corda = MeshInstance3D.new(); var b := BoxMesh.new(); b.size = Vector3(1, 0.035, 0.035); _corda.mesh = b; var mt := StandardMaterial3D.new(); mt.albedo_color = Color("7a5a38"); mt.roughness = 1.0; _corda.material_override = mt; Game.nivel.add_child(_corda)
	if como == "acordou": Thaw.acorda(homem, "fala_a", true)
	_leva(x); _corda.visible = false
static func _leva(x: float) -> void:
	var y := Game.nivel.altura(x); treno.global_position = Vector3(x, y, -1.5); homem.position = Vector3(x - 0.1, y + ALTO, -1.5)
const ALTO := 0.42
static func estica(a: Vector3) -> void:
	_corda.visible = true; var b := treno.global_position + Vector3(1.35, 0.42, 0.1); _corda.global_position = (a + b) * 0.5; var d := a - b; _corda.scale = Vector3(maxf(d.length(), 0.1), 1, 1); _corda.rotation = Vector3(0, -atan2(d.z, d.x), asin(clampf(d.y / maxf(d.length(), 0.01), -1, 1)))

func _cena(p: Dictionary) -> void:
	var v: Villager = m.gente.mapeiro; v.segue(0.0); var x := treno.global_position.x; var de := x; var n: int = p.n; var vai := (float(p.ate) - x) / n; v.vai(x + 3.3); await comeca(Vector3(x + 2.5, chao(x + 2.5), -0.45), Vector3(x + 5.0, 0, -0.45))
	v.poe(Vector3(x + 3.3, chao(x + 3.3), -1.75), 1.0); v._olha = null; _cam(x, 0.8); hud.dica("atacar", "Puxar no JÁ"); var anel := RingTime.new(0.55); Game.nivel.add_child(anel); var i := 0; var erros := 0; j.set_physics_process(false); j.corpo.base("pegar", 0.3); v.gesto("freia", 999.0)
	while i < n:
		var t := BATE * 3.0; var fez := INF; var dito := 0
		while t > -0.30 and fez == INF:
			await passa(); t -= dt(); anel.global_position = j.global_position + Vector3(0, 1.0, 0.45); anel.poe(maxf(t, 0.0) / (BATE * 2.0)); m.pede_golpe = absf(t) < 0.05; estica(v.global_position + Vector3(-0.1, 0.85, 0.25))
			var c := 3 - int(ceilf(t / BATE)); if c > dito - 1 and dito < 3 and t <= BATE * (2 - dito): hud.palavras.diz(["Um...", "dois...", "JÁ!"][dito], Vector3(x + 1.2, chao(x) + 2.6, 0.2), [Color("fff1cf"), Color("ffd98a"), Color("ff6a3a")][dito], [44, 50, 70][dito], 0.45); Sound.toca("tambor", [-14.0, -10.0, -3.0][dito], [0.9, 0.95, 1.1][dito]); dito += 1
			if apertou() and t < BATE * 1.6: fez = t
		m.pede_golpe = false; var bom := absf(fez) < 0.24; anel.acerta(bom)
		if bom: i += 1
		else: erros += 1; Sound.toca("nega", -14.0); if erros <= p.fora.size(): hud.voz.ja(p.fora[erros - 1][0], p.fora[erros - 1][1])
		var a := x; x = de + vai * i if bom else x; var s := 0.0; var dura := 0.55
		if bom: Sound.toca("raspa", -3.0, 0.8 + 0.04 * i); cam.treme(0.14); if p.falas.has(str(i)): hud.voz.ja(p.falas[str(i)][0], p.falas[str(i)][1])
		if bom: v.gesto("anda", 999.0); j.corpo.base("loco", 0.1)
		while s < dura:
			await passa(); s += dt(); var u := 1.0 - pow(1.0 - minf(s / dura, 1.0), 2.0); var q := lerpf(a, x, u); _leva(q); var tr := 0.02 * sin(s * 40.0) * (1.0 - u) if bom else 0.03 * sin(s * 50.0) * (1.0 - u); treno.rotation.z = tr
			for c: Node3D in [v, j]: var cx := q + (3.3 if c == v else 2.5); c.global_position = Vector3(cx, chao(cx), c.global_position.z)
			j.velocity = Vector3.ZERO; estica(v.global_position + Vector3(-0.1, 0.85, 0.25)); if bom and randf() < 0.5: fx.respingo(Vector3(q - 1.1, chao(q) + 0.05, -1.2), Vector3(-0.6, 0.6, 0.2), 1.8, 2, [Color("ffffff"), Color("dcebf8")], 0.10, 0.6)
		v.gesto("freia", 999.0); j.corpo.base("pegar", 0.15); _cam(x, 0.6)
	anel.queue_free(); j.set_physics_process(true); v.gesto("parado", 0.1); _corda.visible = false; j.corpo.base("loco", 0.3); await acaba()
	if p.has("fim"): m.entra_cena(); _cam(x, 0.8); await falas(p.fim); hud.cala()

func _cam(x: float, seg: float) -> void: var y := chao(x); cam.cena(Vector3(x + 1.3, y + 2.5, 9.4), Vector3(x + 1.3, y + 0.35, -1.0), seg, 42.0)
