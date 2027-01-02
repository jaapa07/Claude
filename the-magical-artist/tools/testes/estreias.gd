extends Node
## O que aparece pela primeira vez no meio do jogo: arquivos abertos e efeitos (sombreador ou material simples, sozinho, em lote, com ossos, sob luz). Cada um é uma possível travada no celular.
## Junto do robô: --robo --capitulo=11 --estreias   (o robô joga, este só anota)
var _vistos := {}
var _falta: PackedStringArray = []
var _t := 0.0
var _prontos := {}
var _primeira := true

func _ready() -> void:
	process_mode = Node.PROCESS_MODE_ALWAYS; _arquivos("res://")
	for m: Material in WarmUp._simples().values(): _prontos[_nome(m)] = true
	_prontos[_nome(WarmUp._simples().ct) + " lote"] = true

func _arquivos(d: String) -> void:
	for a in DirAccess.get_files_at(d):
		var n := d.path_join(a).trim_suffix(".import")
		if n.get_extension() in ["glb", "png", "webp", "ogg", "gd", "gdshader", "tres", "tscn", "ttf", "otf", "jpg"] and not _falta.has(n): _falta.append(n)
	for s in DirAccess.get_directories_at(d): if not s.begins_with(".") and s not in ["tools", "docs", "build"]: _arquivos(d.path_join(s))

static func _nome(m: Material) -> String:
	if m is ShaderMaterial: return (m as ShaderMaterial).shader.resource_path.get_file() if (m as ShaderMaterial).shader else "sem sombreador"
	if m is BaseMaterial3D: var b := m as BaseMaterial3D; return "simples[%s%s%s%s%s%s%s%s%s%s]" % ["c" if b.vertex_color_use_as_albedo else "", "s" if b.vertex_color_is_srgb else "", "b" if b.cull_mode == BaseMaterial3D.CULL_BACK else "f" if b.cull_mode == BaseMaterial3D.CULL_FRONT else "", "t%d" % b.transparency if b.transparency else "", "z" if b.no_depth_test else "", "n" if b.disable_fog else "", "m%d" % b.blend_mode if b.blend_mode else "", "p%d" % b.billboard_mode if b.billboard_mode else "", "" if b.shading_mode == 0 else " com luz", " emite" if b.emission_enabled else ""]
	return m.get_class()

func _ve(n: Node, l: Dictionary) -> void:
	if n is Node3D and not (n as Node3D).visible or n is CanvasItem and not (n as CanvasItem).visible: return
	if n is GeometryInstance3D:
		var g := n as GeometryInstance3D; var ms: Array = []; var como := ""
		if g.material_override: ms.append(g.material_override)
		if g is MeshInstance3D:
			var mi := g as MeshInstance3D; if mi.skeleton != NodePath("") and mi.skin: como = " ossos"
			if g.material_override == null and mi.mesh: for i in mi.mesh.get_surface_count(): ms.append(mi.get_active_material(i))
		elif g is MultiMeshInstance3D: como = " lote"; var mm := (g as MultiMeshInstance3D).multimesh; if ms.is_empty() and mm and mm.mesh: for i in mm.mesh.get_surface_count(): ms.append(mm.mesh.surface_get_material(i))
		elif g is Label3D or g is Sprite3D: como = " " + g.get_class()
		elif g is GPUParticles3D or g is CPUParticles3D: como = " particulas"
		if g.material_overlay: ms.append(g.material_overlay)
		for m: Variant in ms: while m is Material: l[_nome(m) + como] = n; m = (m as Material).next_pass
	elif n is CanvasItem and (n as CanvasItem).material: l["tela " + _nome((n as CanvasItem).material)] = n
	for c in n.get_children(true): _ve(c, l)

func _process(dt: float) -> void:
	_t += dt; if _t < 0.2 or Game.missoes == null: return
	_t = 0.0; var m := Game.missoes; var joga := Game.hud != null and Game.hud.em_jogo and m.atual >= 0; var onde := "%s:%d" % [m.lista()[m.atual].id, int(Game.dados.passo)] if joga else "antes"; var resta: PackedStringArray = []
	
	for a in _falta:
		if not ResourceLoader.has_cached(a): resta.append(a)
		elif joga and not _primeira: print("ESTREIA %s arquivo %s" % [onde, a.trim_prefix("res://")])
	_falta = resta; var l := {}; _ve(get_tree().root, l)
	for k: String in l:
		if _vistos.has(k): continue
		_vistos[k] = true; if joga and not _primeira: print("ESTREIA %s efeito %s%s (%s)" % [onde, k, " [pronto]" if _prontos.has(k) else "", _dono(l[k])])
	if joga: _primeira = false

## O primeiro nó com roteiro próprio, subindo: é quem criou a peça.
func _dono(n: Node) -> String:
	var c := n
	while c and c.get_script() == null: c = c.get_parent()
	return "%s em %s" % [n.name, c.get_script().resource_path.get_file() if c else "?"]
