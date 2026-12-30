extends StoryScene
## Estátua (jogada): com a música, anda; quando ela para, ninguém se mexe. As janelas olham. Quem se mexe é tirado para dançar por um Imitador.
## passo: {ate: [x, x...], arena: [a, b], falas: [[quem, texto]], pego: [[quem, texto]]}

const FOLGA := 0.75                            # do silêncio até valer
const CALADO := 2.1
var _pegos := 0

func _cena(p: Dictionary) -> void:
	var lim := j.limite; var s := signf(float(p.ate[0]) - j.global_position.x); var i := 0; var trilha := Sound.tocando; var tambor := m.festa.por_seg
	while i < (p.ate as Array).size():
		var x: float = p.ate[i]; j.limite = Vector2(lim.x, x) if s > 0.0 else Vector2(x, lim.y); m.quieto = false; m.alvo_x = x - s * 0.1; var t := 0.0; var toca := randf_range(1.5, 2.6)
		while t < toca or absf(j.global_position.x - x) > 0.9 or not j.is_on_floor(): await _quadro(); t += m.get_physics_process_delta_time()
		m.quieto = true; m.festa.por_seg = 0.0; Sound.musica("", 0.15); m.mundo.festa.sorri(1.0, 0.25); m.mundo.festa.danca(0.0, 0.2); for c: FestivalCrowd in m.festa.povo.values(): c.para(0.15)
		Sound.toca("tampa", -2.0, 0.7); hud.palavras.diz("Estátua!", j.centro() + Vector3(0, 1.3, 0.2), Color("ffc46a"), 60, 0.9); await m.get_tree().create_timer(FOLGA, false).timeout; t = 0.0; var ok := true
		while t < CALADO and ok: await _quadro(); t += m.get_physics_process_delta_time(); ok = Vector2(j.velocity.x, j.velocity.z).length() < 1.0 and j.is_on_floor() and j.livre()
		m.quieto = false; m.mundo.festa.sorri(0.0, 0.5); m.mundo.festa.danca(1.0, 0.5); for c: FestivalCrowd in m.festa.povo.values(): c.volta_a_dancar(0.4)
		if ok: Sound.musica(trilha, 0.4); m.festa.por_seg = tambor; hud.voz.fala(p.falas[i % (p.falas as Array).size()][0], p.falas[i % (p.falas as Array).size()][1]); Sound.toca("nota", -5.0, PaintGap.ESCALA[i + 1]); i += 1; continue
		m.sustos += 1; var a: Array = p.pego[_pegos % (p.pego as Array).size()]; _pegos += 1; hud.voz.ja(a[0], a[1]); m.alvo_x = INF; j.limite = lim; await m._luta({"arena": p.arena, "musica": "danca", "depois": trilha, "ondas": [[["imitador", x + 3.6 * s, 0.3]]]}); m.festa.por_seg = tambor
	j.limite = lim; m.alvo_x = INF; m.quieto = false

func _quadro() -> void: await m.get_tree().physics_frame; if not m.is_inside_tree(): await m.nunca
