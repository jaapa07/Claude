class_name BeastBoss
extends BigBoss
## A Fera Sem Rosto (capítulo 22): um chefe do BigBoss que apaga o chão (scripts/world/paper_floor.gd) e para toda vez que vê alguém desenhando.
## Golpes dela: "bote" (pula onde ele está), "corrida" (atravessa a arena, e o chão some uma folha sim, outra não) e "uivo" (metade das folhas vira papel).
## Redesenhar o chão é a abertura: ela hesita, exposta. Se ele perde, ela recomeça da fase em que estava.
## Também serve de atriz nas cenas: BeastBoss.atriz(...), que não luta e anda pelo que a cena mandar.

const TETO := [4, 5, 6]                        # quantas folhas podem faltar ao mesmo tempo em cada fase
const LEMBRA := [1.0, 0.66, 0.33]
var ator := false
var papel: PaperFloor
var _hes := 2.6
var _susto := 0.0                              # até poder hesitar de novo por causa de uma página
var _pulo := Vector2.ZERO                      # de onde e para onde ela salta
var _rosto: Node3D
var _z := 0.35                                 # a faixa do chão em que o golpe cai: a dele quando ela armou
var _olhou := -99.0                            # quando parou para olhar pela última vez
var _vive := 0.0

static func atriz(pai: Node, p: Vector3, l := -1.0) -> BeastBoss:
	var e := BeastBoss.new(); e.tipo = "fera"; e.ator = true; e.hostil = false; e.segura = true; pai.add_child(e); e.global_position = p; e.lado = l; e.estado = "cena"; e._some = 0.0; e.param("some", 0.0); e.toca("parado", 0.0); e.yaw = deg_to_rad(62.0) * l; e.rotation.y = e.yaw; return e

func _ready() -> void:
	papel = Game.nivel.papel if Game.nivel else null; super()
	if ator or papel == null: return
	papel.refaz(); vida = vida_max * papel.recomeco; papel.comecou.connect(_viu_desenho); papel.pintou.connect(_desenhou); Game.invocacoes.invocou.connect(_viu_pagina)
func cores(_c: Dictionary) -> void: super(HOSTIL)
func olha_o_pincel() -> void: pass             # marca: o pincel não a congela como aos outros, ela para porque quer
func toca(nome: String, fade := 0.2, v := 1.0) -> void: super("cai" if nome == "tonto" else nome, fade, v)

func _entra(e: String) -> void:
	if e == "golpe": _z = clampf(alvo_pos().z, -1.5, 1.0)
	super(e)
	match e:
		"golpe": ap.speed_scale = _pr() * float(_g.get("ritmo", 1.0)); _pulo = Vector2(global_position.x, clampf(alvo_pos().x - lado * 0.9, arena.x + raio, arena.y - raio)); if _g.que == "bote": Game.combate.fx.onda(Vector3(_pulo.y, chao() + 0.06, _z), float(_g.raio) * 1.15, Color("ff4a7a"), float(_g.de) / _pr(), 0.14)
		"hesita": toca("hesita", 0.25, 1.0); param("energia", 0.35); _ondas.clear(); _apaga(); golpe = ""; alvejavel = true; vel = Vector3.ZERO
		"corre": toca("corre", 0.12, 1.25 * _pr()); Sound.toca("rosna", -1.0, 1.3)
		"derrapa": toca("dano", 0.1, 0.5)

func _viu_desenho(x: float) -> void:
	if not vivo() or estado in ["nasce", "caido", "tonto"]: return
	_hes = 99.0; muda("hesita"); if absf(x - global_position.x) > 0.5: lado = signf(x - global_position.x)
func _desenhou(_x: float) -> void: if estado == "hesita": _hes = (float(d.hesita) - 0.25 * fase) * (1.0 if _vive - _olhou > float(d.get("enjoa", 0.0)) else 0.45); _olhou = _vive; t = 0.0; Game.hud.palavras.diz("ela parou para olhar", centro() + Vector3(0, 1.4, 0), Color("d8c8ff"), 40)
## Chamar uma página também é desenhar: ela olha, mas só por um instante.
func _viu_pagina(_p: String) -> void: if vivo() and _susto <= 0.0 and estado in ["espera", "anda"] and not segura: _susto = 14.0; _hes = 1.3; muda("hesita")

func exposto() -> bool: return estado == "hesita" or super()
func _lembra() -> void: if papel: papel.recomeco = LEMBRA[fase]

func _ia(dt: float) -> void:
	_susto -= dt; _vive += dt; var antes := fase
	if estado == "hesita":
		vel = Vector3.ZERO; if papel and papel.pintando: t = 0.0
		vira_para(alvo_pos(), dt, 3.0); _peso = 0.0; _abre_a_vista(dt); if t > _hes: muda("espera"); _folego = 0.35
		return
	if estado == "corre": _corre(dt); return
	super(dt); if fase != antes: _lembra()
	_abre_a_vista(dt)

## Ela é maior que ele. Quando os dois se encostam, ela recua para o fundo e fica de perfil, e ele aparece sempre na frente.
func _encostado() -> bool: return Game.jogador != null and absf(Game.jogador.global_position.x - global_position.x) < 2.9
func _abre_a_vista(dt: float) -> void: global_position.z = move_toward(global_position.z, -1.75 if _encostado() else -0.8, dt * 3.2)
func vira_para(p: Vector3, dt: float, rap := 8.0) -> void:
	super(p, dt, rap); if _encostado(): yaw = lerp_angle(yaw, deg_to_rad(86.0) * lado, 1.0 - exp(-dt * rap * 2.0)); rotation.y = yaw
func _onde() -> Vector3: var p := super(); p.z = _z; return p

## Atravessa a arena de ponta a ponta. Onde ela pisa, uma folha em cada duas vira papel.
func _corre(dt: float) -> void:
	vel = Vector3(_dir * float(_g.vel) * _pr(), 0, -global_position.z * 1.2); lado = _dir; yaw = lerp_angle(yaw, deg_to_rad(84.0) * _dir, minf(dt * 12.0, 1.0)); rotation.y = yaw
	var i := papel.folha(global_position.x) if papel else -1; if i >= 0 and i % 2 == _seq % 2: _some_folha(i)
	if fmod(t, 0.16) < dt: Game.combate.fx.respingo(Vector3(global_position.x - _dir, chao(), 0.3), Vector3(-_dir, 0.8, 0), 3.6, 7, [Color("ffffff"), Color("dcebf8"), Color("b9a4e0")], 0.16, 0.8); Game.cam.treme(0.18)
	if _feito == 0 and Game.combate.golpe_em(_onde(), float(_g.raio), ficha.dano * float(_g.dano), global_position) != "longe": _feito = 1
	if _dir < 0.0 and global_position.x <= arena.x + raio + 0.4 or _dir > 0.0 and global_position.x >= arena.y - raio - 0.4:
		vel = Vector3.ZERO; Game.cam.treme(0.8); Sound.toca("pancada", 0.0, 0.9); if _feito == 0: _cai(float(_g.tonto))
		else: muda("espera")

func _some_folha(i: int) -> void:
	if i >= 0 and papel.sumidas(arena.x, arena.y) < TETO[fase]: papel.apaga(i, float(_g.get("aviso", 1.2)) / lerpf(1.0, _pr(), 0.5))

func _golpeia(dt: float) -> void:
	var antes := _marcou.has("fez"); super(dt); if estado != "golpe": return
	var u := t * _pr(); var de := float(_g.de)
	if u > de and ap.speed_scale != _pr() and _g.que != "corrida": ap.speed_scale = _pr()
	match _g.que:
		"bote":
			var v := smoothstep(de - 0.42, de, u); if u < de + 0.02: global_position.x = lerpf(_pulo.x, _pulo.y, v); modelo.position.y = 1.5 * sin(PI * v)
			else: modelo.position.y = 0.0
			if u >= de and _feito == 0: _feito = 1; var c := Vector3(global_position.x, chao(), _z); Game.cam.treme(0.9); Game.combate.fx.onda(c, 2.8, Color("b04bff"), 0.5, 0.2); Game.combate.fx.respingo(c, Vector3.UP, 5.0, 22, [Color("ffffff"), Color("dcebf8"), Color("b9a4e0")], 0.18, 0.8); Game.combate.golpe_em(c + Vector3(0, 0.5, 0), float(_g.raio), ficha.dano * float(_g.dano), global_position)
		"corrida":
			if fmod(t, 0.22) < dt and u < de: Game.combate.fx.onda(Vector3(clampf(global_position.x + lado * (2.0 + 9.0 * u), arena.x, arena.y), chao() + 0.06, 0.3), 1.1, Color("ff4a7a"), 0.45, 0.12)
			if u >= de: _dir = lado; _feito = 0; muda("corre"); return
	if antes or not _marcou.has("fez") or papel == null: return
	if _g.has("apaga"):
		var x := global_position.x + (lado * float(_g.ponto[0]) if _g.que == "area" else 0.0); var l: Array = range(papel.n).filter(func(i: int) -> bool: return papel.tem(papel.centro(i)) and absf(papel.centro(i) - x) < float(_g.apaga) + 0.6); l.sort_custom(func(a: int, b: int) -> bool: return absf(papel.centro(a) - x) < absf(papel.centro(b) - x)); for i: int in l.slice(0, 1 if fase == 0 else 2): _some_folha(i)
	elif _g.que == "uivo":
		var j := papel.folha(alvo_pos().x); if j < 0: j = papel.folha((arena.x + arena.y) * 0.5)
		for k: int in [0, 2, -2, 4, -4, 6]: if papel.tem(papel.centro(j + k)) and papel.centro(j + k) > arena.x and papel.centro(j + k) < arena.y: _some_folha(j + k)

func _vencido() -> void:
	if papel: papel.recomeco = 1.0
	super(); modelo.position.y = 0.0
func _pose(dt: float) -> void: super(dt); modelo.scale = Vector3.ONE * escala * (1.0 + 0.05 * _flash)      # branca sobre branco: o golpe se vê no corpo que estremece
func _process(dt: float) -> void:
	if not ator: super(dt); return
	t += dt; global_position += vel * dt; global_position.y = chao(); param("pivo", global_position); rotation.y = lerp_angle(rotation.y, yaw, 1.0 - exp(-dt * 5.0))

# ---------------------------------------------------------------- o rosto que ele desenha nela
## Traços de tinta pousados na cara de papel. `linhas` estão no plano da câmera, em metros, com o centro em `o`; cada ponto desce até a pele dela.
func desenha_rosto(linhas: Array, o: Vector3, base: Basis) -> Callable:
	var tri := _pele()
	var at := BoneAttachment3D.new(); skel.add_child(at); at.bone_name = "head"; _rosto = at; var ims: Array = []; var para := (skel.global_transform * skel.get_bone_global_pose(skel.find_bone("head"))).affine_inverse()
	for l: PackedVector2Array in linhas:
		var mi := MeshInstance3D.new(); var mt := StandardMaterial3D.new(); mt.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; mt.albedo_color = Color("0d1030"); mt.cull_mode = BaseMaterial3D.CULL_DISABLED; mi.material_override = mt; mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; at.add_child(mi); var pts: Array = []
		for q in l:
			var p := o + base.x * q.x + base.y * q.y; var de := p + base.z * 1.5; var perto := INF; var pele := p
			for k in range(0, tri.size(), 3):
				if absf(tri[k].x - p.x) > 0.5 or absf(tri[k].y - p.y) > 0.5: continue
				var h: Variant = Geometry3D.ray_intersects_triangle(de, -base.z, tri[k], tri[k + 1], tri[k + 2]); if h != null and de.distance_to(h) < perto: perto = de.distance_to(h); pele = h
			pts.append(pele + base.z * 0.035)
		ims.append([mi, pts])
	var nz := base.z
	return func(u: float) -> void:
		var tot := u * ims.size()
		for k in ims.size():
			var v := clampf(tot - k, 0.0, 1.0); var pts: Array = ims[k][1]; var m := int(v * (pts.size() - 1)); if m < 1: continue
			var st := SurfaceTool.new(); st.begin(Mesh.PRIMITIVE_TRIANGLES); var ant: Array = []
			for i in m + 1:
				var a: Vector3 = pts[maxi(i - 1, 0)]; var b: Vector3 = pts[mini(i + 1, pts.size() - 1)]; var la := (b - a).cross(nz).normalized() * 0.034 * (0.35 + 0.65 * sin(PI * clampf(float(i) / (pts.size() - 1) * 0.94 + 0.03, 0, 1))); var c: Array = [para * (pts[i] - la), para * (pts[i] + la)]
				if not ant.is_empty(): for q: Vector3 in [ant[0], ant[1], c[1], ant[0], c[1], c[0]]: st.add_vertex(q)
				ant = c
			(ims[k][0] as MeshInstance3D).mesh = st.commit()

## A pele dela na pose de agora, em metros do mundo: só os triângulos presos na cabeça e no pescoço.
func _pele() -> PackedVector3Array:
	for mi: MeshInstance3D in InkMaterials.malhas(modelo):
		if mi.skin == null: continue
		var f := PackedVector3Array(); var sk := mi.skin; var ms: Array[Transform3D] = []; var cabeca := {}
		for b in sk.get_bind_count():
			var o := sk.get_bind_bone(b); if o < 0: o = skel.find_bone(sk.get_bind_name(b))
			ms.append(skel.global_transform * skel.get_bone_global_pose(o) * sk.get_bind_pose(b)); if skel.get_bone_name(o) in ["head", "neck2"]: cabeca[b] = true
		for s in mi.mesh.get_surface_count():
			var ar := mi.mesh.surface_get_arrays(s); var vs: PackedVector3Array = ar[Mesh.ARRAY_VERTEX]; var bo: PackedInt32Array = ar[Mesh.ARRAY_BONES]; var pe: PackedFloat32Array = ar[Mesh.ARRAY_WEIGHTS]; var ix: PackedInt32Array = ar[Mesh.ARRAY_INDEX]; var q := bo.size() / vs.size(); var no_lugar := {}
			for k in range(0, ix.size(), 3):
				if not cabeca.has(bo[ix[k] * q]): continue
				for c in 3:
					var i := ix[k + c]
					if not no_lugar.has(i):
						var p := Vector3.ZERO; for w in q: if pe[i * q + w] > 0.0: p += ms[bo[i * q + w]] * vs[i] * pe[i * q + w]
						no_lugar[i] = p
					f.append(no_lugar[i])
		if f.is_empty(): continue
		return f
	return PackedVector3Array()
