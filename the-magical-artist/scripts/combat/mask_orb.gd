class_name MaskOrb
extends InkOrb
## Uma máscara arremessada: gira no ar e volta para o dono quando a arma a acerta.

var _chegou := false

static func joga(de: Vector3, para: Vector3, dano_: float, vel_: float, dono_: InkEnemy, k := 3) -> MaskOrb:
	var o := MaskOrb.new(); o.set_meta("cara", k); Game.combate.add_child(o); o.global_position = de; o.vel = (para - de).normalized() * vel_; o.dano = dano_; o.autor = dono_; Game.combate.orbes.append(o); return o

func _ready() -> void:
	super._ready(); var k: int = get_meta("cara", 3); _no.mesh = FestivalBody.malha_da_mascara(k); _no.material_override = FestivalBody.material_da_mascara(k); _luz.scale = Vector3.ONE * 1.9
func _cor() -> void:
	_luz.material_override.set_shader_parameter("cor", Color(0.75, 0.25, 1.0) if hostil else Color(0.3, 0.65, 1.0)); _luz.material_override.set_shader_parameter("forca", 0.6); _fita.estilo("sombra" if hostil else "luz")
func _process(dt: float) -> void:
	if not hostil and not _chegou and is_instance_valid(autor) and autor.vivo() and autor.centro().distance_to(global_position) < 1.25: _chegou = true; autor.call("devolvida")
	super._process(dt); _no.scale = Vector3.ONE * 1.35; _no.rotation = Vector3(0.3 * sin(_t * 6.0), 0.5 * sin(_t * 5.0), _t * 9.0)
