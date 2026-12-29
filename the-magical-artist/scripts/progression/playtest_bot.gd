class_name PlaytestBot
extends Node
## Robô de teste: joga a Parte 1 do menu ao fim usando só as ações do jogador e imprime cada passo.
## godot --headless --path . --fixed-fps 60 -- --robo [--missao=N] [--ate=id] [--continua] [--cai] [--fotos=pasta]

var _t := 0.0                                  # tempo de jogo
var _t_passo := 0.0
var _x_passo := 0.0
var _parado := 0.0
var _toque := {}                               # ação -> quadros que faltam segurando
var _pausa := {}                               # ação -> tempo até poder repetir
var _descanso_ui := 0.6
var _quedas := 0
var _pulos := 0
var _chamou := {}
var _especiais := 0
var _limite := 150.0                           # segundos de jogo sem mudar de passo

func _ready() -> void:
	process_mode = Node.PROCESS_MODE_ALWAYS; var m := Game.missoes; m.passo.connect(_passo); m.missao_feita.connect(func(id: String) -> void: diz("missão feita: " + id); if Game.valor("ate") == id: _fecha(0)); m.acabou.connect(func() -> void: diz("FIM DA PARTE 1"); await get_tree().create_timer(2.0, true, false, true).timeout; _fecha(0))
	Game.pagina_ganha.connect(func(p: String) -> void: diz("  página: " + p)); Game.aviso.connect(func(s: String) -> void: if s != "" and not s.begins_with("traco") and s != "Falta tinta": diz("  aviso: " + s)); Game.invocacoes.invocou.connect(func(p: String) -> void: _chamou[p] = int(_chamou.get(p, 0)) + 1); Game.jogador.caiu.connect(func() -> void: _quedas += 1; diz("  caiu em luta (vida %d)" % Game.jogador.vida)); Game.combate.venceu.connect(func(e: InkEnemy) -> void: diz("  venceu %s em %.1f" % [e.tipo, e.global_position.x]))
	if Game.pedido("limite"): _limite = float(Game.valor("limite"))

func diz(s: String) -> void:
	var j := Game.jogador; print("[%6.1f s] %s   (x %.1f, vida %d, tinta %d)" % [_t, s, j.global_position.x, j.vida, j.tinta.valor])

func _passo(id: String, n: int, tipo: String) -> void:
	_t_passo = 0.0; _x_passo = Game.jogador.global_position.x; diz("%s %d %s" % [id, n, tipo])

func _fecha(cod: int) -> void:
	for a: String in _toque: Input.action_release(a)
	var d := Game.dados; print("RESUMO tempo %.0f s | quedas %d | pulos %d | chamadas %s | especiais %d | páginas %s | salvos %s | artefatos %s | vestígios %s | memórias %d | imagens %s" % [_t, _quedas, _pulos, _chamou, _especiais, d.paginas, d.salvos, d.artefatos, d.vestigios, d.memorias.size(), d.imagens]); get_tree().quit(cod)

# ---------------------------------------------------------------- dedos do robô
func _aperta(a: String, quadros := 3) -> void:
	if _toque.has(a) or float(_pausa.get(a, 0.0)) > 0.0: return
	_toque[a] = quadros; _pausa[a] = 0.10; Input.action_press(a)

func _segura(a: String, sim: bool) -> void:
	if _toque.has(a): return
	if sim and not Input.is_action_pressed(a): Input.action_press(a)
	elif not sim and Input.is_action_pressed(a): Input.action_release(a)

func _evento(a: String) -> void:
	for v in [true, false]: var e := InputEventAction.new(); e.action = a; e.pressed = v; Input.parse_input_event(e)

func _anda(x: float, z := 0.0) -> void: _segura("direita", x > 0.0); _segura("esquerda", x < 0.0); _segura("frente", z > 0.0); _segura("fundo", z < 0.0)

# ---------------------------------------------------------------- o que fazer
func _physics_process(dt: float) -> void:
	_t += dt; _t_passo += dt; var hud := Game.hud
	for a: String in _pausa: _pausa[a] = maxf(float(_pausa[a]) - dt, 0.0)
	for a: String in _toque.keys(): _toque[a] -= 1; if _toque[a] <= 0: _toque.erase(a); Input.action_release(a)
	if hud == null or Game.jogador == null: return
	if hud.menu.visible or hud.fim.visible:
		_descanso_ui -= dt
		if _descanso_ui <= 0.0: _descanso_ui = 1.0; if not Game.pedido("continua") and SaveManager.existe(): _evento("frente")
		if _descanso_ui == 1.0: _evento("usar")
		return
	if _t_passo > _limite: diz("TRAVADO: vivos %d, alvo %.1f, cena %s, estado %d" % [Game.combate.vivos(), Game.missoes.alvo_x, Game.cena, Game.jogador.estado]); _fecha(1); return
	if Game.cena or not hud.em_jogo or Game.jogador.estado == PlayerController.VENCIDO: _anda(0); _segura("defender", false); _segura("atacar", false); return
	if Game.missoes.em_luta: _luta_(dt)
	else: _segue(dt)

func _segue(dt: float) -> void:
	_segura("defender", false); var j := Game.jogador; var x := Game.missoes.alvo_x; var p := j.global_position
	if x == INF: _anda(0); return
	var d := x - p.x; var s := signf(d); _anda(s if absf(d) > 0.25 else 0.0, -signf(p.z) if absf(p.z) > 0.35 else 0.0)
	if not j.is_on_floor(): _parado = 0.0; return
	_parado = _parado + dt if absf(j.velocity.x) < 0.6 and absf(d) > 0.4 else 0.0
	if _parado > 0.12 or not _tem_chao(p + Vector3(s * 0.55, 0, 0)): _parado = -0.3; _pulos += 1; _aperta("pular", 26)

func _tem_chao(p: Vector3) -> bool:
	var q := PhysicsRayQueryParameters3D.create(p + Vector3(0, 0.6, 0), p + Vector3(0, -1.0, 0), 1); return not Game.jogador.get_world_3d().direct_space_state.intersect_ray(q).is_empty()

func _luta_(dt: float) -> void:
	var j := Game.jogador; var c := Game.combate; var p := j.global_position; var e := c.alvo_de(p, j.lado, 60.0)
	if Game.pedido("cai") and _quedas == 0:                                              # de propósito: apanha sem se defender
		j.vida = minf(j.vida, 5.0); _anda(signf(e.global_position.x - p.x) if e and absf(e.global_position.x - p.x) > 1.0 else 0.0); return
	if e == null: _anda(0); return
	var d := e.global_position - p; var l := absf(d.x) - e.raio; var perigo := e.estado in ["golpe", "salto", "avisa_corre", "corre", "esmaga", "varre", "arma", "bote", "mira"] and l < 4.2
	for o in c.orbes: if o.hostil and o.global_position.distance_to(j.centro()) < 2.6: perigo = true
	_segura("defender", perigo); if perigo: _anda(0); return
	if j.brilho >= 100.0 and l < 9.0 and j.is_on_floor(): _especiais += 1; _aperta("especial"); return
	for i in 4:
		var pg := Game.invocacoes.atalho(i)
		if pg != "" and Game.invocacoes.impede(pg) == "" and _t_passo > 1.5: _aperta("pagina_%d" % (i + 1)); break
	if l > 2.3: _anda(signf(d.x), signf(d.z) if absf(d.z) > 0.6 else 0.0)
	else:
		_anda(0.0 if signf(d.x) == j.lado else signf(d.x), signf(d.z) if absf(d.z) > 0.6 else 0.0)
		if not _toque.has("atacar") and float(_pausa.get("atacar", 0.0)) <= 0.0: _aperta("atacar", 3); _pausa["atacar"] = 0.20
