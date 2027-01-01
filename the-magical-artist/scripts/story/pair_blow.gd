extends StoryScene
## Uma luta com o golpe em dupla (capítulo 24). passo: {modo: "junto" | "falta" | "papel", quem (ou lista, no papel: um por vez), luta: o passo "luta" inteiro, cada, falas: {junto: [[quem, texto]...], falta: [[[quem, texto], [quem, texto]]...]}, dano, conversa: falas de tempos em tempos}
## "junto": o amigo está ali e o golpe racha até gelo. "falta": ele chama, e ninguém vem. "papel": um traço, e quem bate é o desenho.
const RAIO := 2.7
const TINTA := 12.0
var _n := 0
var _p: Dictionary

func _cena(p: Dictionary) -> void:
	_p = p; var fim := [false]; var f: FriendFighter = null
	if p.modo == "junto": var v: Villager = m.gente[p.quem]; v.segue(0.0); f = FriendFighter.new(v, "corte", p.get("amigo", 14.0), 3.2); m.add_child(f)
	_oferece(fim, f); _conversa(p.get("conversa", []), fim); await m._luta(p.luta); fim[0] = true; m.convite_extra = ""; if f: f.queue_free()

func _conversa(l: Array, fim: Array) -> void:
	for f: Array in l:
		await m.get_tree().create_timer(8.0, false).timeout; if fim[0] or not m.is_inside_tree(): return
		if not hud.voz.ocupada(): hud.voz.fala(f[0], f[1])

func _oferece(fim: Array, f: FriendFighter) -> void:
	var t: float = p_cada() * 0.5; var vezes: int = (_p.falas.falta as Array).size() if _p.modo == "falta" else 999; var meu := false
	while not fim[0] and m.is_inside_tree():
		await m.get_tree().physics_frame; if fim[0] or not m.is_inside_tree(): break
		t -= m.get_physics_process_delta_time(); var e := Game.combate.alvo_de(j.centro(), j.lado, 7.0) if t <= 0.0 and _n < vezes and j.livre() and not Game.cena else null
		if _p.modo == "papel" and j.tinta.valor < TINTA: e = null
		if e == null:
			if meu: meu = false; m.convite_extra = ""
			continue
		meu = true; m.convite_extra = "Golpe em dupla"
		if not Input.is_action_just_pressed("usar"): continue
		meu = false; m.convite_extra = ""; hud.oferece(""); t = p_cada(); _n += 1; await call("_" + String(_p.modo), e, f)
	if meu: m.convite_extra = ""
func p_cada() -> float: return float(_p.get("cada", 9.0))
func _fala(l: Array) -> void: if not l.is_empty(): var q: Array = l[mini(_n - 1, l.size() - 1)]; hud.voz.ja(q[0], q[1])

func _bate(c: Vector3) -> void:
	Game.congela(0.09); Game.combate.explode(c, RAIO, float(_p.get("dano", 46.0)), 6.0, "pesado"); fx.onda(Vector3(c.x, chao(c.x) + 0.05, 0.3), 3.2, Color("7fd8ff"), 0.5, 0.2); fx.clarao(c, 4.4, 0.3, 1.4, 1.6); cam.treme(0.8); Sound.toca("pesado", -2.0, 1.1); hud.palavras.diz("em dupla!", c + Vector3(0, 1.5, 0), Color("ffe08a"), 58)

## Os dois ao mesmo tempo, um de cada lado.
func _junto(e: InkEnemy, f: FriendFighter) -> void:
	_fala(_p.falas.get("junto", [])); if f: f._ocupado = true
	var v: Villager = m.gente[_p.quem]; await _investe(v, e); if f: f._ocupado = false; v._olha = null
func _investe(v: Villager, e: InkEnemy) -> void:
	var s := signf(e.global_position.x - j.global_position.x); if s == 0.0: s = j.lado
	var x := e.global_position.x + s * (e.raio + 1.2); var t := 0.0; v.corre(x); j.corpo.base("comandar", 0.1)
	while is_instance_valid(v) and absf(v.global_position.x - x) > 0.5 and t < 1.1: await m.get_tree().process_frame; t += m.get_process_delta_time()
	if not is_instance_valid(v): return
	if absf(v.global_position.x - x) > 1.5: v.poe(Vector3(x, chao(x), -0.3), -s)
	v._para(); v.olha(e.global_position if is_instance_valid(e) else j.global_position); v.gesto("luta1" if v.ap.has_animation("luta1") else "aponta"); j.corpo.base("comandar_golpe", 0.08); await m.get_tree().create_timer(0.28, false).timeout
	_bate(e.centro() if is_instance_valid(e) else Vector3(x - s * 1.5, chao(x) + 1.0, 0.0)); await m.get_tree().create_timer(0.35, false).timeout; if j.livre(): j.corpo.base("loco", 0.2)

## Ele chama. O lugar do outro fica vazio no chão, e o golpe cai no nada.
func _falta(_e: InkEnemy, _f: FriendFighter) -> void:
	var q: Array = _p.falas.falta[_n - 1]; var s := j.lado; var o := Vector3(j.global_position.x + s * 2.6, chao(j.global_position.x), -0.3); hud.voz.ja(q[0][0], q[0][1]); j.corpo.base("comandar", 0.12); fx.onda(o + Vector3(0, 0.05, 0), 1.0, Color("9fb4d8"), 1.3, 0.08); await m.get_tree().create_timer(0.9, false).timeout
	if not m.is_inside_tree(): return
	fx.respingo(o + Vector3(0, 0.8, 0), Vector3.DOWN, 1.0, 8, [Color("ffffff"), Color("c9d8ee")], 0.07, 0.9); Sound.toca("vento", -6.0, 1.4); hud.palavras.diz("...", o + Vector3(0, 1.7, 0), Color("c9d8ee"), 54); if j.livre(): j.corpo.base("loco", 0.3)
	await m.get_tree().create_timer(1.3, false).timeout; if m.is_inside_tree() and q.size() > 1: hud.voz.ja(q[1][0], q[1][1])

## Um traço, e quem corre é o desenho.
func _papel(e: InkEnemy, _f: FriendFighter) -> void:
	var l: Array = _p.quem if _p.quem is Array else [_p.quem]; var v := DrawnFriend.new(l[(_n - 1) % l.size()]); Game.nivel.add_child(v); var x := j.global_position.x - j.lado * 0.9; v.poe(Vector3(x, chao(x), -0.5), j.lado); v.surge(3.4); j.tinta.soma(-TINTA); _fala(_p.falas.get("papel", [])); Sound.toca("nasce", -4.0, 1.2); fx.respingo(v.centro(), Vector3.UP, 3.0, 14, InkFx.AZUL, 0.08, 0.6)
	await _investe(v, e); if is_instance_valid(v): v.desfaz(0.7)
