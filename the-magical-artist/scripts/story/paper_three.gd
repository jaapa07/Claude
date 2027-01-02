class_name PaperThree
extends Node3D
## Os três Sedentos que já viraram papel (capítulo 10), encolhidos no sol, e os toldos que o jogador desenhou para eles (three_shades.gd). Ficam na fase até o fim do capítulo.
const ONDE := [[57.1, 0.1, 1.0, 34.0, 2.85], [60.3, -0.5, 0.84, 8.0, 2.45], [63.6, 0.3, 1.08, -34.0, 3.05]]      # x, z, tamanho, giro, altura do toldo
var gente: Array = []                          # {no, ap, mts, x, z, toldo, cima}

func comeca(_p: Dictionary, feito: bool) -> void:
	name = "TresDePapel"; var pano: Shader = load("res://assets/shaders/papel_vivo.gdshader"); var k := ShaderMaterial.new(); k.shader = load("res://assets/shaders/ink_outline.gdshader"); k.set_shader_parameter("largura", 2.0); k.set_shader_parameter("cor", Color("4a3560")); k.set_shader_parameter("cor_da_peca", 0.0)
	for i in ONDE.size():
		var d: Array = ONDE[i]; var o: Node3D = (load("res://assets/creatures/sedento.glb") as PackedScene).instantiate(); add_child(o); o.scale = Vector3.ONE * float(d[2]) * 1.2; o.rotation_degrees.y = d[3]; o.position = Vector3(d[0], Game.nivel.altura(d[0]) - 0.04, d[1]); var mts := []
		for n in InkMaterials.malhas(o): var mt := ShaderMaterial.new(); mt.shader = pano; mt.next_pass = k; mt.set_shader_parameter("tex", load("res://assets/creatures/sedento_cor.png")); mt.set_shader_parameter("folha", Color("fff3d2")); mt.set_shader_parameter("nanquim", Color("a98558")); n.material_override = mt; n.lod_bias = 0.3; n.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; mts.append(mt)
		var sk: Skeleton3D = o.find_children("*", "Skeleton3D", true, false)[0]; var ap: AnimationPlayer = o.find_children("*", "AnimationPlayer", true, false)[0]; for b: String in ["arma", "chapeu"]: sk.set_bone_pose_scale(sk.find_bone(b), Vector3.ONE * 0.0001)
		for n in ap.get_animation_list(): _sem_escala(ap.get_animation(n), sk)
		gente.append({"no": o, "ap": ap, "sk": sk, "mts": mts, "x": d[0], "z": d[1], "toldo": null}); encolhe(i, 0.0, 0.35 * i)
	var l: Array = Game.dados.marcas.get("toldos", []); for t: Array in l: if feito or l.size() == ONDE.size(): var f := novo(int(t[0])); f.monta(FreeAwning.de_guardado(t[1])); f.deita(1.0, gente[int(t[0])].z); f.prende(gente[int(t[0])].z); alivia(int(t[0]), 0.0)
	if not feito and Game.jogador and absf(Game.jogador.global_position.x - 61.0) < 14.0: _brota()

func _sem_escala(a: Animation, _sk: Skeleton3D) -> void:
	for t in range(a.get_track_count() - 1, -1, -1): if a.track_get_type(t) == Animation.TYPE_SCALE_3D: a.remove_track(t)
## Saem da areia devagar, como todo mundo aqui.
func _brota() -> void:
	for g: Dictionary in gente: var y: float = g.no.position.y; g.no.position.y = y - 1.9; var tw := create_tween(); tw.tween_interval(0.5); tw.tween_property(g.no, "position:y", y, 2.2).set_trans(Tween.TRANS_SINE); Sound.toca("areia", -8.0, 0.8)

func encolhe(i: int, funde := 0.3, em := 0.0) -> void: var ap: AnimationPlayer = gente[i].ap; ap.get_animation("seca").loop_mode = Animation.LOOP_LINEAR; ap.play("seca", funde, 0.10); ap.seek(0.5 + em, true)
## Na sombra ele para de se esconder: desce o braço e senta a respirar.
func alivia(i: int, funde := 1.2) -> void: var ap: AnimationPlayer = gente[i].ap; ap.get_animation("parado").loop_mode = Animation.LOOP_LINEAR; ap.play("parado", funde, 0.45); ap.seek(0.4 * i, true); gente[i].no.rotation_degrees.y = 12.0 * (1 - i)
func cabeca(i: int) -> Vector3: var g: Dictionary = gente[i]; return g.no.global_position + Vector3(0, 1.55 * g.no.scale.y, 0.2)
func novo(i: int) -> FreeAwning: var f := FreeAwning.new(); add_child(f); f.position = Vector3(gente[i].x, Game.nivel.altura(gente[i].x) + float(ONDE[i][4]), gente[i].z); gente[i].toldo = f; return f
