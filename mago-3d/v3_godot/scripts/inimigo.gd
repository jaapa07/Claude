class_name Inimigo
extends Node3D
## Criatura do Véu. Cada uma tem um elemento: a magia que vence esse elemento causa o dobro de dano,
## a do mesmo elemento causa metade (roda: Água › Fogo › Ar › Terra › Água).
## Comportamento: vaga perto do acampamento, persegue o mago ao vê-lo, ataca à distância ou corpo a corpo,
## e volta para casa (curando-se) se for longe demais. O Guardião troca de elemento de tempos em tempos.
## O corpo é montado com formas simples e efeitos (sem modelo 3D próprio ainda).

signal morreu(i: Inimigo)

var gerente: Inimigos
var tipo := ""
var d: Dictionary = {}
var el := ""
var hp := 1.0
var hp_max := 1.0
var raio_alvo := 0.8
var altura_alvo := 1.2
var meia_altura := 1.0
var miravel := true
var casa := Vector3.ZERO
var estado := "vagando"
var destino := Vector3.ZERO
var cd_ataque := 1.5
var preparo := 0.0
var empurrao := Vector3.ZERO
var morto := false
var visto := false
var corpo: Node3D
var aura: ShaderMaterial
var mats_corpo: Array[BaseMaterial3D] = []
var cores_base: Array[Color] = []
var barra: MeshInstance3D
var barra_fundo: MeshInstance3D
var nome: Label3D
var luz: OmniLight3D
var particulas: Array[CPUParticles3D] = []
var orbes: Array[Node3D] = []
var _t := 0.0
var _flash := 0.0
var _troca := 8.0
var _anel_slam: MeshInstance3D


func iniciar(g: Inimigos, t: String, pos: Vector3) -> void:
	gerente = g
	tipo = t
	d = Inimigos.TIPOS[t]
	el = d["el"] if d["el"] != "ciclo" else "fogo"
	hp_max = float(d["hp"])
	hp = hp_max
	var esc: float = d.get("escala", 1.0)
	raio_alvo = 0.8 * esc
	altura_alvo = float(d["voo"]) + 0.3 * esc
	meia_altura = 1.0 * esc
	casa = pos
	destino = pos
	_t = randf() * 10.0
	_montar()
	global_position = pos


# ------------------------------------------------------------ corpo
func _mat(cor: Color, emissao := 0.0, transparente := false) -> StandardMaterial3D:
	var m := StandardMaterial3D.new()
	m.albedo_color = cor
	m.roughness = 0.6
	if emissao > 0:
		m.emission_enabled = true
		m.emission = cor
		m.emission_energy_multiplier = emissao
	if transparente:
		m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	mats_corpo.append(m)
	cores_base.append(cor)
	return m


func _peca(mesh: Mesh, mat: Material, pos: Vector3, esc := Vector3.ONE) -> MeshInstance3D:
	var mi := MeshInstance3D.new()
	mi.mesh = mesh
	mi.material_override = mat
	mi.position = pos
	mi.scale = esc
	corpo.add_child(mi)
	return mi


func _esfera(r: float, seg := 12) -> SphereMesh:
	var s := SphereMesh.new()
	s.radius = r
	s.height = r * 2
	s.radial_segments = seg
	s.rings = maxi(3, seg / 2)
	return s


func _caixa(t: Vector3) -> BoxMesh:
	var b := BoxMesh.new()
	b.size = t
	return b


func _brilho(sprite: String, tint: Color, tam: float, y: float) -> ShaderMaterial:
	var mi := MeshInstance3D.new()
	mi.mesh = gerente.magias.quad
	var m := ShaderMaterial.new()
	m.shader = Magias.SPRITE
	m.set_shader_parameter("textura", gerente.magias.tex[sprite])
	m.set_shader_parameter("tint", tint)
	m.set_shader_parameter("opacidade", 0.85)
	mi.material_override = m
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	mi.scale = Vector3.ONE * tam
	mi.position.y = y
	corpo.add_child(mi)
	return m


func _fluxo(cores: Array, tam: float, vida: float, qtd: int, y: float, sobe: float, raio: float, aditivo := true) -> CPUParticles3D:
	var p := gerente.magias._particulas(qtd, cores, tam, vida, aditivo)
	p.emission_shape = CPUParticles3D.EMISSION_SHAPE_SPHERE
	p.emission_sphere_radius = raio
	p.direction = Vector3.UP
	p.spread = 25
	p.initial_velocity_min = sobe * 0.5
	p.initial_velocity_max = sobe
	p.gravity = Vector3.ZERO
	p.position.y = y
	p.emitting = true
	corpo.add_child(p)
	particulas.append(p)
	return p


func _olhos(y: float, z: float, sep: float, tam: float, cor := Color.WHITE) -> void:
	var m := _mat(cor, 2.5)
	for lado in [-1.0, 1.0]:
		_peca(_esfera(tam, 8), m, Vector3(sep * lado, y, z))


func _montar() -> void:
	corpo = Node3D.new()
	add_child(corpo)
	var cor: Color = d["cor"]
	var v: float = d["voo"]
	match tipo:
		"fagulha":
			_peca(_esfera(0.34), _mat(Color("ffb050"), 3.0), Vector3(0, v, 0))
			aura = _brilho("fogo", Color(1, 0.8, 0.7), 1.5, v)
			_fluxo([Color("ff7a1e"), Color("ff3a6a"), Color("ffd25a")], 0.35, 0.7, 26, v, 2.0, 0.25)
			_olhos(v + 0.05, -0.3, 0.12, 0.07, Color("2a0a00"))
		"ondina":
			var gota := _peca(_esfera(0.5, 16), _mat(Color(0.25, 0.55, 0.95, 0.75), 0.8, true), Vector3(0, v, 0), Vector3(1, 1.35, 1))
			gota.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
			aura = _brilho("gelo", Color(0.5, 0.75, 1.0), 1.6, v)
			_fluxo([Color("3aa8ff"), Color("c8ecff")], 0.14, 0.9, 18, v - 0.4, 0.3, 0.4)
			_olhos(v + 0.2, -0.42, 0.16, 0.08)
		"golem":
			var pedra := _mat(Color("7a6650"))
			var musgo := _mat(Color("4f7a3a"))
			_peca(_caixa(Vector3(1.1, 1.0, 0.8)), pedra, Vector3(0, 1.0, 0))
			_peca(_caixa(Vector3(0.7, 0.55, 0.6)), pedra, Vector3(0, 1.8, -0.05))
			_peca(_caixa(Vector3(1.15, 0.18, 0.85)), musgo, Vector3(0, 1.55, 0))
			for lado in [-1.0, 1.0]:
				_peca(_caixa(Vector3(0.38, 0.95, 0.42)), pedra, Vector3(0.78 * lado, 0.95, 0))
				_peca(_caixa(Vector3(0.36, 0.5, 0.4)), pedra, Vector3(0.3 * lado, 0.25, 0))
			_olhos(1.85, -0.36, 0.15, 0.07, Color("ffb050"))
			aura = _brilho("arcano", Color(1.0, 0.65, 0.3), 1.0, 1.2)
			aura.set_shader_parameter("opacidade", 0.25)
		"silfo":
			var anel := TorusMesh.new()
			anel.inner_radius = 0.42
			anel.outer_radius = 0.5
			anel.rings = 24
			anel.ring_segments = 6
			var m := _mat(Color("bff7e0"), 2.0)
			for k in 2:
				var a := _peca(anel, m, Vector3(0, v, 0))
				a.rotation = Vector3(0.6 + k * 1.2, k * 0.8, 0)
				orbes.append(a)
			_peca(_esfera(0.18), _mat(Color("eafff4"), 3.0), Vector3(0, v, 0))
			aura = _brilho("arcano", Color(0.55, 1.0, 0.75), 1.4, v)
			_fluxo([Color("7ff0bc"), Color.WHITE], 0.12, 0.6, 30, v, 1.2, 0.5)
		"guardiao":
			var cristal := _esfera(1.0, 6)
			_peca(cristal, _mat(Color("2a1a40"), 0.6), Vector3(0, v, 0), Vector3(1.0, 1.5, 1.0))
			_peca(_esfera(0.45, 8), _mat(Color("b9a0ff"), 3.0), Vector3(0, v, -0.6))
			aura = _brilho("arcano", Color(0.85, 0.7, 1.0), 4.5, v)
			_fluxo([Color("b9a0ff"), Color("2a1a40")], 0.6, 1.4, 30, v, 1.0, 1.0)
			for k in 4:
				var o := Node3D.new()
				corpo.add_child(o)
				var e: String = Magias.ORDEM_ELEMENTOS[k]
				var mi := MeshInstance3D.new()
				mi.mesh = _esfera(0.32)
				mi.material_override = _mat(Magias.ELEMENTOS[e]["cor"], 2.5)
				o.add_child(mi)
				orbes.append(o)
			_anel_slam = gerente.magias._plano_textura(gerente.magias.tex_circulo, Color("ff5a5a"), 7.0, true)
			_anel_slam.visible = false
	luz = OmniLight3D.new()
	luz.light_color = cor
	luz.light_energy = 1.2 if tipo != "guardiao" else 3.0
	luz.omni_range = 4.0 * float(d.get("escala", 1.0))
	luz.position.y = v
	corpo.add_child(luz)
	corpo.scale = Vector3.ONE * float(d.get("escala", 1.0))
	# barra de vida e nome (aparecem quando o mago se aproxima)
	var q := QuadMesh.new()
	q.size = Vector2(1.2, 0.12)
	barra_fundo = MeshInstance3D.new()
	barra_fundo.mesh = q
	barra_fundo.material_override = _mat_barra(Color(0.05, 0.05, 0.1, 0.8), 0)
	barra = MeshInstance3D.new()
	barra.mesh = q
	barra.material_override = _mat_barra(Color("e2392e"), 1)
	var topo: float = (v + 0.9) * float(d.get("escala", 1.0)) + 0.3
	for b in [barra_fundo, barra]:
		b.position.y = topo
		b.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		b.visible = false
		add_child(b)
	nome = Label3D.new()
	nome.font = load("res://assets/fontes/Nunito.ttf")
	nome.font_size = 40
	nome.outline_size = 10
	nome.pixel_size = 0.006
	nome.billboard = BaseMaterial3D.BILLBOARD_ENABLED
	nome.no_depth_test = true
	nome.position.y = topo + 0.28
	nome.visible = false
	add_child(nome)
	_atualizar_nome()


func _mat_barra(cor: Color, prioridade: int) -> StandardMaterial3D:
	var m := StandardMaterial3D.new()
	m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	m.billboard_mode = BaseMaterial3D.BILLBOARD_ENABLED
	m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	m.no_depth_test = true
	m.albedo_color = cor
	m.render_priority = prioridade
	return m


func _atualizar_nome() -> void:
	var e: Dictionary = Magias.ELEMENTOS[el]
	nome.text = "%s · %s" % [d["nome"], e["elemento"]]
	nome.modulate = (e["cor"] as Color).lightened(0.35)
	if aura and tipo == "guardiao":
		aura.set_shader_parameter("tint", (e["cor"] as Color).lightened(0.2))
		luz.light_color = e["cor"]


# ------------------------------------------------------------ dano
## Recebe uma magia. Devolve {"dano": dano final, "mult": multiplicador elemental}.
func ferir(dano: int, els: Array, dir: Vector3, forca: float) -> Dictionary:
	if morto:
		return {"dano": 0, "mult": 1.0}
	var mult := Inimigos.multiplicador(els, el)
	var final := maxi(1, int(round(dano * mult)))
	hp -= final
	_flash = 1.0
	visto = true
	if estado != "cacando":
		estado = "cacando"
	var h := Vector3(dir.x, 0, dir.z)
	if h.length() > 0.01 and tipo != "guardiao":
		empurrao += h.normalized() * forca * (0.6 if tipo == "golem" else 1.0)
	if hp <= 0:
		_morrer()
	return {"dano": final, "mult": mult}


func _morrer() -> void:
	morto = true
	miravel = false
	var m := gerente.magias
	var c := global_position + Vector3(0, float(d["voo"]) * float(d.get("escala", 1.0)), 0)
	var cor: Color = d["cor"]
	m.explosao(c, 50 if tipo != "guardiao" else 160, [cor, cor.lightened(0.5), Color.WHITE], 6.0, 0.3, 0.9, -3.0, 1.5)
	m.explosao(c, 12, [Color("3a2c4a"), Color("5a4a6a")], 2.0, 1.0, 1.4, 1.0, 1.2, 0.0, false)
	m.clarao(c, cor, 10.0 if tipo != "guardiao" else 30.0, 0.6)
	m.circulo(global_position, cor, 3.0 * float(d.get("escala", 1.0)), 0.9)
	for b in [barra, barra_fundo, nome]:
		b.visible = false
	for p in particulas:
		p.emitting = false
	if _anel_slam:
		_anel_slam.queue_free()
	var tw := create_tween()
	tw.tween_property(corpo, "scale", Vector3.ONE * 0.01, 0.35).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_IN)
	tw.tween_callback(queue_free)
	morreu.emit(self)


# ------------------------------------------------------------ comportamento
func _mover(alvo: Vector3, vel: float, dt: float) -> void:
	var dx := Vector3(alvo.x - global_position.x, 0, alvo.z - global_position.z)
	if dx.length() > 0.05:
		var passo := dx.normalized() * minf(vel * dt, dx.length())
		global_position += passo
		corpo.rotation.y = lerp_angle(corpo.rotation.y, atan2(-dx.x, -dx.z), 1.0 - exp(-8.0 * dt))


func _colisoes() -> void:
	var p := global_position
	for c in gerente.colisores_grandes:
		var v := Vector2(p.x - c.x, p.z - c.y)
		var r: float = c.z + raio_alvo * 0.8
		if v.length_squared() < r * r and v.length() > 0.001:
			v = v.normalized() * r
			global_position.x = c.x + v.x
			global_position.z = c.y + v.y


func _process(dt: float) -> void:
	if morto or gerente == null or not gerente.ativo:
		return
	_t += dt
	var j := gerente.jogador
	var jp := j.global_position
	var dist := Vector2(jp.x - global_position.x, jp.z - global_position.z).length()
	var vel: float = d["vel"]
	var alcance: float = d["alcance"]
	var aggro: float = d.get("aggro", 14.0)
	cd_ataque -= dt
	match estado:
		"vagando":
			if Vector2(destino.x - global_position.x, destino.z - global_position.z).length() < 0.5 or randf() < dt * 0.15:
				var a := randf() * TAU
				destino = casa + Vector3(cos(a), 0, sin(a)) * randf_range(1.0, 6.0)
			_mover(destino, vel * 0.35, dt)
			if dist < aggro and j.morto == 0:
				estado = "cacando"
				visto = true
		"cacando":
			if j.morto > 0 or casa.distance_to(global_position) > float(d.get("coleira", 30.0)):
				estado = "voltando"
			elif preparo > 0:
				preparo -= dt
				if preparo <= 0:
					_golpe(dist)
			elif dist > alcance * 0.85:
				_mover(jp, vel, dt)
			elif cd_ataque <= 0:
				_atacar(dist)
			else:
				# gira em volta do mago enquanto recarrega (criaturas que flutuam)
				if d["voo"] > 0.5:
					var lado := Vector3(jp.z - global_position.z, 0, -(jp.x - global_position.x)).normalized()
					_mover(global_position + lado * 2.0, vel * 0.4, dt)
		"voltando":
			_mover(casa, vel * 1.2, dt)
			hp = minf(hp_max, hp + hp_max * 0.25 * dt)
			if casa.distance_to(global_position) < 1.0:
				estado = "vagando"
	if tipo == "guardiao":
		_troca -= dt
		if _troca <= 0:
			_troca = 8.0
			var i := (Magias.ORDEM_ELEMENTOS.find(el) + 1) % 4
			el = Magias.ORDEM_ELEMENTOS[i]
			_atualizar_nome()
			gerente.magias.explosao(global_position + Vector3(0, 3, 0), 60, [Magias.ELEMENTOS[el]["cor"], Color.WHITE], 6.0, 0.4, 0.8)
			gerente.troca_guardiao.emit(el)
	# empurrão das magias
	if empurrao.length() > 0.01:
		global_position += empurrao * dt
		empurrao = empurrao.lerp(Vector3.ZERO, 1.0 - exp(-5.0 * dt))
	_colisoes()
	var chao := gerente.magias.chao(global_position.x, global_position.z)
	global_position.y = chao + (sin(_t * 2.2) * 0.15 if d["voo"] > 0.5 else 0.0)
	_animar(dt, dist)


func _animar(dt: float, dist: float) -> void:
	match tipo:
		"golem":
			corpo.position.y = absf(sin(_t * 5.0)) * 0.08
		"silfo":
			for k in orbes.size():
				orbes[k].rotate_object_local(Vector3.UP, dt * (6.0 + k * 3.0))
		"guardiao":
			for k in orbes.size():
				var a := _t * 1.4 + k * TAU / 4.0
				orbes[k].position = Vector3(cos(a) * 1.8, float(d["voo"]) + sin(_t * 2.0 + k) * 0.4, sin(a) * 1.8)
	if aura:
		aura.set_shader_parameter("giro", _t * 1.5)
	# piscar ao levar dano e ao preparar golpe
	_flash = maxf(0.0, _flash - dt * 4.0)
	var aviso := (0.5 + 0.5 * sin(_t * 30.0)) if preparo > 0 else 0.0
	for k in mats_corpo.size():
		mats_corpo[k].albedo_color = cores_base[k].lerp(Color.WHITE, maxf(_flash, aviso * 0.6))
	var perto := dist < 22.0 and visto
	barra.visible = perto
	barra_fundo.visible = perto
	nome.visible = perto
	barra.scale.x = maxf(0.001, hp / hp_max)


func _atacar(dist: float) -> void:
	cd_ataque = float(d["recarga"])
	if d.get("distancia", false) and dist > 2.5:
		gerente.disparar(self)
	else:
		preparo = 0.5 if tipo != "guardiao" else 1.0
		if _anel_slam:
			_anel_slam.visible = true
			_anel_slam.global_position = global_position + Vector3(0, 0.1, 0)


func _golpe(dist: float) -> void:
	var m := gerente.magias
	var cor: Color = d["cor"]
	if tipo == "guardiao":
		_anel_slam.visible = false
		m.choque(global_position + Vector3(0, 0.15, 0), Magias.ELEMENTOS[el]["cor"], 7.0, 0.5)
		m.explosao(global_position + Vector3(0, 0.5, 0), 70, [Magias.ELEMENTOS[el]["cor"], Color.WHITE], 9.0, 0.35, 0.8, -6.0, 1.2)
		gerente.magias.camera.tremor = maxf(gerente.magias.camera.tremor, 0.5)
		if dist < 4.2:
			gerente.ferir_jogador(int(d["dano"]) + 6, global_position)
		return
	m.choque(global_position + Vector3(0, 0.6, 0), cor, 2.2, 0.3, false)
	m.explosao(global_position + Vector3(0, 0.8, 0), 18, [cor, Color.WHITE], 4.0, 0.2, 0.4)
	if dist < float(d["alcance"]) + 0.8:
		gerente.ferir_jogador(int(d["dano"]), global_position)
