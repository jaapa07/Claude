extends Node3D
## A chama que uma flecha deixa no que tocou: segue o alvo por uns segundos e, de noite, é luz de verdade. São poucas, e a mais velha cede o lugar.

const QUANTAS := 4
const RAIO := 3.4
var _chama := NightFlame.new(0.42, 0.55)
var _em: WeakRef
var _seg := 0.0
var _dur := 1.0
var _raio := RAIO
var _solto := Vector3.ZERO

func _ready() -> void: top_level = true; add_child(_chama); _chama.forca = 0.0; visible = false; _chama.cor(Color("1c4fff"), Color("d8f6ff"), Color("5aa8ff"))

func acende(p: Vector3, seg: float, em: Node, raio := RAIO) -> void:
	_em = weakref(em) if em is Node3D else null; _solto = p - (em as Node3D).global_position if _em else Vector3.ZERO; global_position = p; _seg = seg; _dur = seg; _raio = raio; visible = true; NightLight.poe(self, p, raio)

func livre() -> bool: return _seg <= 0.0
func apaga() -> void: _seg = 0.0; visible = false; NightLight.tira(self)
func _exit_tree() -> void: NightLight.tira(self)

func _process(dt: float) -> void:
	if _seg <= 0.0: return
	_seg -= dt; if _seg <= 0.0: apaga(); return
	if _em: var q: Node3D = _em.get_ref() as Node3D; if q and q.is_inside_tree(): global_position = q.global_position + _solto
	var k := minf(minf((_dur - _seg) * 9.0, 1.0), smoothstep(0.0, 0.9, _seg)); _chama.forca = k * (0.86 + 0.14 * sin(_seg * 23.0)); NightLight.poe(self, global_position, _raio * k)
