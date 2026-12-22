extends Node2D
class_name Luz
## Penumbra das masmorras e halos de luz (santuários, braseiros, lanternas acesas, fornalhas, lava, cristais, herói).
## Leve para o iPhone: nada de Light2D; são sprites somados à tela (assets/src/97_luz.pxl) e um tom no CanvasModulate
## do clima (weather_fx.gd chama Luz.tom). Os halos não tocam no sorteio nem no relógio do jogo.

## Tom da penumbra por prefixo do mapa. Suave de propósito: a tela do celular precisa continuar legível.
const PENUMBRA := {
	"santuario_": Color(0.80, 0.84, 0.80), "grota_": Color(0.76, 0.86, 0.82),
	"fundicao_": Color(0.84, 0.76, 0.76), "templo_": Color(0.76, 0.86, 0.90),
	"torre_": Color(0.80, 0.78, 0.92), "catedral_": Color(0.82, 0.82, 0.94),
	"rito_": Color(0.80, 0.78, 0.86), "casa_": Color(0.94, 0.90, 0.84), "loja_": Color(0.94, 0.90, 0.84),
}
## kind da entidade -> [cor do halo, escala, altura]
const FONTES := {
	"shrine": [Color(0.45, 0.75, 1.0, 0.80), 1.1, -10.0],
	"brazier": [Color(1.0, 0.62, 0.28, 0.75), 1.25, -8.0],
	"furnace": [Color(1.0, 0.50, 0.20, 0.75), 1.3, -8.0],
	"lantern": [Color(1.0, 0.80, 0.45, 0.65), 1.1, -12.0],
	"beam_target": [Color(0.70, 0.95, 1.0, 0.60), 0.9, -10.0],
	"altar": [Color(0.80, 0.65, 1.0, 0.50), 1.0, -8.0],
	"cristal": [Color(0.55, 0.75, 1.0, 0.55), 0.9, -8.0],
	"cristal_eco": [Color(0.75, 0.60, 1.0, 0.55), 0.9, -8.0],
	"solar": [Color(1.0, 0.88, 0.50, 0.60), 1.1, -8.0],
}
## Só brilham quando acesas (as outras fontes brilham sempre).
const PRECISA_ACENDER := ["furnace", "lantern", "beam_target"]
const TILES_QUENTES := {"L": Color(1.0, 0.45, 0.15, 0.50)}
const MAX_TILES := 24

var world: Node
var _halos: Array = []           # [sprite, entidade ou null, cor, fase]
var _t := 0.0
var _heroi: Sprite2D
static var mapa := ""            # mapa atual, lido pelo tom do clima (definido em World.load_map)
static var _mat: CanvasItemMaterial

static func tom(map_id: String) -> Color:
	for k: String in PENUMBRA:
		if map_id.begins_with(k):
			return PENUMBRA[k]
	return Color.WHITE

func _ready() -> void:
	z_index = 26          # acima das copas, abaixo das partículas
	z_as_relative = false

func _halo(pos: Vector2, cor: Color, escala: float, dono: Node) -> Sprite2D:
	if _mat == null:
		_mat = CanvasItemMaterial.new()
		_mat.blend_mode = CanvasItemMaterial.BLEND_MODE_ADD
	var s := Sprite2D.new()
	s.texture = Art.tex("res://assets/sprites/fx_halo.png")
	s.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	s.material = _mat
	s.position = pos
	s.scale = Vector2.ONE * escala
	s.modulate = cor
	add_child(s)
	_halos.append([s, dono, cor, float(_halos.size()) * 1.7])
	return s

## Refaz os halos do mapa (troca de mapa ou entidades que mudaram).
func rebuild(map_id: String) -> void:
	for c in get_children():
		c.queue_free()
	_halos.clear()
	_heroi = null
	if world == null or not world.deco_ok():
		return
	var escuro := tom(map_id) != Color.WHITE and not map_id.begins_with("casa_") and not map_id.begins_with("loja_")
	for e in world.ent_nodes.values():
		if not is_instance_valid(e) or not "kind" in e or not FONTES.has(str(e.kind)):
			continue
		var f: Array = FONTES[str(e.kind)]
		var cor: Color = f[0]
		if not escuro:
			cor.a *= 0.7
		_halo(e.position + Vector2(0, f[2]), cor, f[1], e)
	_tiles_quentes()
	if escuro:
		_heroi = _halo(Vector2.ZERO, Color(1.0, 0.92, 0.75, 0.34), 1.5, null)
	_process(0.0)

func _tiles_quentes() -> void:
	var n := 0
	for y in world.H:
		for x in world.W:
			var c: String = world.cur_tiles[y][x]
			if c == "*":          # poste de lanterna do pântano
				_halo(Vector2(x * 16 + 8, y * 16 + 3), Color(1.0, 0.80, 0.45, 0.60), 1.0, null)
			elif TILES_QUENTES.has(c) and x % 3 == 1 and y % 3 == 1 and n < MAX_TILES:
				_halo(Vector2(x * 16 + 8, y * 16 + 8), TILES_QUENTES[c], 0.9, null)
				n += 1

func _process(delta: float) -> void:
	_t += delta
	for h in _halos:
		var s: Sprite2D = h[0]
		var e: Variant = h[1]
		if e != null:
			if not is_instance_valid(e):
				s.visible = false
				continue
			s.visible = e.visible and (not str(e.kind) in PRECISA_ACENDER or bool(e.lit))
		var cor: Color = h[2]
		s.modulate.a = cor.a * (0.90 + 0.07 * sin(_t * 5.0 + h[3]) + 0.03 * sin(_t * 13.0 + h[3]))
	if _heroi != null and is_instance_valid(world.player):
		_heroi.position = world.player.position + Vector2(0, -8)
