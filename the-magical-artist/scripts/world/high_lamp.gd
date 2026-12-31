class_name HighLamp
extends NightLamp
## Lampião pendurado no alto (o porão do navio, capítulo 14): ninguém alcança com o pincel. Uma flecha acende, e a luz cai no chão embaixo dele.
## Na fase: {id, x, z, alto: metros acima do chão, raio, flecha: true}. É uma lampada como as outras (poe, ja, acende por cena com acende_ja).

const GRUPO := "alvo_de_flecha"

func _init(d: Dictionary) -> void: super(d)

func _ready() -> void:
	var nivel := get_parent() as WorldLevel; var alto: float = _d.get("alto", 3.6); position = Vector3(_d.x, (nivel.altura(_d.x) if nivel else 0.0) + alto, _d.get("z", -1.1)); alcance = _d.get("raio", 4.6)
	_mi = MeshInstance3D.new(); add_child(_mi); _chama = NightFlame.new(0.46, 1.3); add_child(_chama); _chama.position = Vector3(0, -0.02, 0.1); _chama.so_clarao(); _veste(); _mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; _chama.forca = 0.0; set_meta("raio", 0.75); add_to_group(GRUPO)
	_escuta()
func _escuta() -> void:
	while Game.combate == null:
		await get_tree().process_frame
		if not is_inside_tree(): return
	Game.combate.flechou.connect(_flechou)
func _flechou(_onde: Vector3, em: Node) -> void: if em == self and estado == "apagada": acende_ja()

func _veste() -> void: _mi.mesh = WorldKit.malha("nv_lampiao"); _mat = WorldKit.material().duplicate(); _mat.set_shader_parameter("lume", _lume); _mat.set_shader_parameter("sempre", 1.0); _mi.set_surface_override_material(0, _mat); _chama.cor(Color("2f7bff"), Color("eafcff"), Color(1.0, 0.66, 0.36))
func perto(_p: Vector3) -> bool: return false
func foco() -> Vector3: return global_position
func acende_ja() -> void: _acesa()

func _process(dt: float) -> void:
	_t += dt; _lume = lerpf(_lume, 1.0 if estado == "acesa" else 0.0, 1.0 - exp(-dt * 7.0)); _mat.set_shader_parameter("lume", _lume); _chama.forca = _lume * 1.15; _balanca = maxf(_balanca - dt * 0.35, 0.0); _mi.rotation.z = 0.16 * _balanca * sin(_t * 3.4)
	var o := Vector3(global_position.x, global_position.y - float(_d.get("alto", 3.6)) + 1.3, 0.3); NightLight.poe(self, o, alcance * _lume * (1.0 + 0.010 * sin(_t * 2.7)) if _lume > 0.04 else 0.0)

func _acesa() -> void:
	estado = "acesa"; carga = 1.0; _balanca = 1.0; var fx := Game.combate.fx; Sound.toca("lanterna"); fx.clarao(foco(), 4.6, 0.5, 1.0, 1.4); fx.onda(Vector3(global_position.x, Game.nivel.altura(global_position.x) + 0.06, 0.4), alcance, Color("ffd58a"), 0.8, 0.12); fx.respingo(foco(), Vector3.DOWN, 2.4, 14, [Color("ffb52e"), Color("ff8a2b"), Color("fff0b0")], 0.08, 0.9); acendeu.emit()
func quebra() -> void: apaga()
