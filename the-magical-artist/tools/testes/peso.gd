extends Node
## Mede os triângulos de um quadro a cada cinco enquanto o robô joga, passo por passo. --robo --toque --capitulo=15 --missao=1 --peso=15,30 [--teto=300] [--pasta=pasta das fotos do pior quadro]
## --abre=370: no primeiro quadro acima disso, para tudo e diz quanto pesa cada coisa em cena.
## Só os passos pedidos (pelo número) são desenhados; os outros correm sem imagem.
var _n := 0
var _so: Array = []
var _teto := 300.0
var _l := {}
var _abrindo := false
var _abriu := false
func _ready() -> void:
	process_mode = Node.PROCESS_MODE_ALWAYS; process_priority = 1000; _so = Array(Game.valor("peso").split(",")); _teto = float(Game.valor("teto")) if Game.pedido("teto") else 300.0; RenderingServer.render_loop_enabled = false; if Game.pedido("pasta"): DirAccess.make_dir_recursive_absolute(Game.valor("pasta"))
	RenderingServer.frame_post_draw.connect(_viu_um)
func _process(_dt: float) -> void:
	if _abrindo: return
	var m := Game.missoes; if not is_instance_valid(m) or m.atual < 0: return
	_n += 1; RenderingServer.render_loop_enabled = _n % 5 == 0 and (str(int(Game.dados.passo)) in _so)
func _viu_um() -> void:
	if _abrindo: return
	var m := Game.missoes; if not is_instance_valid(m) or m.atual < 0 or not (str(int(Game.dados.passo)) in _so): return
	var k := "%s:%d" % [m.lista()[m.atual].id, int(Game.dados.passo)]; var v := RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_PRIMITIVES_IN_FRAME) / 1000.0
	var q: Dictionary = _l.get(k, {"n": 0, "soma": 0.0, "max": 0.0, "acima": 0}); _l[k] = q; q.n += 1; q.soma += v; if v > _teto: q.acima += 1
	if not _abriu and Game.pedido("abre") and v > float(Game.valor("abre")): _abre()
	if v > q.max:
		q.max = v; if v > _teto * 0.9 and Game.pedido("pasta"): get_viewport().get_texture().get_image().save_png("%s/%s.png" % [Game.valor("pasta"), k.replace(":", "_")])
func _mil() -> float: await RenderingServer.frame_post_draw; await RenderingServer.frame_post_draw; return RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_PRIMITIVES_IN_FRAME) / 1000.0
func _abre() -> void:
	_abriu = true; _abrindo = true; get_tree().paused = true; RenderingServer.render_loop_enabled = true; var tudo := await _mil(); var g := {}
	for n: VisualInstance3D in get_tree().root.find_children("*", "VisualInstance3D", true, false):
		if n is Light3D or not n.is_visible_in_tree(): continue
		var q: Node = n; while q.get_parent() and not (q.get_parent() is WorldLevel or q.get_parent() is CombatManager or q.get_parent() == Game.nivel or q.get_parent() == Game.nivel.get_parent()): q = q.get_parent()
		var f := (q.get_script() as Script).resource_path.get_file() if q.get_script() else ""; var k := "%s %s %s" % [q.name if f != "" or not q.name.begins_with("@") else "peça", f, n.mesh.resource_path.get_file() if n is MeshInstance3D and n.mesh and q == n else ""]; if not g.has(k): g[k] = []
		g[k].append(n)
	var r: Array = []
	for k: String in g:
		var l: Array = g[k]; var era: Array = l.map(func(n: VisualInstance3D) -> int: return n.layers); for n: VisualInstance3D in l: n.layers = 0
		var v := tudo - await _mil(); for i in l.size(): l[i].layers = era[i]
		if v > 1.0: r.append([v, k])
	r.sort(); r.reverse(); print("PESO ABERTO %d mil" % tudo); for q: Array in r: print("  PESO %5.1f  %s" % q)
	get_tree().paused = false; _abrindo = false
func _exit_tree() -> void:
	for k: String in _l: var q: Dictionary = _l[k]; print("PESO %s: %d quadros, média %d mil, máximo %d mil, %d acima de %d" % [k, q.n, q.soma / q.n, q.max, q.acima, _teto])
