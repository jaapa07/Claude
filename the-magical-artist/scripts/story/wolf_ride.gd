extends StoryScene
## Montado no lobo (jogada): ele corre sozinho; o jogador diz a hora de saltar e a hora de morder. Errar custa embalo, nunca o caminho.
## passo: {ate, saltos: [x...], uivos: [x...], falas: {"100": [quem, texto]}}

const VEL := 8.2
const G := 21.0
var _embalo := 1.0
var _y := 0.0
var _vy := 0.0
var _golpe := 0.0

func _cena(p: Dictionary) -> void:
	var l := m.bichos.lobo; var s := signf(float(p.ate) - l.global_position.x); l.vira(l.global_position + Vector3(s, 0, 0)); await j.vai_para(l.global_position + Vector3(-0.2 * s, 0, 0.9), 3.6); hud.dica("pular", "Saltar com o lobo"); Sound.toca("uivo", -2.0, 0.85); fx.respingo(l.centro(), Vector3.UP, 4.0, 22, InkFx.AZUL, 0.10, 0.7)
	j.entra_em_cena(); Game.cena = false; m.montado = true; j.set_physics_process(false); j.corpo.base("ajoelhado", 0.2); j.vira(j.global_position + Vector3(s * 5.0, 0, 0)); l.process_mode = Node.PROCESS_MODE_ALWAYS; l.estado = "salta"; l.corpo.toca("corre", 0.2)
	var x := l.global_position.x; var saltos: Array = (p.saltos as Array).duplicate(); var falas_: Dictionary = p.get("falas", {}).duplicate(); var bichos: Array = []; var disse := false; var som := 0.0; j.lado = s
	for q: float in p.uivos: var e := Game.combate.cria("uivo", Vector3(q, chao(q), 0.0), {"arena": Vector2(q - 3.0, q + 3.0), "nasce_t": 0.0}); e.segura = true; bichos.append(e)
	while (float(p.ate) - x) * s > 0.0:
		await m.get_tree().physics_frame; if not m.is_inside_tree(): await m.nunca
		var dt := m.get_physics_process_delta_time(); _embalo = move_toward(_embalo, 1.0, dt * 0.7); _golpe -= dt; x += s * VEL * _embalo * dt; m.pede_salto = false; m.pede_golpe = false
		for q: float in saltos.duplicate():                                                      # a raiz ou o vão que vem: saltar em cima da hora, ou tropeçar
			var d := (q - x) * s; if d < 3.6 and d > 0.6: m.pede_salto = true
			if d < 0.35:
				saltos.erase(q); if _y < 0.45: _tropeca(l); _vy = 7.0; _y = 0.05
				else: Sound.toca("nota", -4.0, PaintGap.ESCALA[(p.saltos as Array).find(q) % 7]); j.brilho = minf(j.brilho + 6.0, 100.0)
		if Input.is_action_just_pressed("pular") and _y <= 0.02: _vy = 8.6; l.corpo.toca("salto", 0.06, 1.0, true); Sound.toca("bote", -7.0, 0.8); hud.tira_dica()
		_y = maxf(_y + _vy * dt, 0.0); _vy = _vy - G * dt if _y > 0.0 else 0.0
		if _y <= 0.0 and l.corpo.clipe != "corre": l.corpo.toca("corre", 0.1); fx.respingo(l.global_position, Vector3.UP, 2.4, 8, InkFx.AZUL, 0.07, 0.5)
		if Input.is_action_just_pressed("atacar") and _golpe <= 0.0: _golpe = 0.45; Sound.toca("corte", -3.0, 0.9); fx.clarao(l.boca() + Vector3(s * 0.8, 0, 0.3), 1.9, 0.22, 1.0, 1.2); fx.respingo(l.boca(), Vector3(s, 0.3, 0), 6.0, 14, InkFx.AZUL, 0.08, 0.4)
		for e: InkEnemy in bichos.duplicate():
			if not is_instance_valid(e) or not e.vivo(): bichos.erase(e); continue
			var d := (e.global_position.x - x) * s; if d < 9.0 and e.estado != "corre": e.muda("corre"); if not disse: disse = true; hud.dica("atacar", "Morder com o lobo")
			if d < 3.6 and d > 0.3: m.pede_golpe = true
			if d < 3.4 and _golpe > 0.0: e.recebe(999.0, Vector3(s, 0.4, 0), 8.0); Sound.toca("em_cheio", -2.0); cam.treme(0.35); Game.congela(0.05); bichos.erase(e); hud.tira_dica()
			elif d < 0.5: bichos.erase(e); e.recebe(999.0, Vector3(s, 0.4, 0), 8.0); _tropeca(l)
		for k: String in falas_.keys(): if (float(k) - x) * s < 0.0: hud.voz.fala(falas_[k][0], falas_[k][1]); falas_.erase(k)
		som -= dt * _embalo; if som < 0.0 and _y <= 0.0: som = 0.55; Sound.toca("galope", -9.0, 0.95)
		var y := lerpf(l.global_position.y - minf(_y, 0.0), chao(x) + _y, 1.0 - exp(-dt * 22.0)); l.global_position = Vector3(x, y, lerpf(l.global_position.z, 0.0, dt * 3.0)); j.global_position = l.global_position + Vector3(-0.15 * s, 0.98 + 0.05 * sin(m._t * 17.0), 0.05); j.velocity = Vector3(s * VEL, 0, 0); cam.foco.y = lerpf(cam.foco.y, chao(x) + 0.75 + 0.35 * _y, 1.0 - exp(-dt * 7.0))
	m.montado = false; m.pede_salto = false; m.pede_golpe = false; hud.tira_dica(); l.process_mode = Node.PROCESS_MODE_INHERIT; j.set_physics_process(true); var fim := m.bichos.ponto(0.0, 0.0); fim = Vector3(x + s * 0.4, chao(x), 0.9); j.global_position = fim; j.velocity = Vector3.ZERO; j.corpo.base("pousar", 0.1); j.sai_da_cena(); l.poe(Vector3(x, 0, -0.9), s); Sound.toca("pouso", -3.0); fx.onda(fim, 2.6); Game.combate.limpa()

func _tropeca(l: WolfActor) -> void: _embalo = 0.45; Sound.toca("pancada", -6.0, 0.9); cam.treme(0.4); fx.respingo(l.global_position + Vector3(0, 0.4, 0.3), Vector3.UP, 4.0, 16, InkFx.SOMBRA, 0.10, 0.6)
