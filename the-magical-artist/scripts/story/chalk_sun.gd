extends StoryScene
## Acabou o giz dela: quem termina o sol é o jogador, com o dedo, e é desse sol que a cor volta para a rua.

const NOME := "sol_de_giz"

static func _lugar(quem: MissionManager, p: Dictionary) -> Vector3: var v: Villager = quem.gente[p.quem]; return v.global_position + Vector3(-0.75, 2.30, 0.10)

## Já aconteceu: o sol está lá em cima, aceso.
static func ja(quem: MissionManager, p: Dictionary) -> void:
	if quem.mundo.has_node(NOME): return
	var s := SunDrawing.new(); s.name = NOME; quem.mundo.add_child(s); s.global_position = _lugar(quem, p) + SOBE; s.acende(0.0)

const SOBE := Vector3(0.35, 1.55, -1.2)

func _cena(p: Dictionary) -> void:
	var v: Villager = m.gente[p.quem]; var o := _lugar(m, p); var s := SunDrawing.new(); s.name = NOME; m.mundo.add_child(s); s.global_position = o; var pe := v.global_position + Vector3(-1.75, 0, 0.75); pe.y = chao(pe.x)
	await falas(p.get("pede", [])); hud.cala(); hud.acaba_pressa(); cam.cena(o + Vector3(-0.15, -0.20, 6.3), o + Vector3(-0.15, -0.47, 0), 0.8, 38.0); await j.vai_para(pe, 2.4); j.vira(o); v.olha(o)
	m.rito.sozinho = Game.auto; await m.rito.conduz("", s, SunDrawing.tracos(), s.leva, 0.55); m.rito.guarda(); s.acende(0.7); Sound.toca("completo"); fx.clarao(o + Vector3(0, 0, 0.3), 3.6, 0.6, 1.0, 1.4); fx.respingo(o, Vector3.UP, 4.4, 26, [Color("ffb52e"), Color("ff8a2b"), Color("fff0b0")], 0.10, 0.9); cam.treme(0.22)
	v.feliz(2.6); j.corpo.base("loco", 0.3); m.pinta_mundo(p.cor, p.get("seg", 2.6), p.get("aura", 0.0)); var tw := s.create_tween(); tw.tween_interval(0.5); tw.tween_property(s, "global_position", o + SOBE, 2.6).set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_IN_OUT)
	await espera(1.5); m.conversa(v.centro() + Vector3(0, 0.15, 0), j.global_position + Vector3(0, 0.95, 0), 1.2, 3.6, 0.35, -0.6); await falas(p.get("depois", [])); hud.cala()
