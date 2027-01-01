class_name IceShard
extends InkOrb
## Uma lasca de gelo do Escultor. Voa reta; um golpe a devolve. No instante parado, o golpe só a vira: ela parte quando o tempo volta.

var giro := 0.0
func _ready() -> void:
	super(); var c := CylinderMesh.new(); c.top_radius = 0.0; c.bottom_radius = 0.17; c.height = 1.05; c.radial_segments = 6; c.rings = 1; _no.mesh = c; _no.material_override = Workshop.gelo(); _luz.scale = Vector3.ONE * 1.1; _aponta()
func _cor() -> void: _luz.material_override.set_shader_parameter("cor", Color(0.45, 0.80, 1.0) if hostil else Color(0.25, 0.45, 1.0)); _luz.material_override.set_shader_parameter("forca", 0.45 if hostil else 1.1); _fita.estilo("luz")
func _aponta() -> void: _no.rotation = Vector3(0, 0, atan2(vel.y, vel.x) - PI / 2)
func rebate(de: Vector3) -> void:
	if not hostil: return
	super(de); dano = float(autor.ficha.dano) * 4.0 * float(Game.missoes.roteiro.get("forca", {}).get("vida", 1.0)) * 0.4 if is_instance_valid(autor) else 40.0; var a := _no.rotation.z; var b := atan2(vel.y, vel.x) - PI / 2; create_tween().tween_method(func(u: float) -> void: _no.rotation.z = lerp_angle(a, b, u), 0.0, 1.0, 0.15); if StillTime.agora: Game.hud.palavras.diz("virou!", global_position + Vector3(0, 0.6, 0), Color("9fd4ff"), 46)
func _process(dt: float) -> void: super(dt); _no.scale = Vector3.ONE
func _fim() -> void: Sound.toca("quebra_vaso", -12.0, 1.7); Game.combate.fx.respingo(global_position, -vel.normalized(), 3.4, 10, [Color("eaf7ff"), Color("9fd4f4")], 0.11, 0.5); Game.combate.orbes.erase(self); queue_free()

static func lanca(de: Vector3, para: Vector3, dano_: float, v: float, dono: InkEnemy) -> IceShard:
	var o := IceShard.new(); o.vel = (para - de).normalized() * v; o.dano = dano_; o.autor = dono; Game.combate.add_child(o); o.global_position = de; Game.combate.orbes.append(o); return o
