extends StoryScene
## O palco da luta do Escultor (capítulo 26): junta o chefe (scripts/enemy_ai/sculptor_boss.gd) com os amigos.
## Com o tempo andando eles lutam. Na segunda batida um deles corre até o chefe e, na terceira, para no meio do passo, virado para o lado errado: quem chega perto pode virá-lo, e o golpe dele sai quando o tempo volta.
## passo: {chefe: o passo "chefe" inteiro, amigos: [papel...] (um por vez), dano, falas: {parou: [[quem, texto]...], virou: [...], voltou: [...]}, conversa: [[quem, texto]...]}
var _p: Dictionary
var _n := 0
var _fim := false
var _virado := false
var _da_vez: Villager
var _f: Dictionary = {}
var _b: SculptorBoss
var _ditas := {}

func _cena(p: Dictionary) -> void:
	_p = p; SculptorBoss.recomeco = 1.0; var k := 0
	for q: String in p.amigos:
		var v: Villager = m.gente[q]; v.segue(1.2 + k * 1.1); var f := FriendFighter.new(v, {"freya": "paginas", "dylan": "paginas", "sigrid": "corte", "bjorn": "palma"}.get(q, "paginas"), float(p.get("ajuda", 9.0)), 4.6 + k * 1.3); m.add_child(f); f.add_to_group("para_no_tempo"); _f[q] = f; k += 1
	_vigia(); _conversa(p.get("conversa", [])); await m._chefe(p.chefe); _fim = true; m.convite_extra = ""
	for f: Node in _f.values(): f.queue_free()

func _diz(chave: String) -> void:
	var l: Array = _p.falas.get(chave, []); var i := int(_ditas.get(chave, 0)); if i >= l.size(): return
	_ditas[chave] = i + 1; hud.voz.ja(l[i][0], l[i][1])
func _conversa(l: Array) -> void:
	for f: Array in l:
		await m.get_tree().create_timer(17.0, false).timeout; if _fim or not m.is_inside_tree(): return
		if not hud.voz.ocupada() and not StillTime.parado(): hud.voz.fala(f[0], f[1])

## O chefe nasce de novo quando ele cai: o palco se liga a cada um que aparecer.
func _vigia() -> void:
	while not _fim and m.is_inside_tree():
		var e: InkEnemy = m.chefe_e if is_instance_valid(m.chefe_e) else null
		if e is SculptorBoss and e != _b: _b = e; NextInstant.tira(); _b.bateu.connect(_bateu); _b.parou.connect(_parou); _b.tempo_voltou.connect(_voltou)
		await m.get_tree().process_frame

func _bateu(k: int) -> void:
	if k != 2 or _fim: return
	var l: Array = _p.amigos; _da_vez = m.gente[l[_n % l.size()]]; _n += 1; _virado = false; (_f[_da_vez.papel] as FriendFighter)._ocupado = true
	var s := signf(j.global_position.x - _b.global_position.x); if s == 0.0: s = -1.0
	var x := _b.global_position.x + s * 2.7; if x < _b.arena.x + 1.0 or x > _b.arena.y - 1.0: x = _b.global_position.x - s * 2.7
	_da_vez.corre(x)

func _parou(st: StillTime) -> void:
	if _da_vez == null or _fim: return
	var v := _da_vez; var x := clampf(v._vai_x if is_finite(v._vai_x) else v.global_position.x, _b.arena.x + 1.0, _b.arena.y - 1.0); var s := signf(x - _b.global_position.x); v.poe(Vector3(x, chao(x), -0.9), s); v.toca("anda" if v.ap and v.ap.has_animation("anda") else "", 0.0); if v.ap: v.ap.seek(0.28, true)      # parou correndo para o lado errado
	_diz("parou")
	while is_instance_valid(st) and StillTime.agora == st and not _virado and m.is_inside_tree():
		await m.get_tree().physics_frame; if not m.is_inside_tree() or not is_instance_valid(st) or StillTime.agora != st: break
		var perto := absf(v.global_position.x - j.global_position.x) < 1.7 and j.livre(); m.convite_extra = Cast.texto("Virar: {%s}" % v.papel) if perto else ""
		if not perto or not Input.is_action_just_pressed("usar"): continue
		_virado = true; m.convite_extra = ""; hud.oferece(""); j.corpo.base("comandar", 0.1); Sound.toca("papel", -3.0, 0.8); var de := v.rotation.y; v.lado = -s; v._yaw = deg_to_rad(38.0) * -s; m.create_tween().tween_method(func(u: float) -> void: v.rotation.y = lerp_angle(de, v._yaw, u), 0.0, 1.0, 0.25); fx.onda(Vector3(v.global_position.x, chao(v.global_position.x) + 0.05, v.global_position.z), 1.4, Color("ffe08a"), 0.5, 0.14); hud.palavras.diz("virou!", v.cabeca() + Vector3(0, 0.4, 0), Color("ffe08a"), 50); _diz("virou")
		await m.get_tree().create_timer(0.35, false).timeout; if j.livre(): j.corpo.base("loco", 0.2)
	m.convite_extra = ""

func _voltou(_dano: float) -> void:
	_diz("voltou"); var v := _da_vez; if v == null: return
	v._para(); var ok := _virado and is_instance_valid(_b) and _b.vivo()
	if ok:
		v.olha(_b.global_position); v.gesto({"bjorn": "solta", "sigrid": "luta1"}.get(v.papel, "aponta")); await m.get_tree().create_timer(0.22, false).timeout
		if not m.is_inside_tree(): return
		if is_instance_valid(_b) and _b.vivo():
			var c := _b.centro(); Game.congela(0.09); Game.combate.acerta(_b, float(_p.get("dano", 60.0)) * float(m.roteiro.get("forca", {}).get("vida", 1.0)) * 0.5, 6.0, c, v.centro(), true, "pesado"); fx.onda(Vector3(c.x, chao(c.x) + 0.05, 0.3), 3.2, Color("ffe08a"), 0.5, 0.2); fx.clarao(c, 4.4, 0.3, 1.4, 1.6); cam.treme(0.8); Sound.toca("pesado", -2.0, 1.1); hud.palavras.diz("em dupla!", c + Vector3(0, 1.5, 0), Color("ffe08a"), 58); _b.derruba_agora(2.8)
	await m.get_tree().create_timer(0.8, false).timeout
	if not m.is_inside_tree() or not is_instance_valid(v): return
	v._olha = null; if _f.has(v.papel) and is_instance_valid(_f[v.papel]): (_f[v.papel] as FriendFighter)._ocupado = false
	if _da_vez == v: _da_vez = null
