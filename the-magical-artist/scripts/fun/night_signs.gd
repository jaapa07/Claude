class_name NightSigns
extends Node3D
## Desenhos de giz que o menino deixou pelo chão e que só a luz da noite mostra. Achar todos vale uma gota dourada.
## data/brindes, "segredos": [{id, x, z, fig, fala: [quem, texto]}]. Os achados ficam em Game.dados.quebrados, que recomeça a cada capítulo.

signal achou(id: String)
const TAM := 1.05
var lista: Array = []
var _vez := 0.0

func poe(l: Array, nivel: WorldLevel) -> void:
	for d: Dictionary in l:
		var q := StoryScene.quadro(UiKit.painel("giz_noite"), Vector2(TAM, TAM)); add_child(q); q.position = Vector3(d.x, nivel.altura(d.x) + 0.035, d.z); q.rotation.x = -PI / 2; var mt: StandardMaterial3D = q.material_override; mt.uv1_scale = Vector3(0.2, 1, 1); mt.uv1_offset = Vector3(0.2 * int(d.fig), 0, 0); mt.albedo_color.a = 0.0; lista.append({"d": d, "no": q, "a": 0.0, "feito": false})
	refaz()

func refaz() -> void: for k: Dictionary in lista: k.feito = k.d.id in Game.dados.quebrados

func quantos() -> int: return lista.filter(func(k: Dictionary) -> bool: return k.feito).size()

func _process(dt: float) -> void:
	var j := Game.jogador; var m := Game.missoes; if j == null or m == null or lista.is_empty(): return
	_vez -= dt; var noite := m.noite.ativa; var solto := noite and not m.em_cena() and not m.em_luta and j.is_on_floor()
	for k: Dictionary in lista:
		var p: Vector3 = k.no.position; if absf(p.x - j.global_position.x) > 14.0: continue
		var u := NightLight.em(p + Vector3(0, 0.3, 0)) if noite else 0.0; k.a = move_toward(k.a, u * (1.0 if not k.feito else 0.55), dt * 2.2); (k.no.material_override as StandardMaterial3D).albedo_color = Color(1.0, 0.86, 0.42, k.a) if k.feito else Color(1, 1, 1, k.a)
		if solto and not k.feito and k.a > 0.6 and _vez <= 0.0 and Vector2(p.x - j.global_position.x, p.z - j.global_position.z).length() < 1.5: _acha(k)

func _acha(k: Dictionary) -> void:
	k.feito = true; _vez = 1.5; Game.dados.quebrados.append(k.d.id); var n := quantos(); var fx := Game.combate.fx; var p: Vector3 = k.no.position; Sound.toca("nota_alta", -4.0, PaintGap.ESCALA[n % 7]); fx.clarao(p + Vector3(0, 0.4, 0.3), 2.0, 0.4, 1.0, 1.3); fx.respingo(p, Vector3.UP, 3.0, 14, InkFx.BRANCO, 0.06, 0.8)
	Game.combate.gotas.solta(p + Vector3(0, 0.5, 0), 4); Game.aviso.emit("Desenho de giz: %d de %d" % [n, lista.size()]); if k.d.has("fala"): Game.hud.voz.fala(k.d.fala[0], k.d.fala[1])
	if n == lista.size(): Game.combate.gotas.solta(p + Vector3(0, 0.6, 0), 1, true)
	achou.emit(k.d.id)
