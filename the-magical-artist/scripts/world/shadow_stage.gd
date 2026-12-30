class_name ShadowStage
extends Node3D
## O papel aceso do teatro de sombras e os bonecos atrás dele. Uma peça fica no lugar enquanto a missão dura: quem a conta é scripts/story/shadow_play.gd.
## Medidas em metros, a partir do meio do papel; os bonecos pisam a linha do chão da peça.

const CHAO := 0.15
static var palcos := {}                         # nome -> ShadowStage
var tam := Vector2(6.0, 2.6)
var redonda := false
var bonecos := {}                               # id -> {no, mat, nome, x, y, alto, vira, anda}
var _tela := ShaderMaterial.new()
var _t := 0.0
var _fundo := 0.0

static func acha(nome_: String) -> ShadowStage: return palcos[nome_] if palcos.has(nome_) and is_instance_valid(palcos[nome_]) else null
static func ergue(nome_: String, p: Dictionary) -> ShadowStage:
	var s := acha(nome_); if s: return s
	s = ShadowStage.new(); s.name = "palco_" + nome_; s.tam = Vector2(p.tam[0], p.tam[1]); s.redonda = p.get("redonda", false); s._tela.shader = load("res://assets/shaders/tela_sombras.gdshader"); s._tela.set_shader_parameter("cena", float(p.get("cena", 0))); s._tela.set_shader_parameter("tam", s.tam); s._tela.set_shader_parameter("redonda", 1.0 if s.redonda else 0.0); palcos[nome_] = s; Game.nivel.add_child(s); s.global_position = Vector3(p.onde[0], Game.nivel.altura(p.onde[0]) + p.onde[1], p.onde[2]); return s

func _ready() -> void:
	add_child(_folha(tam, _tela)); if redonda: return
	var b := BoxMesh.new(); b.size = Vector3(tam.x + 0.22, tam.y + 0.22, 0.08); var o := MeshInstance3D.new(); o.mesh = b; var mt := StandardMaterial3D.new(); mt.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; mt.albedo_color = Color("3a0f1c"); o.material_override = mt; o.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; o.position.z = -0.06; add_child(o)
static func _folha(t: Vector2, m: ShaderMaterial) -> MeshInstance3D: var q := QuadMesh.new(); q.size = t; var o := MeshInstance3D.new(); o.mesh = q; o.material_override = m; o.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; return o

func luz(k: float, seg := 1.0) -> void: _leva(_tela, "luz", k, seg)
func chuva(k: float, seg := 1.0) -> void: _leva(_tela, "chuva", k, seg)
## O fundo corre enquanto os bonecos caminham no lugar.
func estrada(quanto: float, seg: float) -> void: var de := _fundo; _fundo += quanto; create_tween().tween_method(func(v: float) -> void: _tela.set_shader_parameter("anda", v), de, _fundo, seg)
func _leva(m: ShaderMaterial, n: String, k: float, seg: float) -> void: var de: Variant = m.get_shader_parameter(n); create_tween().tween_method(func(v: float) -> void: m.set_shader_parameter(n, v), float(de) if de != null else 0.0, k, maxf(seg, 0.01))

## Põe um boneco em cena. op: vira, azul, feito (0 = por pintar), buraco (só o vazio de quem foi recortado), y, some (entra apagado)
func poe(id: String, nome_: String, x: float, alto: float, op := {}) -> void:
	if bonecos.has(id): tira(id)
	var d: Dictionary = SlideDoor.dados().bonecos[nome_]; var m := ShaderMaterial.new(); m.shader = load("res://assets/shaders/sombra.gdshader"); var solto: bool = nome_ in ["mao", "plateia"]; m.set_shader_parameter("tex", load("res://assets/environments/sombra_%s.png" % nome_ if solto else "res://assets/environments/sombras.png")); m.set_shader_parameter("reg", Vector4(d.reg[0], d.reg[1], d.reg[2], d.reg[3]))
	m.set_shader_parameter("azul", 1.0 if op.get("azul", false) else 0.0); m.set_shader_parameter("feito", float(op.get("feito", 1.0))); m.set_shader_parameter("buraco", 1.0 if op.get("buraco", false) else 0.0); m.set_shader_parameter("apaga", 0.0 if op.get("some", false) else 1.0)
	var o := _folha(Vector2(alto * float(d.prop), alto), m); add_child(o); bonecos[id] = {"no": o, "mat": m, "nome": nome_, "x": x, "y": float(op.get("y", 0.0)), "alto": alto, "vira": -1.0 if op.get("vira", false) else 1.0, "anda": 0.0, "pula": 0.0, "z": 0.02 + 0.012 * bonecos.size(), "f": randf() * 9.0}; if op.get("some", false): apaga(id, 1.0, 0.7)
	_arruma(bonecos[id])

func tem(id: String) -> bool: return bonecos.has(id)
func tira(id: String) -> void: if bonecos.has(id): bonecos[id].no.queue_free(); bonecos.erase(id)
func apaga(id: String, k: float, seg := 0.8) -> void: if bonecos.has(id): _leva(bonecos[id].mat, "apaga", k, seg)
func brilha(id: String, k := 0.8) -> void: if bonecos.has(id): var m: ShaderMaterial = bonecos[id].mat; create_tween().tween_method(func(v: float) -> void: m.set_shader_parameter("brilho", v), k, 0.0, 1.2)
func vira(id: String, l: float) -> void: if bonecos.has(id): create_tween().tween_property(bonecos[id].no, "scale:x", l, 0.25); bonecos[id].vira = l
func pula(id: String) -> void: if bonecos.has(id): var b: Dictionary = bonecos[id]; create_tween().tween_method(func(v: float) -> void: b.pula = v, 0.0, 1.0, 0.7)
func anda(id: String, x: float, seg: float) -> void:
	if not bonecos.has(id): return
	var b: Dictionary = bonecos[id]; var tw := create_tween(); b.anda = 1.0; tw.tween_method(func(v: float) -> void: b.x = v, b.x, x, seg).set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_IN_OUT); tw.tween_callback(func() -> void: b.anda = 0.0)
## Balança como quem anda, sem sair do lugar (com `estrada`).
func passeia(id: String, sim: bool) -> void:
	if bonecos.has(id): bonecos[id].anda = 1.0 if sim else 0.0
func onde(id: String) -> Vector3: var b: Dictionary = bonecos[id]; return global_position + Vector3(b.x, _pe(b), 0.1)
func _pe(b: Dictionary) -> float: return -tam.y / 2.0 + CHAO + float(b.y) + float(b.alto) / 2.0

func _arruma(b: Dictionary) -> void:
	var o: MeshInstance3D = b.no; var a: float = b.anda; var f: float = _t * 7.0 + b.f; var quieto: bool = b.nome in ["carroca", "arvore", "banco", "plateia"]; var g := 0.0 if quieto and a == 0.0 else 0.012 * sin(_t * 1.6 + b.f) + 0.055 * a * sin(f)
	o.position = Vector3(b.x + sin(g) * float(b.alto) * -0.5, _pe(b) + 0.035 * a * absf(sin(f)) + float(b.alto) * 0.22 * sin(PI * float(b.pula)), b.z); o.rotation.z = g; o.scale.x = o.scale.x if absf(absf(o.scale.x) - 1.0) > 0.01 else b.vira
func _process(dt: float) -> void: _t += dt; for b: Dictionary in bonecos.values(): _arruma(b)

## O jogador pinta quem falta. Devolve a firmeza da mão.
func pinta(id: String, rito: PaintRitual) -> float:
	var b: Dictionary = bonecos[id]; var m: ShaderMaterial = b.mat; m.set_shader_parameter("buraco", 0.0); m.set_shader_parameter("azul", 1.0); m.set_shader_parameter("feito", 0.001); m.set_shader_parameter("apaga", 1.0); var plano := Node3D.new(); add_child(plano); plano.position = Vector3(b.x, _pe(b), 0.14); plano.scale.x = 1.0; var l := SlideDoor.pinceladas(SlideDoor.dados().bonecos[b.nome].tracos, b.alto)
	if b.vira < 0.0:
		for k in l.size():
			var q: PackedVector2Array = l[k]
			for i in q.size(): q[i].x *= -1.0
			l[k] = q
	var nota := await rito.conduz("", plano, l, func(u: float) -> void: m.set_shader_parameter("feito", maxf(u * 0.97, 0.001)), clampf(float(b.alto) / 2.0, 0.55, 1.1))
	m.set_shader_parameter("feito", 1.0); rito.larga_pincel(); brilha(id, 1.2); plano.queue_free(); return nota
