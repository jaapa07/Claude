extends InkEnemy
## Monge de Gelo (id "monge"): um rascunho que a neve fez de quem ensinava aqui. Lento, enorme, inteiro de gelo.
## Corte, lança e página quase não passam (8%) e nunca o derrubam. O golpe pesado, o som, a palma do {bjorn} e o aparo na hora certa racham a casca: ele se ajoelha por 3 segundos e aí tudo entra.
## Ataques: a palma (0,9 s de aviso, empurra para a frente) e o pisão (um anel corre no chão: pula-se).
## Modelo: assets/creatures/monge.glb; enquanto ele não existe, o Sincelo ampliado faz o papel.

const Sinc := preload("res://scripts/enemy_ai/icicle_enemy.gd")
const CORPO := {"borda": Color("6f8cf0"), "veio": Color("b06cff"), "plano": Color("161f56"), "cor": Color("3a5ec8")}
const GELO := [Color("eaf7ff"), Color("9fd4f4"), Color("5aa8e6")]
const RACHAM := ["pesado", "som", "sino", "palma", "especial"]
const ABAFA := 0.08
const AJOELHA := 3.2
const ANEL := [0.95, 4.6, 0.62]                # quando o pisão chega, até onde o anel vai e em quantos segundos
const SINONIMOS := {"parado": ["parado"], "anda": ["anda"], "palma": ["palma", "estocada"], "pisa": ["pisa", "crava"], "dano": ["dano"], "quebra": ["quebra", "dano"], "refaz": ["levanta", "refaz", "parado"], "nasce": ["nasce"], "morre": ["morre"]}
var espera_cena := false
var ap: AnimationPlayer
var casca: MeshInstance3D
var inteira := true
var _mat_casca: ShaderMaterial
var _marcou := {}
var _bateu := false
var _folego := 0.9
var _seq := 0
var _racha := 0.0
var _falou := false
var _meu := false                              # já é o modelo dele

func _corpo() -> void:
	_meu = ResourceLoader.exists("res://assets/creatures/monge.glb"); var arq := "res://assets/creatures/" + ("monge" if _meu else "sincelo"); modelo = (load(arq + ".glb") as PackedScene).instantiate(); add_child(modelo); modelo.scale = Vector3.ONE * escala * (1.0 if _meu else 1.28); firme = 0.16; _some = 0.0
	for m in InkMaterials.malhas(modelo):
		m.extra_cull_margin = 3.0
		if m.name == "casca": casca = m; _mat_casca = Sinc.gelo(); _mat_casca.set_shader_parameter("cresce", 1.6); m.material_override = _mat_casca; m.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		else: var mt := _material(arq); m.material_override = mt; mats.append(mt)
	if ResourceLoader.exists(arq + "_sombra.glb"): ShadowKit.bicho(modelo, arq, mats[-1])
	ap = modelo.find_children("*", "AnimationPlayer", true, false)[0]; ap.playback_default_blend_time = 0.2; for n in ap.get_animation_list(): ap.get_animation(n).loop_mode = Animation.LOOP_LINEAR if n in ["parado", "anda"] else Animation.LOOP_NONE
	param("alto", 2.4 * escala); param("solto", 0.02); alvejavel = false
func _material(arq: String) -> ShaderMaterial:
	var mt := ShaderMaterial.new(); mt.shader = load("res://assets/creatures/raiva/corpo.gdshader"); if ResourceLoader.exists(arq + "_cor.png"): mt.set_shader_parameter("tex", load(arq + "_cor.png"))
	var o := ShaderMaterial.new(); o.shader = load("res://assets/creatures/raiva/contorno.gdshader"); mt.next_pass = o
	for k: String in CORPO: InkMaterials.ajusta(mt, k, CORPO[k])
	return mt
func cores(_c: Dictionary) -> void: for k: String in CORPO: param(k, CORPO[k])

func clipe(n: String) -> String:
	for c: String in SINONIMOS[n]: if ap.has_animation(c): return c
	return ap.get_animation_list()[0]
func toca(nome: String, fade := 0.2, vel_ := 1.0) -> void: ap.play(clipe(nome), fade); ap.seek(0.0, false); ap.speed_scale = vel_
func faz(e: String) -> void: muda(e)
func tinta() -> Array: return GELO if inteira else InkFx.SOMBRA
func frente() -> Vector3: return Vector3(sin(yaw), 0, cos(yaw))
func ocupa() -> bool: return false

func _entra(e: String) -> void:
	_bateu = false; _marcou = {}
	match e:
		"nasce": toca("nasce", 0.0); ap.pause()
		"espera": toca("parado", 0.35, 0.8); _folego = randf_range(0.7, 1.2); alvejavel = true
		"anda": toca("anda", 0.3, 0.72)
		"golpe": toca("palma", 0.16, 0.74); Sound.toca("puxa_ar", -6.0, 0.7)
		"esmaga": toca("pisa", 0.18, 0.60); Sound.toca("puxa_ar", -5.0, 0.55)
		"ajoelha": toca("quebra", 0.08, 0.8)
		"levanta": toca("refaz", 0.25); Sound.toca("seca", -5.0, 1.2)

func vira_para(p: Vector3, dt: float, rap := 3.0) -> void:
	var d := p - global_position; if absf(d.x) > 0.05: lado = signf(d.x)
	yaw = lerp_angle(yaw, atan2(d.x, d.z) if estado == "anda" else deg_to_rad(58.0) * lado, 1.0 - exp(-dt * rap)); rotation.y = yaw

func _ia(dt: float) -> void:
	var d := ate_jogador(); var l := Vector2(d.x, d.z).length(); global_position.y = chao()
	if estado in ["espera", "anda"] or estado == "golpe" and t < 0.55: if not (espera_cena and estado == "anda"): vira_para(alvo_pos(), dt)
	match estado:
		"espera":
			vel = vel.move_toward(Vector3.ZERO, dt * 9.0); if espera_cena or Game.cena or t < _folego: return
			_seq += 1; muda("anda" if l > 3.4 else "esmaga" if _seq % 3 == 0 or l > 2.7 else "golpe")
		"anda":
			vel = frente() * ficha.velocidade * escala * 1.25; if fmod(t, 0.72) < dt: Sound.toca("passo_golem", -13.0, 1.15); Game.cam.treme(0.06)
			if espera_cena: return
			if l < 2.3: muda("golpe")
			elif t > 2.6 and l < 5.0: muda("esmaga")
			elif t > 5.0: muda("espera")
		"golpe": vel = vel.move_toward(frente() * 3.0 if t > 0.86 and t < 1.02 else Vector3.ZERO, dt * 26.0); _palma(); if estado == "golpe" and t > 1.9: muda("espera")
		"esmaga": vel = vel.move_toward(Vector3.ZERO, dt * 12.0); _pisao(); if t > 2.1: muda("espera")
		"ajoelha":
			vel = vel.move_toward(Vector3.ZERO, dt * 5.0); if _racha < AJOELHA - 0.9 and randf() < dt * 8.0: Game.combate.fx.respingo(centro() + Vector3(randf_range(-0.5, 0.5), randf_range(-0.7, 0.4), 0.4), Vector3.UP, 0.9, 2, GELO, 0.07, 0.6)
			_racha -= dt; if _racha <= 0.0 and not espera_cena: muda("levanta")
		"levanta":
			vel = Vector3.ZERO; var k := clampf(t / 1.0, 0.0, 1.0); _mostra(k); if t > 1.1: inteira = true; Sound.toca("junta", -5.0, 0.9); Game.combate.fx.onda(global_position, 1.6, Color("bfe6ff"), 0.4, 0.12); muda("espera")
func _mostra(k: float) -> void:
	if casca: casca.visible = k > 0.01; _mat_casca.set_shader_parameter("cresce", k * 1.6); _mat_casca.set_shader_parameter("racha", 0.0)

# ---------------------------------------------------------------- a casca
var estreia := false                                                                    # na cena de estreia (capítulo 21) ele racha, mas só o {bjorn} o vence
func recebe(dano: float, dir: Vector3, forca: float) -> void:
	if estreia:
		if com_que in RACHAM and inteira: racha(AJOELHA)
		else: vida -= minf(dano * ABAFA, maxf(vida - vida_max * 0.35, 0.0)); _flash = 0.25; _tine(dir)
		return
	if inteira and estado != "nasce":
		if com_que in RACHAM:
			vida = maxf(vida - dano, 1.0); _flash = 1.0; racha(AJOELHA)
			if vida <= 1.0: inteira = false; super.recebe(99.0, dir, forca)
		else: vida -= minf(dano * ABAFA, maxf(vida - vida_max * 0.35, 0.0)); _flash = 0.25; _tine(dir)
		return
	super.recebe(dano * (1.0 if com_que not in RACHAM else 1.25), dir, forca * 0.5)

## Bateu na casca e voltou: lascas, som de pedra e um risco branco.
func _tine(dir: Vector3) -> void: Sound.toca("bloqueio", -5.0, 0.9); Game.combate.fx.respingo(centro() - dir * raio + Vector3(0, 0, 0.5), -dir + Vector3(0, 0.5, 0), 3.4, 7, GELO, 0.08, 0.5); Game.combate.fx.clarao(centro() - dir * raio + Vector3(0, 0.1, 0.6), 1.0, 0.12, 0.8, 1.5)

func racha(seg := AJOELHA) -> void:
	if _morto or estado == "nasce": return
	var nova := inteira; inteira = false; _racha = seg; var fx := Game.combate.fx; var o := centro(); Sound.toca("racha_mascara", 0.0, 0.85); Game.cam.treme(0.5); fx.onda(Vector3(global_position.x, chao() + 0.03, global_position.z), 2.4, Color("bfe6ff"), 0.5, 0.16)
	for k in 5: fx.respingo(o + Vector3(randf_range(-0.5, 0.5), -0.8 + 0.45 * k, 0.4), Vector3(randf_range(-1, 1), 0.7, 0.5), 4.6, 9, GELO, 0.18, 0.8)
	if casca: casca.visible = false
	if nova or estado != "ajoelha": muda("ajoelha")
func derruba(_seg := 1.1) -> void: pass

# ---------------------------------------------------------------- os golpes
func mao() -> Vector3: return global_position + frente() * 1.25 * escala + Vector3(0, 1.25 * escala, 0.15)
func _palma() -> void:
	var fx := Game.combate.fx
	if t > 0.10 and not _marcou.has("avisa"): _marcou.avisa = true; fx.clarao(mao() + Vector3(0, 0.5, 0.3), 2.0, 0.35, 0.9, 1.2)
	if t < 0.90: return
	if not _marcou.has("solta"):
		_marcou.solta = true; Sound.toca("sopro", -2.0, 0.8); Sound.toca("pancada", -5.0, 0.8); Game.cam.treme(0.3); for k in 3: fx.respingo(mao() + frente() * 0.4 * k, frente() + Vector3(0, 0.1, 0), 7.0, 10, GELO, 0.16, 0.55, 0.3)
	if _bateu or t > 1.12: return
	for u: float in [0.0, 0.75, 1.5]:
		var r := Game.combate.golpe_em(mao() + frente() * u, 0.62 * escala, ficha.dano, global_position)
		if r == "longe": continue
		_bateu = true
		if r == "aparou": racha(2.0)
		else: Game.jogador.velocity.x += frente().x * 5.0
		return

## O pé desce e um anel corre pelo chão: quem estiver no ar não leva.
func _pisao() -> void:
	var fx := Game.combate.fx; var o := Vector3(global_position.x, chao() + 0.04, global_position.z); var q := t - float(ANEL[0])
	if t > 0.15 and not _marcou.has("avisa"): _marcou.avisa = true; fx.onda(o, 1.4, Color("9fe0ff"), 0.75, 0.10)
	if q < 0.0: return
	if not _marcou.has("bate"): _marcou.bate = true; Sound.toca("passo_golem", 0.0, 0.8); Sound.toca("racha_mascara", -7.0, 0.7); Game.cam.treme(0.55); fx.onda(o, ANEL[1], Color("dff4ff"), ANEL[2], 0.20)
	var r := float(ANEL[1]) * q / float(ANEL[2]); if q > float(ANEL[2]): return
	for s: float in [-1.0, 1.0]: if fmod(q, 0.08) < get_process_delta_time(): var x := o.x + s * r; fx.respingo(Vector3(x, Game.nivel.altura(x) + 0.05, o.z), Vector3.UP, 3.0, 4, GELO, 0.12, 0.5)
	var j := Game.jogador; if _bateu or j == null: return
	if absf(Vector2(j.global_position.x - o.x, j.global_position.z - o.z).length() - r) < 0.55 and j.global_position.y < Game.nivel.altura(j.global_position.x) + 0.42: if Game.combate.golpe_em(j.global_position + Vector3(0, 0.3, 0), 0.5, ficha.dano * 0.7, global_position) != "longe": _bateu = true

func _process(dt: float) -> void:
	param("pivo", Vector3(global_position.x, chao(), global_position.z)); if _morto: _acaba(dt); return
	if estado != "nasce": super._process(dt); return
	t += dt; lado = signf(alvo_pos().x - global_position.x) if Game.jogador and not espera_cena else lado; yaw = deg_to_rad(58.0) * lado; rotation.y = yaw; var q := t - nasce_t; global_position.y = chao() - 2.5 * escala * (1.0 - smoothstep(0.35, 1.0, q)); if q < 0.0: return
	if not ap.is_playing(): ap.play()
	if q > 0.05 and not _marcou.has("avisa"): _marcou.avisa = true; Sound.toca("racha_mascara", -7.0, 1.3); Game.combate.fx.onda(Vector3(global_position.x, chao(), global_position.z), 1.6, Color("bfe6ff"), 0.6, 0.12)
	if q > 0.35 and not _marcou.has("sai"): _marcou.sai = true; param("some", 0.0); Sound.toca("passo_golem", -2.0, 0.85); Game.cam.treme(0.4); for k in 3: Game.combate.fx.respingo(Vector3(global_position.x + 0.5 * (k - 1), chao(), global_position.z), Vector3.UP, 4.6, 12, GELO, 0.16, 0.9, 0.5)
	if q > 1.5: muda("espera")

func _desfaz() -> void:
	toca("morre", 0.1); alvejavel = false; param("flash", 0.0); if casca: casca.visible = false
	Sound.toca("desfaz", -1.0, 0.85); Game.combate.fx.respingo(centro(), Vector3.UP, 5.0, 22, GELO, 0.17, 0.8)
func _acaba(dt: float) -> void:
	t += dt; vel = vel.move_toward(Vector3.ZERO, dt * 8.0); global_position += vel * dt; global_position.y = chao(); param("azul", clampf((t - 0.85) / 0.6, 0.0, 1.0)); param("derrete", clampf((t - 1.4) / 0.7, 0.0, 1.0))
	if t > 0.85 and not _marcou.has("azul"): _marcou.azul = true; Sound.toca("escorre", -4.0)
	if t > 2.05: Game.combate.fx.respingo(global_position + Vector3(0, 0.1, 0), Vector3.UP, 3.2, 14, InkFx.AZUL, 0.12, 0.6); queue_free()
