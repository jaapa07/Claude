class_name FriendFighter
extends Node
## Um amigo que luta junto: escolhe o monstro mais perto e ataca do jeito dele. Não apanha e nunca dá o último golpe num chefe.
## jeito "paginas": atira folhas que cortam. jeito "corte": corre até o monstro, dá um golpe e volta para perto do Sakray. jeito "palma": o {bjorn}, devagar e forte.

var v: Villager
var jeito := "paginas"
var dano := 16.0
var pausa := 2.4
var _t := 1.6
var _ocupado := false

func _init(quem: Villager, como := "paginas", forca := 16.0, cada := 2.4) -> void: v = quem; jeito = como; dano = forca; pausa = cada

func _process(dt: float) -> void:
	if not is_instance_valid(v) or Game.cena or Game.menu or Game.jogador.estado == PlayerController.VENCIDO or _ocupado: return
	_t -= dt; var j := Game.jogador; var longe := absf(v.global_position.x - j.global_position.x)
	if longe > 5.5 and _t > 0.4: v.vai(j.global_position.x - 2.0 * j.lado); return
	if _t > 0.0: return
	var e := Game.combate.alvo_de(v.centro(), signf(j.global_position.x - v.global_position.x), 11.0); if e == null: _t = 0.4; return
	_t = pausa * randf_range(0.85, 1.2); _ocupado = true
	if jeito == "corte": await _corta(e)
	elif jeito == "palma": await _palma(e)
	else: await _folhas(e)
	_ocupado = false

func _pode(e: Variant) -> bool: return is_instance_valid(e) and e.vivo() and is_inside_tree()
func _forca(e: InkEnemy) -> float: return minf(dano * float(Game.missoes.roteiro.get("forca", {}).get("vida", 1.0)) * 0.5, maxf(e.vida - 1.0, 0.0)) if e.firme == 0.0 else dano * float(Game.missoes.roteiro.get("forca", {}).get("vida", 1.0)) * 0.5

func _folhas(e: InkEnemy) -> void:
	v.olha(e.global_position); v.gesto("aponta"); Sound.toca("papel", -6.0, 1.2); await get_tree().create_timer(0.35, false).timeout
	for k in 3:
		if not _pode(e): return
		var n := StoryScene.quadro(UiKit.tx("papel_nota.webp"), Vector2(0.26, 0.38)); Game.nivel.add_child(n); var de := v.cabeca() + Vector3(0.3 * signf(e.global_position.x - v.global_position.x), -0.4, 0.3); n.global_position = de; var u := 0.0
		while u < 1.0 and _pode(e): await get_tree().process_frame; u += get_process_delta_time() / 0.36; n.global_position = de.lerp(e.centro(), u) + Vector3(0, 0.5 * sin(PI * u), 0); n.rotation.z += get_process_delta_time() * 16.0
		if _pode(e): Game.combate.acerta(e, _forca(e) / 3.0, 1.0, e.centro(), de, true, "pagina_solta")
		n.queue_free()
	if is_instance_valid(v): v._olha = null

func _corta(e: InkEnemy) -> void:
	var s := signf(v.global_position.x - e.global_position.x); if s == 0.0: s = 1.0
	v.corre(e.global_position.x + s * (e.raio + 1.0)); var t := 0.0
	while _pode(e) and absf(v.global_position.x - e.global_position.x) > e.raio + 1.6 and t < 1.6: await get_tree().process_frame; t += get_process_delta_time()
	if not _pode(e): return
	v._para(); v.olha(e.global_position); v.gesto(("luta1" if randf() < 0.5 else "luta2") if v.ap and v.ap.has_animation("luta1") else "soca"); await get_tree().create_timer(0.28, false).timeout
	if _pode(e): var c := e.centro(); Sound.toca("corte", -3.0, 1.2); Game.combate.fx.clarao(c, 2.4, 0.18, 1.2, 1.4); Game.combate.acerta(e, _forca(e), 3.0, c, v.centro(), true, "corte_amigo")
	await get_tree().create_timer(0.5, false).timeout; if is_instance_valid(v): v._olha = null

## As mãos do {bjorn}: chega perto, fecha as duas e solta. Racha a casca do Monge de Gelo.
func _palma(e: InkEnemy) -> void:
	var s := signf(v.global_position.x - e.global_position.x); if s == 0.0: s = 1.0
	v.corre(e.global_position.x + s * (e.raio + 1.2)); var t := 0.0
	while _pode(e) and absf(v.global_position.x - e.global_position.x) > e.raio + 1.8 and t < 2.4: await get_tree().process_frame; t += get_process_delta_time()
	if not _pode(e): return
	v._para(); v.olha(e.global_position); v.gesto("segura" if v.ap and v.ap.has_animation("segura") else "aponta"); var fx := Game.combate.fx; var p := v.centro(); fx.onda(Vector3(p.x, Game.nivel.altura(p.x) + 0.04, p.z), 1.4, Color("ffc46a"), 0.6, 0.14); Sound.toca("puxa_ar", -6.0, 0.7); await get_tree().create_timer(0.6, false).timeout
	if _pode(e): if v.ap and v.ap.has_animation("solta"): v.gesto("solta")
	if _pode(e): var c := e.centro(); Sound.toca("pesado", -5.0, 1.15); Game.cam.treme(0.4); fx.clarao(c, 3.4, 0.25, 1.3, 1.5); fx.onda(Vector3(c.x, Game.nivel.altura(c.x) + 0.04, c.z), 2.0, Color("ffc46a"), 0.45, 0.2); Game.combate.acerta(e, _forca(e), 5.0, c, v.centro(), true, "palma")
	await get_tree().create_timer(0.6, false).timeout; if is_instance_valid(v): v._olha = null
