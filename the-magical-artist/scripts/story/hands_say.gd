extends StoryScene
## Quem não fala conversa com as mãos (capítulo 21). passo: {quem, gesto, seg, olha: "heroi" | x, perto: câmera nele, x: aonde ele vai antes, falas: o que os outros entendem}
func _cena(p: Dictionary) -> void:
	hud.cala(); var v: Villager = m.gente[p.quem]; anda(v); var l := signf(j.global_position.x - v.global_position.x); if l == 0.0: l = -1.0
	if p.has("x"): v.segue(0.0); v.vai(float(p.x)); await espera(0.9)
	var q: Variant = p.get("olha", "heroi"); var alvo := j.centro() if q is String else Vector3(float(q), chao(float(q)) + 1.5, -2.0); v.olha(alvo); if p.get("perto", true): _enquadra(v)
	await espera(0.35); faz(v, p.get("gesto", "aponta"), p.get("seg", 1.6)); await espera(p.get("seg", 1.6)); await falas(p.get("falas", [])); v._olha = null

## Os dois na tela, com as mãos dele acima da caixa de fala e ninguém atrás do retrato, que fica à direita.
func _enquadra(v: Villager) -> void:
	var a := v.global_position; var b := j.global_position; var meio := (a + b) * 0.5; if absf(a.x - b.x) > 5.0: meio = a + Vector3(signf(b.x - a.x) * 1.4, 0, 0)
	var d := clampf(absf(a.x - b.x), 1.8, 4.6); cam.cena(meio + Vector3(0.55, 1.55, 4.2 + d * 0.55), meio + Vector3(0.55, 0.62, -0.3), 0.9, 42.0)

## O gesto dele, ou o mais parecido enquanto o modelo de verdade não chega.
static func faz(v: Villager, g: String, seg := 0.0) -> void:
	anda(v)
	var troca := {"segura": "ouve", "solta": "aponta", "reverencia": "triste", "varre": "aquece", "nao_falo": "triste", "sino": "aponta"}; if v.ap and not v.ap.has_animation(g): g = troca.get(g, "aponta")
	v.gesto(g, seg)
## Ainda é só um vulto, mas um vulto que anda e mexe as mãos.
static func anda(v: Villager) -> void: if v.estado == 0: v.estado = 1; v.toca("parado", 0.1)
