class_name DrownedEnemy
extends InkEnemy
## Afogado (mundo 4): gente de tinta com um balde na cabeça e um lampião que apagou. Não é bicho: anda devagar e pede luz.
## No escuro agarra quem encontrar. Na luz ele para, olha, e vai se acalmando: iluminado o bastante, senta e descansa, sem briga. Bater também o vence.

const CALMA := 2.6                             # segundos de luz até descansar
const AVISO := 0.95
var corpo: FestivalBody
var calma := 0.0
var _balde := MeshInstance3D.new()
var _lampiao := NightFlame.new(0.34, 0.7)
var _solto := 0.0
var _bateu := false
var _vez := 0

func _corpo() -> void:
	corpo = FestivalBody.new(["festeiro", "festeira"].pick_random(), -1, 0, 0, true); modelo = corpo; add_child(corpo); corpo.scale = Vector3.ONE * escala * randf_range(0.92, 1.04); mats = corpo.mats
	for mt in mats: mt.set_shader_parameter("tint", Color(0.30, 0.36, 0.52)); InkMaterials.ajusta(mt, "sombra", 0.55); InkMaterials.ajusta(mt, "sem_rosto", 1.0); InkMaterials.ajusta(mt, "fumaca", 0.5); var o := mt.next_pass as ShaderMaterial; if o: o.set_shader_parameter("cor", Color("9a6cff")); o.set_shader_parameter("largura", 2.8)
	var pr := BoneAttachment3D.new(); pr.bone_name = "rosto"; corpo.skel.add_child(pr); _balde = WorldKit.peca("barril"); pr.add_child(_balde); _balde.scale = Vector3(0.50, 0.40, 0.50); _balde.rotation_degrees = Vector3(176, 0, 8); _balde.position = Vector3(0, 0.26, -0.06); _balde.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(_lampiao); _lampiao.position = Vector3(0.34, 0.62, 0.30); _lampiao.cor(Color("1c4fff"), Color("d8f6ff"), Color("5aa8ff")); _lampiao.forca = 0.0
func cores(_c: Dictionary) -> void: pass

func _na_luz() -> bool: var d := DeepDark.aqui(); return d == null or NightLight.em(centro()) > 0.35 and (d.k > 0.35 or NightLight.em(centro() + Vector3(0, 0, -0.4)) > 0.9)

func _entra(e: String) -> void:
	_bateu = false
	match e:
		"espera": corpo.toca("parado", 0.3, 0.6)
		"vem": corpo.toca("anda", 0.3, 0.62)
		"olha": corpo.toca("medo", 0.4, 0.45); vel = Vector3.ZERO; if _vez % 2 == 0: Sound.toca("escorre", -14.0, 0.7)
		"agarra": corpo.toca("medo", 0.15, 1.2); Sound.toca("puxa_ar", -6.0, 0.8)
		"solta": corpo.toca("susto", 0.15, 0.9)
		"descansa": alvejavel = false; corpo.toca("sentada", 0.6, 0.7); Sound.toca("nota_alta", -6.0, 0.7)

func _ia(dt: float) -> void:
	var d := ate_jogador(); d.y = 0.0; var l := d.length(); var luz := _na_luz(); global_position.y = chao()
	if estado != "descansa": calma = clampf(calma + (dt if luz and l < 6.5 else -dt * 0.10), 0.0, CALMA); _lampiao.forca = lerpf(0.0, 1.0, calma / CALMA)
	if calma >= CALMA and estado not in ["descansa", "nasce"]: muda("descansa"); return
	match estado:
		"espera": vel = vel.move_toward(Vector3.ZERO, dt * 6.0); if t > 0.5: muda("olha" if luz else "vem")
		"vem":
			vel = vel.lerp(d.normalized() * ficha.velocidade, 1.0 - exp(-dt * 4.0)); if luz and l < 5.5: _vez += 1; muda("olha")
			elif l < 1.35: muda("agarra")
		"olha": if not luz and t > 0.5: muda("vem")
		"agarra":                                                                            # os braços sobem bem devagar: dá tempo de riscar
			vel = vel.move_toward(d.normalized() * 0.5, dt * 6.0); if luz and t < AVISO - 0.1: muda("olha"); return
			if t > AVISO and not _bateu: _bateu = true; if Game.combate.golpe_em(centro() + d.normalized() * 0.7, 0.75, ficha.dano, global_position) == "aparou": muda("solta"); return
			if t > AVISO + 0.9: muda("espera")
		"solta": vel = vel.move_toward(Vector3.ZERO, dt * 7.0); if t > 0.9: muda("espera")
		"descansa":
			vel = Vector3.ZERO; if t > 1.3: morre()

func derruba(_seg := 1.1) -> void: if vivo() and estado not in ["nasce", "descansa"]: muda("solta")
func _apanhou(_d: float) -> void: if vida > 0.0 and estado not in ["descansa", "solta"]: muda("solta")
func _desfaz() -> void:
	if estado == "morto" and calma >= CALMA: Sound.toca("completo", -8.0, 1.2); Game.combate.fx.respingo(centro(), Vector3.UP, 2.4, 20, InkFx.AZUL, 0.12, 1.4); Game.combate.fx.clarao(centro(), 2.6, 0.5, 1.0, 1.1); return
	super()
func _pose(dt: float) -> void:
	var a := alvo_pos() - global_position; if absf(a.x) > 0.2: lado = signf(a.x)
	corpo.rotation.y = lerp_angle(corpo.rotation.y, atan2(a.x, maxf(a.z, 0.0) + 0.9), 1.0 - exp(-dt * 4.0))
