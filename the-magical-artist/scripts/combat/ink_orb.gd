class_name InkOrb
extends Node3D
## Orbe de tinta da sombra. A arma girando devolve o orbe para quem atirou.

var vel := Vector3.ZERO
var dano := 8.0
var hostil := true
var autor: InkEnemy
var ao_acertar := Callable()                    # o que mais acontece se pegar em cheio (o veneno que borra o livro)
var _t := 0.0
var _no := MeshInstance3D.new()
var _luz := MeshInstance3D.new()
var _fita := InkTrail.new()

func _ready() -> void:
	var s := SphereMesh.new(); s.radius = 0.19; s.height = 0.38; s.radial_segments = 16; s.rings = 8; _no.mesh = s
	var m := InkMaterials.vivo(null, 2.0); m.set_shader_parameter("usa_tex", 0.0); _no.material_override = m; _no.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; add_child(_no)
	_luz.mesh = QuadMesh.new(); _luz.material_override = WorldLevel.shader("clarao"); _luz.scale = Vector3.ONE * 1.5; _luz.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; add_child(_luz)
	_fita.vida = 0.28; add_child(_fita); _cor()

func _cor() -> void:
	var m := _no.material_override as ShaderMaterial; m.set_shader_parameter("borda", Color("b43cff") if hostil else Color("3f8cff")); m.set_shader_parameter("plano", Color("5a1a8a") if hostil else Color("1a3fae"))
	_luz.material_override.set_shader_parameter("cor", Color(0.75, 0.25, 1.0) if hostil else Color(0.3, 0.65, 1.0)); _luz.material_override.set_shader_parameter("forca", 0.75); _fita.estilo("sombra" if hostil else "luz")

func rebate(de: Vector3) -> void:
	if not hostil: return
	hostil = false; _t = 0.0; _cor(); var a: InkEnemy = autor if is_instance_valid(autor) and autor.vivo() else Game.combate.alvo_de(global_position, Game.jogador.lado, 14.0)
	var d := (a.centro() - global_position) if a else Vector3(global_position.x - de.x, 0.3, 0); vel = d.normalized() * 15.0; dano = 26.0; Sound.toca("aparada", -3.0); Game.combate.fx.clarao(global_position, 2.0, 0.22, 1.3, 1.5); Game.congela(0.05)

func _process(dt: float) -> void:
	_t += dt; global_position += vel * dt; _fita.ponto(global_position, 0.26, 1.0); _no.scale = Vector3.ONE * (1.0 + 0.08 * sin(_t * 30.0)); var chao := Game.nivel.altura(global_position.x) + 0.1
	if hostil:
		var r := Game.combate.golpe_em(global_position, 0.22, dano, global_position - vel)
		if r != "longe":
			if r not in ["defendeu", "aparou", "portao"] and ao_acertar.is_valid(): ao_acertar.call()
			_fim(); return
	else:
		var e := Game.combate.perto_de(global_position, 0.3)
		if e: Game.combate.acerta(e, dano, 5.0, global_position, global_position - vel, false, "devolvido"); _fim(); return
	if _t > 4.0 or global_position.y < chao: _fim()

func _fim() -> void:
	Game.combate.fx.respingo(global_position, -vel, 3.5, 14, InkFx.SOMBRA if hostil else InkFx.AZUL, 0.12, 0.45); Game.combate.orbes.erase(self); queue_free()
