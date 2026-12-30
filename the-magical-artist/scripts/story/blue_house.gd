extends StoryScene
## A casa azul: na parede do ateliê, só as duas marcas. Ele pinta uma vez, duas, e a tinta escorre. O que ele consegue acender é a lanterna que a mãe deixou.

var marcas: MeshInstance3D
var mat: ShaderMaterial
var aura := 4.0                                 # quanta cor ele trouxe; aqui dentro ela encolhe a cada tentativa

func _cena(p: Dictionary) -> void:
	var o := m.sala.origem; aura = j.aura; anima(_poe_aura, aura, 2.3, 2.5); marcas = MeshInstance3D.new(); var q := QuadMesh.new(); q.size = Vector2(2.5, 2.2); marcas.mesh = q; mat = UiKit.shader("ui_marcas"); mat.set_shader_parameter("forma", UiKit.painel("marcas")); marcas.material_override = mat; marcas.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; m.sala.add_child(marcas); marcas.position = o + Vector3(0.0, 1.16, -3.22); Sound.musica("triste", 2.0); _lampada(0.04); m.sala.sol.light_energy = 0.76
	cam.cena(o + Vector3(-1.2, 1.7, 5.6), o + Vector3(-0.6, 1.15, -1.0), 0.0, 40.0); await j.vai_para(o + Vector3(-1.9, 0, 0.9), 1.5); j.vira(o + Vector3(0.6, 1, -1)); await falas(p.entra); hud.cala()
	cam.cena(o + Vector3(1.0, 1.55, 3.3), o + Vector3(0.0, 1.12, -3.2), 2.4, 38.0); await j.vai_para(o + Vector3(-1.05, 0, 0.5), 1.4); j.vira(marcas.global_position); j.corpo.olhar = marcas.global_position; await espera(1.2); await falas(p.marcas); hud.cala()
	await _tenta(2, 0.55); await falas(p.uma); hud.cala(); await _tenta(3, 0.85); m.rito.guarda(); anima(_poe_aura, 2.3, 1.7, 3.0); await espera(0.4); await falas(p.duas); hud.cala()
	cam.cena(o + Vector3(-2.7, 0.85, 2.7), o + Vector3(-0.8, 0.72, 0.0), 2.6, 34.0); j.corpo.base("ajoelhar", 0.3); await espera(1.2); j.corpo.base("ajoelhado", 0.2); j.corpo.rosto("fechado"); await espera(1.0); await falas(p.chao); hud.cala()
	var lamp := o + Vector3(0, 2.45, -0.9); cam.cena(o + Vector3(-1.6, 1.5, 4.6), o + Vector3(-0.2, 1.45, -1.0), 2.4, 38.0); await espera(0.8); j.corpo.olhar = lamp; j.corpo.rosto("normal"); j.corpo.base("levantar", 0.3); await espera(1.4); j.corpo.base("loco", 0.4); await falas(p.lanterna.slice(0, 1)); hud.cala()
	await _acende(o, lamp); await falas(p.lanterna.slice(1)); hud.cala(); m._ganha({"que": "vida", "quanto": 20}); Sound.musica("exploracao", 3.0); await espera(0.8)

func _poe_aura(v: float) -> void: j.aura = v
func _lampada(v: float) -> void: for l: OmniLight3D in m.sala._claros: l.light_energy = v

## O primeiro desenho que segura nesta casa: um círculo em volta da lanterna. É o mesmo gesto das outras que ele vai achar pelo caminho.
func _acende(o: Vector3, lamp: Vector3) -> void:
	var plano := Node3D.new(); m.sala.add_child(plano); plano.position = lamp + Vector3(0, 0, 0.55); cam.cena(o + Vector3(-1.5, 1.6, 4.3), o + Vector3(-0.35, 1.90, -1.0), 1.2, 38.0); var c := PackedVector2Array()
	for i in 49: var a := -PI * 0.5 - TAU * 1.04 * i / 48.0; c.append(Vector2(cos(a), sin(a)) * 0.56)
	m.rito.sozinho = Game.auto; await m.rito.conduz("", plano, [c], func(u: float) -> void: _lampada(lerpf(0.04, 0.62, u * u)); j.aura = lerpf(1.7, 4.2, u), 0.72); m.rito.larga_pincel(); m.rito.guarda(); plano.queue_free()
	Sound.toca("lanterna"); m.sala.luz(1.25, 1.6); fx.clarao(lamp + Vector3(0, 0, 0.5), 3.4, 1.0, 0.8, 0.8); fx.respingo(lamp, Vector3.DOWN, 1.6, 14, InkFx.BRANCO, 0.06, 1.6); j.corpo.base("loco", 0.4); anima(m._poe_cor, o.x - 7.0, o.x + 8.0, 1.5); await espera(1.6); m._poe_cor(10000.0); j.aura = maxf(aura, 4.2)

## Pinta por cima das marcas; a tinta não segura e desce pela parede.
func _tenta(n: int, forca: float) -> void:
	var t: Array = []                                                                   # uma pincelada por pessoa; na segunda vez, mais uma por cima das duas
	for l: Array in [[-0.98, 0.20, 1.0], [0.18, 1.02, 1.0], [-1.0, 1.0, -1.0]].slice(0, n):
		var q := PackedVector2Array()
		for i in 41: var u := i / 40.0; q.append(Vector2(lerpf(l[0], l[1], u), (-0.72 + 1.45 * sin(PI * u)) if l[2] > 0.0 else 0.05 + 0.34 * sin(TAU * 1.5 * u)))
		t.append(q)
	m.rito.sozinho = Game.auto; m.rito.calado = true; mat.set_shader_parameter("escorre", 0.0); await m.rito.conduz("defensor", marcas, t, func(u: float) -> void: mat.set_shader_parameter("tinta", u * forca), 0.85); m.rito.calado = false; m.rito.larga_pincel(); await espera(0.45); Sound.toca("escorre"); anima(func(v: float) -> void: mat.set_shader_parameter("escorre", v), 0.0, 1.0, 1.7); j.corpo.base("pinta_pronto", 0.3); await espera(1.7); mat.set_shader_parameter("tinta", 0.0)
