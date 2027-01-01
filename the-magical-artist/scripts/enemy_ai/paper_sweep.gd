extends Node3D
## "Folha corrida", golpe do Guardião Rasgado: o chão fica vermelho de ponta a ponta, enchendo a partir dele, e uma folha de pé corre para os dois lados.
## Quem só anda em volta é alcançado. Resolve-se com esquiva, pulo, a arma girando ou a Muralha, que segura a folha de vez.

const VEL := 12.5                              # metros por segundo: dá para ver chegar
const ALTO := 1.5
const PULA := 0.85                            # quem está mais alto que isto passa por cima
const FUNDO := [-4.0, 1.7]                     # a faixa em que o jogador anda
const AVISO := Color("ff2f5e")
var dono: BigBoss
var aviso := 1.2                               # segundos de chão vermelho antes de correr
var dano := 10.0
var t := 0.0
var _faixa: MeshInstance3D
var _mat: ShaderMaterial
var _folhas: Array = []                        # {no, lado, x, viva}
var _acertou := false
static var _sh: Shader

func _ready() -> void:
	if _sh == null:
		_sh = Shader.new(); _sh.code = "shader_type spatial; render_mode unshaded, cull_disabled, depth_draw_never, shadows_disabled; uniform float enche = 0.0; uniform float some = 0.0; uniform float meia = 10.0; uniform vec4 cor : source_color; void fragment() { float d = abs(UV.x) / meia; float dentro = step(d, enche); float beira = smoothstep(0.05, 0.0, abs(d - enche)) * step(enche, 0.995); float trilho = smoothstep(0.90, 0.97, abs(UV.y)); float seta = step(0.5, fract(abs(UV.x) * 0.5 - enche * 3.0 + abs(UV.y) * 0.35)); ALBEDO = cor.rgb + beira * 0.5; ALPHA = (dentro * (0.40 + 0.22 * seta) + beira * 0.6 + trilho * 0.75) * (1.0 - some); }"
	var x0 := dono.arena.x; var x1 := dono.arena.y; var c := global_position.x; var s := SurfaceTool.new(); s.begin(Mesh.PRIMITIVE_TRIANGLE_STRIP); var n := 40
	for i in n + 1:
		var x := lerpf(x0, x1, i / float(n)); var y := Game.nivel.altura(x) + 0.05 - global_position.y
		for z in 2: s.set_uv(Vector2(x - c, -1.0 if z == 0 else 1.0)); s.add_vertex(Vector3(x - c, y, FUNDO[z] - global_position.z))
	_faixa = MeshInstance3D.new(); _faixa.mesh = s.commit(); _faixa.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; _mat = ShaderMaterial.new(); _mat.shader = _sh; _mat.set_shader_parameter("cor", AVISO); _mat.set_shader_parameter("meia", maxf(c - x0, x1 - c)); _faixa.material_override = _mat; add_child(_faixa)

func _acaba() -> void: set_physics_process(false); var tw := create_tween(); tw.tween_method(func(u: float) -> void: _mat.set_shader_parameter("some", u), 0.0, 1.0, 0.2); tw.tween_callback(queue_free)

func _physics_process(dt: float) -> void:
	t += dt
	if not is_instance_valid(dono) or dono.rendido or not dono.vivo() or Game.cena or t < aviso and dono.estado != "golpe": _some_folhas(); _acaba(); return      # caiu antes de soltar: o golpe se perde
	if t < aviso: _mat.set_shader_parameter("enche", smoothstep(0.0, 0.82, t / aviso)); return
	if _folhas.is_empty(): _solta()
	_mat.set_shader_parameter("some", clampf((t - aviso) * 2.2, 0.0, 1.0)); var vivas := 0
	for f: Dictionary in _folhas:
		if not f.viva: continue
		var de: float = f.x; f.x += f.lado * VEL * dt; var p := Vector3(f.x, Game.nivel.altura(f.x), 0.0); f.no.global_position = p; f.no.rotation.z = -f.lado * 0.22 + 0.06 * sin(t * 22.0); f.no.scale.y = minf(f.no.scale.y + dt * 7.0, 1.0)
		if fmod(t, 0.07) < dt: Game.combate.fx.respingo(p + Vector3(0, 0.15, randf_range(-3.4, 1.4)), Vector3(-f.lado * 0.5, 1, 0), 3.6, 5, [Color("f3e6c4"), Color("b9a06c"), Color("6a2ad8")], 0.13, 0.5)
		if f.x < dono.arena.x or f.x > dono.arena.y or _na_muralha(f, p): _rasga(f); continue
		vivas += 1; _pega(f, de, p)
	if vivas == 0 and t > aviso + 0.5: _acaba()

func _solta() -> void:
	Sound.toca("papel", 3.0, 0.6); Sound.toca("vira", 0.0, 0.5); Game.cam.treme(0.5)
	for s: float in [-1.0, 1.0]:
		var no := Node3D.new(); add_child(no); no.top_level = true; no.scale.y = 0.2; var q := QuadMesh.new(); q.size = Vector2(FUNDO[1] - FUNDO[0], ALTO); q.subdivide_width = 1
		var mt := StandardMaterial3D.new(); mt.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; mt.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA_SCISSOR; mt.albedo_texture = UiKit.tx("papel_nota.webp"); mt.cull_mode = BaseMaterial3D.CULL_DISABLED
		for k in 2:                                                                          # a folha e a beirada vermelha atrás dela, para ler no celular
			var o := MeshInstance3D.new(); o.mesh = q; var m2 := mt.duplicate() as StandardMaterial3D; if k == 1: m2.albedo_texture = null; m2.transparency = BaseMaterial3D.TRANSPARENCY_DISABLED; m2.albedo_color = Color("6a1fd0"); o.scale = Vector3(1.03, 1.10, 1)
			o.material_override = m2; o.rotation.y = PI / 2 - s * 0.35; o.position = Vector3(-s * 0.07 * k, ALTO * 0.5, (FUNDO[0] + FUNDO[1]) * 0.5); o.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; no.add_child(o)
		_folhas.append({"no": no, "lado": s, "x": global_position.x, "viva": true}); no.global_position = global_position

## Passou por ele? Vale o caminho todo do quadro, para não atravessar com o jogo lento.
func _pega(f: Dictionary, de: float, p: Vector3) -> void:
	var j := Game.jogador; var x := j.global_position.x; if _acertou or x < minf(de, p.x) - 0.4 or x > maxf(de, p.x) + 0.4 or j.global_position.y > p.y + PULA: return
	if j.recebe(dano, p - Vector3(f.lado, 0, 0)) != "nada": _acertou = true

func _na_muralha(f: Dictionary, p: Vector3) -> bool:
	for m: Node3D in Game.combate.muralhas.duplicate():
		if m.de_pe() and absf(m.global_position.x - p.x) < 0.5: m.call("_gasta", dano, p + Vector3(0, 0.7, 0.5)); return true
	return false

func _rasga(f: Dictionary) -> void: f.viva = false; Sound.toca("papel", -4.0, 1.2); Game.combate.fx.respingo(f.no.global_position + Vector3(0, 0.5, 0.3), Vector3.UP, 4.0, 14, [Color("f3e6c4"), Color("b9a06c")], 0.14, 0.7); f.no.queue_free()
func _some_folhas() -> void: for f: Dictionary in _folhas: if f.viva: _rasga(f)
