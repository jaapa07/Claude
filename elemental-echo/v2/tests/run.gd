# Testes automáticos: godot --headless --path . res://tests/test.tscn
# Carrega a fase, simula ações do trio e confere golpes, dons, ecos, portas, inimigos, chefe e salvamento.
extends Node

var main: Node
var fails := 0
var passes := 0

func check(ok: bool, what: String) -> void:
	if ok:
		passes += 1
	else:
		fails += 1
		print("FALHOU: ", what)

func frames(n: int) -> void:
	for i in n:
		await get_tree().physics_frame

# Existe caminho a pé entre duas células? (considera água, abismo, rocha, portas e colisão dos objetos)
func _reach(lv, from: Vector2i, to: Vector2i, hero: int) -> bool:
	var space = lv.get_world_2d().direct_space_state
	var q := PhysicsShapeQueryParameters2D.new()
	var c := CircleShape2D.new()
	c.radius = 12
	q.shape = c
	q.collision_mask = 1
	var seen := {from: true}
	var open := [from]
	while open.size() > 0:
		var n: Vector2i = open.pop_back()
		if (n - to).length() < 2.0:
			return true
		for d in [Vector2i(1, 0), Vector2i(-1, 0), Vector2i(0, 1), Vector2i(0, -1)]:
			var m: Vector2i = n + d
			if seen.has(m):
				continue
			seen[m] = true
			q.transform = Transform2D(0.0, lv.center(m))
			if lv.standable(lv.center(m), hero) and space.intersect_shape(q, 1).is_empty():
				open.append(m)
	return false

func _ready() -> void:
	_run.call_deferred()

func _run() -> void:
	var game = get_node("/root/Game")
	game.reset_save()
	main = load("res://main.tscn").instantiate()
	get_tree().root.add_child(main)
	await frames(3)
	main.hud._close_menu()
	main.start_game(false)
	var p = main.player
	var lv = main.level
	check(lv.size == Vector2i(72, 78), "tamanho do mapa")
	check(p.global_position.distance_to(lv.center(Vector2i(34, 71))) < 1, "início no P")
	check(lv.type_at(lv.center(Vector2i(20, 45))) == Level.T.WATER, "rio é água")
	check(lv.type_at(lv.center(Vector2i(20, 26))) == Level.T.CHASM, "abismo")
	check(main.seals.size() == 2 and main.level.doors.size() == 1, "dois selos e uma porta")
	check(main.seals.all(func(s): return s.door == lv.doors[0]), "selos ligados à porta")
	check(main.boss != null, "guardião criado")
	check(main.hint_spots.size() == 5 and main.hint_spots.all(func(h): return h.text != ""), "placas têm texto")
	check(_reach(lv, Vector2i(34, 71), Vector2i(38, 38), 0) and not _reach(lv, Vector2i(34, 71), Vector2i(38, 38), 1), "só Aqua atravessa o rio")
	check(not _reach(lv, Vector2i(38, 38), Vector2i(28, 21), 0) and _reach(lv, Vector2i(24, 23), Vector2i(11, 18), 0) and _reach(lv, Vector2i(24, 23), Vector2i(45, 18), 1), "abismo separa o campo do pátio e os selos são alcançáveis")
	check(not _reach(lv, Vector2i(28, 17), Vector2i(31, 4), 0), "porta fecha o caminho da arena")

	# Movimento: andar para cima
	var y0: float = p.global_position.y
	p.touch_joy = Vector2(0, -1)
	await frames(30)
	p.touch_joy = Vector2.ZERO
	check(p.global_position.y < y0 - 60, "anda com o direcional")

	# Golpes: corte, finalizador no 3º e carregado
	var e = main._enemy("chaser", 0, p.global_position + Vector2(0, -90))
	e.aggro = false
	await frames(2)
	p.aim = Vector2.UP
	var hp0: float = e.hp
	p.attack_press(); p.attack_release()
	check(e.hp < hp0, "corte acerta à frente")
	check(e.tag == p.hero, "marca o elemento")
	p.attack_cd = 0; p.clock += 0.3; p.attack_press(); p.attack_release()
	p.attack_cd = 0; p.clock += 0.3; p.attack_press(); p.attack_release()
	check(p.used.finisher, "terceiro golpe é finalizador")
	e.hp = 99; e.max_hp = 99
	p.attack_cd = 0; p.clock += 2.0
	p.attack_press()
	p.hold_start -= 1.0
	p.attack_release()
	check(p.used.charged, "segurar solta golpe carregado")
	check(e.freeze_t > 0, "Prisão de gelo congela")
	# Reação: Aqua marcou, Faísca acerta -> Vapor
	e.freeze_t = 0; e.tag = 0; e.tag_t = e.clock
	p.switch_to(1)
	check(p.hero == 1, "troca para Faísca")
	var hp1: float = e.hp
	p.attack_cd = 0; p.clock += 2.0; p.chain_n = 0; p.attack_press(); p.attack_release()
	check(hp1 - e.hp > 5, "reação Vapor causa dano extra")
	e.queue_free()
	await frames(2)

	# Água: só Aqua
	p.global_position = lv.center(Vector2i(20, 45))
	p.switch_to(0)
	p.switch_to(1)
	check(p.hero == 0 or lv.type_at(p.global_position) != Level.T.WATER, "não troca para outro herói sobre a água")
	check(lv.standable(lv.center(Vector2i(20, 45)), 0) and not lv.standable(lv.center(Vector2i(20, 45)), 1), "água só para Aqua")

	# Salto de Faísca sobre o abismo curto (linhas 25–27)
	p.global_position = lv.center(Vector2i(20, 28))
	p.last_safe = p.global_position
	await frames(1)
	p.hero = 1; p._set_mask()
	p.move_input = Vector2.ZERO
	p.aim = Vector2.UP
	p.use_skill()
	await frames(40)
	check(lv.cell_of(p.global_position).y <= 24 and p.air.is_empty(), "Faísca salta o abismo curto (%s)" % str(lv.cell_of(p.global_position)))
	# Salto curto demais no abismo longo: cai e volta
	p.global_position = lv.center(Vector2i(58, 30))
	p.last_safe = p.global_position
	p.skill_cd = [0.0, 0.0, 0.0]
	p.hp = 10
	p.aim = Vector2.UP
	p.use_skill()
	await frames(40)
	check(lv.cell_of(p.global_position) == Vector2i(58, 30) and p.hp == 9, "salto curto no abismo longo cai e perde 1 de vida")
	# Vento plana até o platô secreto
	p.hero = 2; p._set_mask()
	p.invuln = 0
	p.skill_cd = [0.0, 0.0, 0.0]
	p.use_skill()
	await frames(60)
	check(lv.cell_of(p.global_position).y <= 22 and lv.standable(p.global_position, 2), "Vento plana sobre o abismo longo (%s)" % str(lv.cell_of(p.global_position)))

	# Ecos e porta
	var sa = main.seals.filter(func(s): return s.hero == 0)[0]
	var sf = main.seals.filter(func(s): return s.hero == 1)[0]
	p.hero = 0; p._set_mask()
	p.global_position = sa.position
	await frames(2)
	check(sa.active, "selo de Aqua ativo com Aqua em cima")
	p.switch_to(1)
	check(main.echoes.has(0), "trocar no selo cria eco")
	await frames(2)
	check(sa.active, "eco mantém o selo")
	p.global_position = sf.position
	await frames(3)
	check(lv.doors[0].open, "porta abre com os dois selos")
	check(main.echoes.is_empty(), "ecos voltam ao abrir a porta")
	check(game.save.doors.size() == 1, "porta salva")

	# Escudeiro bloqueia de frente
	var sh = main._enemy("shield", 3, p.global_position + Vector2(0, -100))
	await frames(2)
	sh.facing = Vector2.DOWN
	var hs: float = sh.hp
	p.hero = 1
	sh.take_hit(4, 1, p.global_position, {})
	check(sh.hp == hs, "escudeiro bloqueia de frente")
	sh.take_hit(3, 2, p.global_position, {"push": 10.0})
	check(sh.guard_down > 0, "Vento quebra a guarda")
	sh.take_hit(4, 1, p.global_position, {})
	check(sh.hp < hs, "depois da guarda quebrada leva dano")
	sh.queue_free()

	# Empurrão para o abismo derruba o inimigo
	var c2 = main._enemy("chaser", 0, lv.center(Vector2i(20, 28)))
	await frames(2)
	c2.take_hit(1, 2, lv.center(Vector2i(20, 30)), {"push": 200.0})
	check(c2.dead, "empurrado para o abismo cai")
	await frames(30)

	# Checkpoint
	p.global_position = lv.center(Vector2i(38, 38)) + Vector2(0, 50)
	p.hp = 3
	await frames(3)
	check(p.hp == Player.MAX_HP and game.save.checkpoint == "38_38", "estátua cura e salva")

	# Guardião: investida -> cansado; fase 2 com armadura que só Faísca quebra
	var b = main.boss
	p.global_position = b.global_position + Vector2(0, 260)
	await frames(5)
	check(b.aggro, "guardião acorda")
	b.lunge_dir = Vector2.DOWN
	b.state = "lunge"; b.st = 0.6
	await frames(2)
	check(b.tired > 0, "guardião cansa após investida")
	var hb: float = b.hp
	b.take_hit(10, 0, p.global_position, {})
	check(hb - b.hp >= 10 * 1.3 * 0.6 - 0.01, "contra-ataque aumenta dano")
	b.tired = 0
	b.hp = b.max_hp / 2.0 - 1
	await frames(2)
	check(b.phase == 2 and b.armor == 3, "fase 2 com armadura")
	var hb2: float = b.hp
	b.take_hit(10, 0, p.global_position, {})
	check(b.hp == hb2, "armadura bloqueia Aqua")
	for i in 3:
		b.take_hit(1, 1, p.global_position, {})
	check(b.armor == 0 and b.stun > 0, "Faísca quebra a armadura")
	b.take_hit(500, 1, p.global_position, {})
	check(b.dead and game.save.boss, "guardião derrotado e salvo")

	# Morte e volta à estátua
	p.invuln = 0
	p.hp = 1
	p.hurt(1, p.global_position + Vector2(10, 0))
	await get_tree().create_timer(2.0).timeout
	check(p.hp == Player.MAX_HP and p.global_position.distance_to(lv.center(Vector2i(38, 38)) + Vector2(0, 60)) < 2, "desmaio volta à estátua (hp %d, pos %s, cp %s)" % [p.hp, str(lv.cell_of(p.global_position)), game.save.checkpoint])

	print("Testes v2: %d ok, %d falhas" % [passes, fails])
	get_tree().quit(1 if fails > 0 else 0)
