class_name JaguarMount
extends Node3D
## A Onça como montaria: o corpo dela em tamanho de cavalgar, com o Sakray no lombo e, se houver, o menino na garupa.
## Quem decide para onde ela vai é a corrida (scripts/story/jaguar_ride.gd) ou o passeio livre (jaguar_stroll.gd); aqui é só corpo.
## Os movimentos vêm de data/montaria.json (tools/arte/montaria.py): a pata, o quadril e a mão usam o mesmo relógio.

const TAM := 1.36
const GALOPE := 9.0                             # m/s em que a pata não escorrega
const PASSO := 1.55
const LOMBO := {"heroi": [Vector3(0, 0.175, 0.075), 0.80], "menino": [Vector3(-0.075, 0.225, -0.030), 0.60]}      # onde se senta (o Sakray a partir do osso da coluna, o menino a partir do quadril dela) e a altura disso em quem senta
const PELO := {"longe": Vector3(0.085, 0.235, 0.17), "perto": Vector3(0.075, 0.25, 0.02)}      # onde a mão agarra, a partir do osso do peito: no galope lá na frente, no passo perto do corpo
static var _dados := {}
var corpo: JaguarBody
var heroi: PlayerController
var menino: Villager
var lado := 1.0
var yaw := 1.3
var olha_y := 1.32                              # para onde ela aponta: 1,57 = de perfil
var modo := ""
var ri := 0.0                                   # segundos de riso do menino
var baixa := false                             # os dois se deitam no pescoço dela para passar por baixo
var pinta := false                              # a mão direita solta o pelo e segura a pena
var some := 0.0
var _incl := 0.0
var _dobra := 0.0
var _maos := {}                                 # "L" e "R": onde cada punho dele segura, no espaço dele
var _w := {"L": 1.0, "R": 1.0}
var _t := 0.0
var _voo := 0.0
var _voo_d := 1.0
var _i_col := -1
var _i_quad := -1
var _i_peito := -1
var _malha_dele: Mesh                           # o menino em pé, para quando ele descer
static var _sentado: Mesh
static var _limpa: Mesh

static func dados() -> Dictionary:
	if _dados.is_empty(): _dados = JSON.parse_string(FileAccess.get_file_as_string("res://data/montaria.json"))
	return _dados

func _init() -> void:
	name = "montaria"; corpo = JaguarBody.new(TAM); add_child(corpo); var s := corpo.skel; var ap := corpo.ap; ap.callback_mode_process = AnimationMixer.ANIMATION_CALLBACK_MODE_PROCESS_MANUAL
	_i_col = s.find_bone("spine"); _i_quad = s.find_bone("hips"); _i_peito = s.find_bone("chest"); _poe_clipes(ap, s, dados().onca, ["galope", "passo"]); corpo.toca("parada", 0.0); ap.advance(0.0)
	for m in InkMaterials.malhas(corpo.modelo): if m.material_override == null: _sem_pingo(m)      # a que só faz sombra fica de fora

## O pingo solto no cotovelo dela parece uma pata perdida quando o braço dobra no galope: aqui ele fica de fora.
static func _sem_pingo(m: MeshInstance3D) -> void:
	if _limpa == null:
		var a := (m.mesh as ArrayMesh).surface_get_arrays(0); var v: PackedVector3Array = a[Mesh.ARRAY_VERTEX]; var f: PackedInt32Array = a[Mesh.ARRAY_INDEX]; var g := PackedInt32Array(); var c := AABB(Vector3(-0.285, 0.325, -0.045), Vector3(0.12, 0.19, 0.18))
		for i in range(0, f.size(), 3): if not (c.has_point(v[f[i]]) and c.has_point(v[f[i + 1]]) and c.has_point(v[f[i + 2]])): g.append(f[i]); g.append(f[i + 1]); g.append(f[i + 2])
		a[Mesh.ARRAY_INDEX] = g; _limpa = ArrayMesh.new(); (_limpa as ArrayMesh).add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, a); _limpa.surface_set_material(0, m.mesh.surface_get_material(0))
	var mt := m.get_surface_override_material(0); m.mesh = _limpa; m.set_surface_override_material(0, mt)

## Os movimentos do arquivo viram animações dentro do corpo.
static func _poe_clipes(ap: AnimationPlayer, s: Skeleton3D, clipes: Dictionary, ciclos: Array) -> void:
	var b := ap.get_animation_library(ap.get_animation_library_list()[0]); var raiz := ap.get_node(ap.root_node); var onde := String(raiz.get_path_to(s)) if s.is_inside_tree() else _caminho(raiz, s)
	for n: String in clipes:
		if b.has_animation(n): continue
		var c: Dictionary = clipes[n]; var a := Animation.new(); var k: int = c.n; a.length = c.dur; a.loop_mode = Animation.LOOP_LINEAR if n in ciclos else Animation.LOOP_NONE
		for o: String in c.rot:
			var q: Array = c.rot[o]; var tr := a.add_track(Animation.TYPE_ROTATION_3D); a.track_set_path(tr, NodePath("%s:%s" % [onde, o])); for i in k: a.rotation_track_insert_key(tr, minf(i / 30.0, a.length), Quaternion(q[i * 4], q[i * 4 + 1], q[i * 4 + 2], q[i * 4 + 3]).normalized())
		var th := a.add_track(Animation.TYPE_POSITION_3D); a.track_set_path(th, NodePath("%s:hips" % onde)); for i in k: a.position_track_insert_key(th, minf(i / 30.0, a.length), Vector3(c.h[i][0], c.h[i][1], c.h[i][2]))
		b.add_animation(n, a)

static func _caminho(de: Node, ate: Node) -> String:
	var l := PackedStringArray(); var n := ate
	while n != de and n != null: l.insert(0, String(n.name)); n = n.get_parent()
	return "/".join(l)

## O Sakray aprende a montar: os movimentos entram junto dos dele, uma vez por jogo.
static func ensina(mix: PoseMixer) -> void:
	if mix.clips.has("montado"): return
	for n: String in dados().heroi:
		var c: Dictionary = dados().heroi[n]; var k: int = c.n; var l: Array = []; var h := PackedVector3Array()
		for b in mix.ossos:
			var q: Array[Quaternion] = []; q.resize(k); q.fill(Quaternion.IDENTITY); var r: Array = c.rot.get(mix.skel.get_bone_name(b), [])
			if not r.is_empty(): for i in k: q[i] = Quaternion(r[i * 4], r[i * 4 + 1], r[i * 4 + 2], r[i * 4 + 3]).normalized()
			l.append(q)
		for v: Array in c.h: h.append(Vector3(v[0], v[1], v[2]))
		mix.clips[n] = {"dur": float(c.dur), "n": k, "rot": l, "h": h, "ciclo": bool(c.ciclo)}

## O corpo do menino sentado: a mesma malha, com as pernas abertas sobre o lombo. Feita uma vez, no carregamento.
static func senta(m: MeshInstance3D) -> Mesh:
	if _sentado: return _sentado
	var a := (m.mesh as ArrayMesh).surface_get_arrays(0); var v: PackedVector3Array = a[Mesh.ARRAY_VERTEX]; var n: PackedVector3Array = a[Mesh.ARRAY_NORMAL]
	var fora := _dos_bracos(m, a)
	for i in v.size():
		var p := v[i]; if fora[i] == 1 or p.y > 0.70 or absf(p.x) > 0.20 and p.y > 0.46: continue
		var l := signf(p.x) if p.x != 0.0 else 1.0; var w := smoothstep(0.70, 0.56, p.y); var meio := smoothstep(0.0, 0.05, absf(p.x)); var q := Vector3(l * 0.075, 0.62, -0.02); var j := Vector3(l * 0.10, 0.34, -0.01)
		var coxa := Basis.from_euler(Vector3(-1.02, l * 0.62, l * 0.30), EULER_ORDER_YXZ); var canela := Basis.from_euler(Vector3(0.36, l * 0.30, l * 0.10), EULER_ORDER_YXZ); var u := smoothstep(0.40, 0.29, p.y)
		var na_coxa := q + Basis.IDENTITY.slerp(coxa, w * lerpf(0.75, 1.0, meio)) * (p - q); var na_canela := q + coxa * (j - q) + canela * (p - j); v[i] = na_coxa.lerp(na_canela, u); n[i] = (Basis.IDENTITY.slerp(coxa, w) * n[i]).lerp(canela * n[i], u).normalized()
	a[Mesh.ARRAY_VERTEX] = v; a[Mesh.ARRAY_NORMAL] = n; var r := ArrayMesh.new(); r.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, a); r.surface_set_material(0, m.mesh.surface_get_material(0)); _sentado = r; return r

## Os braços soltos do menino pendem na altura das coxas: não podem dobrar junto com elas.
static func _dos_bracos(m: MeshInstance3D, a: Array) -> PackedByteArray:
	var r := PackedByteArray(); var nv := (a[Mesh.ARRAY_VERTEX] as PackedVector3Array).size(); r.resize(nv); var s := m.get_node(m.skeleton) as Skeleton3D; var o: PackedInt32Array = a[Mesh.ARRAY_BONES]; var w: PackedFloat32Array = a[Mesh.ARRAY_WEIGHTS]; var k := o.size() / nv; var sao := {}
	for i in m.skin.get_bind_count():
		var b := s.find_bone(m.skin.get_bind_name(i)) if m.skin.get_bind_name(i) != &"" else m.skin.get_bind_bone(i)
		while b >= 0:
			if s.get_bone_name(b) in ["solto", "cruz"]: sao[i] = true
			b = s.get_bone_parent(b)
	for i in nv: for q in k: if w[i * k + q] > 0.5 and sao.has(o[i * k + q]): r[i] = 1
	return r

## Dois ossos até um ponto (no espaço do esqueleto). A mão guarda a direção que tinha.
static func alcanca(s: Skeleton3D, ossos: Array, alvo: Vector3, polo: Vector3, peso := 1.0) -> void:
	if peso <= 0.001: return
	var a := s.get_bone_global_pose(ossos[0]).origin; var b := s.get_bone_global_pose(ossos[1]).origin; var h := s.get_bone_global_pose(ossos[2]); var c := h.origin; var l1 := a.distance_to(b); var l2 := b.distance_to(c)
	var m := c.lerp(alvo, peso); var d := clampf(a.distance_to(m), absf(l1 - l2) + 0.01, (l1 + l2) * 0.985); var u := (m - a).normalized(); m = a + u * d; var k := clampf((l1 * l1 + d * d - l2 * l2) / (2.0 * l1 * d), -1.0, 1.0)
	var p := (b - a).normalized().lerp(polo.normalized(), 0.6 * peso); p = (p - u * p.dot(u)).normalized(); var cot := a + u * l1 * k + p * l1 * sqrt(1.0 - k * k)
	_vira(s, ossos[0], b - a, cot - a); b = s.get_bone_global_pose(ossos[1]).origin; c = s.get_bone_global_pose(ossos[2]).origin; _vira(s, ossos[1], c - b, m - b)
	s.set_bone_pose_rotation(ossos[2], (s.get_bone_global_pose(ossos[1]).basis.get_rotation_quaternion().inverse() * h.basis.get_rotation_quaternion()).normalized())

static func _vira(s: Skeleton3D, o: int, de: Vector3, para: Vector3) -> void:
	var q := Quaternion(de.normalized(), para.normalized()); var g := s.get_bone_global_pose(o).basis.get_rotation_quaternion(); var pai := s.get_bone_global_pose(s.get_bone_parent(o)).basis.get_rotation_quaternion(); s.set_bone_pose_rotation(o, (pai.inverse() * q * g).normalized())

# ---------------------------------------------------------------- quem sobe e quem desce
func sobe(j: PlayerController, com: Villager = null) -> void:
	heroi = j; ensina(j.corpo.mix); j.set_physics_process(false); j.velocity = Vector3.ZERO; if j.estado != PlayerController.CENA: j.entra_em_cena()
	j.corpo.solta_gesto(); j.corpo.mix.alvo_corpo = 0.0; if com: poe_menino(com)
	modo = ""; j.corpo.segura = _agarra; _segura_quem()

func poe_menino(v: Villager) -> void:
	menino = v; v.na_garupa = true; v.segue(0.0); v.visible = true; var ms := InkMaterials.malhas(v.modelo); _malha_dele = ms[0].mesh; v.poe_sombra(false); ms[0].mesh = senta(ms[0]); v.modelo.position = Vector3.ZERO; v.modelo.rotation = Vector3.ZERO; _poe_clipes(v.ap, v.skel, dados().menino, ["garupa", "garupa_ri"]); v._clip = ""; v.ap.callback_mode_process = AnimationMixer.ANIMATION_CALLBACK_MODE_PROCESS_MANUAL

func desce_menino(p: Vector3, l := -1.0) -> void:
	if menino == null: return
	var v := menino; menino = null; var mi := InkMaterials.malhas(v.modelo)[0]; mi.mesh = _malha_dele; v.ap.callback_mode_process = AnimationMixer.ANIMATION_CALLBACK_MODE_PROCESS_IDLE; v.na_garupa = false; v.poe_sombra(true); v.rotation = Vector3.ZERO; v._clip = ""; v.toca("parado", 0.0); v.poe(p, l)

func desce(p: Vector3) -> void:
	var j := heroi; heroi = null; if j == null: return
	j.corpo.segura = Callable(); j.corpo.olhar = Vector3.INF; j.corpo.rotation = Vector3(0, j.corpo.rotation.y, 0); j.corpo.position = Vector3.ZERO; j.set_physics_process(true); j.aparece(p, lado); j.corpo.base("pousar", 0.12)

# ---------------------------------------------------------------- o que ela faz
## v em m/s. Abaixo de 3 ela anda; acima, galopa.
func anda(v: float) -> void:
	if modo == "voo" and _voo < 1.0: return
	if v < 0.25: _toca("parada", 0.28, 1.0)
	elif v < 3.2: _toca("passo", 0.22, clampf(v / PASSO, 0.6, 1.9))
	else: _toca("galope", 0.10 if modo != "voo" else 0.06, clampf(v / GALOPE, 0.70, 1.45), 0.44 if modo == "voo" else -1.0)

func salta(seg: float) -> void: _voo = 0.0; _voo_d = maxf(seg, 0.1); modo = "voo"; corpo.ap.play("voo", 0.07); corpo.ap.speed_scale = 1.0 / _voo_d
func freia(seg := 1.0) -> void: modo = "freia"; corpo.ap.play("freia", 0.10); corpo.ap.speed_scale = 1.0 / seg
func gesto(nome: String, vel := 1.0) -> void: modo = nome; corpo.ap.play(nome, 0.18); corpo.ap.speed_scale = vel

func _toca(nome: String, fade: float, vel: float, fase := -1.0) -> void:
	if modo != nome: modo = nome; corpo.ap.play(nome, fade); if fase >= 0.0: corpo.ap.seek(fase * corpo.ap.current_animation_length)
	corpo.ap.speed_scale = vel

func fase() -> float: var ap := corpo.ap; return ap.current_animation_position / maxf(ap.current_animation_length, 0.01) if ap.is_playing() else 1.0
func param(n: StringName, v: Variant) -> void: corpo.param(n, v)
func poe_some(v: float) -> void: some = v; corpo.param("some", v); corpo.visible = v < 0.995
func centro() -> Vector3: return global_position + Vector3(0, 0.95, 0)
func boca() -> Vector3: return corpo.osso("jaw")

# ---------------------------------------------------------------- quadro a quadro
func _process(dt: float) -> void:
	dt = minf(dt, 0.05); _t += dt; ri = maxf(ri - dt, 0.0); yaw = lerp_angle(yaw, olha_y * lado, 1.0 - exp(-dt * 6.0)); corpo.rotation = Vector3(-_incl, yaw, 0); corpo.ap.advance(dt)
	if modo == "voo": _voo = minf(_voo + dt / _voo_d, 1.0)
	if heroi or menino: _senta(dt)

## A ladeira que ela sobe ou desce, em radianos (positivo = subindo).
func inclina(a: float, k := 1.0) -> void: _incl = lerpf(_incl, a, k)

func _segura_quem() -> void:
	if heroi: _posto(heroi.corpo.mix, "")

func _posto(mx: PoseMixer, _de: String) -> void:
	var n := "montado_parado"
	match modo:
		"galope": n = "montado_baixo" if baixa else "montado_pinta" if pinta else "montado"
		"passo": n = "montado_passo"
		"voo": n = "montado_pinta" if pinta else "montado_voo"
		"freia": n = "montado_voo"
	if mx.base.nome != n: mx.tocar(mx.base, n, 0.16 if modo in ["voo", "galope"] else 0.28, 0.0)
	mx.base.vel = 0.0                                                                    # o relógio é o dela
	if n == "montado_parado": mx.base.t = _t
	elif modo == "voo" and not pinta: mx.base.t = _voo
	elif modo == "freia": mx.base.t = lerpf(0.72, 1.0, smoothstep(0.5, 1.0, fase()))
	else: mx.base.t = fase() * float(mx.base.clip.dur)

func _senta(_dt: float) -> void:
	var s := corpo.skel; var gt := s.global_transform; var col := gt * s.get_bone_global_pose(_i_col); var a := gt * s.get_bone_global_pose(_i_quad).origin; var b := gt * s.get_bone_global_pose(_i_peito).origin; var d := (b - a).normalized(); var pit := -asin(clampf(d.y, -1.0, 1.0)) + 0.05
	var nivel := Basis(Vector3.UP, yaw)
	if heroi:
		_posto(heroi.corpo.mix, modo); var onde: Array = LOMBO.heroi; var base := nivel * Basis(Vector3.RIGHT, pit * 0.55); var p := col * (onde[0] as Vector3) - base * Vector3(0, onde[1], 0); heroi.global_position = p; heroi.corpo.global_basis = base; heroi.lado = lado; heroi._yaw = yaw; var pe := gt * s.get_bone_global_pose(_i_peito); var inv := heroi.corpo.skel.global_transform.affine_inverse()
		var corre := modo in ["galope", "voo", "freia"]; var pelo: Vector3 = PELO.longe if corre else PELO.perto
		for q: String in ["L", "R"]: var x := 1.0 if q == "L" else -1.0; _w[q] = move_toward(_w[q], 0.0 if q == "R" and (pinta or not corre) else 1.0, _dt * 5.0); var al: Vector3 = inv * (pe * (pelo * Vector3(x, 1, 1))); _maos[q] = al if not _maos.has(q) else (_maos[q] as Vector3).lerp(al, 1.0 - exp(-_dt * 22.0))
		if heroi.corpo.pincel == Vector3.INF: heroi.corpo.olhar = heroi.global_position + Vector3(lado * 5.0, 1.75, 4.2)      # olha para onde vai, um pouco para a câmera
	if menino:
		var onde: Array = LOMBO.menino; _dobra = lerpf(_dobra, 0.55 if baixa else 0.0, 1.0 - exp(-_dt * 14.0)); var base := nivel * Basis(Vector3.BACK, 0.13 * lado) * Basis(Vector3.RIGHT, pit * 0.7 + _dobra); menino.global_transform = Transform3D(base, gt * s.get_bone_global_pose(_i_quad) * ((onde[0] as Vector3) * Vector3(lado, 1, 1)) - base * Vector3(0, onde[1], 0)); menino.toca("garupa_ri" if ri > 0.0 else "garupa", 0.25); menino.ap.advance(_dt); _abraca()

## As mãos dele no pelo dela, depois que o corpo dele já tem a pose do quadro (chamado por HeroBody).
func _agarra() -> void:
	if heroi == null or _maos.is_empty(): return
	var s := heroi.corpo.skel; for q: String in ["L", "R"]: alcanca(s, [s.find_bone("arm_" + q), s.find_bone("fore_" + q), s.find_bone("hand_" + q)], _maos[q], Vector3(0.9 if q == "L" else -0.9, -0.5, -0.5), _w[q])

## O menino vai agarrado na cintura do Sakray; rindo, ele solta uma das mãos.
func _abraca() -> void:
	var s := menino.skel; var i := s.find_bone("ombro_R"); if i < 0 or heroi == null: return
	menino._poe_bracos(false); var h := heroi.corpo.skel; var cint := h.global_transform * h.get_bone_global_pose(h.find_bone("spine")); var inv := s.global_transform.affine_inverse()
	for q: String in ["L", "R"]: var x := 1.0 if q == "L" else -1.0; alcanca(s, [s.find_bone("ombro_" + q), s.find_bone("ante_" + q), s.find_bone("mao_" + q)], inv * (cint * Vector3(x * 0.15, 0.03, -0.03)), Vector3(x, -0.6, -0.2), 1.0)
