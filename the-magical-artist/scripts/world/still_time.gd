class_name StillTime
extends Node3D
## O instante parado (capítulo 26): tudo para, menos o Sakray. "Tinta que ainda não secou não para."
## StillTime.para(segundos) congela monstros, orbes, páginas, amigos e a neve no ar; o mundo vira lápis. Os golpes dados nesse meio-tempo viram marcas de tinta
## e acontecem de uma vez quando o tempo volta (CombatManager.acerta pergunta a `guarda`). Não sabe nada do Escultor nem da sala dele: serve a qualquer luta.
## Acima de um minuto é a história que segura o tempo: sem relógio, até `acaba()`.
## Quem quiser parar junto entra no grupo "para_no_tempo". `fora`: quem continua andando.

signal voltou(dano: float, golpes: int)        # já com o mundo andando e as marcas descontadas
signal guardou(e: InkEnemy)
static var agora: StillTime
var dura := 5.0
var resta := 5.0
var marcas: Array[Dictionary] = []
var _presos: Array[Node] = []
var _fora: Array = []
var _rel := MeshInstance3D.new()
var _mat := ShaderMaterial.new()
var _seg := 99
var _frente := 600.0
var _fim := false

static func para(seg: float, fora := []) -> StillTime:
	if agora: agora.resta = maxf(agora.resta, seg); agora.dura = agora.resta; return agora
	var s := StillTime.new(); s.dura = seg; s.resta = seg; s._fora = fora; agora = s; Game.combate.add_child(s); return s
static func parado() -> bool: return agora != null

func _ready() -> void:
	_frente = Game.missoes.frente; RenderingServer.global_shader_parameter_set("world_front", -200.0); _neve(37.0); _prende(); Sound.toca("bronze", -6.0, 0.55); Sound.abafa(true, 0.1); Game.cam.treme(0.5)
	var j := Game.jogador; Game.combate.fx.clarao(j.centro() + Vector3(0, 0, 0.5), 9.0, 0.35, 1.0, 1.2)
	var q := PlaneMesh.new(); q.size = Vector2(3.0, 3.0); _rel.mesh = q; _mat.shader = load("res://assets/environments/gelo/relogio.gdshader"); _mat.render_priority = 2; _rel.material_override = _mat; _rel.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; add_child(_rel); _rel.visible = dura < 60.0; _process(0.0)

func _neve(v: float) -> void: if Game.nivel and Game.nivel._mat_petalas: Game.nivel._mat_petalas.set_shader_parameter("parado", v)
func _prende() -> void:
	var l: Array = []; l.append_array(Game.combate.inimigos); l.append_array(Game.combate.orbes); l.append_array(Game.missoes.gente.values()); l.append_array(get_tree().get_nodes_in_group("para_no_tempo"))
	for s: Node in Game.invocacoes.ativos: if s.get_meta("nasceu_parada", 0.0) > 0.0 or _seg == 99: l.append(s)
	for n: Node in l: if n not in _presos and n not in _fora and is_instance_valid(n) and n.process_mode == Node.PROCESS_MODE_INHERIT: n.process_mode = Node.PROCESS_MODE_DISABLED; _presos.append(n)
func solta(n: Node) -> void: _fora.append(n); _presos.erase(n); if is_instance_valid(n): n.process_mode = Node.PROCESS_MODE_INHERIT

func _process(dt: float) -> void:
	if _fim: return
	var j := Game.jogador; resta -= dt; _rel.global_position = Vector3(j.global_position.x, Game.nivel.altura(j.global_position.x) + 0.05, j.global_position.z); _mat.set_shader_parameter("resta", clampf(resta / dura, 0.0, 1.0))
	for s: Node in Game.invocacoes.ativos:                                                  # a página chamada agora termina de nascer e para no ar
		if s in _presos or s in _fora: continue
		var q := float(s.get_meta("nasceu_parada", 0.0)) + dt; s.set_meta("nasceu_parada", q); if q > 0.6 and s.process_mode == Node.PROCESS_MODE_INHERIT: s.process_mode = Node.PROCESS_MODE_DISABLED; _presos.append(s)
	for o: InkOrb in Game.combate.orbes: if o not in _presos and o.process_mode == Node.PROCESS_MODE_INHERIT: o.process_mode = Node.PROCESS_MODE_DISABLED; _presos.append(o)
	if dura < 60.0 and ceili(resta) != _seg and resta > 0.0: _seg = ceili(resta); Sound.toca("nota", -12.0 + (5.0 if resta < 2.0 else 0.0), 0.7 if _seg % 2 == 0 else 0.62)
	if resta <= 0.0: _volta()
func acaba() -> void: resta = minf(resta, 0.01)

## Um golpe dado no instante parado: fica guardado, e um borrão de tinta marca o lugar.
func guarda(e: InkEnemy, dano: float, forca: float, onde: Vector3, de: Vector3, golpe: String) -> bool:
	if _fim: return false
	var b := MeshInstance3D.new(); b.mesh = _borrao(); b.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; add_child(b); b.global_position = e.global_position + Vector3(randf_range(-0.8, 0.8) * e.raio, randf_range(0.25, 0.95) * e.alto, 0.7); b.rotation.z = randf() * TAU; b.scale = Vector3.ONE * 0.05; b.create_tween().tween_property(b, "scale", Vector3.ONE * (0.13 + 0.012 * minf(forca, 10.0)), 0.12)
	marcas.append({"e": e, "dano": dano, "forca": forca, "onde": onde, "de": de, "golpe": golpe, "no": b}); Sound.toca("pincelada", -5.0, 0.9 + 0.05 * minf(marcas.size(), 12)); Game.cam.treme(0.08); guardou.emit(e); return true

static var _mats_b: StandardMaterial3D
static func _borrao() -> ArrayMesh:
	if _mats_b == null: _mats_b = StandardMaterial3D.new(); _mats_b.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; _mats_b.albedo_color = Color("2450ff"); _mats_b.cull_mode = BaseMaterial3D.CULL_DISABLED; _mats_b.no_depth_test = true; _mats_b.render_priority = 3; _mats_b.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	var st := SurfaceTool.new(); st.begin(Mesh.PRIMITIVE_TRIANGLES); var r: Array[float] = []; for i in 18: r.append(randf_range(0.55, 0.85) + (randf_range(0.3, 0.9) if i % 3 == 0 else 0.0))
	for i in 18: var a := TAU * i / 18.0; var b := TAU * (i + 1) / 18.0; var n := (i + 1) % 18; st.add_vertex(Vector3.ZERO); st.add_vertex(Vector3(cos(a), sin(a), 0) * r[i]); st.add_vertex(Vector3(cos(b), sin(b), 0) * r[n])
	st.set_material(_mats_b); return st.commit()

func _solta_tudo() -> void:
	if agora == self: agora = null
	RenderingServer.global_shader_parameter_set("world_front", _frente); _neve(-1.0); Sound.abafa(false, 0.1); _rel.visible = false
	for n in _presos: if is_instance_valid(n): n.process_mode = Node.PROCESS_MODE_INHERIT
	_presos.clear()

func _volta() -> void:
	_fim = true; _solta_tudo(); Sound.toca("racha_mascara", 0.0, 1.2); Sound.toca("bronze", -8.0, 1.1); Game.cam.treme(0.7); Game.combate.fx.clarao(Game.jogador.centro() + Vector3(0, 0, 0.5), 9.0, 0.3, 1.2, 1.3)
	var tot := 0.0; var n := 0; var passo := minf(0.9 / maxf(marcas.size(), 1.0), 0.08)
	for m in marcas:
		if is_instance_valid(m.no): (m.no as Node).queue_free()
		if not is_instance_valid(m.e) or not (m.e as InkEnemy).vivo(): continue
		var antes: float = m.e.vida; Game.combate.acerta(m.e, m.dano, m.forca, m.onde, m.de, true, m.golpe); tot += antes - m.e.vida; n += 1; await get_tree().create_timer(passo, false).timeout
		if not is_inside_tree(): return
	if n > 1: Game.hud.palavras.diz("%d de uma vez!" % n, Game.jogador.centro() + Vector3(0, 1.5, 0), Color("ffe08a"), 58); Game.congela(0.10)
	voltou.emit(tot, n); queue_free()
func _exit_tree() -> void: if not _fim: _solta_tudo()
