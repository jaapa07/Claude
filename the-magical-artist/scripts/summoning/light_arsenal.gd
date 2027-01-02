class_name LightArsenal
extends Node3D
## Golpe especial "Portal das Luzes": o livro solta uma coluna de luz, portais se abrem em leque
## e deles saem lanças, espadas e escudos. A um gesto do Sakray as armas voam; os escudos ficam girando em volta dele.

signal acertou(pos: Vector3, tipo: String)
signal acabou

const LEQUE := ["lanca", "espada", "lanca", "espada", "lanca", "espada", "lanca"]
var corpo: HeroBody
var frente := Vector3.RIGHT                 # direção do ataque
var alvos: Callable                         # função que devolve Array[Vector3] com os pontos a acertar
var t := 0.0
var portais: Array[LightPortal] = []
var armas: Array = []                       # {arma, portal, i, solta, vel, alvo, t}
var escudos: Array[InkWeapon] = []
var guarda := 0.0                           # segundos que os escudos ainda protegem
var _seloz: LightPortal
var _coluna: MeshInstance3D
var _lancou := false
var _fechou := false

func comeca(h: HeroBody, dir: Vector3, busca := Callable()) -> void:
	corpo = h; frente = dir.normalized(); alvos = busca; global_position = h.global_position; t = 0.0
	h.livro.tamanho = 1.5; h.alvo_livro = 1.0; h.livro_solto = _lugar_livro(); h.livro.folheia("lanca", 7, 1.0); h.livro.alvo_luz = 1.3; h.livro.alto = 2.0; h.gesto("despertar", 0.12, 1.25); h.mix.alvo_corpo = 1.0
	_coluna = MeshInstance3D.new(); _coluna.mesh = BookBody.cone(0.5, 1.5, 9.0); _coluna.material_override = BookBody._mat("res://assets/shaders/facho.gdshader"); _coluna.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; add_child(_coluna); _coluna.position = Vector3(0, 0.02, -0.75); _coluna.material_override.set_shader_parameter("riscos", 7.0); _coluna.material_override.set_shader_parameter("comprido", 0.35)

func _lugar_livro() -> Vector3: return corpo.global_position + Vector3(0, 1.18, 0) + corpo.global_basis.z.normalized() * 0.62

func _abre_leque() -> void:
	var n := LEQUE.size()
	for i in n:
		var a := deg_to_rad(lerpf(8.0, 172.0, float(i) / (n - 1))); var p := LightPortal.new(0.60 if i % 2 == 0 else 0.72); add_child(p); p.position = Vector3(cos(a) * 2.55 - frente.x * 0.5, 1.75 + sin(a) * 1.75, -0.55 - 0.45 * sin(a)); p.aponta(frente * 0.80 + Vector3(0, -0.10, 0.62)); portais.append(p)
		var w := InkWeapon.new(LEQUE[i]); add_child(w); w.visible = false; armas.append({"arma": w, "portal": p, "i": i, "solta": -1.0, "alvo": Vector3.ZERO, "ini": 0.62 + 0.075 * i, "de": Vector3.ZERO, "fim": false})
	for s: float in [-1.0, 1.0]:
		var p := LightPortal.new(0.95); add_child(p); p.position = Vector3(s * 1.85, 0.98, 0.55); p.aponta(Vector3(s * 0.35, 0.0, 1.0)); portais.append(p); var w := InkWeapon.new("escudo" if s < 0 else "escudo2"); add_child(w); w.visible = false; w.set_meta("portal", p); w.set_meta("lado", s); escudos.append(w)
	for w: Node in find_children("*", "MeshInstance3D", true, false): if w.mesh is ArrayMesh: w.lod_bias = 0.12        # nove armas no ar, em pleno clarão: bastam as versões leves

func _process(dt: float) -> void:
	var a := t; t += dt
	if corpo == null: return
	if t <= 3.6: corpo.livro_solto = _lugar_livro()
	var fc := clampf((t - 0.15) / 0.5, 0, 1) * (1.0 - clampf((t - 2.1) / 0.6, 0, 1)); _coluna.visible = fc > 0.01; _coluna.material_override.set_shader_parameter("forca", fc * 0.38); _coluna.material_override.set_shader_parameter("sobe", fc * 1.15)
	if a < 0.30 and t >= 0.30: _seloz = LightPortal.new(2.3); add_child(_seloz); _seloz.position = Vector3(0, 2.25, -1.35); _seloz.aponta(Vector3(0, 0, 1)); _seloz.abre(0.5); _abre_leque()
	if portais.is_empty(): return
	for d: Dictionary in armas: _arma(d, dt)
	for e in escudos: _escudo(e)
	if a < 1.62 and t >= 1.62: corpo.gesto("comandar_golpe", 0.10); corpo.mix.alvo_corpo = 1.0
	if a < 1.80 and t >= 1.80: _lancou = true; _mira()
	if not _fechou and t >= 3.0: _fechou = true; _seloz.fecha(0.45); corpo.livro.alvo_luz = 0.0; corpo.alvo_livro = 0.0; corpo.solta_gesto(); corpo.mix.alvo_corpo = 0.0
	if t > 3.6 and corpo.livro_solto.is_finite(): corpo.livro.tamanho = 1.0; corpo.livro.alto = 1.0; corpo.livro_solto = Vector3.INF
	if t > 3.7 and guarda <= 0.0 and armas.all(func(d: Dictionary) -> bool: return d.fim): acabou.emit(); queue_free()

## Uma cena da história começou no meio: os portais se fecham já e o livro volta ao tamanho dele.
func recolhe() -> void:
	set_process(false); guarda = 0.0; _coluna.visible = false; corpo.livro.tamanho = 1.0; corpo.livro.alto = 1.0; corpo.livro.alvo_luz = 0.0; corpo.alvo_livro = 0.0; corpo.livro_solto = Vector3.INF
	if _seloz and is_instance_valid(_seloz): _seloz.fecha(0.25)
	for p: Variant in portais: if is_instance_valid(p): (p as LightPortal).fecha(0.25)
	for d: Dictionary in armas: if not d.fim: d.fim = true; _desfaz(d.arma)
	for e in escudos: _desfaz(e)
	await get_tree().create_timer(0.8, false).timeout; queue_free()

func _mira() -> void:
	var l: Array = alvos.call() if alvos.is_valid() else []; guarda = 6.0
	for d: Dictionary in armas:
		var c := corpo.global_position; var p: Vector3 = l[int(d.i) % l.size()] if l.size() > 0 else c + frente * (5.0 + 0.8 * int(d.i)) + Vector3(0, 0.3, 0.7 * sin(int(d.i) * 2.1)); d.alvo = p + Vector3(randf_range(-.25, .25), randf_range(-.2, .25), randf_range(-.2, .2)); d.solta = 1.80 + 0.085 * int(d.i)

func _arma(d: Dictionary, dt: float) -> void:
	if d.fim: return
	var w: InkWeapon = d.arma; var c := float(InkWeapon.TIPOS[w.tipo].ponta)
	if d.has("saiu") and d.saiu: d.portal = null
	var p: LightPortal = d.portal; var n := p.global_basis.z.normalized() if p else Vector3.UP
	if p and t < 1.7:
		if p.aberto == 0.0 and t > float(d.ini) - 0.28: p.abre(0.30)
	if float(d.solta) < 0.0 or t < float(d.solta):                            # emerge devagar e treme, presa no portal
		var u := clampf((t - float(d.ini)) / 0.55, 0, 1); u = 1.0 - pow(1.0 - u, 3.0)
		if u > 0.0 and not w.visible: w.visible = true; w.rastro.limpa(); p.pulsa(0.9)
		w.quaternion = Quaternion(Vector3.UP, n) * Quaternion(Vector3.UP, t * 0.8 + float(d.i)); w.position = p.position + n * (lerpf(-c - 0.05, 0.12, u) + 0.02 * sin(t * 5.0 + float(d.i))); w.atravessa(p); d.de = w.position; return
	if not d.has("voa"): d.voa = true; p.pulsa(1.6); w.rastro.estilo("raio"); w.rastro.limpa(); w.rastro.vida = 0.32; d.p0 = w.position; d.q0 = w.quaternion; d.saiu = false
	var u := t - float(d.solta); const SAI := 0.11                                # primeiro atravessa inteira, depois vira para o alvo
	if u < SAI: w.position = (d.p0 as Vector3) + n * (2.0 * c + 0.1) * (u / SAI) * (u / SAI); w.atravessa(p); w.rastro.ponto(w.ponta(), 0.16, 1.0); return
	var ate: Vector3 = d.alvo
	if not d.saiu: d.saiu = true; w.atravessa(null); p.fecha(0.35); d.p1 = w.global_position; d.dur = clampf(ate.distance_to(d.p1) / 27.0, 0.14, 0.40)
	var f := clampf((u - SAI) / float(d.dur), 0, 1); var de: Vector3 = d.p1; var dir := (ate - de).normalized(); var mira := Quaternion(Vector3.UP, dir) if absf(dir.y) < 0.999 else Quaternion.IDENTITY; var g := f * (0.55 + 0.45 * f)
	w.global_position = de.lerp(ate - dir * c * 0.8, g) + Vector3(0, 0.25 * sin(PI * f), 0); w.global_basis = Basis((d.q0 as Quaternion).slerp(mira, minf(f * 3.0, 1.0)) * Quaternion(Vector3.UP, f * 9.0)); w.rastro.ponto(w.ponta(), 0.20 if w.tipo == "lanca" else 0.30, 1.0)
	if f >= 1.0: d.fim = true; acertou.emit(ate, w.tipo); _desfaz(w)

func _desfaz(w: InkWeapon) -> void:
	var tw := create_tween(); tw.tween_method(func(v: float) -> void: w.parametro("some", v), 0.0, 1.0, 0.45).set_delay(0.12); tw.tween_callback(w.hide)

func _escudo(w: InkWeapon) -> void:
	var s: float = w.get_meta("lado"); var u := clampf((t - 0.85) / 0.6, 0, 1); u = 1.0 - pow(1.0 - u, 3.0)
	if t < 0.62: return
	if t < 1.65:
		var p: LightPortal = w.get_meta("portal"); var n := p.global_basis.z.normalized(); w.set_meta("face", n)
		if p.aberto == 0.0 and t < 1.6: p.abre(0.3)
		if u <= 0.0: return
		if not w.visible: w.visible = true; p.pulsa(1.0)
		w.quaternion = Quaternion(Vector3(0, 0, 1), n); w.position = p.position + n * lerpf(-0.35, 0.42, u); w.atravessa(p); return
	if not w.has_meta("solto"): w.set_meta("solto", w.global_position); w.atravessa(null); (w.get_meta("portal") as LightPortal).fecha(0.4); w.remove_meta("portal")
	var face: Vector3 = w.get_meta("face")
	guarda = maxf(guarda - get_process_delta_time() * 0.5, 0.0); var k := smoothstep(1.65, 2.2, t); var a := t * 2.6 + (0.0 if s > 0 else PI); var c := corpo.global_position + Vector3(cos(a) * 1.15, 1.0 + 0.06 * sin(t * 3.0 + s), sin(a) * 1.15); w.global_position = (w.get_meta("solto") as Vector3).lerp(c, k); w.global_basis = Basis(Vector3.UP, PI / 2 - a) if k > 0.5 else Basis(Quaternion(Vector3(0, 0, 1), face).slerp(Quaternion(Vector3.UP, PI / 2 - a), k * 2.0))
	if t > 2.4 and guarda <= 0.6: w.parametro("some", 1.0 - guarda / 0.6); w.visible = guarda > 0.0
