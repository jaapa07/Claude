extends StoryScene
## A cavalgada (jogada): a Onça corre sozinha, o branco vem atrás, e o caminho que falta ele pinta com ela a galope.
## Tocar na hora: saltar, abaixar, bater. Riscar com o dedo: pontes, arcos e rampas; onde não há chão nenhum, a linha é o chão.
## Errar custa distância, nunca o caminho: se o branco alcança, volta-se alguns passos. passo: {pista, vel, folga, com, falas: {"x": [quem, texto]}, chega}

const SALTO := 0.72                             # segundos no ar
const ALTO := 1.55
const PONTA := 7.5                              # quanto a linha vai na frente dela onde não há chão
const COL := ForestRun.PASSO
var r: ForestRun
var o: JaguarMount
var pen: RidePen
var vel := 10.0
var x := 0.0
var fim := 0.0
var _ini := 0.0
var emb := 1.0                                  # embalo: 1 = correndo bem
var lento := 1.0                                # o tempo dela enquanto ele pinta
var branco := 0.0
var fila: Array = []
var _i := 0
var _no_ar := -1.0                              # 0 a 1 durante o salto
var _y := 0.0
var _baixa := 0.0
var _golpe := 0.0
var _traco := {}                                # a fita em andamento: {de, ate, n, tot, guia, livre, erro, quieto, ajuda, fez}
var _volta_em := 0.0
var _quedas := 0
var _suave := false                 # "Pincel: Suave" (Game.suave): mais tempo, mais folga e a linha puxada para a guia
var _nesta := 0                     # quantas vezes nesta corrida: a cada uma o branco cansa um pouco
var _bem := 0                                   # acertos seguidos
var _cam: Node3D
var _som := 0.0
var _parou := 0.0
var _falas := {}

func _cena(p: Dictionary) -> void:
	r = (Game.nivel as WorldLevel).pista; o = r.montaria; var t: Array = r.trechos[p.pista]; _ini = float(t[0]); vel = p.get("vel", 10.0); fim = float(t[1]) + 5.0; _falas = (p.get("falas", {}) as Dictionary).duplicate(); fila = r.coisas(t[0], t[1]); _junta_vazios(p.pista); r.refaz()
	if not p.get("ja_montado", false): await _chama_a_onca(p)
	_suave = Game.suave(); x = o.global_position.x; branco = x - float(p.get("folga", 9.0)); _volta_em = x; j.set_physics_process(false); Game.cena = false; m.montado = true; j.velocity = Vector3.ZERO
	pen = RidePen.new(); hud.area.add_child(pen); _cam = Node3D.new(); m.add_child(_cam); _cam.global_position = Vector3(x + 1.0, chao(x), 0.0); cam.alvo = _cam; hud.objetivo(""); hud.voz.position.y = -0.075 * hud.area.size.y; Sound.musica(p.get("musica", "cacada"), 0.6); Sound.toca("ruge", -4.0, 1.1); await _corre()
	m.montado = false; m.pede_salto = false; m.pede_golpe = false; m.pede_giro = false; hud.tira_dica(); pen.queue_free(); await _chega(p); hud.voz.position.y = 0.0

# ---------------------------------------------------------------- pintar a Onça e montar
func _chama_a_onca(p: Dictionary) -> void:
	m.entra_cena(); hud.cala(); var a := Vector3(j.global_position.x + 2.1, 0, 0.0); a.y = chao(a.x); await j.vai_para(a + Vector3(-2.1, 0, 0.7), 3.0); j.vira(a); o.visible = true; o.global_position = a; o.lado = 1.0; o.yaw = o.olha_y; o.anda(0.0); if not p.get("sem_pintar", false): o.poe_some(1.0)
	if p.get("sem_pintar", false): o.poe_some(0.0); cam.cena(a + Vector3(-0.7, 1.35, 6.4), a + Vector3(-0.7, 0.85, 0.0), 0.9, 36.0); await espera(0.6)
	else: await _pinta(p, a)
	for f: Array in p.get("antes", []): await diz(f[0], f[1])
	await _monta(p, a)

func _pinta(p: Dictionary, a: Vector3) -> void:
	var q := Node3D.new(); m.add_child(q); q.global_position = a + Vector3(0.1, 0.95, 0.75); cam.cena(a + Vector3(-0.7, 1.35, 6.4), a + Vector3(-0.7, 0.85, 0.0), 0.9, 36.0); var l: Array = []
	for t: Array in PaintRitual.linhas("onca"):
		var v := PackedVector2Array()
		for k: Array in t: v.append(Vector2(float(k[0]) - 0.5, 0.5 - float(k[1])) * 2.0)
		l.append(v)
	if p.get("curto", false): l = l.slice(0, 2)
	m.rito.sozinho = Game.auto; await m.rito.conduz("onca", q, l, func(u: float) -> void: o.poe_some(1.0 - u * 0.92)); m.rito.guarda(); o.poe_some(0.0); Sound.toca("ruge", -3.0, 1.0); fx.clarao(o.centro() + Vector3(0, 0, 0.6), 3.0, 0.4, 1.0, 1.3); fx.respingo(o.centro(), Vector3.UP, 4.0, 22, InkFx.AZUL, 0.10, 0.7); q.queue_free()

func _monta(p: Dictionary, a: Vector3) -> void:
	hud.cala(); j.corpo.base("pular", 0.1); var de := j.global_position; var ate := a + Vector3(-0.1, 0.75, 0.0); Sound.toca("pulo", -4.0); var u := 0.0
	while u < 1.0: await m.get_tree().process_frame; u = minf(u + m.get_process_delta_time() / 0.42, 1.0); j.global_position = de.lerp(ate, u) + Vector3(0, sin(u * PI) * 0.75, 0)
	var com: Villager = m.gente.get(p.com) if p.has("com") else null; if com: hud.pincel.cobre(0.22); await espera(0.3)
	o.sobe(j, com); Sound.toca("pouso", -5.0, 1.1); if com: hud.pincel.lava(0.3)
	await espera(0.35); for f: Array in p.get("montados", []): await diz(f[0], f[1])
	hud.cala(); m.set("_em_cena", false); hud.acaba_pressa(); cam.volta(0.9)

## Os ladrilhos sem chão viram uma linha só, da beira até a praia.
func _junta_vazios(pista: String) -> void:
	var de := INF
	for q in r.lista:
		if q.pista != pista: continue
		if q.tipo == "beira": de = q.x + 21.0
		elif q.tipo == "praia" and de < INF: fila.append(["livre", de, q.x + 3.0]); de = INF
	fila.sort_custom(func(a: Array, b: Array) -> bool: return float(a[1]) < float(b[1]))

# ---------------------------------------------------------------- a corrida
func _corre() -> void:
	while x < fim:
		await m.get_tree().physics_frame; if not m.is_inside_tree(): await m.nunca
		if m.get_tree().paused: continue
		var dt := m.get_physics_process_delta_time(); m.pede_salto = false; m.pede_golpe = false; m.pede_giro = false; _golpe -= dt; _baixa = maxf(_baixa - dt, 0.0)
		emb = move_toward(emb, 1.0, dt * (0.55 if emb < 1.0 else 0.10)); _mao(dt)
		var quer := 1.0; if not _traco.is_empty() and not _traco.fez: quer = _quanto_espera()
		lento = move_toward(lento, quer, dt * (3.4 if quer < lento else 2.4)); var v := vel * emb * lento; x += v * dt
		_comandos(); _confere(); _ar(dt); _corpo(v, dt); _persegue(v, dt)
		if not _traco.is_empty() and _traco.livre and not _traco.fez and x > float(_traco.ate) + 0.5: _traco.fez = true; pen.pede = false; r.pontilha([]); j.corpo.pincel = Vector3.INF; j.corpo.alvo_pena = 0.0; _acertou()
		if x - branco < 1.6: _alcancou(); await _recomeca()
		for k: String in _falas.keys(): if x > float(k): hud.voz.fala(_falas[k][0], _falas[k][1]); if _falas[k].size() > 2: o.ri = float(_falas[k][2]); Sound.toca("riso", -2.0)
		for k: String in _falas.keys(): if x > float(k): _falas.erase(k)

## O que vem agora: o primeiro obstáculo que ainda não passou.
func _proximo() -> Array: return fila[_i] if _i < fila.size() else []

func _comandos() -> void:
	var c := _proximo(); var agora := pen.agora; pen.agora = false; var qual := "pular"
	if agora and not c.is_empty(): qual = {"galho": "esquivar", "borrao": "atacar"}.get(c[0], "pular")
	if not _traco.is_empty() and not _traco.fez: return
	if (Input.is_action_just_pressed("pular") or agora and qual == "pular") and _no_ar < 0.0: _salta(SALTO)
	if Input.is_action_just_pressed("esquivar") or Input.is_action_just_pressed("defender") or agora and qual == "esquivar": _baixa = 0.75; Sound.toca("vento", -12.0, 1.5); hud.tira_dica()
	if (Input.is_action_just_pressed("atacar") or agora and qual == "atacar") and _golpe < -0.15: _golpe = 0.36; Sound.toca("corte", -4.0, 0.9); Sound.toca("rosna", -8.0, 1.1); fx.clarao(o.boca() + Vector3(0.9, 0, 0.3), 1.8, 0.2, 1.0, 1.2); fx.respingo(o.boca() + Vector3(0.4, 0, 0.2), Vector3(1, 0.2, 0), 6.0, 10, InkFx.AZUL, 0.08, 0.35); hud.tira_dica()

func _salta(seg: float) -> void: _no_ar = 0.0; o.salta(seg); Sound.toca("bote", -7.0, 0.85); hud.tira_dica()

func _ensina(k: String, texto: String) -> void: if "monta_" + k not in Game.dados.ensinos: Game.dados.ensinos.append("monta_" + k); hud.dica(k, texto)

func _confere() -> void:
	while _i < fila.size():
		var c: Array = fila[_i]; var d := float(c[1]) - x
		match c[0]:
			"pula":
				if d < 16.0: _ensina("pular", "Saltar com a Onça")
				m.pede_salto = d > 0.6 and d < 3.4; if d > 0.35: return
				if _y > 0.5: _acertou()
				else: _tropeca("pancada")
			"galho":
				if d < 16.0: _ensina("esquivar", "Abaixar")
				m.pede_giro = d > 0.6 and d < 3.0; if d > 0.4: return
				if _baixa > 0.0 and _y < 0.25: _acertou()
				else: _tropeca("quebra_madeira")
			"borrao":
				if d < 16.0: _ensina("atacar", "Rasgar o borrão")
				m.pede_golpe = d > 0.6 and d < 3.0
				if d < 3.2 and _golpe > 0.0: r.quebra(c[1]); var q := Vector3(c[1], r.em(c[1]) + 0.8, 0.2); fx.respingo(q, Vector3(1, 0.5, 0), 7.0, 26, InkFx.SOMBRA, 0.12, 0.6); fx.clarao(q, 2.0, 0.2, 1.0, 1.2); Sound.toca("em_cheio", -2.0); cam.treme(0.25); Game.combate.gotas.solta(q, 2); _acertou()
				elif d > 0.35: return
				elif _y < 0.9: r.quebra(c[1]); _tropeca("estoura")
			"vaga":
				if d < 16.0: _ensina("pular", "Saltar com a Onça")
				m.pede_salto = d > 0.1 and d < 1.4; if d > 0.0: return
				if _y <= 0.0 and x > float(c[1]) + 0.8 and x < float(c[2]) - 0.3: _tropeca("laje"); branco += 1.2; _no_ar = 0.25; o.salta(0.45)
				if x < float(c[2]): return
				if emb > 0.8: _acertou()
			"fita":
				if d > 9.5: return
				if _traco.is_empty() or _traco.de != float(c[1]): _comeca_traco(c, false)
				if not _traco.fez or x < float(c[2]) + 1.0: return
			"livre":
				if d > 10.0: return
				_comeca_traco(c, true)
			"bolha":
				if d > 0.2: return
				var h := r.em(x) - r.chao(x); var em_baixo := float(c[2]) < 1.0
				if h < 1.15 if em_baixo else h > 0.8: _tropeca("estoura"); fx.respingo(Vector3(c[1], r.chao(x) + float(c[2]) + 0.6, 0.3), Vector3.UP, 5.0, 20, InkFx.SOMBRA, 0.11, 0.6)
				else: _acertou()
				r.quebra(c[1])
		_i += 1

func _acertou() -> void:
	_bem += 1; branco -= 0.7; Sound.toca("nota", -4.0, PaintGap.ESCALA[_bem % 7]); j.brilho = minf(j.brilho + 4.0, 100.0); emb = maxf(emb, 1.03); hud.tira_dica()
	if _bem in [5, 10, 16, 24]: hud.palavras.diz(["Que embalo!", "Voando!", "Ninguém pega!", "Mais que o vento!"][[5, 10, 16, 24].find(_bem)], o.centro() + Vector3(0, 1.8, 0.4), Color("8fe6ff"), 44); emb = 1.12

func _tropeca(som: String) -> void: _bem = 0; emb = 0.46; Sound.toca(som, -5.0, 0.9); Sound.toca("rosna", -10.0, 1.2); cam.treme(0.4); fx.respingo(Vector3(x + 0.6, r.em(x) + 0.4, 0.3), Vector3.UP, 4.0, 14, InkFx.SOMBRA, 0.10, 0.6)

func _ar(dt: float) -> void:
	if _no_ar < 0.0: _y = 0.0; return
	_no_ar += dt * maxf(lento, 0.3) / SALTO; _y = ALTO * 4.0 * _no_ar * (1.0 - _no_ar)
	if _no_ar >= 1.0: _no_ar = -1.0; _y = 0.0; Sound.toca("pouso", -8.0, 1.1); fx.respingo(Vector3(x + 0.5, r.em(x) + 0.1, 0.3), Vector3.UP, 2.4, 8, InkFx.AZUL, 0.07, 0.45)

func _corpo(v: float, dt: float) -> void:
	var y := r.em(x); var d := atan2(r.em(x + 0.6) - r.em(x - 0.6), 1.2) if not r.vazio(x) or not _traco.is_empty() else 0.0; o.inclina(clampf(d, -0.6, 0.6), 1.0 - exp(-dt * 12.0)); o.baixa = _baixa > 0.0
	o.global_position = Vector3(x, lerpf(o.global_position.y - _corpo_y, y, 1.0 - exp(-dt * 24.0)) + _y, lerpf(o.global_position.z, 0.0, dt * 3.0)); _corpo_y = _y
	if _no_ar < 0.0:
		if v < 0.4 and lento < 0.12: _parou += dt; o.anda(0.0) if _parou > 0.9 else (o.freia(0.9) if o.modo != "freia" else null)
		else: _parou = 0.0; o.anda(maxf(v / maxf(lento, 0.05), 3.4)); o.corpo.ap.speed_scale *= maxf(lento, 0.3)
	o.pinta = not _traco.is_empty() and not _traco.fez; _som -= dt * emb * lento
	if _som < 0.0 and _y <= 0.0: _som = 0.53; Sound.toca("galope", -9.0, 0.95); fx.respingo(Vector3(x - 0.7, y + 0.08, 0.2), Vector3(-1, 0.7, 0), 1.8, 4, InkFx.AZUL if r.vazio(x) else _poeira, 0.07, 0.4)
	var alvo := x + 3.4; if not _traco.is_empty() and not _traco.fez and not _traco.livre: alvo = maxf(x + 2.2, (float(_traco.de) + float(_traco.ate)) / 2.0 - 1.0)
	_cam.global_position = Vector3(lerpf(_cam.global_position.x + v * dt, alvo, 1.0 - exp(-dt * 2.6)), lerpf(_cam.global_position.y, r.chao(x + 2.0), 1.0 - exp(-dt * 5.0)), 0.0)
var _corpo_y := 0.0
var _poeira: Array = [Color("cbb58d"), Color("a88d64")]

# ---------------------------------------------------------------- o branco
func _persegue(v: float, dt: float) -> void:
	var folga := x - branco; var vb := vel * 0.975
	if lento < 0.9: vb = maxf(vel * lento * 0.8, 0.6 if _suave else 1.1)
	elif folga > 9.5: vb = v
	elif folga < 2.2: vb = vel * 0.95                                                  # no aperto ele dá uma chance
	branco = maxf(branco + vb * dt * maxf(1.0 - 0.06 * _nesta, 0.65), x - 10.5); _poe_branco(branco)

func _poe_branco(b: float) -> void: m.frente = 10000.0 + b - 0.34 * r.chao(b); m._poe_cor(m.frente)

## O branco chegou: a tela vira papel e a corrida volta para o último chão firme.
func _alcancou() -> void:
	_quedas += 1; _nesta += 1; Game.dados.quedas = int(Game.dados.quedas) + 1; j.vida = maxf(j.vida - 10.0, 15.0); Sound.toca("sombra", -2.0); Sound.toca("vento", -4.0, 0.6)

func _recomeca() -> void:
	await hud.pincel.cobre(0.35); var q := x - 3.0; var i := r.lista.find(r.ladrilho(clampf(q, _ini, fim - 6.0))); var k := maxi(i - 2, 0)
	while k > 0 and r.lista[k].x > _ini and (r.lista[k].tipo in ["nada", "nada1", "nada2", "nada3", "nada4", "praia"]): k -= 1
	x = maxf(r.lista[k].x + 0.5, _ini + 0.5); branco = x - 9.0; emb = 1.0; lento = 1.0; _bem = 0; _no_ar = -1.0; _y = 0.0; _corpo_y = 0.0; _traco = {}; r.apaga_fita(); r.refaz(); _i = 0; pen.pede = false; pen.ponto = Vector2.INF
	while _i < fila.size() and float(fila[_i][1]) < x: _i += 1
	o.global_position = Vector3(x, r.em(x), 0.0); _cam.global_position = Vector3(x + 3.4, r.chao(x), 0.0); _poe_branco(branco); cam.salta(); o.anda(vel); await espera(0.15); hud.pincel.lava(0.35); var l: Array = m.roteiro.get("quedas", ["De novo."]); hud.voz.ja("tinta", l[(_quedas - 1) % l.size()])

# ---------------------------------------------------------------- o traço a galope
func _comeca_traco(c: Array, livre: bool) -> void:
	var de := float(c[1]); var ate := float(c[2]); var n := roundi((ate - de) / COL); var g := PackedFloat32Array(); var a := r.chao(de - 0.05); var b := r.chao(ate + 0.02); g.resize(n + 1)
	if livre:
		var pts: Array = [[de, 0.0]]; for q in r.coisas(de, ate): if q[0] == "bolha": pts.append([float(q[1]), 2.0 if float(q[2]) < 1.0 else -0.1])
		pts.append([ate, 0.0]); var k := 0
		for i in n + 1:
			var px := de + i * COL; while k < pts.size() - 2 and px > float(pts[k + 1][0]): k += 1
			g[i] = r.chao(px) + lerpf(pts[k][1], pts[k + 1][1], smoothstep(0.0, 1.0, (px - float(pts[k][0])) / maxf(float(pts[k + 1][0]) - float(pts[k][0]), 0.01)))
	else:
		for i in n + 1: var u := float(i) / n; g[i] = lerpf(a, b, u) + float({"reta": sin(PI * u), "arco": sin(PI * u), "onda": sin(TAU * u)}.get(c[3], 0.0)) * (float(c[4]) if c[3] != "rampa" else 0.0)
	r.comeca_fita(de, g.duplicate()); _traco = {"de": de, "ate": ate, "n": 0, "tot": n, "guia": g, "livre": livre, "erro": 0.0, "quieto": 0.0, "fez": false, "f": 0.0}; pen.pede = true; Sound.toca("nasce", -8.0, 1.2); _pontos()
	if ("monta_livre" if livre else "monta_traco") not in Game.dados.ensinos: Game.dados.ensinos.append("monta_livre" if livre else "monta_traco"); hud.dica("segurar", "Risque o caminho pelas gotas" if not livre else "Leve a linha para cima e para baixo")

func _pontos() -> void:
	var l: Array = []; var g: PackedFloat32Array = _traco.guia; var n: int = _traco.n; l.append(Vector3(float(_traco.de) + n * COL, float((r.fita.hs as PackedFloat32Array)[n]) + 0.15, 0.55))
	var ate := mini(int(_traco.tot), n + 30); var i := (n / 2 + 1) * 2
	while i <= ate: l.append(Vector3(float(_traco.de) + i * COL, g[i] + 0.25, 0.5)); i += 2
	r.pontilha(l)

## Quanto o tempo dela anda enquanto o traço não fica pronto: devagar ao chegar perto, parada na beira.
func _quanto_espera() -> float:
	if _traco.livre: return 0.22 if float(_traco.f) <= 0.0 and x > float(_traco.de) - (9.5 if _suave else 7.0) else (0.42 if float(_traco.quieto) > 0.7 else 1.0)
	var falta := float(_traco.de) + float(_traco.n) * COL - x
	if _suave: return 0.0 if falta < 1.4 else clampf(remap(falta, 1.4, 9.0, 0.08, 0.18), 0.08, 0.18) if int(_traco.n) < int(_traco.tot) * 0.7 else 0.36
	return 0.0 if falta < 1.0 else clampf(remap(falta, 1.0, 6.0, 0.12, 0.26), 0.12, 0.26) if int(_traco.n) < int(_traco.tot) * 0.6 else 0.42

## Onde a mão quer que a linha vá, no mundo. INF = não há mão nenhuma na tela.
func _alvo(px: float, i: int) -> Vector3:
	var g: PackedFloat32Array = _traco.guia; var frente := mini(i + 3, int(_traco.tot)); pen.guia = Vector3(float(_traco.de) + mini(i + 5, int(_traco.tot)) * COL + (0.4 if i + 5 >= int(_traco.tot) else 0.0), g[mini(i + 5, int(_traco.tot))] + 0.2, 0.0)
	if m.rito.sozinho and Game.auto or float(_traco.quieto) > 3.2: return Vector3(px + 1.5, g[frente], 0.0)
	if pen.ponto != Vector2.INF: var q := cam.aponta(pen.ponto, 0.0); return Vector3(q.x, q.y - 0.2, 0.0)
	var d := Game.direcao(); if _traco.livre and d != Vector2.ZERO: return Vector3(px + 1.5, r.chao(px) + (2.2 if d.y < -0.3 else -0.3 if d.y > 0.3 else float((r.fita.hs as PackedFloat32Array)[i]) - r.chao(px)), 0.0)
	return Vector3(px + 1.5, g[frente] - d.y * 0.8, 0.0) if d.x > 0.3 else Vector3.INF

func _mao(dt: float) -> void:
	if _traco.is_empty() or _traco.fez: return
	var i: int = _traco.n; var tot: int = _traco.tot; var hs: PackedFloat32Array = r.fita.hs; var g: PackedFloat32Array = _traco.guia; var px := float(_traco.de) + i * COL; var alvo := _alvo(px, i); var mao := alvo != Vector3.INF; _traco.quieto = 0.0 if mao and float(_traco.quieto) <= 3.2 else float(_traco.quieto) + dt
	var c := j.corpo; if i < tot: c.pincel = Vector3(px, hs[i] + 0.2, 0.3); c.olhar = c.pincel; c.alvo_pena = 1.0
	if _traco.livre:
		if mao: _traco.f = 1.0
		var ate := clampi(ceili((minf(x + PONTA, float(_traco.ate)) - float(_traco.de)) / COL), 0, tot); if float(_traco.f) <= 0.0: ate = mini(ate, 2)
		if ate <= i: return
		for k in range(i + 1, ate + 1): var bx := float(_traco.de) + k * COL; var base := r.chao(bx); var y := alvo.y if mao else hs[k - 1]; y = clampf(y, base - 0.9, base + 3.2); y = clampf(y, hs[k - 1] - 0.40, hs[k - 1] + 0.40); hs[k] = clampf(y, base - (tot - k) * 0.30, base + (tot - k) * 0.30)
		_traco.n = ate
	else:
		if not mao and _suave and i > tot * 0.85: mao = true; alvo = Vector3(px + 1.5, g[mini(i + 3, tot)], 0.0)                # faltava um dedinho
		if not mao: _traco.f = 0.0; return
		if alvo.x < px - 0.1 and float(_traco.f) <= 0.0: pass
		_traco.f = minf(float(_traco.f) + dt * 17.0 / COL, 4.0); var k := mini(int(_traco.f), clampi(roundi((alvo.x - px) / COL), 0, tot - i)); if k <= 0: return
		_traco.f = float(_traco.f) - k; var falta := maxi(roundi((alvo.x - px) / COL), 1)
		var perto := _suave and absf(alvo.y - g[mini(i + falta, tot)]) < 1.3
		for q in range(i + 1, i + k + 1):
			var y := lerpf(hs[q - 1], alvo.y, 1.0 / maxf(falta - (q - i - 1), 1.0)); y = lerpf(y, g[q], 0.75 if perto else 0.0)
			y = clampf(y, g[q] - 1.0, g[q] + 1.0); hs[q] = clampf(y, g[tot] - (tot - q) * 0.45, g[tot] + (tot - q) * 0.45); _traco.erro = float(_traco.erro) + absf(hs[q] - g[q])
		_traco.n = i + k
	r.fita.hs = hs; r.mostra(_traco.n); _pontos(); var p := Vector3(float(_traco.de) + int(_traco.n) * COL, hs[_traco.n] + 0.1, 0.3)
	if int(_traco.n) / 2 != i / 2: Sound.toca("nota", -9.0, PaintGap.ESCALA[(int(_traco.n) / 2) % 7]); fx.respingo(p, Vector3(0.4, 0.9, 0.3), 2.2, 4, InkFx.AZUL, 0.07, 0.45)
	if int(_traco.n) >= tot: _fecha_traco(p)

func _fecha_traco(p: Vector3) -> void:
	_traco.fez = true; pen.pede = false; pen.ponto = Vector2.INF; r.pontilha([]); hud.tira_dica(); var c := j.corpo; c.pincel = Vector3.INF; c.alvo_pena = 0.0; Sound.toca("completo", -6.0, 1.1); fx.clarao(p, 1.8, 0.3, 1.0, 1.2)
	if _traco.livre: return
	var e := float(_traco.erro) / maxf(_traco.tot, 1); var bom := e < (0.45 if _suave else 0.30)
	if float(_traco.quieto) > 3.2: return                                                  # quem terminou foi a tinta sozinha: chega, mas não ganha distância
	_acertou(); emb = 1.14 if bom else 1.05; hud.palavras.diz("Traço perfeito!" if bom else "Traço firme", Vector3((float(_traco.de) + float(_traco.ate)) / 2.0, r.altura_da_fita((float(_traco.de) + float(_traco.ate)) / 2.0) + 1.6, 0.4), Color("8fe6ff") if bom else Color("dfeaff"), 46 if bom else 36)
	if bom: Game.combate.gotas.solta(p + Vector3(0, 0.6, 0), 3)

# ---------------------------------------------------------------- a chegada
func _chega(p: Dictionary) -> void:
	var v := vel * emb; var para := float(p.get("chega", fim + 9.0))
	var vai := func(q: float) -> void: x = q; o.global_position = Vector3(q, chao(q), 0.0); _cam.global_position = Vector3(lerpf(_cam.global_position.x, q + 1.2, 0.06), chao(q), 0.0)
	while x < para - 0.1:
		await m.get_tree().physics_frame; if not m.is_inside_tree(): await m.nunca
		var dt := m.get_physics_process_delta_time(); v = minf(v, sqrt(maxf(2.0 * 6.5 * (para - x), 0.2)) + 0.4); vai.call(minf(x + v * dt, para)); o.inclina(0.0, 0.1)
		if v < 6.0 and v > 3.2 and o.modo != "freia": o.freia(1.0)
		elif o.modo != "freia" or o.fase() >= 0.98: o.anda(v)
		branco = minf(branco + minf(v, 7.0) * dt, float(p.get("branco", para - 16.0))) if branco < float(p.get("branco", para - 16.0)) else branco; _poe_branco(branco)
	o.anda(0.0); r.apaga_fita(); m.entra_cena(); cam.alvo = j; _cam.queue_free(); j.corpo.alvo_pena = 0.0; j.corpo.pincel = Vector3.INF
	for f: Array in p.get("chegando", []): await diz(f[0], f[1])
	hud.cala(); await hud.pincel.cobre(0.25); o.desce(Vector3(para + 0.9, chao(para + 0.9) + 0.05, 0.9)); if o.menino: o.desce_menino(Vector3(para - 0.6, chao(para - 0.6), 0.9), 1.0)
	j.entra_em_cena(); cam.salta(); o.global_position.z = -0.9; if not p.get("fica", false): o.poe_some(1.0); o.visible = false
	branco = p.get("branco", para - 16.0); _poe_branco(branco); hud.pincel.lava(0.3); Sound.toca("pouso", -4.0); m._muro = p.get("muro", para + 44.0); m._muro_atras(para - 7.0); await m.sai_cena(0.7)
