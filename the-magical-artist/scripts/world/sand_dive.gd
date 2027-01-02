class_name SandDive
extends Node3D
## Um braço do mar de baixo (capítulo 11): ele abre a areia com o pincel e mergulha. A duna aparece em corte, como um aquário, e ele nada livre lá dentro.
## Fica em "deserto": {"canais": [{id, a, b, fundo}]} na fase; o que há dentro vem da missão (enche). Tem o jeito das lacunas (id, que, feita, d, pinta): a história o abre com o passo "lacuna".
##
## Nadar: a direção leva para qualquer lado; esquivar é a arrancada, que quebra tampão de areia e espanta medusa. O fôlego são bolhas em volta dele: ao acabar, a areia o devolve na boca mais perto, sem ferir.

signal pronta(id: String)
signal saiu(lado: float)                       # -1 pela boca da esquerda, 1 pela da direita
signal pegou(n: int)
const PASTA := "res://assets/environments/deserto/"
const Z := 4.2                                 # por onde ele nada: na frente do corte
const CORTE := 2.95
const BOLHAS := 6
const FOLEGO := 3.4                            # segundos de cada bolha
var id := ""
var que := "canal"
var feita := false
var d := {}
var a := 0.0
var b := 0.0
var fundo := 7.0
var dentro := false
var coisas: Array[Dictionary] = []             # {que, no, x, y, ...}
var conchas := 0
var ar := float(BOLHAS)
var _painel: MeshInstance3D
var _mat: ShaderMaterial
var _corte: ShaderMaterial
var _chao: Array[MeshInstance3D] = []
var _v := Vector2.ZERO
var _p := Vector2.ZERO
var _arranca := 0.0
var _pausa := 0.0
var _tonto := 0.0
var _t := 0.0
var _anel: MeshInstance3D
var _bolhas: Array[MeshInstance3D] = []
var _rastro := 0.0
var _boca := 0.0                               # por onde entrou: x
var _saindo := false
var _antes := {}

func _init(dados: Dictionary) -> void: d = dados; d.historia = true; id = d.id; a = d.a; b = d.b; fundo = d.get("fundo", 7.0); name = "canal_" + id; a0 = a; b0 = b

# ---- o mar grande (scripts/world/sea_place.gd). NOVOS: que braços o usam; os outros ficam com o aquário
const NOVOS := ["braco_1", "braco_2", "braco_3"]
var mar: Node3D                                # SeaPlace
const LUGAR := "res://scripts/world/sea_place.gd"
var tem := {}                                  # o que ele já trouxe de lá: {número do item: true}
var a0 := 0.0                                  # as medidas de cima; a e b valem as de baixo enquanto ele nada
var b0 := 0.0
var _itens: Array = []
func grande() -> bool: return id in NOVOS

func terra(x: float) -> float: return (get_parent() as Node3D).nivel.terreno(x)
func bocas() -> Array: return [a + 1.6, b - 1.6]
func perto(p: Vector3) -> bool: return not feita and (absf(p.x - a - 1.6) < 1.7 or absf(p.x - b + 1.6) < 1.7)
func na_boca(p: Vector3) -> bool: return feita and not dentro and (absf(p.x - a - 1.6) < 1.5 or absf(p.x - b + 1.6) < 1.5)
func ja() -> void: if not feita: feita = true; _aneis()

# ---------------------------------------------------------------- abrir a areia
## Um círculo em volta dos pés: a areia vira água dentro dele.
func pinta(rito: PaintRitual) -> float:
	if feita: return 1.0
	var j := Game.jogador; var x: float = a + 1.6 if absf(j.global_position.x - a) < absf(j.global_position.x - b) else b - 1.6; var s := -1.0 if x < (a + b) * 0.5 else 1.0; var o := Vector3(x, terra(x), 0.6)
	Game.cam.cena(o + Vector3(s * 1.2, 4.4, 6.2), o + Vector3(0, 0.1, 0), 1.0, 40.0); await j.vai_para(o + Vector3(s * 1.9, 0, 0), 3.0); j.vira(o)
	var plano := Node3D.new(); add_child(plano); plano.global_position = o + Vector3(0, 0.08, 0); plano.rotation.x = -PI / 2.0; var l := PackedVector2Array(); for i in 49: var g := PI * 0.5 + TAU * 1.04 * i / 48.0; l.append(Vector2(cos(g) * 1.25, sin(g) * 0.95))
	var agua := _poca(x); agua.scale = Vector3.ONE * 0.01; var nota: float = await rito.conduz("", plano, [l], func(u: float) -> void: agua.scale = Vector3.ONE * maxf(u * u, 0.01), 1.0); rito.larga_pincel(); agua.queue_free()
	Sound.toca("molha", -2.0, 0.8); Sound.toca("onda_longe", -4.0, 1.2); Game.combate.fx.respingo(o, Vector3.UP, 5.0, 26, InkFx.AZUL, 0.13, 0.9); Game.combate.fx.onda(o + Vector3(0, 0.1, 0), 2.6, Color("5cc8ff"), 0.9); Game.cam.treme(0.25); ja(); rito.guarda(); plano.queue_free()
	await get_tree().create_timer(0.6, false).timeout; pronta.emit(id); return nota

func _aneis() -> void: for x: float in bocas(): _poca(x)
## A boca aberta: uma poça azul que respira na areia.
func _poca(x: float) -> MeshInstance3D:
	var n := MeshInstance3D.new(); var q := QuadMesh.new(); q.size = Vector2(3.1, 2.5); n.mesh = q; var m := ShaderMaterial.new(); m.shader = load(PASTA + "boca.gdshader"); n.material_override = m; n.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; add_child(n); var i := atan2(terra(x + 0.6) - terra(x - 0.6), 1.2); n.global_transform = Transform3D(Basis(Vector3.BACK, i) * Basis(Vector3.RIGHT, -PI / 2.0), Vector3(x, terra(x) + 0.07, 0.6)); return n

# ---------------------------------------------------------------- o aquário
func _monta() -> void:
	if _painel: return
	var st := SurfaceTool.new(); st.begin(Mesh.PRIMITIVE_TRIANGLES); var n := int((b - a + 44.0) / 0.5); var x0 := a - 22.0
	for i in n + 1:
		var x := x0 + 0.5 * i; var y := terra(x) - 0.02; for v: float in [0.0, 18.0]: st.set_uv(Vector2(x, v)); st.set_normal(Vector3.BACK); st.add_vertex(Vector3(x, y - v, CORTE))
	for i in n: var k := i * 2; for q: int in [k, k + 2, k + 1, k + 1, k + 2, k + 3]: st.add_index(q)
	_mat = ShaderMaterial.new(); _mat.shader = load(PASTA + "mar_de_baixo.gdshader"); _mat.set_shader_parameter("a", a); _mat.set_shader_parameter("b", b); _mat.set_shader_parameter("fundo", fundo)
	_painel = MeshInstance3D.new(); _painel.mesh = st.commit(); _painel.material_override = _mat; _painel.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; add_child(_painel); _painel.visible = false
	_corte = (load("res://scripts/world/desert.gd").areia() as ShaderMaterial); _corte.shader = load(PASTA + "areia_corte.gdshader")
	for i in BOLHAS: var e := MeshInstance3D.new(); var s := SphereMesh.new(); s.radius = 0.075; s.height = 0.15; s.radial_segments = 10; s.rings = 5; e.mesh = s; var m := StandardMaterial3D.new(); m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; m.albedo_color = Color("dff6ff"); e.material_override = m; e.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; add_child(e); e.visible = false; _bolhas.append(e)

func _corta(sim: bool, seg := 0.7) -> void:
	_monta(); if _chao.is_empty(): for n in (get_parent() as Node3D).nivel.get_children(): if n is MeshInstance3D and (n as MeshInstance3D).material_override is ShaderMaterial and ((n as MeshInstance3D).material_override as ShaderMaterial).shader.resource_path.ends_with("areia.gdshader") and (n as MeshInstance3D).mesh.get_aabb().size.x > 6.0: _chao.append(n)
	_painel.visible = true; var de := 12.0 if sim else CORTE; var para := CORTE if sim else 12.0
	if sim: _corte.set_shader_parameter("corte", de); _antes.mat = _chao[0].material_override; for n in _chao: n.material_override = _corte
	var tw := create_tween().set_parallel().set_trans(Tween.TRANS_SINE); tw.tween_method(func(v: float) -> void: _corte.set_shader_parameter("corte", v), de, para, seg); tw.tween_method(func(v: float) -> void: _mat.set_shader_parameter("acende", v), 0.0 if sim else 1.0, 1.0 if sim else 0.0, seg); await tw.finished
	if not sim: _painel.visible = false; for n in _chao: n.material_override = _antes.mat

# ---------------------------------------------------------------- o que há lá embaixo
## itens: [["concha", x, y], ["ar", x, y], ["tampao", x, y], ["medusa", x, y, sobe, seg], ["coral", x, peça, tamanho], ["corrente", x0, x1, y0, y1, vx, vy], ["pedra", x, y, raio], ["achado", x, y, nome]]   y = metros abaixo da areia
func enche(itens: Array) -> void:
	_itens = itens; tem.clear()
	if grande(): coisas.clear(); conchas = 0; return
	_monta(); for c in coisas: if is_instance_valid(c.get("no")): c.no.queue_free()
	coisas.clear(); conchas = 0
	for q: Array in itens:
		var c := {"que": q[0], "x": float(q[1]), "vale": true}; var k: String = q[0]
		if k == "coral":
			var n := WorldKit.peca("ds_" + String(q[2])); add_child(n); n.scale = Vector3.ONE * float(q[3]); n.position = Vector3(q[1], terra(q[1]) - fundo + 0.45, CORTE + 0.55); n.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; c.no = n; c.vale = false
		elif k == "corrente": c.merge({"x1": q[2], "y0": q[3], "y1": q[4], "v": Vector2(q[5], q[6])}); c.no = _fitas(c)
		else:
			c.y = float(q[2]); var n: Node3D
			match k:
				"concha", "achado": n = WorldKit.peca("ds_concha"); n.scale = Vector3.ONE * (0.55 if k == "concha" else 1.0)
				"tampao": n = WorldKit.peca("ds_pilar_areia")
				"pedra": n = WorldKit.peca("rocha_c"); n.scale = Vector3.ONE * float(q[3]) * 0.9; c.raio = float(q[3])
				"ar": n = _bolha_grande()
				"medusa": n = Medusa.new(); c.sobe = float(q[3]) if q.size() > 3 else 1.6; c.seg = float(q[4]) if q.size() > 4 else 4.0
			add_child(n); n.position = Vector3(c.x, terra(c.x) - c.y, Z if k != "pedra" else CORTE + 0.9); c.no = n
			if n is MeshInstance3D: n.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
			if k in ["concha", "achado"]: _luz_de(n, k)
		coisas.append(c)
	_mostra(false)

func _luz_de(n: Node3D, k: String) -> void: var h := StoryScene.quadro(UiKit.tx("botao.png"), Vector2(1.5, 1.5) if k == "concha" else Vector2(2.4, 2.4)); var m: StandardMaterial3D = h.material_override; m.blend_mode = BaseMaterial3D.BLEND_MODE_ADD; m.albedo_color = Color(0.45, 0.80, 1.0, 0.34) if k == "concha" else Color(1.0, 0.80, 0.35, 0.5); n.add_child(h); h.position.z = -0.25
func _bolha_grande() -> Node3D: var n := StoryScene.quadro(UiKit.tx("botao.png"), Vector2(0.95, 0.95)); var m: StandardMaterial3D = n.material_override; m.blend_mode = BaseMaterial3D.BLEND_MODE_ADD; m.albedo_color = Color(0.75, 0.95, 1.0, 0.85); return n
func _mostra(sim: bool) -> void: for c in coisas: if is_instance_valid(c.get("no")): c.no.visible = sim

## A corrente se vê: fios claros que correm no rumo dela.
func _fitas(c: Dictionary) -> Node3D:
	var n := MeshInstance3D.new(); var q := QuadMesh.new(); q.size = Vector2(float(c.x1) - c.x, float(c.y1) - c.y0); n.mesh = q; var m := ShaderMaterial.new(); m.shader = load(PASTA + "corrente.gdshader"); m.set_shader_parameter("rumo", c.v); n.material_override = m; n.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; add_child(n); var mx: float = (c.x + c.x1) * 0.5; n.position = Vector3(mx, terra(mx) - (float(c.y0) + c.y1) * 0.5, CORTE + 0.2); return n

# ---------------------------------------------------------------- o mergulho
func mergulha() -> void:
	if dentro: return
	if Game.missoes.explorando: quer_sair = 1.0 if _perto_de(Game.jogador.global_position.x) < (a + b) * 0.5 else -1.0      # passeando, a saída é sempre a do outro lado
	if grande(): _mergulha_no_mar(); return
	var j := Game.jogador; var m := Game.missoes; dentro = true; _saindo = false; _tonto = 0.0; _arranca = 0.0; ar = float(BOLHAS); m.mergulho = self; m.passeio.desce(); m.recolhe(); j.arma.solta(); j.pincel.solta(); j.recolhe_especial(); j.estado = PlayerController.CENA; Game.hud.oferece("")
	_boca = a + 1.6 if absf(j.global_position.x - a) < absf(j.global_position.x - b) else b - 1.6; j.set_physics_process(false); j.velocity = Vector3.ZERO; _corta(true); _mostra(true)
	Sound.toca("pulo"); j.corpo.base("pular", 0.05); var de := j.global_position; var topo := Vector3(_boca, terra(_boca), Z); var tw := create_tween(); tw.tween_method(func(u: float) -> void: j.global_position = de.lerp(topo, u) + Vector3(0, 1.7 * sin(PI * u) - 0.6 * u, 0); j.corpo.rotation.x = 1.9 * smoothstep(0.35, 1.0, u), 0.0, 1.0, 0.62); _antes.cam = {"dist": Game.cam.dist, "altura": Game.cam.altura, "luta": Game.cam.luta}; await tw.finished
	Sound.toca("molha", 0.0, 0.8); Sound.abafa(true, 0.4); Game.combate.fx.respingo(topo, Vector3.UP, 6.0, 26, InkFx.AZUL, 0.13, 0.8); j.corpo.rotation.x = 0.0; j.corpo.base("nadar" if _tem("nadar") else "cair", 0.2); _p = Vector2(_boca, 1.4); _v = Vector2(0, 5.0); _t = 0.0; for e in _bolhas: e.visible = true
	Game.hud.dica("esquivar", "Arrancada: quebra areia dura")

## Salta na boca, a tinta cobre a tela e ele já está lá embaixo. A volta é igual.
func _mergulha_no_mar() -> void:
	var j := Game.jogador; var m := Game.missoes; var h := Game.hud; var w: Node3D = (get_parent() as Node3D).nivel; var des: Node3D = get_parent(); dentro = true; _saindo = false; m.mergulho = self; m.passeio.desce(); m.recolhe(); j.arma.solta(); j.pincel.solta(); j.recolhe_especial(); j.estado = PlayerController.CENA; h.oferece("")
	_boca = _perto_de(j.global_position.x); j.set_physics_process(false); j.velocity = Vector3.ZERO; var protegia: bool = des.protegido; des.protegido = true
	Sound.toca("pulo"); j.corpo.base("pular", 0.05); var de := j.global_position; var topo := Vector3(_boca, terra(_boca), 0.6); var tw := create_tween(); tw.tween_method(func(u: float) -> void: j.global_position = de.lerp(topo, u) + Vector3(0, 1.7 * sin(PI * u) - 0.9 * u, 0); j.corpo.rotation.x = 1.9 * smoothstep(0.35, 1.0, u), 0.0, 1.0, 0.62); await tw.finished
	Sound.toca("molha", 0.0, 0.8); Sound.abafa(true, 0.4); Game.combate.fx.respingo(topo, Vector3.UP, 6.0, 26, InkFx.AZUL, 0.13, 0.8); j.corpo.visible = false; await h.veu.cobre(0.3)
	var lugar: GDScript = load(LUGAR); mar = lugar.new(); w.get_parent().add_child(mar); mar.global_position = Vector3((a0 + b0) * 0.5, topo.y + lugar.ABAIXO, 0.0); await mar.monta(self, _itens, tem); w.visible = false; a = mar.global_position.x - mar.boca - 1.6; b = mar.global_position.x + mar.boca + 1.6
	j.global_position = mar.global_position; j.move_and_slide(); j.corpo.visible = true; j.corpo.rotation.x = 0.0; j.corpo.base("nadar", 0.05); mar.poe(_boca); await get_tree().process_frame; await get_tree().process_frame; h.veu.lava(0.5); h.dica("esquivar", "Arrancada: quebra areia dura" if _itens.any(func(q: Array) -> bool: return q[0] == "tampao") else "Arrancada: nada bem mais rápido")
	var s: Array = await mar.saiu_por; _saindo = true; var lado: float = s[0]; await h.veu.cobre(0.3)
	for c: Dictionary in mar._coisas: if c.que == "achado" and c.vale: coisas = [{"que": "achado", "vale": true, "no": null, "i": c.i}]
	var pena: bool = mar.tarefas.pena; j.arma.solta(); mar.desmonta(); mar = null; w.visible = true; a = a0; b = b0; des.protegido = protegia; var x: float = bocas()[0 if lado < 0.0 else 1]; var o := Vector3(x, terra(x) - 0.9, 0.6); var fim := Vector3(x + 1.9 * lado, terra(x + 1.9 * lado) + 0.05, 0.4)
	j.corpo.transform = Transform3D(Basis(Vector3.UP, PI * 0.5 * lado), Vector3.ZERO); j.lado = lado; j.global_position = o; Game.cam._cena = 0.0; Game.cam.quer_cena = false; Game.cam.foco = fim; Game.cam.salta(); await get_tree().process_frame; h.veu.lava(0.4); Sound.abafa(false, 0.3); Sound.toca("molha", 0.0, 1.1); Game.combate.fx.respingo(o + Vector3(0, 0.9, 0), Vector3.UP, 7.0, 30, InkFx.AZUL, 0.14, 0.9); j.corpo.base("pular", 0.05)
	tw = create_tween(); tw.tween_method(func(u: float) -> void: j.global_position = o.lerp(fim, u) + Vector3(0, 2.3 * sin(PI * u), 0), 0.0, 1.0, 0.75); await tw.finished
	dentro = false; m.mergulho = null; j.set_physics_process(true); j.aparece(fim, lado); j.corpo.base("loco", 0.15); j.estado = PlayerController.CENA if Game.cena else PlayerController.LIVRE; Sound.toca("pouso"); h.tira_dica(); if pena: await m._da_premio("pena", fim + Vector3(0, 1.1, 0))
	saiu.emit(lado)
	if s[1] and h.voz: h.voz.ja("tinta", "A areia devolveu você. Respira, e vamos de novo.")

func _tem(n: String) -> bool: return Game.jogador.corpo.mix.clips.has(n)

func _process(dt: float) -> void:
	if mar or _painel == null or not dentro or _t < 0.0 or Game.menu or _saindo or not _painel.visible: return
	var j := Game.jogador; if j.is_physics_processing() or _v == Vector2.ZERO and _t == 0.0 and _p == Vector2.ZERO: return
	_t += dt; _pausa -= dt; _tonto -= dt; _arranca -= dt; ar -= dt / FOLEGO; var q := Game.direcao() if _tonto <= 0.0 else Vector2.ZERO
	if Input.is_action_pressed("pular"): q.y = -1.0
	if q.length() > 1.0: q = q.normalized()
	if (Input.is_action_just_pressed("esquivar") or Input.is_action_just_pressed("atacar")) and _pausa <= 0.0: var r := q if q.length() > 0.3 else Vector2(j.lado, 0); _v = r.normalized() * 12.5; _arranca = 0.34; _pausa = 0.62; Sound.toca("esquiva", -2.0, 0.7); Game.combate.fx.respingo(_no(_p), Vector3(-r.x, r.y, 0), 3.0, 10, [Color("dff6ff"), Color("7fd0ff")], 0.09, 0.6)
	var leva := Vector2.ZERO; for c in coisas: if c.que == "corrente" and _p.x > c.x and _p.x < c.x1 and _p.y > c.y0 and _p.y < c.y1: leva += c.v
	_v = _v.move_toward(q * 5.6 + leva, dt * ((9.0 if _arranca > 0.0 else 17.0) if q != Vector2.ZERO else 7.0)); if q == Vector2.ZERO: _v.y -= dt * 0.7
	_p += _v * dt; _parede(); _bate(dt); if absf(_v.x) > 0.4: j.lado = signf(_v.x)
	# o corpo aponta para onde nada
	var alvo := _no(_p) - Vector3(0, 0.85, 0); j.global_position = alvo; var c_: Node3D = j.corpo; var giro := clampf(atan2(-_v.y, absf(_v.x) + 0.6), -1.25, 1.25) * clampf(_v.length() / 3.0, 0.0, 1.0); var deita := 0.0 if _tem("nadar") else 1.15 * clampf(_v.length() / 3.0, 0.15, 1.0); _giro = lerp_angle(_giro, giro, 1.0 - exp(-dt * 9.0)); _yaw = lerp_angle(_yaw, PI * 0.5 * j.lado, 1.0 - exp(-dt * 11.0))
	var ba := Basis(Vector3.BACK, _giro * j.lado) * Basis(Vector3.BACK, -deita * j.lado) * Basis(Vector3.UP, _yaw); c_.transform = Transform3D(ba, Vector3(0, 0.85, 0) - ba * Vector3(0, 0.85, 0)); _mat.set_shader_parameter("ele", _no(_p))
	_rastro -= dt * (0.6 + _v.length() * 0.5); if _rastro <= 0.0: _rastro = 0.5; Game.combate.fx.respingo(_no(_p) + Vector3(-0.5 * j.lado, 0.1, 0.1), Vector3.UP, 1.3, 2, [Color("dff6ff"), Color("9fe0ff")], 0.06, 0.9, 0.3)
	for i in BOLHAS: var e := _bolhas[i]; var u := clampf(ar - i, 0.0, 1.0); var g := _t * 1.1 + TAU * i / BOLHAS; e.visible = u > 0.02; e.global_position = _no(_p) + Vector3(cos(g) * 0.95, sin(g) * 0.80, 0.25); e.scale = Vector3.ONE * (0.35 + 0.65 * u) * (1.0 + (0.35 * sin(_t * 14.0) if ar < 1.5 else 0.0))
	Game.cam.dist = float(_antes.cam.dist) * 0.94; Game.cam.altura = 0.7; Game.cam.foco.y = lerpf(Game.cam.foco.y, j.global_position.y + 0.2, 1.0 - exp(-dt * 4.0)); if _t > 5.0 and _t - dt <= 5.0: Game.hud.tira_dica()
	var naboca := _boca_em(_p.x)
	if ar <= 0.0: _sai(_perto_de(_p.x), true)
	elif naboca != INF and _p.y < 0.75 and _t > 0.9: _sai(naboca, false)
var _giro := 0.0
var _yaw := 1.5

func _no(p: Vector2) -> Vector3: return Vector3(p.x, terra(p.x) - p.y, Z)
func _boca_em(x: float) -> float: return a + 1.6 if absf(x - a - 1.6) < 1.35 else b - 1.6 if absf(x - b + 1.6) < 1.35 else INF
func _perto_de(x: float) -> float: return bocas()[0] if absf(x - bocas()[0]) < absf(x - bocas()[1]) else bocas()[1]

func _parede() -> void:
	var x := clampf(_p.x, a + 1.0, b - 1.0); if x != _p.x: _p.x = x; _v.x *= -0.2
	var teto := 0.4 if _boca_em(_p.x) != INF else 2.0; if _p.y < teto: _p.y = teto; _v.y = maxf(_v.y, 0.0)
	if _p.y > fundo - 1.1: _p.y = fundo - 1.1; _v.y = minf(_v.y, 0.0)

func _bate(dt: float) -> void:
	var fx := Game.combate.fx
	for c in coisas:
		if not c.vale or c.que == "corrente": continue
		var n: Node3D = c.no; if c.que == "medusa": n.position.y = terra(c.x) - c.y - float(c.sobe) * sin(_t * TAU / c.seg + c.x)
		if c.que in ["concha", "achado"]: n.rotation.y += dt * 1.2
		var q := Vector2(n.position.x, terra(c.x) - n.position.y); var l := _p.distance_to(q)
		match c.que:
			"concha": if l < 1.0: c.vale = false; conchas += 1; n.queue_free(); Sound.toca("concha", -2.0, 1.0 + 0.08 * conchas); fx.clarao(_no(q), 1.6, 0.4, 0.9, 1.0); Game.jogador.tinta.soma(20.0); pegou.emit(conchas)
			"achado": if l < 1.1: c.vale = false; n.queue_free(); Sound.toca("premio"); fx.clarao(_no(q), 2.6, 0.6, 1.1, 1.3); pegou.emit(-1)
			"ar": if l < 0.95 and ar < BOLHAS - 0.6: c.vale = false; n.visible = false; ar = float(BOLHAS); Sound.toca("pingo_alto", 0.0, 0.8); fx.respingo(_no(q), Vector3.UP, 2.6, 12, [Color("dff6ff"), Color("9fe0ff")], 0.09, 0.8); get_tree().create_timer(9.0, false).timeout.connect(func() -> void: c.vale = true; if is_instance_valid(n): n.visible = dentro)
			"tampao":
				if absf(_p.x - q.x) < 1.05 and absf(_p.y - q.y) < 2.1:
					if _arranca > 0.0: c.vale = false; n.queue_free(); Sound.toca("quebra_vaso", 0.0, 0.7); Game.cam.treme(0.35); fx.respingo(_no(q), Vector3(signf(_v.x), 0.4, 0), 5.0, 26, [Color("c99a5e"), Color("f0d6a4"), Color("8a6a58")], 0.17, 0.9)
					else: _p.x = q.x + 1.05 * signf(_p.x - q.x); _v.x *= -0.3
			"pedra": var r: float = c.raio + 0.45; if l < r: var dir := (_p - q).normalized(); _p = q + dir * r; _v = _v.slide(dir)
			"medusa":
				if l < 1.0:
					if _arranca > 0.0: c.vale = false; (n as Medusa).estoura(); fx.respingo(_no(q), Vector3.UP, 4.0, 18, InkFx.AZUL, 0.12, 0.8); Sound.toca("desfaz", -4.0, 1.3); ar = minf(ar + 1.0, BOLHAS)
					elif _tonto <= 0.0: _tonto = 0.45; ar -= 1.0; _v = (_p - q).normalized() * 7.0; Sound.toca("dano", -4.0, 1.2); Game.cam.treme(0.25); (n as Medusa).brilha()

## Sai com um salto pela boca. `falta_ar`: a areia o devolve, sem ferir.
func _sai(x: float, falta_ar: bool) -> void:
	if _saindo: return
	_saindo = true; var j := Game.jogador; var lado := -1.0 if x < (a + b) * 0.5 else 1.0; for e in _bolhas: e.visible = false
	if falta_ar: Sound.toca("puxa_ar"); var de := _p; var tv := create_tween().set_trans(Tween.TRANS_SINE); tv.tween_method(func(u: float) -> void: _p = de.lerp(Vector2(x, 0.8), u); j.global_position = _no(_p) - Vector3(0, 0.85, 0), 0.0, 1.0, 0.9); await tv.finished
	Sound.abafa(false, 0.3); Sound.toca("molha", 0.0, 1.1); var o := _no(Vector2(x, 0.0)); Game.combate.fx.respingo(o, Vector3.UP, 7.0, 30, InkFx.AZUL, 0.14, 0.9); j.corpo.transform = Transform3D(Basis(Vector3.UP, PI * 0.5 * lado), Vector3.ZERO); j.corpo.base("pular", 0.08); j.lado = lado; var fim := Vector3(x + 1.9 * lado, terra(x + 1.9 * lado) + 0.05, 0.4); _corta(false, 0.8)
	var tw := create_tween(); tw.tween_method(func(u: float) -> void: j.global_position = o.lerp(fim, u) + Vector3(0, 2.3 * sin(PI * u), 0), 0.0, 1.0, 0.75); await tw.finished
	_mostra(false); dentro = false; Game.cam.dist = _antes.cam.dist; Game.cam.altura = _antes.cam.altura; _p = Vector2.ZERO; _v = Vector2.ZERO; Game.missoes.mergulho = null; j.set_physics_process(true); j.aparece(fim, lado); j.corpo.base("loco", 0.15); j.estado = PlayerController.CENA if Game.cena else PlayerController.LIVRE; Sound.toca("pouso"); Game.hud.tira_dica(); saiu.emit(lado)
	if falta_ar and Game.hud.voz: Game.hud.voz.ja("tinta", "A areia devolveu você. Respira, e vamos de novo.")

## Saiu sem ver o achado da história: a areia o entrega na boca. Diz se havia um.
func acha_sozinho() -> bool:
	for c in coisas:
		if c.vale and c.que == "achado":
			c.vale = false; tem[c.get("i", -1)] = true
			if is_instance_valid(c.no): c.no.queue_free()
			Sound.toca("premio"); Game.combate.fx.clarao(Game.jogador.centro(), 2.0, 0.5, 1.0, 1.2); pegou.emit(-1); return true
	return false

# ---------------------------------------------------------------- para o robô e para a ajuda: para onde nadar agora
var quer_sair := 1.0                            # qual boca (-1 ou 1) a história quer
func rumo() -> Vector2:
	if mar: return mar.rumo(quer_sair)
	if grande(): return Vector2.ZERO
	if _saindo: return Vector2.ZERO
	var alvo := Vector2(b - 1.6 if quer_sair > 0.0 else a + 1.6, 0.0); var melhor := INF
	for c in coisas: if c.vale and c.que in ["concha", "achado"] and absf(c.x - _p.x) < melhor and (c.x - _p.x) * quer_sair > -3.0: melhor = absf(c.x - _p.x); alvo = Vector2(c.x, c.y)
	if ar < 2.0: for c in coisas: if c.vale and c.que == "ar" and absf(c.x - _p.x) < 7.0: alvo = Vector2(c.x, c.y)
	if absf(alvo.x - _p.x) > 1.2: alvo.y = maxf(alvo.y, 2.8)
	return (alvo - _p).normalized()
func pede_golpe() -> bool: return mar != null and mar.pede_golpe()
func pede_arrancada() -> bool:
	if mar: return mar.pede_arrancada()
	for c in coisas: if c.vale and (c.que == "tampao" and absf(c.x - _p.x) < 2.2 and absf(c.y - _p.y) < 2.2 or c.que == "medusa" and Vector2(c.x, terra(c.x) - c.no.position.y).distance_to(_p) < 2.0): return true
	return false

## Medusa de tinta hostil: sino de nanquim com fitas. Sobe e desce no lugar.
class Medusa extends Node3D:
	var _s: ShaderMaterial
	var _k := 0.0
	var _f: Array[MeshInstance3D] = []
	func _init() -> void:
		_s = InkMaterials.vivo(load("res://assets/environments/veios.png"), 2.2, Color("9440ff")); for k: String in InkEnemy.HOSTIL: _s.set_shader_parameter(k, InkEnemy.HOSTIL[k])
		_s.set_shader_parameter("energia", 1.6); var sino := MeshInstance3D.new(); var e := SphereMesh.new(); e.radius = 0.55; e.height = 0.62; e.is_hemisphere = true; e.radial_segments = 18; e.rings = 6; sino.mesh = e; sino.material_override = _s; add_child(sino); sino.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		for i in 5: var c := MeshInstance3D.new(); var y := CylinderMesh.new(); y.top_radius = 0.05; y.bottom_radius = 0.012; y.height = 0.9 + 0.25 * (i % 2); y.radial_segments = 5; y.rings = 1; c.mesh = y; c.material_override = _s; c.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; add_child(c); c.position = Vector3(-0.36 + 0.18 * i, -0.45, 0.1 * (i % 2)); _f.append(c)
	func brilha() -> void: _k = 1.0
	func estoura() -> void: create_tween().tween_property(self, "scale", Vector3.ONE * 0.01, 0.18); get_tree().create_timer(0.2, false).timeout.connect(queue_free)
	func _process(dt: float) -> void:
		if not visible: return
		_k = move_toward(_k, 0.0, dt * 2.0); var t := Time.get_ticks_msec() * 0.001; var p := 0.5 + 0.5 * sin(t * 3.2 + position.x); scale = Vector3(1.0 + 0.16 * p, 1.05 - 0.18 * p, 1.0 + 0.16 * p) * (1.0 + 0.3 * _k); for i in _f.size(): _f[i].rotation.z = 0.22 * sin(t * 2.4 + i * 1.3)
