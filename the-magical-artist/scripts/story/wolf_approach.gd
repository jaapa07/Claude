extends StoryScene
## Chegar perto do lobo sem arma (jogada): anda enquanto ele respira, para quando ele rosna. Atacar, pular ou esquivar o assusta.
## A escolha é das mãos: não há menu nem botão de "ser gentil". passo: {vezes, falas: [[quem, texto]], assusta: [[quem, texto]]}

const CALMO := 1.6                             # o mínimo que ele respira entre dois rosnados
const FOLGA := 0.65                            # do primeiro rosnado até valer
const PARADO := 1.7                            # quanto tempo ele rosna
var _sustos := 0
var _dito := -9.0

func _cena(p: Dictionary) -> void:
	var l := m.bichos.lobo; var n: int = p.get("vezes", 4); var lim := j.limite; var feitas := 0; var s := 1.0 if j.global_position.x > l.global_position.x else -1.0; l.olha(j); hud.objetivo(p.objetivo)
	while feitas < n:
		var ate := l.global_position.x + s * lerpf(5.4, 2.0, float(feitas) / maxf(n - 1, 1)); j.limite = Vector2(ate, lim.y) if s > 0.0 else Vector2(lim.x, ate); m.alvo_x = ate; m.quieto = false; l.para(); var t := 0.0; var chamou := 0.0
		while t < CALMO or absf(j.global_position.x - ate) > 0.7:                                # ele respira: dá para andar
			await _quadro(); var dt := m.get_physics_process_delta_time(); t += dt; chamou += dt; if _brusco(): await _susto(l, p)
			if chamou > 9.0: chamou = 0.0; hud.voz.fala("tinta", p.chama)
		m.quieto = true; l.gesto("rosna", 2.6); hud.palavras.diz("!", l.cabeca() + Vector3(0, 0.6, 0.2), Color("ff9a5a"), 64, 1.0); Sound.toca("rosna", -1.0, 0.62); cam.treme(0.08); await m.get_tree().create_timer(FOLGA, false).timeout; t = 0.0; var ok := true
		while t < PARADO and ok:                                                                 # ele rosna: parado
			await _quadro(); t += m.get_physics_process_delta_time(); if _brusco() or _sustos < 6 and Vector2(j.velocity.x, j.velocity.z).length() > 1.0: ok = false
		if not ok: await _susto(l, p); continue
		var f: Array = p.falas[feitas % (p.falas as Array).size()]; feitas += 1; Sound.toca("nota", -6.0, PaintGap.ESCALA[feitas]); hud.voz.fala(f[0], f[1]); fx.onda(j.global_position, 1.8, Color("ffe0a8"), 0.8, 0.12)
	m.quieto = false; m.alvo_x = INF; j.limite = lim; l.para()

func _quadro() -> void: await m.get_tree().physics_frame; if not m.is_inside_tree(): await m.nunca

## Qualquer gesto de briga conta: olha os botões, não o golpe. A intenção já assusta.
## Depois de três sustos só golpe conta (pulo e esquiva não); depois de seis, ele já entendeu quem é, e nada o assusta mais. Ninguém fica preso aqui.
func _brusco() -> bool: return _sustos < 6 and (["atacar", "especial"] if _sustos >= 3 else ["atacar", "esquivar", "pular", "especial"]).any(func(a: String) -> bool: return Input.is_action_just_pressed(a))

func _susto(l: WolfActor, p: Dictionary) -> void:
	_sustos += 1; m.sustos += 1; Sound.toca("ruge", -5.0, 1.15); cam.treme(0.35); fx.respingo(l.boca(), Vector3(signf(j.global_position.x - l.global_position.x), 0.4, 0.2), 4.0, 12, InkFx.SOMBRA, 0.08, 0.5); j.ag.solta(); m.quieto = true
	if m._t - _dito > 5.0: _dito = m._t; var a: Array = p.assusta[(_sustos - 1) % (p.assusta as Array).size()]; hud.voz.ja(a[0], a[1])
	j.entra_em_cena(); await j.vai_para(j.global_position + Vector3(1.1 * signf(j.global_position.x - l.global_position.x), 0, 0), 3.2); j.sai_da_cena(); await m.get_tree().create_timer(0.5, false).timeout; m.quieto = false
