class_name SiegePanel
extends Control
## O cerco em uma faixa só: um portão ao lado do outro, na ordem em que estão na muralha, com o selo que ainda segura cada um e as páginas que o guardam.
## Um toque num portão manda para lá uma página que está em cena (no teclado: 5, 6 e 7).

const CELA := Vector2(128, 104)
var aberta := false
var portoes: Array = []
var quer: WallGate                             # o portão que a história está ensinando a tocar
var _t := 0.0
var _an: Array[ColorRect] = []                 # um por portão (assets/shaders/ui_portao.gdshader)

func _init() -> void: mouse_filter = Control.MOUSE_FILTER_IGNORE; modulate.a = 0.0; visible = false

func abre(l: Array) -> void:
	portoes = l; size = Vector2(CELA.x * l.size(), CELA.y); aberta = true; visible = true; for a in _an: a.queue_free()
	_an.clear()
	for i in l.size(): var a := ColorRect.new(); a.size = Vector2(124, 124); a.position = Vector2(CELA.x * (i + 0.5) - 62, 44 - 62); a.mouse_filter = Control.MOUSE_FILTER_IGNORE; a.show_behind_parent = false; var mt := ShaderMaterial.new(); mt.shader = load("res://assets/shaders/ui_portao.gdshader"); a.material = mt; add_child(a); _an.append(a)
func fecha() -> void: aberta = false; quer = null

func _process(dt: float) -> void:
	dt = minf(dt / maxf(Engine.time_scale, 0.05), 0.05); _t += dt; modulate.a = move_toward(modulate.a, 1.0 if aberta else 0.0, dt * 3.0); visible = modulate.a > 0.0
	if visible: queue_redraw()

func em(p: Vector2) -> int: var l := (p - global_position) / scale; return int(l.x / CELA.x) if aberta and is_visible_in_tree() and not Game.cena and Rect2(Vector2(0, -6), size + Vector2(0, 12)).has_point(l) else -1

func _input(e: InputEvent) -> void:
	if not aberta or Game.cena or Game.menu or get_tree().paused: return
	if e is InputEventMouseButton and e.pressed and not Game.toque and e.device != InputEvent.DEVICE_ID_EMULATION and em(e.position) >= 0: toca(em(e.position)); get_viewport().set_input_as_handled()
	elif e is InputEventKey and e.pressed and not e.echo and e.physical_keycode - KEY_5 in range(portoes.size()): toca(e.physical_keycode - KEY_5)

## Manda uma página para o portão `i`: de preferência a que anda com ele, a última que chegou.
func toca(i: int) -> void:
	if i < 0 or i >= portoes.size(): return
	var g: WallGate = portoes[i]; var l := Game.invocacoes.ativos.filter(func(a: SummonAI) -> bool: return not a.fica and a.portao != g); var livres := l.filter(func(a: SummonAI) -> bool: return a.ordem != "guarda")
	if l.is_empty(): Game.aviso.emit("Chame uma página e toque no portão" if Game.invocacoes.ativos.all(func(a: SummonAI) -> bool: return a.fica) else "Já estão todas neste portão"); Sound.toca("nega", -8.0); return
	Game.invocacoes.manda(livres[-1] if not livres.is_empty() else l[0], "guarda", g)

func _draw() -> void:
	draw_texture_rect(UiKit.tx("placa.png"), Rect2(-30, -8, size.x + 74, size.y + 20), false, Color(UiKit.NOITE, 0.86)); for i in portoes.size(): _portao(Vector2(CELA.x * (i + 0.5), 0), portoes[i])

func _portao(o: Vector2, g: WallGate) -> void:
	if not is_instance_valid(g): return
	var a := _an[portoes.find(g)]; var mt := a.material as ShaderMaterial; a.position.x = o.x - 62 + (3.0 * sin(_t * 50.0) if g.cerca < 0.25 else 0.0)
	mt.set_shader_parameter("selo", g.fracao()); mt.set_shader_parameter("bate", 1.0 if g.cerca < 1.6 and not g.caido else 0.0); mt.set_shader_parameter("caido", float(g.caido)); mt.set_shader_parameter("quer", float(quer == g))
	var l := Game.invocacoes.ativos.filter(func(q: SummonAI) -> bool: return q.portao == g); for i in l.size(): var p := o + Vector2((i - (l.size() - 1) / 2.0) * 30.0, 90); _mini(l[i].pagina, p)

func _mini(pagina: String, p: Vector2) -> void:
	var a := UiKit.folha(pagina); if a == null: return
	draw_rect(Rect2(p - Vector2(14, 14), Vector2(28, 28)), Color("ffd873")); draw_rect(Rect2(p - Vector2(12, 12), Vector2(24, 24)), UiKit.PAPEL); var r := a.region; var s := r.size.x * 0.72; draw_texture_rect_region(a.atlas, Rect2(p - Vector2(10, 10), Vector2(20, 20)), Rect2(r.position + Vector2(r.size.x * 0.14, r.size.y * 0.24), Vector2(s, s)))
