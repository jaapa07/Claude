class_name Magias
extends Node3D
## As 4 magias (mesmos números da versão web) e seus efeitos em três etapas: conjuração, trajeto e impacto.
## Efeitos: sprites do kit (billboard aditivo), partículas (CPUParticles3D, funcionam em todo renderizador),
## luzes rápidas, ondas de choque, círculos mágicos no chão, marcas de queimado e cristais de gelo.

signal acertou(boneco: Boneco, dano: int, critico: bool, magia: Dictionary)
signal dano_proprio(n: int, de: Vector3)

const DADOS := [
	{"id": "orb", "nome": "Orbe Arcano", "custo": 8, "cd": 0.35, "dano": 12, "cor": Color("6fd3ff"), "c2": Color("d6f6ff"), "vel": 24.0, "atraso": 0.16, "pose": 0.42, "sprite": "arcano"},
	{"id": "fire", "nome": "Bola de Fogo", "custo": 18, "cd": 1.1, "dano": 30, "cor": Color("ff7a1e"), "c2": Color("ffd25a"), "vel": 17.0, "atraso": 0.24, "pose": 0.55, "sprite": "fogo"},
	{"id": "ice", "nome": "Lança de Gelo", "custo": 14, "cd": 0.75, "dano": 20, "cor": Color("8fe9ff"), "c2": Color("ffffff"), "vel": 30.0, "atraso": 0.2, "pose": 0.5, "sprite": "gelo"},
	{"id": "shield", "nome": "Escudo Arcano", "custo": 25, "cd": 7.0, "dur": 5.0, "cor": Color("b48cff"), "c2": Color("e8dcff"), "atraso": 0.25, "pose": 0.7, "sprite": "escudo"},
]
## Intensidade geral dos efeitos (luzes, brilhos, partículas aditivas). 1 = original.
const INTENSIDADE := 0.6
const SPRITE := preload("res://shaders/sprite_aditivo.gdshader")
const ESCUDO := preload("res://shaders/escudo.gdshader")

var mundo: Mundo
var jogador: Jogador
var camera: CameraJogo
var bonecos: Array[Boneco] = []
var tex := {}
var tex_circulo: Texture2D
var tex_queimado: Texture2D
var tex_brilho: GradientTexture2D
var mat_brilho: StandardMaterial3D
var mat_fumaca: StandardMaterial3D
var mat_gelo: StandardMaterial3D
var quad := QuadMesh.new()
var plano := PlaneMesh.new()
var esfera := SphereMesh.new()
var anel := TorusMesh.new()
var espinho := CylinderMesh.new()
var projeteis: Array = []
var efeitos: Array = []
var pendentes: Array = []
var escudo_t := 0.0
var escudo_dur := 0.0
var escudo: MeshInstance3D
var anel_escudo: MeshInstance3D
var _t := 0.0


func _ready() -> void:
	for n in ["arcano", "fogo", "gelo", "escudo"]:
		tex[n] = load("res://assets/vfx/%s_vfx.png" % n)
	tex_circulo = load("res://assets/texturas/circle.png")
	tex_queimado = load("res://assets/texturas/scorch.png")
	tex_brilho = GradientTexture2D.new()
	tex_brilho.fill = GradientTexture2D.FILL_RADIAL
	tex_brilho.fill_from = Vector2(0.5, 0.5)
	tex_brilho.fill_to = Vector2(1.0, 0.5)
	var g := Gradient.new()
	g.set_color(0, Color(1, 1, 1, 1))
	g.set_color(1, Color(1, 1, 1, 0))
	g.add_point(0.35, Color(1, 1, 1, 0.55))
	tex_brilho.gradient = g
	mat_brilho = _mat_particula(true)
	mat_fumaca = _mat_particula(false)
	mat_gelo = StandardMaterial3D.new()
	mat_gelo.albedo_color = Color(0.81, 0.96, 1.0, 0.88)
	mat_gelo.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	mat_gelo.emission_enabled = true
	mat_gelo.emission = Color("3fc4ff")
	mat_gelo.emission_energy_multiplier = 1.2
	mat_gelo.roughness = 0.08
	quad.size = Vector2.ONE
	plano.size = Vector2.ONE
	esfera.radius = 1.0
	esfera.height = 2.0
	esfera.radial_segments = 20
	esfera.rings = 12
	anel.inner_radius = 0.82
	anel.outer_radius = 1.0
	anel.rings = 48
	anel.ring_segments = 4
	espinho.top_radius = 0.0
	espinho.bottom_radius = 0.32
	espinho.height = 1.9
	espinho.radial_segments = 4
	espinho.rings = 1
	# escudo: bolha + anel rúnico no chão
	escudo = MeshInstance3D.new()
	var sm := SphereMesh.new()
	sm.radius = 1.3
	sm.height = 2.6
	escudo.mesh = sm
	var em := ShaderMaterial.new()
	em.shader = ESCUDO
	escudo.material_override = em
	escudo.visible = false
	escudo.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(escudo)
	anel_escudo = _plano_textura(tex_circulo, DADOS[3]["cor"], 3.4, true)
	anel_escudo.visible = false


# ------------------------------------------------------------ materiais e peças
func _mat_particula(aditivo: bool) -> StandardMaterial3D:
	var m := StandardMaterial3D.new()
	m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	m.blend_mode = BaseMaterial3D.BLEND_MODE_ADD if aditivo else BaseMaterial3D.BLEND_MODE_MIX
	m.billboard_mode = BaseMaterial3D.BILLBOARD_PARTICLES
	m.vertex_color_use_as_albedo = true
	m.albedo_texture = tex_brilho
	m.albedo_color = Color(1, 1, 1, 0.7 if aditivo else 1.0)
	m.no_depth_test = false
	m.disable_receive_shadows = true
	return m


func _plano_textura(t: Texture2D, cor: Color, tam: float, aditivo := true) -> MeshInstance3D:
	var mi := MeshInstance3D.new()
	mi.mesh = plano
	var m := StandardMaterial3D.new()
	m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	m.blend_mode = BaseMaterial3D.BLEND_MODE_ADD if aditivo else BaseMaterial3D.BLEND_MODE_MIX
	m.albedo_texture = t
	m.albedo_color = Color(cor.r * (0.9 if aditivo else 1.0), cor.g * (0.9 if aditivo else 1.0), cor.b * (0.9 if aditivo else 1.0), 1)
	m.cull_mode = BaseMaterial3D.CULL_DISABLED
	m.render_priority = 1
	mi.material_override = m
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	mi.scale = Vector3.ONE * tam
	add_child(mi)
	return mi


func _efeito(no: Node3D, vida: float, f: Callable) -> void:
	efeitos.append({"no": no, "t": 0.0, "vida": vida, "f": f})


## Sprite do kit sempre de frente para a câmera, aparece, gira, cresce e some. `seguir`: Callable() -> Vector3.
func sprite(nome: String, pos: Vector3, tam: float, vida: float, giro := 0.0, cresce := 0.4, pico := 0.2, op := 1.0, seguir := Callable()) -> void:
	var mi := MeshInstance3D.new()
	mi.mesh = quad
	var m := ShaderMaterial.new()
	m.shader = SPRITE
	m.set_shader_parameter("textura", tex[nome])
	mi.material_override = m
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(mi)
	mi.global_position = pos
	var r0 := randf() * TAU
	_efeito(mi, vida, func(k: float, _dt: float):
		if seguir.is_valid():
			mi.global_position = seguir.call()
		var a := k / pico if k < pico else 1.0 - (k - pico) / (1.0 - pico)
		m.set_shader_parameter("opacidade", op * a * a * (3.0 - 2.0 * a))
		m.set_shader_parameter("giro", r0 + giro * k * vida)
		mi.scale = Vector3.ONE * tam * (1.0 - cresce + cresce * minf(1.0, k / pico) + cresce * 0.5 * k))


## Círculo mágico no chão: gira, cresce e some.
func circulo(pos: Vector3, cor: Color, tam: float, vida := 0.7, giro := 1.5, cresce := 0.25) -> void:
	var mi := _plano_textura(tex_circulo, cor, tam)
	mi.global_position = Vector3(pos.x, mundo.altura(pos.x, pos.z) + 0.07, pos.z)
	var m := mi.material_override as StandardMaterial3D
	_efeito(mi, vida, func(k: float, dt: float):
		mi.rotation.y += dt * giro
		mi.scale = Vector3.ONE * tam * (1 + cresce * k) * (k / 0.15 if k < 0.15 else 1.0)
		m.albedo_color.a = k / 0.15 if k < 0.15 else 1.0 - pow((k - 0.15) / 0.85, 2))


## Onda de choque: anel achatado no chão ou esfera expandindo.
func choque(pos: Vector3, cor: Color, tam: float, vida := 0.45, achatado := true) -> void:
	var mi := MeshInstance3D.new()
	mi.mesh = anel if achatado else esfera
	var m := StandardMaterial3D.new()
	m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	m.blend_mode = BaseMaterial3D.BLEND_MODE_ADD
	m.albedo_color = cor * 1.1
	m.cull_mode = BaseMaterial3D.CULL_DISABLED
	mi.material_override = m
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(mi)
	mi.global_position = pos
	_efeito(mi, vida, func(k: float, _dt: float):
		var e := 0.2 + tam * sqrt(k)
		mi.scale = Vector3(e, 0.15 if achatado else e, e)
		m.albedo_color.a = (1.0 - k) * (1.0 if achatado else 0.6))


func clarao(pos: Vector3, cor: Color, energia: float, vida := 0.35) -> void:
	var l := OmniLight3D.new()
	l.light_color = cor
	energia *= INTENSIDADE
	l.light_energy = energia
	l.omni_range = 9.0
	l.shadow_enabled = false
	add_child(l)
	l.global_position = pos
	_efeito(l, vida, func(k: float, _dt: float): l.light_energy = energia * (1.0 - k) * (1.0 - k))


## Rajada de partículas (uma vez). `cores`: cores sorteadas no nascimento.
func explosao(pos: Vector3, qtd: int, cores: Array, vel := 5.0, tam := 0.35, vida := 0.7, grav := -4.0, arrasto := 2.5, subir := 0.0, aditivo := true) -> CPUParticles3D:
	var p := _particulas(qtd, cores, tam, vida, aditivo)
	p.one_shot = true
	p.explosiveness = 1.0
	p.spread = 180.0
	p.direction = Vector3.UP
	p.initial_velocity_min = vel * 0.35
	p.initial_velocity_max = vel * 1.1
	p.gravity = Vector3(0, grav + subir, 0)
	p.damping_min = arrasto
	p.damping_max = arrasto * 1.5
	add_child(p)
	p.global_position = pos
	p.emitting = true
	get_tree().create_timer(vida * 2.0 + 0.2).timeout.connect(p.queue_free)
	return p


func _particulas(qtd: int, cores: Array, tam: float, vida: float, aditivo := true) -> CPUParticles3D:
	var p := CPUParticles3D.new()
	p.amount = maxi(1, qtd)
	p.lifetime = vida
	p.local_coords = false
	p.mesh = quad
	p.material_override = mat_brilho if aditivo else mat_fumaca
	p.scale_amount_min = tam * 0.6
	p.scale_amount_max = tam * 1.2
	var curva := Curve.new()
	curva.add_point(Vector2(0, 1))
	curva.add_point(Vector2(1, 0.15 if aditivo else 1.8))
	p.scale_amount_curve = curva
	var inicial := Gradient.new()
	inicial.offsets = PackedFloat32Array()
	inicial.colors = PackedColorArray()
	for i in cores.size():
		inicial.add_point(float(i) / maxf(1, cores.size() - 1), cores[i])
	p.color_initial_ramp = inicial
	var ramp := Gradient.new()
	ramp.set_color(0, Color(1, 1, 1, 1))
	ramp.set_color(1, Color(1, 1, 1, 0))
	p.color_ramp = ramp
	p.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	return p


func _rastro(cores: Array, tam: float, vida: float, qtd: int, vel := 0.6, grav := 0.0) -> CPUParticles3D:
	var p := _particulas(qtd, cores, tam, vida)
	p.spread = 180.0
	p.initial_velocity_min = 0.0
	p.initial_velocity_max = vel
	p.gravity = Vector3(0, grav, 0)
	p.emission_shape = CPUParticles3D.EMISSION_SHAPE_SPHERE
	p.emission_sphere_radius = 0.12
	p.emitting = true
	return p


# ------------------------------------------------------------ lançar
## Tenta lançar a magia i. Devolve o dicionário da magia se lançou (para o HUD), ou {}.
func lancar(i: int) -> Dictionary:
	var s: Dictionary = DADOS[i]
	var j := jogador
	if j.morto > 0 or j.recargas[i] > 0 or j.mp < s["custo"] or j.trava > 0:
		return {}
	j.mp -= s["custo"]
	j.recargas[i] = s["cd"]
	j.trava = s["pose"] * 0.55
	if i == 3:
		j.iniciar_conjuracao("shield", s["pose"])
		_conjurar(3)
		pendentes.append({"t": s["atraso"], "f": func(): _iniciar_escudo(s["dur"])})
		return s
	# mira automática: boneco mais alinhado com a câmera a até 40 m
	var fwd := Vector3(-sin(camera.yaw), 0, -cos(camera.yaw))
	var melhor: Boneco = null
	var bs := -1.0
	for b in bonecos:
		var v := b.global_position - j.global_position
		v.y = 0
		var d := v.length()
		if d > 40 or d < 0.01:
			continue
		var dot := v.normalized().dot(fwd)
		if dot > 0.8 and dot - d * 0.004 > bs:
			bs = dot - d * 0.004
			melhor = b
	j.yaw = atan2(melhor.global_position.x - j.global_position.x, melhor.global_position.z - j.global_position.z) if melhor else atan2(fwd.x, fwd.z)
	j.modelo.rotation.y = j.yaw
	j.iniciar_conjuracao(s["id"], s["pose"])
	_conjurar(i)
	pendentes.append({"t": s["atraso"], "f": func():
		var o := j.origem(s["id"])
		var dir: Vector3
		if melhor:
			dir = (melhor.global_position + Vector3(0, 1.45, 0) - o).normalized()
		else:
			dir = Vector3(sin(j.yaw), 0.02, cos(j.yaw)).normalized()
		_disparar(i, o, dir, melhor)})
	return s


func _conjurar(i: int) -> void:
	var s: Dictionary = DADOS[i]
	var j := jogador
	var pes := j.global_position
	var tipo: String = s["id"]
	sprite(s["sprite"], j.origem(tipo), [0.75, 0.9, 0.8, 1.1][i], s["atraso"] + 0.18, [4.0, 0.0, 2.0, -2.0][i], 0.8, 0.75, 1.0, func(): return j.origem(tipo))
	match i:
		0:
			circulo(pes, s["cor"], 2.2, 0.55)
		1:
			circulo(pes, s["cor"], 2.4, 0.7, -2.0)
			explosao(j.origem("fire"), 22, [s["cor"], s["c2"]], 1.8, 0.22, 0.4, 1.0, 2.0)
		2:
			circulo(pes, s["cor"], 2.3, 0.6, 2.5)
			explosao(j.origem("ice"), 12, [Color.WHITE, s["cor"]], 1.2, 0.14, 0.6, 0.0, 1.0)
		3:
			circulo(pes, s["cor"], 3.6, 1.1, 1.0)
			var p := explosao(pes + Vector3(0, 0.1, 0), 50, [s["cor"], s["c2"]], 3.5, 0.22, 0.9, 0.0, 1.0)
			p.spread = 15.0
			p.emission_shape = CPUParticles3D.EMISSION_SHAPE_RING
			p.emission_ring_axis = Vector3.UP
			p.emission_ring_radius = 1.3
			p.emission_ring_inner_radius = 1.2
			p.emission_ring_height = 0.05


func _disparar(i: int, origem: Vector3, dir: Vector3, alvo: Boneco) -> void:
	var s: Dictionary = DADOS[i]
	var no := Node3D.new()
	add_child(no)
	no.global_position = origem
	var nucleo := MeshInstance3D.new()
	if i == 2:
		var cm := CylinderMesh.new()
		cm.top_radius = 0.0
		cm.bottom_radius = 0.14
		cm.height = 0.9
		cm.radial_segments = 4
		nucleo.mesh = cm
		nucleo.material_override = mat_gelo
		nucleo.rotation.x = -PI / 2  # ponta para a frente (-Z local); o nó olha na direção do voo
	else:
		nucleo.mesh = esfera
		var m := StandardMaterial3D.new()
		m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
		m.albedo_color = s["c2"] * (1.5 if i == 1 else 1.7)
		nucleo.material_override = m
		nucleo.scale = Vector3.ONE * (0.28 if i == 1 else 0.18)
	nucleo.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	no.add_child(nucleo)
	var spr := MeshInstance3D.new()
	spr.mesh = quad
	var sm := ShaderMaterial.new()
	sm.shader = SPRITE
	sm.set_shader_parameter("textura", tex[s["sprite"]])
	spr.material_override = sm
	spr.scale = Vector3.ONE * [0.95, 1.25, 0.9][i]
	spr.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	no.add_child(spr)
	var luz := OmniLight3D.new()
	luz.light_color = s["cor"]
	luz.light_energy = (3.0 if i == 1 else 2.0) * INTENSIDADE
	luz.omni_range = 7.0
	no.add_child(luz)
	var rastro: CPUParticles3D
	match i:
		0:
			rastro = _rastro([s["cor"], s["c2"]], 0.18, 0.45, 50, 0.3)
		1:
			rastro = _rastro([Color("ff5a10"), Color("ffb030")], 0.45, 0.4, 70, 1.2, 1.5)
		2:
			rastro = _rastro([Color.WHITE, Color("bff4ff")], 0.14, 0.55, 45, 0.8, -0.6)
	no.add_child(rastro)
	var fumaca: CPUParticles3D = null
	if i == 1:
		fumaca = _rastro([Color("8a7a6c")], 0.45, 0.8, 18, 0.5, 0.6)
		fumaca.material_override = mat_fumaca
		no.add_child(fumaca)
	projeteis.append({"no": no, "i": i, "vel": dir * float(s["vel"]), "vida": 1.9, "alvo": alvo, "t": 0.0, "spr": sm, "rastro": rastro, "fumaca": fumaca, "nucleo": nucleo})
	explosao(origem, 26 if i == 1 else 18, [s["cor"], s["c2"]], 2.5, 0.25, 0.35, 0.0, 3.0)


# ------------------------------------------------------------ escudo
func _iniciar_escudo(dur: float) -> void:
	escudo_t = dur
	escudo_dur = dur
	escudo.visible = true
	sprite("escudo", jogador.global_position + Vector3(0, 1.05, 0), 3.2, 0.55, -2.0, 0.7, 0.25)


func escudo_ativo() -> bool:
	return escudo_t > 0


## Escudo segura um golpe: pulso visual.
func absorver() -> void:
	escudo_t = maxf(escudo_t, 0.4)
	var c := jogador.global_position + Vector3(0, 1.05, 0)
	sprite("escudo", c, 2.9, 0.35, 0.0, 0.3, 0.2, 0.8)
	explosao(c, 24, [DADOS[3]["cor"], Color.WHITE], 3.0, 0.22, 0.4)


# ------------------------------------------------------------ atualização
func _process(dt: float) -> void:
	_t += dt
	for k in range(pendentes.size() - 1, -1, -1):
		pendentes[k]["t"] -= dt
		if pendentes[k]["t"] <= 0:
			var f: Callable = pendentes[k]["f"]
			pendentes.remove_at(k)
			f.call()
	for k in range(efeitos.size() - 1, -1, -1):
		var e: Dictionary = efeitos[k]
		e["t"] += dt
		var kk := clampf(e["t"] / e["vida"], 0, 1)
		(e["f"] as Callable).call(kk, dt)
		if kk >= 1:
			(e["no"] as Node).queue_free()
			efeitos.remove_at(k)
	_projeteis(dt)
	_atualizar_escudo(dt)


func _projeteis(dt: float) -> void:
	var colisores: Array = mundo.info["colisores"]
	for k in range(projeteis.size() - 1, -1, -1):
		var p: Dictionary = projeteis[k]
		var s: Dictionary = DADOS[p["i"]]
		var no: Node3D = p["no"]
		p["t"] += dt
		p["vida"] -= dt
		if p["i"] == 0 and p["alvo"] and is_instance_valid(p["alvo"]):
			var quer: Vector3 = ((p["alvo"] as Boneco).global_position + Vector3(0, 1.45, 0) - no.global_position).normalized() * float(s["vel"])
			p["vel"] = (p["vel"] as Vector3).lerp(quer, 1.0 - exp(-4.0 * dt))
		no.global_position += p["vel"] * dt
		var v: Vector3 = p["vel"]
		if v.length() > 0.01:
			no.look_at(no.global_position + v, Vector3.UP if absf(v.normalized().y) < 0.99 else Vector3.RIGHT)
		match p["i"]:
			0:
				(p["spr"] as ShaderMaterial).set_shader_parameter("giro", p["t"] * 9.0)
				(p["nucleo"] as Node3D).scale = Vector3.ONE * 0.18 * (1 + sin(_t * 30) * 0.12)
			1:
				(p["nucleo"] as Node3D).scale = Vector3.ONE * 0.28 * (1 + sin(_t * 40) * 0.15)
			2:
				(p["nucleo"] as Node3D).rotate_object_local(Vector3.FORWARD, dt * 14)
		var pos := no.global_position
		var fim: bool = p["vida"] <= 0 or pos.y < mundo.altura(pos.x, pos.z) + 0.05
		var atingido: Boneco = null
		for b in bonecos:
			var bp := b.global_position
			if Vector2(pos.x - bp.x, pos.z - bp.z).length() < 0.7 and pos.y > bp.y + 0.3 and pos.y < bp.y + 2.6:
				atingido = b
				fim = true
				break
		if not fim and pos.y < jogador.global_position.y + 7:
			for c in colisores:
				if float(c["r"]) > 1.2 and Vector2(pos.x - c["x"], pos.z - c["z"]).length() < float(c["r"]) - 0.2:
					fim = true
					break
		if fim:
			_impacto(p, pos, atingido)
			for chave in ["rastro", "fumaca"]:
				var r: CPUParticles3D = p[chave]
				if r:
					var gp := r.global_position
					r.reparent(self)
					r.global_position = gp
					r.emitting = false
					get_tree().create_timer(1.2).timeout.connect(r.queue_free)
			no.queue_free()
			projeteis.remove_at(k)


func _impacto(p: Dictionary, pos: Vector3, atingido: Boneco) -> void:
	var i: int = p["i"]
	var s: Dictionary = DADOS[i]
	var gy := mundo.altura(pos.x, pos.z)
	var chao := Vector3(pos.x, gy, pos.z)
	sprite(s["sprite"], Vector3(pos.x, gy + 1, pos.z) if i == 2 else pos, [1.7, 3.4, 2.6][i], [0.45, 0.55, 0.6][i], [5.0, 0.0, 1.0][i], 0.75, 0.18, [0.75, 1.0, 1.0][i])
	match i:
		0:
			clarao(pos, s["cor"], 6.0)
			choque(pos, s["cor"], 1.4, 0.35, false)
			choque(Vector3(pos.x, gy + 0.08, pos.z), s["cor"], 2.2, 0.5)
			explosao(pos, 45, [s["cor"], s["c2"], Color.WHITE], 5.0, 0.32, 0.6)
			circulo(chao, s["cor"], 1.6, 0.6, 3.0)
		1:
			clarao(pos, Color("ff8a30"), 14.0, 0.5)
			for par in [[Color("ffe08a"), 1.6, 0.28], [Color("ff7a1e"), 2.6, 0.45]]:
				var bola := MeshInstance3D.new()
				bola.mesh = esfera
				var m := StandardMaterial3D.new()
				m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
				m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
				m.blend_mode = BaseMaterial3D.BLEND_MODE_ADD
				m.albedo_color = par[0] * 1.0
				bola.material_override = m
				bola.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
				add_child(bola)
				bola.global_position = pos
				var tam: float = par[1]
				_efeito(bola, par[2], func(k: float, _dt: float):
					bola.scale = Vector3.ONE * (0.2 + tam * pow(k, 0.4))
					m.albedo_color.a = 1.0 - k)
			explosao(pos, 60, [Color("ff7a1e"), Color("ffd25a"), Color("ff4a10")], 8.0, 0.4, 0.9, -9.0, 1.5, 2.0)
			explosao(pos, 14, [Color("7d6d60"), Color("a08a74")], 1.6, 1.0, 1.4, 1.4, 1.0, 0.0, false)
			var q := _plano_textura(tex_queimado, Color.WHITE, 2.6, false)
			q.global_position = Vector3(pos.x, gy + 0.05, pos.z)
			q.rotation.y = randf() * TAU
			var qm := q.material_override as StandardMaterial3D
			_efeito(q, 6.0, func(k: float, _dt: float): qm.albedo_color.a = 1.0 if k < 0.7 else 1.0 - (k - 0.7) / 0.3)
			choque(Vector3(pos.x, gy + 0.1, pos.z), Color("ff7a1e"), 3.2, 0.4)
			camera.tremor = maxf(camera.tremor, 0.35)
			var dj := Vector2(jogador.global_position.x - pos.x, jogador.global_position.z - pos.z).length()
			if dj < 2.4 and absf(jogador.global_position.y - pos.y) < 3:
				dano_proprio.emit(int(14 * (1 - dj / 2.4)) + 4, pos)
		2:
			clarao(pos, s["cor"], 8.0, 0.45)
			choque(Vector3(pos.x, gy + 0.08, pos.z), s["cor"], 2.6, 0.5)
			explosao(pos, 36, [Color.WHITE, Color("bff4ff"), s["cor"]], 4.0, 0.2, 0.9, -1.0, 2.0)
			var grupo := Node3D.new()
			add_child(grupo)
			grupo.global_position = chao
			for jj in 9:
				var e := MeshInstance3D.new()
				e.mesh = espinho
				e.material_override = mat_gelo
				var a := jj / 8.0 * TAU + randf() * 0.4
				var incl := 0.0 if jj == 8 else 0.35 + randf() * 0.45
				var pivo := Node3D.new()
				pivo.rotation = Vector3(cos(a) * incl, a, sin(a) * incl)
				pivo.position = Vector3.ZERO if jj == 8 else Vector3(cos(a) * 0.25, 0, sin(a) * 0.25)
				e.position.y = 0.95
				pivo.add_child(e)
				pivo.set_meta("s", 1.1 if jj == 8 else 0.6 + randf() * 0.6)
				grupo.add_child(pivo)
			_efeito(grupo, 1.7, func(k: float, _dt: float):
				var cresce := k / 0.08 if k < 0.08 else (1.0 - (k - 0.75) / 0.25 if k > 0.75 else 1.0)
				for pv in grupo.get_children():
					pv.scale = Vector3.ONE * maxf(0.001, float(pv.get_meta("s")) * cresce))
			circulo(chao, s["cor"], 2.4, 1.2, 0.5, 0.1)
			explosao(Vector3(pos.x, gy + 0.3, pos.z), 12, [Color("dff6ff")], 1.2, 1.0, 1.2, 0.0, 1.5, 0.0, false)
	if atingido:
		var dano := int(round(float(s["dano"]) * randf_range(0.85, 1.15)))
		var crit := randf() < 0.15
		acertou.emit(atingido, dano * 2 if crit else dano, crit, s)
		atingido.acertar(p["vel"], 5.0 if i == 1 else 3.0)


func _atualizar_escudo(dt: float) -> void:
	if escudo_t <= 0:
		return
	escudo_t -= dt
	var liga := minf(1, (escudo_dur - escudo_t) * 5)
	var desliga := minf(1, escudo_t * 2.5)
	var jp := jogador.global_position
	var m := escudo.material_override as ShaderMaterial
	m.set_shader_parameter("opacidade", liga * desliga)
	escudo.global_position = jp + Vector3(0, 1.05, 0)
	escudo.rotation.y += dt * 0.6
	escudo.scale = Vector3.ONE * (0.6 + 0.4 * liga + (1 - desliga) * 0.3)
	anel_escudo.visible = true
	anel_escudo.global_position = Vector3(jp.x, mundo.altura(jp.x, jp.z) + 0.07, jp.z)
	anel_escudo.rotation.y -= dt * 1.2
	(anel_escudo.material_override as StandardMaterial3D).albedo_color.a = liga * desliga * 0.9
	if escudo_t <= 0:
		escudo.visible = false
		anel_escudo.visible = false
		sprite("escudo", jp + Vector3(0, 1.05, 0), 3.6, 0.6, 2.0, 0.6, 0.15)
		explosao(jp + Vector3(0, 1, 0), 60, [DADOS[3]["cor"], DADOS[3]["c2"]], 5.0, 0.3, 0.7)


## Efeitos de subir de nível e de renascer.
func efeito_nivel(pos: Vector3) -> void:
	sprite("arcano", pos + Vector3(0, 1, 0), 3.4, 0.9, 3.0, 0.8, 0.2)
	circulo(pos, Color("ffd36a"), 3.4, 1.2, 2.0)
	var p := explosao(pos + Vector3(0, 0.1, 0), 70, [Color("ffd36a"), Color("fff6d0")], 5.0, 0.22, 1.0, 0.0, 1.2)
	p.spread = 20.0


func efeito_renascer(pos: Vector3) -> void:
	circulo(pos, Color("8fe9ff"), 3.0, 1.2)
	var p := explosao(pos + Vector3(0, 0.1, 0), 50, [Color("8fe9ff"), Color.WHITE], 4.0, 0.2, 0.9, 0.0, 1.0)
	p.spread = 20.0
