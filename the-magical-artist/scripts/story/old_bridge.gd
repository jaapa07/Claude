extends StoryScene
## O que ele pintou ontem continua hoje, velho (capítulo 29): a gente de antes atravessa a ponte nova, o círculo se fecha, e ela está lá, com cem anos de uso. passo: {id: o lugar, ponte: a lacuna, antes, passa: falas, depois}
func _cena(p: Dictionary) -> void:
	var o := PastOrb.aqui(); var l: PastOrb.Lugar = o.lugares[p.id]; var b := DeepDark.aqui(); var g: Node3D = Game.nivel.lacunas[p.ponte]; var x: float = l.x; var y := chao(x); b.preso = 0.8; if o.aberto != l: o.abre(l)
	o.preso = true; cam.cena(Vector3(x - 0.4, y + 2.7, 10.4), Vector3(x - 0.2, y + 0.9, -1.6), 1.0, 44.0); await falas(p.antes); hud.cala()
	for k in l.gente.size():                                                                    # atravessam de volta, em fila, sem ver ninguém
		var q := l.gente[k]; var de := q.position; var ate := x - 3.9 - 0.9 * k; q.rotation_degrees.y = -75.0; q.toca("anda", 0.25); var tw := q.create_tween(); tw.tween_method(func(v: float) -> void: q.position = Vector3(v, y + (_arco(g, v) if g else 0.0), de.z), de.x, ate, absf(de.x - ate) / 1.5); tw.tween_callback(func() -> void: q.toca("ri", 0.3); q.rotation_degrees.y = 30.0)
	await espera(1.4); await falas(p.passa); hud.cala(); await espera(1.2)
	o.preso = false; o.fecha(); await espera(0.7); if g and g.get("_mi"): _envelhece(g._mi)
	Sound.toca("papel", -3.0, 0.7); for k in 5: fx.respingo(Vector3(x + (k - 2) * 1.1, y + 0.7, 0.2), Vector3.UP, 1.4, 6, [Color("8fa08a"), Color("55705c")], 0.09, 1.3)
	await falas(p.depois); hud.cala(); b.preso = -1.0
static func _arco(g: Node3D, x: float) -> float: return g._piso(x - g.position.x) if g.has_method("_piso") and g.que == "ponte" else 0.0
## Madeira de cem anos: a mesma ponte, desbotada e esverdeada.
static func _envelhece(mi: MeshInstance3D) -> void:
	for s in mi.mesh.get_surface_count(): var mt: Material = mi.get_active_material(s); if mt is ShaderMaterial: var c: ShaderMaterial = mt.duplicate(); c.set_shader_parameter("tint", Color(0.62, 0.74, 0.60)); mi.set_surface_override_material(s, c)
