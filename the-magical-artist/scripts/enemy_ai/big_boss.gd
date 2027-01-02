class_name BigBoss
extends InkEnemy
## Os chefes do Deserto dos Papiros, todos com o mesmo corpo de regras: cada um é uma ficha em data/chefes.json (golpes, hora de cada um, fases, cansaço).
## Todo golpe avisa pelo menos meio segundo antes, e todo chefe tem uma janela em que fica exposto. Vencido, ele se rende: quem fecha a história é a missão.
## Tipos de golpe: "area" (onde o corpo bate), "tiros", "chuva" (cai em marcas no chão), "onda" (corre pelo chão: pule), "investida", "enterra", "folha" (o chão avisa de ponta a ponta e uma folha corre: esquive), "chama" (ajudantes) e "historia" (só avisa pelo sinal `fez`).

signal fez(golpe: String)                      # soltou o golpe (a história escuta: o Copiador, o Guardião)
signal cansou                                  # ficou tonto
static var _fichas := {}
var d := {}
var ap: AnimationPlayer
var skel: Skeleton3D
var espera_cena := false
var fase := 0
var golpe := ""                                # o golpe em curso
var quer := ""                                 # a história pede o próximo golpe
var mudo := []                                 # golpes que a história proíbe agora
var _g := {}
var _feito := 0
var _marcou := {}
var _folego := 1.0
var _seq := 0
var _disse_g := {}
var _peso := 0.0                               # quanto apanhou desde o último tombo
var _firme_t := 0.0
var _marcas: Array[Vector3] = []
var _ondas: Array = []
var _fita: InkTrail
var _sob := 0.0                                # 1 = embaixo da terra
var _dir := 1.0
var _tonto_seg := 3.0

static func fichas() -> Dictionary:
	if _fichas.is_empty(): _fichas = JSON.parse_string(FileAccess.get_file_as_string("res://data/chefes.json"))
	return _fichas

func _corpo() -> void:
	d = fichas()[tipo]; var casa: String = d.get("modelo", "res://assets/creatures/" + tipo); modelo = (load(casa + ".glb") as PackedScene).instantiate(); add_child(modelo); modelo.scale = Vector3.ONE * escala; firme = 0.0; tres_quartos = true
	for m in InkMaterials.malhas(modelo):
		m.extra_cull_margin = 4.0
		for s in m.mesh.get_surface_count():
			var mt := ShaderMaterial.new(); mt.shader = load("res://assets/creatures/raiva/corpo.gdshader"); var tx := casa + "_" + m.mesh.surface_get_material(s).resource_name + ".png" if d.get("por_material", false) else casa + "_cor.png"; mt.set_shader_parameter("tex", load(tx)); var o := ShaderMaterial.new(); o.shader = load("res://assets/creatures/raiva/contorno.gdshader"); mt.next_pass = o; m.set_surface_override_material(s, mt); mats.append(mt)
	if ResourceLoader.exists(casa + "_sombra.glb"): ShadowKit.bicho(modelo, casa, mats[-1])
	ap = modelo.find_children("*", "AnimationPlayer", true, false)[0]; skel = modelo.find_children("*", "Skeleton3D", true, false)[0]; ap.playback_default_blend_time = 0.2
	for n in ap.get_animation_list(): ap.get_animation(n).loop_mode = Animation.LOOP_LINEAR if n in d.lacos else Animation.LOOP_NONE
	_fita = InkTrail.new(); var c := Color(d.cores.borda); _fita._cores(c.darkened(0.45), c, c.lerp(Color("d8b8ff"), 0.5), 1.0, 0.6); _fita.vida = 0.34; _fita.max_pontos = 40; _fita.entra = 0.3; add_child(_fita); param("alto", alto); param("solto", 0.02); toca("parado", 0.0)

func cores(c: Dictionary) -> void:
	for k: String in (d.cores if c == HOSTIL else c): param(k, Color((d.cores if c == HOSTIL else c)[k]))
func toca(n: String, fade := 0.2, v := 1.0) -> void: if ap.has_animation(n): ap.play(n, fade); ap.seek(0.0, false); ap.speed_scale = v
func faz(e: String) -> void: muda(e)
func frente() -> Vector3: return Vector3(lado, 0, 0.0)
func osso(n: String) -> Vector3: var i := skel.find_bone(n); return (skel.global_transform * skel.get_bone_global_pose(i)).origin if i >= 0 else centro()
func _f() -> Dictionary: return d.fases[fase]
func _pr() -> float: return float(_f().get("pressa", 1.0)) * (1.0 if Game.toque else float(d.get("pressa_pc", 1.0)))          # no computador, avisos um pouco mais curtos
func _k(q: float) -> float: return q * escala

func _entra(e: String) -> void:
	_feito = 0; _marcou = {}
	match e:
		"nasce": toca(d.get("nasce", "parado"), 0.0)
		"espera": toca("parado", 0.3); _folego = randf_range(0.45, 0.95) / _pr() * float(d.get("folego", 1.0)); param("energia", 1.0); golpe = ""; alvejavel = true
		"anda": toca("anda", 0.25, _k(ficha.velocidade) * _pr() / float(d.passo))
		"golpe": toca(_g.clip, 0.14, _pr()); Sound.toca(_g.get("som", "puxa_ar"), -4.0, _g.get("tom", 0.8)); _mira(); if _g.has("avisa") and not _disse_g.has(golpe): _disse_g[golpe] = true; Game.hud.voz.ja(_g.avisa[0], _g.avisa[1])      # a primeira vez, alguém conta como se escapa
		"tonto": toca("tonto", 0.2); param("energia", 0.45); _peso = 0.0; golpe = ""; _apaga(); _ondas.clear(); alvejavel = true; Sound.toca("impacto", -2.0, 0.6); cansou.emit()
		"sob": _dir = signf(alvo_pos().x - global_position.x); alvejavel = false; modelo.visible = false; param("some", 0.0)
		"sai": modelo.visible = true; toca("sai", 0.0, _pr()); Sound.toca("escorre", 0.0, 0.7)
		"caido": toca("tonto", 0.4); alvejavel = false; vel = Vector3.ZERO

func _escolhe() -> String:
	if quer != "" and d.golpes.has(quer): var q := quer; quer = ""; return q
	var l: float = absf(alvo_pos().x - global_position.x); var pode: Array = []
	if d.has("colado") and l < _k(float(d.colado[0])) and _seq % 2 == 0 and d.colado[1] not in mudo: return d.colado[1]      # encostado nele ninguém fica a salvo: [distância, golpe]
	for n: String in _f().golpes:
		var g: Dictionary = d.golpes[n]; if n in mudo or n == golpe and _f().golpes.size() > 2: continue
		if l < float(g.get("de_longe", 0.0)) or l > _k(float(g.get("alcance", 99.0))): continue
		if g.que == "chama" and Game.combate.vivos() > int(g.get("ate", 1)): continue
		pode.append(n)
	return "" if pode.is_empty() else pode[(_seq * 7 + int(_seq / 3.0)) % pode.size()]

func _ia(dt: float) -> void:
	var j := Game.jogador; var a := alvo_pos(); var dx := a.x - global_position.x; var l := absf(dx); _firme_t -= dt; _peso = maxf(_peso - vida_max * 0.012 * dt, 0.0)
	if fase + 1 < d.fases.size() and vida < vida_max * float(d.fases[fase + 1].ate): fase += 1; quer = d.fases[fase].get("abre", ""); if estado in ["espera", "anda"]: muda("espera"); _folego = 0.3
	if estado in ["espera", "anda"]: vira_para(a, dt, 4.0)
	match estado:
		"espera":
			vel = vel.move_toward(Vector3(0, 0, (float(d.get("fundo", -0.5)) - global_position.z) * 1.5), dt * 9.0); if espera_cena or Game.cena or t < _folego: return
			_seq += 1; var n := _escolhe(); if n == "": muda("anda"); return
			golpe = n; _g = d.golpes[n]; muda("golpe")
		"anda":
			vel = vel.move_toward(Vector3(signf(dx) * _k(ficha.velocidade) * _pr(), 0, (float(d.get("fundo", -0.5)) - global_position.z) * 1.5), dt * 6.0)
			if d.has("pisa") and fmod(t, float(d.pisa)) < dt: Game.cam.treme(0.14); Sound.toca("passo_golem", -8.0, d.get("tom_passo", 1.2))
			if l < _k(float(d.perto)) or t > 1.8: muda("espera"); _folego = 0.12
		"golpe": _golpeia(dt)
		"sob":
			vel = vel.move_toward(Vector3(signf(dx) * 6.2 * _pr() if l > 0.5 and t < 1.35 else 0.0, 0, 0), dt * 30.0); var p := Vector3(global_position.x, chao(), 0.2)
			if t < 1.4 and fmod(t, 0.09) < dt: Game.combate.fx.respingo(p + Vector3(randf_range(-0.7, 0.7), 0, randf_range(-0.4, 0.6)), Vector3.UP, 3.6, 5, [Color("c99a5e"), Color("f0d6a4")], 0.13, 0.7, 0.4)
			if t > 1.35 and not _marcou.has("m"): _marcou.m = true; vel = Vector3.ZERO; Game.combate.fx.onda(p, _k(1.9), Color("ff4a7a"), 0.7, 0.12); Sound.toca("rosna", -3.0, 0.7); Game.cam.treme(0.4)
			if t > 2.05: muda("sai")
		"sai":
			vel = Vector3.ZERO
			if t > 0.42 / _pr() and _feito == 0:
				_feito = 1; Game.cam.treme(0.9); Sound.toca("pancada"); for k in 3: Game.combate.fx.respingo(Vector3(global_position.x + (k - 1) * 0.9, chao(), 0.3), Vector3.UP, 7.0, 14, [Color("c99a5e"), Color("f0d6a4"), Color("3a2470")], 0.18, 0.9, 0.5)
				Game.combate.golpe_em(Vector3(global_position.x, chao() + 0.7, 0.2), _k(1.5), ficha.dano * 1.2, global_position)
			if t > 1.1: alvejavel = true
			if t > 1.6 / _pr(): muda("espera")
		"tonto":
			vel = vel.move_toward(Vector3.ZERO, dt * 9.0); if t > _tonto_seg: _firme_t = 6.0; muda("espera")
		"caido": vel = Vector3.ZERO
	_passa_ondas(dt)

func _apaga() -> void: _marcas.clear()
func _mira() -> void:
	_marcas.clear(); _dir = lado; var a := alvo_pos(); var fx := Game.combate.fx; var av := float(_g.get("de", 0.8)) / _pr()
	match _g.que:
		"area": if _g.get("marca", false): var p := _onde(); fx.onda(p, _k(float(_g.raio)) * 1.15, Color("ff4a7a"), av, 0.12)
		"folha": var f: Node3D = load("res://scripts/enemy_ai/paper_sweep.gd").new(); f.dono = self; f.aviso = av; f.dano = ficha.dano * float(_g.get("dano", 1.0)); f.position = Vector3(global_position.x, chao(), 0.0); Game.combate.add_child(f)
		"chuva":
			var n: int = _g.n; var abre: float = _g.get("abre", 7.0)
			for i in n: var x := a.x if i == 0 else clampf(a.x + randf_range(-abre, abre), arena.x + 0.8, arena.y - 0.8); _marcas.append(Vector3(x, Game.nivel.altura(x), clampf(a.z + (0.0 if i == 0 else randf_range(-1.0, 1.0)), -1.6, 1.6)))

func _onde() -> Vector3:
	if _g.has("osso") and _g.que == "area" and not _g.get("marca", false): return osso(_g.osso)
	var q := _k(float(_g.ponto[0])); if _g.get("de_perto", false): q = clampf((Game.jogador.global_position.x - global_position.x) * lado, 0.3, q)      # a lança pega no caminho todo: colado nele não é esconderijo
	var p := global_position + Vector3(lado * q, 0, 0.3 - global_position.z * 0.5); p.y = chao() + (0.1 if _g.get("marca", false) and estado == "golpe" and t < 0.1 else _k(float(_g.ponto[1]))); return p

func _golpeia(dt: float) -> void:
	var u := t * _pr(); var de := float(_g.get("de", 0.8)); var ate := float(_g.get("ate", de + 0.1)); var fx := Game.combate.fx; var dano: float = ficha.dano * float(_g.get("dano", 1.0)); vel = vel.move_toward(Vector3(lado * float(_g.get("passo", 0.0)), 0, 0) if u > de - 0.2 and u < ate and _g.que != "investida" else Vector3.ZERO, dt * 26.0)
	if u < de:
		param("energia", 1.0 + 2.4 * smoothstep(0.0, de, u))
		if u < de - 0.42 and not _g.get("marca", false): vira_para(alvo_pos(), dt, 5.0); _dir = lado
	else: param("energia", 1.0)
	if u >= de and not _marcou.has("fez"): _marcou.fez = true; fez.emit(golpe); if _g.has("bate"): Sound.toca(_g.bate, 0.0, _g.get("tom_bate", 1.0))
	match _g.que:
		"area":
			if _g.has("osso") and u > de - 0.12 and u < ate + 0.1: _fita.ponto(osso(_g.osso), _k(0.8), 1.0, Vector3(0, 1, 0))
			if u >= de and u <= ate and _feito == 0:
				if _g.get("chao", false) and not _marcou.has("po"): _marcou.po = true; var c := _onde(); c.y = chao(); Game.cam.treme(0.8); Game.congela(0.05); fx.onda(c, _k(2.6), Color("b04bff"), 0.5, 0.2); fx.respingo(c, Vector3.UP, 6.0, 20, InkFx.SOMBRA, 0.18, 0.8); for s: float in ([lado] if fase == 0 else [lado, -lado]) if _g.get("espinhos", false) else []: _ondas.append({"x": c.x, "s": s, "n": 0, "t": 0.0})
				var r := Game.combate.golpe_em(_onde(), _k(float(_g.raio)), dano, global_position); if r != "longe": _feito = 1
				if r == "aparou" and _g.get("apara", true): _cai(2.6); return
			if _g.has("preso") and u > float(_g.preso[0]) and u < float(_g.preso[1]): param("energia", 0.4)
		"tiros":
			var n: int = _g.n; var cada: float = _g.get("cada", 0.0)
			while _feito < n and u >= de + cada * _feito:
				var o := osso(_g.osso) if _g.has("osso") else centro(); var a := alvo_centro(); var abre := (float(_feito) - (n - 1) * 0.5) * float(_g.get("leque", 0.22)); var dir := (a - o).normalized().rotated(Vector3(0, 0, 1), abre); var b := Game.combate.atira(o, o + dir, dano, _g.get("vel", 8.0), self); if _g.has("efeito"): b.ao_acertar = fez.emit.bind(_g.efeito)
				_feito += 1; Sound.toca("orbe", -4.0, 0.9); fx.respingo(o, dir, 4.0, 8, InkFx.SOMBRA, 0.1)
		"chuva":
			while _feito < _marcas.size() and u >= de + float(_g.get("cada", 0.2)) * _feito:
				var p := _marcas[_feito]; _feito += 1; fx.onda(p, 1.05, Color("ff4a7a"), 0.85, 0.12); var o := Game.combate.atira(p + Vector3(-lado * 1.4, 7.6, 0), p, dano, 8.8, self); if _g.has("efeito"): o.ao_acertar = fez.emit.bind(_g.efeito)
		"onda":
			if u >= de and _feito == 0: _feito = 1; Game.cam.treme(0.9); Sound.toca("pancada"); var c := _onde(); c.y = chao(); fx.onda(c, _k(2.6), Color("b04bff"), 0.5, 0.2); if _g.has("raio"): Game.combate.golpe_em(c, _k(float(_g.raio)), dano, global_position)                    # quem está colado leva a pancada: a onda nasce depois dele
			if _feito == 1 and not _marcou.has("onda"): _marcou.onda = true; var c := _onde(); for s: float in [1.0, -1.0] if _g.get("dois", false) else [lado]: _ondas.append({"x": c.x, "s": s, "n": 0, "t": 0.0, "ate": 24})
		"investida":
			if u >= de and u < ate:
				vel = Vector3(_dir * float(_g.vel) * _pr(), 0, 0); if fmod(t, 0.1) < dt: fx.respingo(Vector3(global_position.x, chao(), 0.2), Vector3(-_dir, 0.7, 0), 3.4, 5, InkFx.SOMBRA, 0.13, 0.6)
				if _feito == 0: var r := Game.combate.golpe_em(_onde(), _k(float(_g.raio)), dano, global_position); if r != "longe": _feito = 1; if r == "aparou": _cai(2.6); return
				if global_position.x <= arena.x + raio + 0.25 and _dir < 0.0 or global_position.x >= arena.y - raio - 0.25 and _dir > 0.0: Game.cam.treme(1.0); Sound.toca("pancada", 1.0, 0.8); _cai(float(_g.get("tonto", 2.4))); return      # errou e bateu na parede
			else: vel = vel.move_toward(Vector3.ZERO, dt * 20.0)
		"enterra": if u >= float(_g.fim) - 0.02: muda("sob"); return
		"chama": if u >= de and _feito == 0: _feito = 1; for q: Array in _g.quem: var x := clampf(global_position.x + float(q[1]), arena.x + 1.2, arena.y - 1.2); Game.combate.cria(q[0], Vector3(x, Game.nivel.altura(x), q[2]), {"arena": arena})
		"folha": if u >= de and _feito == 0: _feito = 1; Game.congela(0.04)
		"historia": pass
	if u >= float(_g.fim): muda("espera")

## Espinhos de tinta que correm pelo chão: pule.
func _passa_ondas(dt: float) -> void:
	for i in range(_ondas.size() - 1, -1, -1):
		var o: Dictionary = _ondas[i]; o.t += dt; if o.t < 0.082: continue
		o.t = 0.0; o.n += 1; o.x += float(o.s) * 0.85; var p := Vector3(o.x, 0, 0.3); p.y = Game.nivel.altura(p.x)
		if o.n > int(o.get("ate", 9)) or p.x < arena.x or p.x > arena.y: _ondas.remove_at(i); continue
		Game.combate.fx.respingo(p, Vector3(float(o.s) * 0.3, 1, 0), 6.0, 9, InkFx.SOMBRA, 0.17, 0.5, 0.25); Game.combate.fx.mancha(p, 1.1, InkFx.SOMBRA, 1.4)
		if Game.jogador.is_on_floor() and absf(Game.jogador.global_position.x - p.x) < 0.6: Game.jogador.recebe(ficha.dano * 0.6, p - Vector3(float(o.s), 0, 0))

func _cai(seg: float) -> void: _tonto_seg = seg; muda("tonto")
func exposto() -> bool: return estado == "tonto" or estado == "golpe" and _g.has("preso") and t * _pr() > float(_g.preso[0]) and t * _pr() < float(_g.preso[1])
func _apanhou(q: float) -> void:
	if exposto(): vida -= q * 0.45
	_peso += q; if _peso > vida_max * float(d.get("tomba", 0.16)) and _firme_t <= 0.0 and estado in ["espera", "anda", "golpe"]: _cai(float(d.get("tonto", 3.0)))

func _vencido() -> void:
	rendido = true; vida = 1.0; muda("caido"); modelo.visible = true; param("some", 0.0); param("energia", 0.35); _ondas.clear(); _apaga(); Game.combate.limpa_orbes(); Game.congela(0.25, 0.15); Game.cam.treme(0.9); Game.combate.fx.respingo(centro(), Vector3.UP, 7.0, 26, InkFx.SOMBRA, 0.22, 1.0); hostil = false
	for e: InkEnemy in Game.combate.inimigos.duplicate(): if e != self and e.hostil and e.vivo(): e.morre()                                                   # os ajudantes vão com ele
	Game.combate.venceu.emit(self); morreu.emit()

func ocupa() -> bool: return estado not in ["sob", "sai"] and modelo.visible
func _desfaz() -> void: toca("morre", 0.1); super._desfaz()
func vira_para(p: Vector3, dt: float, rap := 8.0) -> void:
	var q := p - global_position; if absf(q.x) > 0.3: lado = signf(q.x)
	yaw = lerp_angle(yaw, deg_to_rad(float(d.get("yaw", 58.0))) * lado, 1.0 - exp(-dt * rap)); rotation.y = yaw
func _pose(_dt: float) -> void: global_position.y = chao() + float(d.get("paira", 0.0)); param("pivo", Vector3(global_position.x, chao(), global_position.z))
