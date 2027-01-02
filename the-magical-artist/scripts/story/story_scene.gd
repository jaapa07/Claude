class_name StoryScene
extends RefCounted
## Base das cenas únicas da história. `m` toca as falas e a câmera; `p` é o passo escrito na missão.

var m: MissionManager
var j: PlayerController
var fx: InkFx
var cam: CameraRig
var hud: Hud

func roda(quem: MissionManager, p: Dictionary) -> void: prende(quem); m.entra_cena(); await _cena(p)
func prende(quem: MissionManager) -> void: m = quem; j = Game.jogador; fx = Game.combate.fx; cam = Game.cam; hud = Game.hud

func _cena(_p: Dictionary) -> void: pass
func diz(quem: String, texto: String, cara := "") -> void: await m.diz(quem, texto, cara)
func espera(seg: float) -> void: await m.espera(seg)
func anima(f: Callable, de: Variant, ate: Variant, seg: float) -> void: m.create_tween().tween_method(f, de, ate, seg * (0.3 if Game.auto else 1.0)).set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_IN_OUT)
func penumbra(v: float) -> void: RenderingServer.global_shader_parameter_set("penumbra", v)

## Uma lista de falas: [quem, texto, cara].
func falas(l: Array) -> void:
	for q: Variant in l:
		if q is Dictionary: await falas(Keepsakes.falas(q)); continue                           # o que depende da lembrança entregue (capítulo 29)
		var f: Array = q; await diz(f[0], f[1], f[2] if f.size() > 2 else "")

func chao(x: float) -> float: return Game.nivel.altura(x)

## Pano de papel ou pintura solto no mundo, sempre aceso.
static func quadro(tx: Texture2D, tam: Vector2, luz := 1.0) -> MeshInstance3D:
	var q := QuadMesh.new(); q.size = tam; var o := MeshInstance3D.new(); o.mesh = q; var mt := StandardMaterial3D.new(); mt.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; mt.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA; mt.albedo_texture = tx; mt.albedo_color = Color(luz, luz, luz, 1); mt.cull_mode = BaseMaterial3D.CULL_DISABLED; o.material_override = mt; o.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; return o

## Quanto o quadro aparece, 0 a 1. É pela cor do material: a "transparency" do nó não existe no modo gráfico do celular.
static func visto(o: MeshInstance3D, a: float) -> void: (o.material_override as StandardMaterial3D).albedo_color.a = a
