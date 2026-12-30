class_name HeroPanel
extends Control
## Canto do Sakray: rosto dentro do círculo do especial, vida, tinta, as três vagas de invocação e os selos dos traços.

var vida := BrushBar.new(Vector2(330, 34), Color("a81f1c"), Color("ff6a4a"))
var tinta := BrushBar.new(Vector2(278, 26), Color("173fc4"), Color("4fb4ff"), "barra_fina.png")
var anel := EnsoRing.new(Rect2(-6, -8, 128, 128), Color("6fd0ff"))
var _rosto: TextureRect
var _vagas: Array = []
var _selos := {}                               # traço -> Seal
var _cara := ""
var _cheio := 0.0

func _init() -> void:
	mouse_filter = Control.MOUSE_FILTER_IGNORE; size = Vector2(460, 170); add_child(UiKit.figura(UiKit.tx("botao.png"), Rect2(4, 2, 108, 108), Color("24408f"))); add_child(UiKit.figura(UiKit.tx("botao.png"), Rect2(12, 10, 92, 92), Color("cfe3ff"))); _rosto = UiKit.figura(null, Rect2(4, -4, 108, 108)); add_child(_rosto); add_child(anel)
	vida.position = Vector2(112, 18); add_child(vida); tinta.position = Vector2(118, 58); add_child(tinta); add_child(UiKit.figura(UiKit.icone("coracao"), Rect2(118, 20, 30, 30), UiKit.PAPEL)); add_child(UiKit.figura(UiKit.icone("gota"), Rect2(122, 58, 26, 26), UiKit.PAPEL))
	for i in 3: var v := SummonSlot.new(); v.position = Vector2(126 + i * 62, 92); add_child(v); _vagas.append(v)

func _process(dt: float) -> void:
	var j := Game.jogador
	if j == null: return
	vida.poe(j.vida / maxf(Game.dados.vida_max, 1.0)); tinta.poe(j.tinta.valor / maxf(j.tinta.maximo, 1.0)); anel.valor = j.brilho / 100.0 if Game.dados.especial else 0.0; _cheio = move_toward(_cheio, float(j.brilho >= 100.0), dt * 3.0); anel.pulsa(_cheio); anel.pinta(Color("6fd0ff").lerp(Color("ffe9a8"), _cheio)); vida.size.x = 330.0
	var c := "grito" if j.estado == PlayerController.DANO else ("fechado" if j.estado == PlayerController.VENCIDO else "")
	if c != _cara or _rosto.texture == null: _cara = c; _rosto.texture = Cast.retrato("heroi", c)
	var at: Array = Game.invocacoes.ativos if Game.invocacoes else []
	for v: SummonSlot in _vagas: v.visible = not Game.dados.paginas.is_empty()
	_poe_selos()
	for i in 3: (_vagas[i] as SummonSlot).quem = at[i] if i < at.size() and is_instance_valid(at[i]) else null

## Um selo por traço guardado, ao lado das vagas. Ele salta quando o traço age: é assim que se vê a escolha trabalhando.
func _poe_selos() -> void:
	var tr: InkTraits = Game.combate.tracos if Game.combate else null
	if tr and not tr.agiu.is_connected(_agiu): tr.agiu.connect(_agiu)
	for id: String in Game.dados.tracos: if not _selos.has(id): var s := Seal.new(id); add_child(s); _selos[id] = s
	for id: String in _selos.keys(): if id not in Game.dados.tracos: _selos[id].queue_free(); _selos.erase(id)
	var x := 322.0 if not Game.dados.paginas.is_empty() else 126.0
	for id: String in Game.dados.tracos: var s: Seal = _selos[id]; s.position = Vector2(x, 93); x += 56.0

func _agiu(id: String) -> void: if _selos.has(id): (_selos[id] as Seal).salta = 1.0

class Seal extends Control:
	var salta := 1.0
	var _p: Control
	var _luz: TextureRect
	func _init(id: String) -> void: size = Vector2(52, 52); mouse_filter = Control.MOUSE_FILTER_IGNORE; _luz = UiKit.figura(UiKit.tx("respingo.png"), Rect2(-26, -26, 104, 104), Color("ffd873")); add_child(_luz); _p = TraitOffer.selo(id, Rect2(0, 0, 52, 52)); add_child(_p)
	func _process(dt: float) -> void: salta = maxf(salta - dt / maxf(Engine.time_scale, 0.05) * 1.7, 0.0); _p.scale = Vector2.ONE * (1.0 + 0.42 * salta * salta); _luz.modulate.a = 0.95 * salta; _p.modulate = Color(0.86, 0.86, 0.9).lerp(Color(1.25, 1.2, 1.1), salta)

class SummonSlot extends Control:
	static var CHEIA: ShaderMaterial = _faz()                                              # a mesma nas três: saem juntas
	var quem: SummonAI = null
	var _a := 0.0
	static func _faz() -> ShaderMaterial: var m := ShaderMaterial.new(); m.shader = load("res://assets/shaders/vaga.gdshader"); return m
	func _init() -> void: size = Vector2(54, 54); mouse_filter = Control.MOUSE_FILTER_IGNORE
	func _process(_dt: float) -> void: queue_redraw()
	func _draw() -> void:
		var c := size / 2.0; var ha := quem != null and is_instance_valid(quem); _a = lerpf(_a, 1.0 if ha else 0.0, 0.2)
		if not ha and _a < 0.01: draw_texture_rect(UiKit.tx("vaga.png"), Rect2(Vector2.ZERO, size), false); return      # vazia: as três saem juntas
		material = CHEIA if ha else null
		if ha: var f := UiKit.folha(quem.pagina); var k := Vector2(216.0 / 40.0, 184.0 / 34.0); draw_texture_rect_region(f.atlas, Rect2(Vector2.ZERO, size), Rect2(f.region.position + Vector2(20, 44) - (c - Vector2(20, 17)) * k, size * k), Color(clampf(quem.resta / maxf(quem.ficha.duracao, 0.1), 0, 1), _a, 0.0)); return
		draw_circle(c, 25, Color(UiKit.TINTA, 0.42 + 0.4 * _a)); draw_arc(c, 24, 0, TAU, 40, Color(UiKit.PAPEL, 0.30), 2.0, true)
