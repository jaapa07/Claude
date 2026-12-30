extends StoryScene
## Uma peça do teatro de sombras. Ela empaca onde falta alguém; o Sakray pinta quem falta e ela continua.
## passo: {palco: nome, onde: [x, altura, z], tam: [w, h], cena, redonda, lugar: [dx, z], cam: [[dx, y, z], [dx, y, z], seg, fov], faz: [...], fica: verdadeiro se a peça continua no próximo passo}
## Cada item de "faz" é uma lista: o primeiro é o verbo (as funções `_v_...` abaixo), o resto são os dados.

var s: ShadowStage
var _o := Vector3.ZERO

func _cena(p: Dictionary) -> void:
	hud.cala(); s = ShadowStage.ergue(p.palco, p); _o = Vector3(p.onde[0], chao(p.onde[0]), 0)
	if p.has("cam"): _v_cam(p.cam)
	if p.has("lugar"): await j.vai_para(_o + Vector3(p.lugar[0], 0, p.lugar[1]), 3.0); j.vira(s.global_position)
	for l: Array in p.faz:
		if not m.is_inside_tree(): return
		await call("_v_" + String(l[0]), l.slice(1))
	hud.cala()

func _v_cam(l: Array) -> void: cam.cena(_o + _p(l[0]), _o + _p(l[1]), l[2] if l.size() > 2 else 1.0, l[3] if l.size() > 3 else 38.0)
func _p(a: Array) -> Vector3: return Vector3(a[0], a[1], a[2])
func _v_fala(l: Array) -> void: await diz(l[0], l[1], l[2] if l.size() > 2 else "")
func _v_voz(l: Array) -> void: hud.voz.fala(l[0], l[1])
func _v_ja(l: Array) -> void: hud.voz.ja(l[0], l[1])
func _v_cala(_l: Array) -> void: hud.cala()
func _v_espera(l: Array) -> void: await espera(l[0])
func _v_som(l: Array) -> void: Sound.toca(l[0], l[1] if l.size() > 1 else 0.0, l[2] if l.size() > 2 else 1.0)
func _v_musica(l: Array) -> void: Sound.musica(l[0], l[1] if l.size() > 1 else 1.4)
func _v_luz(l: Array) -> void: s.luz(l[0], l[1] if l.size() > 1 else 1.0); Sound.toca("lanterna", -4.0, 0.7)
func _v_chuva(l: Array) -> void: s.chuva(l[0], 1.6)
func _v_poe(l: Array) -> void: s.poe(l[0], l[1], l[2], l[3], l[4] if l.size() > 4 else {})
func _v_tira(l: Array) -> void: s.tira(l[0])
func _v_some(l: Array) -> void: s.apaga(l[0], 0.0, l[1] if l.size() > 1 else 0.8)
func _v_anda(l: Array) -> void: s.anda(l[0], l[1], l[2])
func _v_passeia(l: Array) -> void: s.passeia(l[0], l[1])
func _v_estrada(l: Array) -> void: s.estrada(l[0], l[1])
func _v_vira(l: Array) -> void: s.vira(l[0], l[1])
func _v_pula(l: Array) -> void: s.pula(l[0]); Sound.toca("tampa", -10.0, 1.4)
func _v_brilha(l: Array) -> void: s.brilha(l[0])
func _v_olha(l: Array) -> void: j.vira(_o + _p(l[0]))
## A plateia de máscaras ri, bate com as varetas no tatame ou prende o ar.
func _v_plateia(l: Array) -> void:
	match l[0]:
		"ri": Sound.toca("riso", -3.0, 0.9); Sound.toca("riso", -8.0, 1.25)
		"palmas": for k in 5: Sound.toca("tampa", -7.0, randf_range(1.1, 1.7)); await espera(0.10)
		"cala": Sound.toca("puxa_ar", -6.0, 0.8)
## Ele pinta quem falta. l: [id, [falas, uma por pincelada]]
func _v_pinta(l: Array) -> void:
	hud.cala(); hud.acaba_pressa(); var f: Array = l[1] if l.size() > 1 else []; var diz_ := func(i: int) -> void: if i < f.size() and f[i] != null: hud.voz.ja(f[i][0], f[i][1])
	m.rito.sozinho = Game.auto; m.rito.pincelada.connect(diz_); await s.pinta(l[0], m.rito); m.rito.pincelada.disconnect(diz_); m.rito.guarda(); var p := s.onde(l[0]); Sound.toca("completo"); fx.clarao(p + Vector3(0, 0, 0.3), 3.0, 0.5, 0.9, 1.2); fx.respingo(p, Vector3(0, 0.5, 1), 4.0, 16, InkFx.AZUL, 0.09, 0.7); j.corpo.base("loco", 0.3); await espera(0.5)
