class_name LanternSummon
extends SummonAI
## A luz que anda com ele. Flutua ao lado, prende no papel quem chega perto e, a cada pulso, fere os que estão dentro. Quando ele guia a arma, ela vai na frente.

const RAIO := 4.6
var _no: MeshInstance3D
var _chama: NightFlame
var _papel: MeshInstance3D
var _luz_papel: ShaderMaterial
var _pulso := 0.8
var _lume := 0.0
var _balanco := 0.0
var _fita := InkTrail.new()

func _corpo() -> void:
	rotation = Vector3.ZERO; global_position += Vector3(0, 1.7, 0); _no = MeshInstance3D.new(); _no.mesh = WorldKit.malha("lanterna_mao"); _no.scale = Vector3.ONE * ficha.escala; _no.extra_cull_margin = 2.0; _no.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; add_child(_no)
	var mt := InkMaterials.vivo(load("res://assets/environments/veios.png"), 2.2, Color("3f86ff")); mt.set_shader_parameter("energia", 1.3); mt.set_shader_parameter("solto", 0.03); _no.set_surface_override_material(0, mt); mats.append(mt); cores(InkEnemy.AMIGO)
	_chama = NightFlame.new(0.34 * ficha.escala, 1.0); add_child(_chama); _chama.forca = 0.0
	_papel = MeshInstance3D.new(); _papel.mesh = WorldKit.malha("lanterna_papel"); _luz_papel = WorldKit.material().duplicate(); _luz_papel.next_pass = null; _luz_papel.set_shader_parameter("sempre", 1.0); _luz_papel.set_shader_parameter("lume", 0.0); _papel.set_surface_override_material(0, _luz_papel); _papel.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; _papel.scale = Vector3.ONE * 0.01; _no.add_child(_papel)
	_fita.estilo("luz"); _fita.vida = 0.4; add_child(_fita)

func centro() -> Vector3: return global_position
func _exit_tree() -> void: NightLight.tira(self)

func some() -> void:
	super(); NightLight.tira(self); var tw := create_tween(); tw.tween_property(_chama, "forca", 0.0, 0.25); tw.parallel().tween_property(_papel, "scale", Vector3.ONE * 0.01, 0.3)

func _age(dt: float) -> void:
	var j := Game.jogador; var a := Game.combate.alvo_de(j.global_position, j.lado, 7.0) if ordem == "comigo" else alvo(); var de := global_position; var guia := Input.is_action_pressed("atacar") and not Game.cena and ordem == "comigo"
	var c := casa(); c.y = Game.nivel.altura(c.x); var vai := c + Vector3(j.lado * (2.9 if guia else 0.85) if ordem == "comigo" else 0.0, 1.95 + 0.10 * sin(t * 2.0), 0.45); if a and not guia: vai = vai.lerp(a.global_position + Vector3(0, 1.9, 0.4), 0.35 if ordem != "caca" else 1.0)
	global_position = global_position.lerp(vai, 1.0 - exp(-dt * 4.2)); var v := (global_position - de) / maxf(dt, 0.001); _balanco = lerpf(_balanco, clampf(-v.x * 0.10, -0.5, 0.5), 1.0 - exp(-dt * 6.0)); _no.rotation = Vector3(0, t * 0.7, 0); rotation.z = _balanco
	var acaba := smoothstep(0.0, 1.6, resta); _lume = lerpf(_lume, 1.0, 1.0 - exp(-dt * 4.0)); var tr := 1.0 if acaba > 0.99 else 0.8 + 0.2 * sin(t * 19.0); _chama.forca = _lume * (0.45 + 0.55 * acaba) * tr; _papel.scale = Vector3.ONE * clampf(_lume * 1.1, 0.01, 1.0); _luz_papel.set_shader_parameter("lume", _chama.forca); NightLight.poe(self, global_position + Vector3(0, -0.55, 0), RAIO * _lume * (0.6 + 0.4 * acaba)); if v.length() > 2.5: _fita.ponto(global_position + Vector3(0, -0.3, 0), 0.10, 0.8)
	_pulso -= dt
	if _pulso <= 0.0:
		_pulso = 1.5; var n := 0
		for e: InkEnemy in Game.combate.inimigos.duplicate():
			if e.vivo() and e.alvejavel and absf(e.centro().x - global_position.x) < RAIO * 0.8 + e.raio: Game.combate.acerta(e, ficha.dano, 0.7, e.centro(), global_position, true, pagina); var re: WeakRef = weakref(e); var aqui := global_position; Game.combate.fx.flui(aqui, func() -> Vector3: var q: InkEnemy = re.get_ref(); return q.centro() if q else aqui, 2, 0.3, "luz", 0.06, 0.3); n += 1
		if n > 0: Game.combate.fx.onda(Vector3(global_position.x, Game.nivel.altura(global_position.x) + 0.06, 0.3), RAIO * 0.8, Color("ffd58a"), 0.6, 0.08); Sound.toca("fio", -8.0, 1.2)
