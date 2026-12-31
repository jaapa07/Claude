class_name PostFx
extends Node
## Acabamento de cinema: profundidade de campo no 3D e brilho, cor e vinheta por cima. A câmera do jogo cria um e avisa a distância do foco.

var fundo := MeshInstance3D.new()
var tela := ColorRect.new()
var _camada := CanvasLayer.new()

func _init(cam: Camera3D) -> void:
	name = "PostFx"
	var q := QuadMesh.new()
	q.size = Vector2.ONE
	fundo.mesh = q
	fundo.extra_cull_margin = 16384.0
	fundo.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	var m := ShaderMaterial.new()
	m.shader = load("res://assets/shaders/pos_fundo.gdshader")
	m.render_priority = -120
	fundo.material_override = m
	fundo.position.z = -1.0
	cam.add_child(fundo)
	_camada.layer = -10
	add_child(_camada)
	tela.set_anchors_preset(Control.PRESET_FULL_RECT)
	tela.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var f := ShaderMaterial.new()
	f.shader = load("res://assets/shaders/pos_final.gdshader")
	tela.material = f
	_camada.add_child(tela)

## 0 = desligado, 1 = só cor e vinheta, 2 = completo.
func nivel(n: int) -> void:
	fundo.visible = n > 1 and grau < 2
	tela.visible = n > 0
	(tela.material as ShaderMaterial).shader = load("res://assets/shaders/%s.gdshader" % ("pos_leve" if n <= 1 else "pos_medio" if grau >= 2 else "pos_final"))

# ---- se o aparelho não acompanha, tira primeiro o que menos se nota (só no jogo exportado; na página, a resolução também baixa sozinha)
var grau := 0
var _desde := 0
var _quadros := 0
var _ruins := 0

func _process(_dt: float) -> void:
	if fixo > 0 or grau >= 3 or not OS.has_feature("template"): return
	var t := Time.get_ticks_msec()
	if _desde == 0 or not DisplayServer.window_is_focused() or WarmUp.ocupado(): _desde = t + 3000; _quadros = 0; return      # espera a cena assentar
	if t < _desde: return
	_quadros += 1
	if t - _desde < 1800: return
	var fps := _quadros * 1000.0 / (t - _desde); _desde = t; _quadros = 0; _ruins = _ruins + 1 if fps < 44.0 and (fps < 26.0 or fps > 30.8) else 0      # perto de 30 é o teto que a página pôs ou o aparelho economizando bateria; ali um quadro perdido (29) não é queda
	if _ruins < 2: return
	_ruins = 0; grau += 1; print("qualidade: grau %d (%.0f quadros por segundo)" % [grau, fps])
	_aplica(); var c := ConfigFile.new(); c.set_value("tela", "grau", mini(grau, 2)); c.save("user://aparelho.cfg")      # na próxima vez já começa leve

func _ready() -> void:
	_msaa = get_viewport().msaa_3d
	if not OS.has_feature("template"): return
	if OS.has_feature("web") and DisplayServer.is_touchscreen_available(): get_viewport().msaa_3d = Viewport.MSAA_2X; RenderingServer.directional_soft_shadow_filter_set_quality(RenderingServer.SHADOW_QUALITY_SOFT_VERY_LOW)      # tela pequena: a diferença quase não se vê
	var c := ConfigFile.new()
	if c.load("user://aparelho.cfg") == OK: grau = int(c.get_value("tela", "grau", 0))
	if OS.has_feature("web") and DisplayServer.is_touchscreen_available(): grau = maxi(grau, 2)      # no celular já começa leve, em vez de travar primeiro e baixar depois
	_auto = grau; escolhe()

var fixo := 0                                  # o que o jogador escolheu nas opções: 0 automático, 1 leve, 2 equilibrado, 3 bonito
var _auto := 0
static func celular() -> bool: return OS.has_feature("web") and DisplayServer.is_touchscreen_available()

## O jogador escolheu o visual: vale na hora e não muda mais sozinho. A página cuida da resolução.
func escolhe() -> void:
	if fixo == 0: _auto = grau
	fixo = int(Game.opcoes.visual); grau = _auto if fixo == 0 else [3, 2, 2][fixo - 1] if celular() else [2, 1, 0][fixo - 1]; _aplica()
	if OS.has_feature("web"): JavaScriptBridge.eval("window.tmaVisual && window.tmaVisual(%d)" % fixo)

## 1 = sem alisar bordas e sombra menor; 2 = sem desfoque de lente (o brilho dos poderes fica); 3 = sem o brilho e com malhas mais simples ao longe
func _aplica() -> void:
	var lindo := fixo == 3 and celular(); var v := get_viewport()                            # no celular, "bonito" devolve as bordas lisas e a sombra inteira
	v.msaa_3d = Viewport.MSAA_2X if lindo or grau == 0 and celular() else Viewport.MSAA_DISABLED if grau >= 1 else _msaa
	RenderingServer.directional_shadow_atlas_set_size(1024 if grau >= 1 and not lindo else 2048, true)
	if tela.visible: nivel(1 if grau >= 3 else 2)
	if Game.nivel and Game.nivel.sol: Game.nivel.sol.directional_shadow_max_distance = 30.0 if grau >= 2 and not lindo else 44.0      # a sombra do que está longe quase não se vê
	v.mesh_lod_threshold = 2.5 if grau >= 3 else 1.0
	if Game.nivel: alivia(Game.nivel.pecas, grau >= 2 and not lindo)

## Casas e muros grandes: quem faz a sombra é uma cópia bem simples, e o que está lá no fundo usa menos pontos. De frente nada muda.
static func alivia(pecas: Dictionary, sim: bool) -> void:
	for k: String in pecas:
		for mi: Node in pecas[k]:
			if not mi is MeshInstance3D or mi.mesh == null or not mi.mesh is ArrayMesh or (mi.mesh as ArrayMesh).surface_get_array_index_len(0) < 4500: continue
			if mi.position.z < -30.0: mi.lod_bias = 0.3 if sim else 1.0; continue
			var s: MeshInstance3D = mi.get_node_or_null("SombraLeve")
			if sim and s == null and mi.cast_shadow == GeometryInstance3D.SHADOW_CASTING_SETTING_ON:
				if _escuro == null: _escuro = StandardMaterial3D.new(); _escuro.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
				s = MeshInstance3D.new(); s.name = "SombraLeve"; s.mesh = mi.mesh; s.material_override = _escuro; s.lod_bias = 0.04; s.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_SHADOWS_ONLY; mi.add_child(s); mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
			elif not sim and s: mi.remove_child(s); s.queue_free(); mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
static var _escuro: StandardMaterial3D
var _msaa := Viewport.MSAA_DISABLED

## Distância do que está nítido; perto e longe amolecem na mesma proporção, como numa lente.
func foco(d: float) -> void:
	var m: ShaderMaterial = fundo.material_override
	m.set_shader_parameter("plano", d)
	m.set_shader_parameter("longe", Vector2(0.38, 2.5) * d)
	m.set_shader_parameter("perto", Vector2(0.30, 0.66) * d)
