class_name LampReach
## As lanternas de dentro de casa são luzes de verdade. Para cada peça que uma delas alcança, o motor monta na hora uma versão nova do efeito, mesmo dos que
## não recebem luz (tinta, clarões, chamas): no celular a cena travava a cada desenho. Aqui elas só alcançam quem recebe luz, e essas versões WarmUp prepara antes.

const CAMADA := 1 << 1
static var _acesas: Array[OmniLight3D] = []
static var _recebe := {}                        # sombreador -> recebe luz?
static var _vez := 0

## Chamar com a luz já na cena.
static func liga(l: OmniLight3D) -> void:
	l.light_cull_mask = CAMADA; var t := l.get_tree(); _acesas.append(l); l.tree_exiting.connect(_apagou.bind(l, t), CONNECT_ONE_SHOT); if _acesas.size() > 1: return
	for g: GeometryInstance3D in t.root.find_children("*", "GeometryInstance3D", true, false): _ve(g)
	t.node_added.connect(_chegou); RenderingServer.frame_pre_draw.connect(_confere)

static func _apagou(l: OmniLight3D, t: SceneTree) -> void:
	_acesas.erase(l); if _acesas.is_empty(): t.node_added.disconnect(_chegou); RenderingServer.frame_pre_draw.disconnect(_confere)
## O motor só olha a camada quando é a luz que se mexe; a peça que acaba de chegar ou anda seria alcançada. Antes de cada desenho, a consulta faz o motor
## assentar tudo o que mudou, e um décimo de milímetro na luz faz ele conferir de novo quem ela alcança.
static func _confere() -> void:
	RenderingServer.instances_cull_aabb(AABB(Vector3(0, -900, 0), Vector3.ONE * 0.01), _acesas[0].get_world_3d().scenario); _vez = 1 - _vez
	for l in _acesas: RenderingServer.instance_set_transform(l.get_instance(), l.global_transform.translated(Vector3(0, 0.0001 * _vez, 0)))
static func _chegou(n: Node) -> void: if n is GeometryInstance3D: _ve.call_deferred(n)      # o material costuma vir logo depois
static func _ve(g: Variant) -> void: if is_instance_valid(g) and _clareia(g): g.layers |= CAMADA

static func _clareia(g: GeometryInstance3D) -> bool:
	if g is Sprite3D or g is Label3D: return false
	if g.material_override: return _do_material(g.material_override)
	var m: Mesh = g.mesh if g is MeshInstance3D else (g as MultiMeshInstance3D).multimesh.mesh if g is MultiMeshInstance3D and g.multimesh else null; if m == null: return true
	for i in m.get_surface_count(): if _do_material(g.get_active_material(i) if g is MeshInstance3D else m.surface_get_material(i)): return true
	return false

static func _do_material(m: Material) -> bool:
	if m is BaseMaterial3D: return m.shading_mode != BaseMaterial3D.SHADING_MODE_UNSHADED
	if not m is ShaderMaterial or m.shader == null: return true
	if not _recebe.has(m.shader): _recebe[m.shader] = not (m.shader.code as String).get_slice(";", 1).contains("unshaded")
	return _recebe[m.shader]
