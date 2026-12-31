class_name NightLamp
extends Node3D
## Uma lanterna grande da vila. Acesa, segura os monstros no papel; apagada, espera um traço; rasgada, só volta com o pincel molhado no Azul.
## Quem gasta a `carga` é a defesa (scripts/story): aqui o raio e o brilho apenas a seguem.

signal acendeu
signal apagou
signal quebrou
const RAIO := 4.3
const CENTRO := Vector3(0, 1.62, 0)
var id := ""
var estado := "apagada"
var carga := 0.0
var de_azul := false                          # refeita com o Azul: a luz dela não acaba mais
var alcance := RAIO
var _mi: MeshInstance3D
var _mat: ShaderMaterial
var _chama: NightFlame
var _lume := 0.0
var _t := randf() * 9.0
var _balanca := 0.0
var _d: Dictionary

func _init(d: Dictionary) -> void: id = d.id; _d = d; name = "lampada_" + id

func _ready() -> void:
	var nivel := get_parent() as WorldLevel; position = Vector3(_d.x, nivel.altura(_d.x) if nivel else 0.0, _d.get("z", -2.35)); rotation_degrees.y = _d.get("yaw", 0.0); alcance = _d.get("raio", RAIO)
	_mi = MeshInstance3D.new(); add_child(_mi); _chama = NightFlame.new(0.42, 1.25); add_child(_chama); _chama.position = CENTRO + Vector3(0, -0.02, 0.10); _chama.so_clarao()
	var c := StaticBody3D.new(); c.collision_layer = 1; add_child(c); for s: float in [-1.0, 1.0]: PaintGap._caixa(c, Vector3(s * 0.6, 1.2, 0), Vector3(0.3, 2.4, 0.36))
	_veste(); _sombra(); _chama.forca = 0.0

func _exit_tree() -> void: NightLight.tira(self)

## A peça e o contorno faziam a sombra juntos, duas chamadas por lanterna. O contorno sozinho dá a mesma sombra.
func _sombra() -> void: ShadowKit.peca(_mi); var s: MeshInstance3D = _mi.get_node("SombraLeve"); s.material_override = WorldKit.material().next_pass; s.lod_bias = 1.0

func _veste() -> void:
	_mi.mesh = WorldKit.malha("lampada_rasgada" if estado == "quebrada" else "lampada"); _mat = WorldKit.material().duplicate(); _mat.set_shader_parameter("lume", _lume); _mat.set_shader_parameter("sempre", 1.0); _mi.set_surface_override_material(0, _mat)
	if _mi.has_node("SombraLeve"): (_mi.get_node("SombraLeve") as MeshInstance3D).mesh = _mi.mesh
	if de_azul: _chama.cor(Color("2f7bff"), Color("eafcff"), Color(1.0, 0.66, 0.36))

func perto(p: Vector3) -> bool: return absf(p.x - global_position.x) < 2.2 and absf(p.z - global_position.z) < 4.6 and absf(p.y - global_position.y) < 2.0
func foco() -> Vector3: return to_global(CENTRO)

## Volta de um jogo salvo, ou a cena pede pronta.
func ja(e: String) -> void:
	estado = e; carga = 1.0 if e == "acesa" else 0.0; _lume = carga; _veste()

func _process(dt: float) -> void:
	_t += dt; var quer := (0.62 + 0.38 * carga) if estado == "acesa" else 0.0
	if estado == "acesa" and carga < 0.28 and not de_azul: quer *= 0.80 + 0.20 * sin(_t * 17.0) * sin(_t * 7.3)          # vai acabar: ela treme
	_lume = lerpf(_lume, quer, 1.0 - exp(-dt * (9.0 if quer > _lume else 14.0))); _mat.set_shader_parameter("lume", _lume); _chama.forca = _lume * 1.15
	_balanca = maxf(_balanca - dt * 0.8, 0.0); _mi.rotation.z = 0.05 * _balanca * sin(_t * 11.0)
	var o := global_position + Vector3(0, 1.2, 1.35); NightLight.poe(self, o, alcance * _lume * (1.0 + 0.010 * sin(_t * 2.7)) if _lume > 0.04 else 0.0)

# ---------------------------------------------------------------- o que acontece com ela
## Um círculo em volta do papel, e a chama pega.
func acende(rito: PaintRitual) -> float:
	if estado != "apagada": return 1.0
	var nota := await _pinta(rito, [_circulo(0.52, 1.04)], func(u: float) -> void: _lume = maxf(_lume, 0.35 * u)); _acesa(); return nota

## Com o pincel molhado no Azul: um aro refaz a armação, uma espiral refaz o papel.
func refaz(rito: PaintRitual) -> float:
	if estado != "quebrada": return 1.0
	rito.cores = [Color(0.20, 0.45, 1.0), Color(0.85, 0.96, 1.0)]; var trocou := [false]
	var nota := await _pinta(rito, [_circulo(0.52, 1.04), _espiral(0.46, 2.1)], func(u: float) -> void:
		if u > 0.5 and not trocou[0]: trocou[0] = true; estado = "apagada"; de_azul = true; _veste(); _balanca = 1.0; Sound.toca("junta"); Game.combate.fx.clarao(foco(), 2.6, 0.3, 1.0, 1.3)
		_lume = maxf(_lume, 0.6 * (u * 2.0 - 1.0)))
	rito.cores = []; estado = "apagada"; de_azul = true; _veste(); _acesa(); return nota

func _acesa() -> void:
	estado = "acesa"; carga = 1.0; _balanca = 1.0; var fx := Game.combate.fx; var o := foco(); Sound.toca("lanterna"); fx.clarao(o, 5.2, 0.5, 1.0, 1.4); fx.onda(global_position + Vector3(0, 0.06, 1.2), alcance, Color("ffd58a"), 0.8, 0.12)
	fx.respingo(o, Vector3.UP, 4.2, 20, [Color("ffb52e"), Color("ff8a2b"), Color("fff0b0")] if not de_azul else InkFx.AZUL, 0.08, 0.8); Game.cam.treme(0.18); acendeu.emit()

## O vento, o Olho ou o tempo.
func apaga() -> void:
	if estado != "acesa": return
	estado = "apagada"; carga = 0.0; _balanca = 1.0; Sound.toca("sopro"); Game.combate.fx.respingo(foco(), Vector3.UP, 1.8, 12, [Color("20183a"), Color("3a2a5c")], 0.10, 1.1, -0.4); apagou.emit()

func quebra() -> void:
	if estado == "quebrada": return
	estado = "quebrada"; carga = 0.0; _lume = 0.0; de_azul = false; _balanca = 1.6; _veste(); Sound.toca("quebra_madeira", -3.0, 1.2); Sound.toca("papel"); Game.combate.fx.respingo(foco(), Vector3(0, 0.6, 0.8), 5.0, 26, [Color("fff0c8"), Color("e0b070"), Color("2a1c5c")], 0.13, 1.1); Game.cam.treme(0.35); quebrou.emit()

func _circulo(r: float, voltas: float) -> PackedVector2Array:
	var l := PackedVector2Array(); for i in 41: var a := -PI * 0.5 - TAU * voltas * i / 40.0; l.append(Vector2(cos(a), sin(a)) * r)
	return l
func _espiral(r: float, voltas: float) -> PackedVector2Array:
	var l := PackedVector2Array(); for i in 73: var u := i / 72.0; var a := -PI * 0.5 - TAU * voltas * u; l.append(Vector2(cos(a), sin(a)) * r * (1.0 - 0.86 * u))
	return l

func _pinta(rito: PaintRitual, tracos: Array, leva: Callable) -> float:
	var j := Game.jogador; var o := global_position; var s := -1.0 if j.global_position.x < o.x else 1.0; var plano := Node3D.new(); add_child(plano); plano.position = CENTRO + Vector3(0, 0, 0.52)
	Game.cam.cena(o + Vector3(s * 0.8, 1.75, 6.7), o + Vector3(s * 0.35, 1.45, 0), 0.45, 36.0); var lugar := Vector3(o.x + s * 1.35, 0, clampf(o.z + 1.25, -2.4, 1.6)); lugar.y = Game.nivel.altura(lugar.x)
	if j.global_position.distance_to(lugar) > 0.7: await j.vai_para(lugar, 5.2)
	j.vira(o + Vector3(0, 0.6, 1.0)); var nota := await rito.conduz("", plano, tracos, leva, 0.62); rito.guarda(); plano.queue_free(); Game.cam.volta(0.6); return nota
