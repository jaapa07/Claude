class_name Bonfire
extends NightLamp
## A fogueira do reino do gelo (capítulo 19): um anel de pedras e lenha, e o fogo nasce de um traço do Sakray. É uma lampada como as outras (poe, ja, acende, o passo "lampada"), e também o único calor que há: scripts/world/cold.gd.
## Na fase: {id, fogo: true, x, z, raio, grande, torre}. "torre": ao acender, a luz do farol acende junto.

signal roubada
const CALOR := 4.6                              # metros em que o frio vai embora
const PE := Vector3(0, 0.34, 0)
var cinza := 0.0                                # 1 = alguém levou a cor: ainda esquenta, mas é um fogo sem laranja
var falso := false                              # {"falso": true}: arde, mas não esquenta (o nono disfarce do capítulo 20)
var _tam := 1.0
var _chao: MeshInstance3D
var _alta: NightFlame
var _linguas: Array[NightFlame] = []            # duas chamas menores ao lado da grande
static var _clarao: GradientTexture2D

func _init(d: Dictionary) -> void: super(d)

func _ready() -> void:
	var nivel := get_parent() as WorldLevel; position = Vector3(_d.x, nivel.altura(_d.x) if nivel else 0.0, _d.get("z", -2.2)); alcance = _d.get("raio", CALOR); _tam = _d.get("grande", 1.0); falso = _d.get("falso", false)
	_mi = MeshInstance3D.new(); add_child(_mi); _mi.scale = Vector3.ONE * _tam; _chama = NightFlame.new(1.55 * _tam, 0.58); add_child(_chama); _chama.position = PE + Vector3(0, 0.56 * _tam, 0.14)
	for q: Array in [[-0.24, 0.92, 0.20], [0.25, 0.78, 0.24]]: var f := NightFlame.new(float(q[1]) * _tam, 0.0); f._halo.visible = false; f._halo.scale = Vector3.ONE * 0.001; add_child(f); f.position = PE + Vector3(float(q[0]) * _tam, 0.34 * float(q[1]) * _tam, float(q[2])); _linguas.append(f)
	var c := StaticBody3D.new(); c.collision_layer = 1; add_child(c); PaintGap._caixa(c, Vector3(0, 0.5, -0.1), Vector3(0.9, 1.0, 0.7) * _tam)
	_chao = MeshInstance3D.new(); var q := QuadMesh.new(); q.size = Vector2(1.5, 1.0) * alcance; _chao.mesh = q; _chao.rotation.x = -PI / 2; _chao.position = Vector3(0, 0.05, 0.9); _chao.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; _chao.material_override = _luz_no_chao(); add_child(_chao)
	if _d.get("torre", false) and nivel and nivel.marcos.has("farol_torre"): _alta = NightFlame.new(1.5, 1.6); nivel.add_child.call_deferred(_alta); _alta.position = nivel.marcos.farol_torre + Vector3(0, 7.5, 0.2)
	_veste(); _apaga_ja()

static func _luz_no_chao() -> StandardMaterial3D:
	if _clarao == null: _clarao = GradientTexture2D.new(); _clarao.width = 128; _clarao.height = 128; _clarao.fill = GradientTexture2D.FILL_RADIAL; _clarao.fill_from = Vector2(0.5, 0.5); _clarao.fill_to = Vector2(1.0, 0.5); var g := Gradient.new(); g.offsets = PackedFloat32Array([0.0, 0.45, 1.0]); g.colors = PackedColorArray([Color(1, 1, 1, 1), Color(1, 1, 1, 0.42), Color(1, 1, 1, 0)]); _clarao.gradient = g
	var m := StandardMaterial3D.new(); m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA; m.blend_mode = BaseMaterial3D.BLEND_MODE_ADD; m.disable_fog = true; m.albedo_texture = _clarao; m.albedo_color = Color(0, 0, 0, 1); return m

func _apaga_ja() -> void: _chama.forca = 0.0; _chama.visible = false; if _alta: _alta.forca = 0.0; _alta.visible = false
func _veste() -> void: _mi.mesh = WorldKit.malha("ge_fogueira"); _mat = WorldKit.material().duplicate(); _mat.set_shader_parameter("sempre", 1.0); _mi.set_surface_override_material(0, _mat); _cores()
func _cores() -> void:
	var k := cinza; for f: NightFlame in [_chama] + _linguas: f.cor(Color("ff7a1e").lerp(Color("8c97a8"), k), Color("fff2b4").lerp(Color("e8eef6"), k), Color(1.0, 0.60, 0.26).lerp(Color(0.55, 0.62, 0.72), k))
	if _alta: _alta.cor(Color("ff8a2a"), Color("fff6cc"), Color(1.0, 0.72, 0.36))
func perto(p: Vector3) -> bool: return not falso and absf(p.x - global_position.x) < 2.6 and absf(p.y - global_position.y) < 1.6
func foco() -> Vector3: return to_global(PE + Vector3(0, 0.45 * _tam, 0))
func quente(p: Vector3) -> bool: return not falso and (estado == "acesa" or cinza > 0.5) and absf(p.x - global_position.x) < alcance * (0.55 if cinza > 0.5 else 1.0) and absf(p.y - global_position.y) < 3.4

func ja(e: String) -> void:
	if falso: visible = e != "apagada"
	cinza = 1.0 if e == "cinza" else 0.0; super("apagada" if e == "cinza" else e); _cores(); _chama.visible = estado == "acesa"; if _alta: _alta.visible = estado == "acesa"

func _process(dt: float) -> void:
	_t += dt; _lume = lerpf(_lume, 1.0 if estado == "acesa" or cinza > 0.5 else _rascunho, 1.0 - exp(-dt * 6.0)); var s := _lume * (1.0 + 0.05 * sin(_t * 9.0) + 0.03 * sin(_t * 23.0))
	_chama.visible = s > 0.03; _chama.forca = minf(s, 1.0); for i in 2: _linguas[i].visible = _chama.visible; _linguas[i].forca = clampf(s * (0.92 + 0.10 * sin(_t * (7.0 + 3.0 * i) + i * 2.0)), 0.0, 1.0)
	if _alta: _alta.visible = estado == "acesa" and _lume > 0.5; _alta.forca = smoothstep(0.5, 1.0, _lume) * 1.3
	var m: StandardMaterial3D = _chao.material_override; m.albedo_color = Color(1.0, 0.46, 0.16).lerp(Color(0.40, 0.48, 0.60), cinza) * (0.42 * s); _chao.visible = s > 0.03 and not falso
	NightLight.poe(self, global_position + Vector3(0, 1.1, 1.2), alcance * minf(_lume, 1.0) if _lume > 0.3 else 0.0)
var _rascunho := 0.0

# ---------------------------------------------------------------- o traço
## Da lenha para cima e de volta: uma língua de fogo de um traço só.
func _lingua() -> PackedVector2Array:
	var l := PackedVector2Array(); var k: Array[Vector2] = [Vector2(-0.06, -0.30), Vector2(-0.44, -0.06), Vector2(-0.40, 0.34), Vector2(-0.12, 0.66), Vector2(0.06, 1.12), Vector2(0.16, 0.66), Vector2(0.42, 0.36), Vector2(0.40, -0.06), Vector2(0.04, -0.30)]
	for i in k.size() - 1:
		var a := k[maxi(i - 1, 0)]; var b := k[i]; var c := k[i + 1]; var e := k[mini(i + 2, k.size() - 1)]; for q in 6: l.append(b.cubic_interpolate(c, a, e, q / 6.0) * _tam)
	l.append(k[-1] * _tam); return l

func acende(rito: PaintRitual) -> float:
	if estado != "apagada": return 1.0
	rito.cores = [Color(1.0, 0.45, 0.12), Color(1.0, 0.93, 0.62)]; var nota := await _pinta(rito, [_lingua()], func(u: float) -> void: _rascunho = maxf(_rascunho, 0.62 * u)); rito.cores = []; cinza = 0.0; _cores(); _acesa(); _rascunho = 0.0; return nota

func _acesa() -> void:
	estado = "acesa"; carga = 1.0; var fx := Game.combate.fx; var o := foco(); Sound.toca("lanterna", 0.0, 0.8); fx.clarao(o, 5.6 * _tam, 0.5, 1.0, 1.4); fx.onda(global_position + Vector3(0, 0.06, 0.9), alcance, Color("ffb45a"), 0.9, 0.16); fx.respingo(o, Vector3.UP, 4.6, 22, [Color("ffb52e"), Color("ff6a1e"), Color("fff0b0")], 0.08, 0.9); Game.cam.treme(0.18); acendeu.emit()

## Alguém leva a cor: o fogo fica, o laranja não.
func rouba(seg := 1.6) -> void: create_tween().tween_method(func(v: float) -> void: cinza = v; _cores(), cinza, 1.0, seg); Sound.toca("sopro", -3.0, 1.3); roubada.emit()
## O vento e os monstros não apagam um fogo pintado; só a história.
func quebra() -> void: pass
## Depois da cena do roubo: o fogo cinza fica, e ele pode pintar a cor por cima.
func apagou_a_cor() -> void: estado = "apagada"; cinza = 1.0; _cores()

