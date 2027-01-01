class_name SoundRing
extends MeshInstance3D
## O som com forma (capítulo 21): um círculo de tinta que cresce de pé no ar. O que ele alcança, ouve: inimigos levam o golpe "som", e quem está no grupo "ouve_som" recebe no_som(de).
## SoundRing.solta(ponto, raio, dano, golpe, tom)

const PRESSA := 9.5                            # metros por segundo
const SOME := 0.45
static var _mat: ShaderMaterial
var raio := 5.0
var dano := 0.0
var golpe := "som"
var t := 0.0
var _ja := {}

static func solta(p: Vector3, raio_ := 5.0, dano_ := 0.0, golpe_ := "som", tom := 1.0, db := -3.0) -> SoundRing:
	var o := SoundRing.new(); o.raio = raio_; o.dano = dano_; o.golpe = golpe_; Game.nivel.add_child(o); o.global_position = p; Sound.toca("bronze" if tom < 1.0 else "sininho", db, 1.0 if tom < 1.0 else tom); return o

func _ready() -> void:
	var q := QuadMesh.new(); q.size = Vector2.ONE * raio * 2.0; mesh = q; cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; if _mat == null: _mat = ShaderMaterial.new(); _mat.shader = load("res://assets/environments/gelo/som.gdshader")
	material_override = _mat.duplicate(); var chao := Game.nivel.altura(global_position.x); Game.combate.fx.onda(Vector3(global_position.x, chao + 0.04, global_position.z), raio, Color("5fa8ff"), raio / PRESSA + 0.15, 0.14)
	Game.combate.fx.clarao(global_position, 2.2, 0.25, 1.0, 1.2); Game.cam.treme(0.12 + 0.03 * raio)

func _process(dt: float) -> void:
	t += dt; var cresce := raio / PRESSA; var u := clampf(t / cresce, 0.0, 1.0); material_override.set_shader_parameter("u", 1.0 - pow(1.0 - u, 1.35)); material_override.set_shader_parameter("vida", 1.0 - smoothstep(0.0, 1.0, (t - cresce * 0.75) / SOME)); var r := raio * u
	if u < 1.0 or not _ja.has("fim"):
		if u >= 1.0: _ja.fim = true
		for n: Node3D in get_tree().get_nodes_in_group("ouve_som"): if not _ja.has(n) and Vector2(n.global_position.x - global_position.x, n.global_position.y - global_position.y).length() < r + 0.8: _ja[n] = true; n.no_som(global_position)
		if dano > 0.0:
			for e: InkEnemy in Game.combate.inimigos.duplicate():
				if _ja.has(e) or not e.vivo() or not e.alvejavel or absf(e.global_position.x - global_position.x) > r + e.raio: continue
				_ja[e] = true; Game.combate.acerta(e, dano, 3.0, e.centro(), global_position, true, golpe); if is_instance_valid(e) and e.vivo(): e.atrasa(0.5, 1.6)
	if t > cresce + SOME: queue_free()
