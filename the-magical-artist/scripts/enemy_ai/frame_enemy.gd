class_name FrameEnemy
extends InkEnemy
## Moldura (id "moldura", capítulo 23): um quadro vazio que anda nas quinas e quer um instante para guardar.
## O primeiro golpe que leva fica preso na tela, pintado. Repetir o mesmo golpe não adianta; bater de OUTRO jeito rasga a pintura, e o golpe preso sai de uma vez contra ela: fica tonta e aí tudo entra.
## Se ninguém rasga a tempo, ela cospe o golpe de volta. Ataque próprio: a mordida (0,65 s de aviso).
## Modelo: assets/creatures/moldura.glb com a malha `tela`; enquanto não existe, a peça cd_moldura e uma tela do jogo. O andar é todo daqui.

const FAMILIA := {"corte1": "corte", "corte2": "corte", "corte_amigo": "corte", "estocada": "ponta", "giro": "giro", "pincelada": "giro", "guiada": "ponta", "pesado": "pesado"}
const FORMA := {"corte": 0, "ponta": 1, "giro": 2, "pesado": 3}
const GUARDA := 3.4                            # quanto tempo ela fica com o golpe antes de cuspir
const TONTA := 2.6
const VOLTA := 1.6                             # o golpe preso volta com esta força
const LASCA := [Color("ffd27a"), Color("c0342c"), Color("7a30ff")]
var espera_cena := false
var presa := ""                                # a família do golpe pintado na tela
var _forca := 0.0
var _segura := 0.0                             # há quanto tempo está com ele
var _surdo := 0.0                              # logo depois de engolir, nada entra: dá tempo de ver
var _mat: ShaderMaterial
var _pe: Node3D                                # gira em volta da quina
var _marcou := {}
var _bateu := false
var _folego := 0.8
var _passo := 0.0
var _ap: AnimationPlayer                       # a talha dobra e mexe os pés; o andar e os tombos continuam sendo daqui
var _rasgou := false                            # tonta com a pintura em tiras (e não por uma aparada)
static var ensinou := false

func _corpo() -> void:
	_pe = Node3D.new(); add_child(_pe); modelo = _pe; _mat = ShaderMaterial.new(); _mat.shader = load("res://assets/environments/gelo/tela.gdshader"); mats.append(_mat); var arq := "res://assets/creatures/moldura.glb"; var tela: MeshInstance3D = null
	if ResourceLoader.exists(arq):
		var o := (load(arq) as PackedScene).instantiate(); _pe.add_child(o); var mt := ShaderMaterial.new(); mt.shader = load("res://assets/creatures/raiva/corpo.gdshader"); mt.set_shader_parameter("tex", load("res://assets/creatures/moldura_cor.png")); mats.append(mt)
		for q in InkMaterials.malhas(o):
			if q.name == "tela": tela = q
			else: q.material_override = mt
		if ResourceLoader.exists("res://assets/creatures/moldura_sombra.glb"): ShadowKit.bicho(o, "res://assets/creatures/moldura", mt)
		_ap = o.find_children("*", "AnimationPlayer", true, false)[0]; _ap.playback_default_blend_time = 0.15; for n in _ap.get_animation_list(): _ap.get_animation(n).loop_mode = Animation.LOOP_LINEAR if n in ["parado", "anda"] else Animation.LOOP_NONE
	if tela == null:
		if _pe.get_child_count() == 0: var f := WorldKit.peca("cd_moldura"); _pe.add_child(f)
		tela = MeshInstance3D.new(); var q := QuadMesh.new(); q.size = Vector2(1.14, 1.46); tela.mesh = q; tela.position = Vector3(0, 1.02, 0.03); _pe.add_child(tela)
	tela.material_override = _mat; tela.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; _pe.scale = Vector3.ONE * escala; firme = 0.4; _some = 0.0; alvejavel = false
func cores(_c: Dictionary) -> void: pass
func tinta() -> Array: return LASCA
func centro() -> Vector3: return global_position + Vector3(0, 1.05 * escala, 0.1)
func faz(e: String) -> void: muda(e)
func frente() -> Vector3: return Vector3(lado, 0, 0)

func _entra(e: String) -> void:
	_marcou = {}; _bateu = false; _toca("parado" if e == "espera" else e)
	match e:
		"espera": _folego = randf_range(0.5, 1.0); alvejavel = true
		"morde": Sound.toca("rosna", -8.0, 1.5)
		"cospe": Sound.toca("puxa_ar", -5.0, 1.1)

func _toca(n: String) -> void: if _ap and _ap.has_animation(n): _ap.play(n)
static func familia(g: String) -> String: return FAMILIA.get(g, g if g != "" else "outro")

func recebe(dano: float, dir: Vector3, forca: float) -> void:
	if _morto or estado == "nasce": return
	if estado == "tonta": super.recebe(dano * 1.25, dir, forca); return
	if _surdo > 0.0: return
	var f := familia(com_que)
	if presa == "": _engole(f, dano)
	elif f == presa: _flash = 0.25; Sound.toca("papel", -6.0, 0.8); Game.combate.fx.respingo(centro() + Vector3(0, 0, 0.3), -dir, 2.4, 4, InkFx.AZUL, 0.06, 0.4)
	else: _rasga(dano, dir, forca)

## O golpe entra na tela e vira pintura.
func _engole(f: String, dano: float) -> void:
	presa = f; _forca = maxf(dano, 8.0); _segura = 0.0; _surdo = 0.22; _mat.set_shader_parameter("forma", FORMA.get(f, 4)); var fx := Game.combate.fx; Sound.toca("papel", 0.0, 0.9); Sound.toca("traco", -6.0, 1.1); fx.clarao(centro() + Vector3(0, 0, 0.4), 2.2, 0.25, 1.0, 1.2); vel = Vector3.ZERO; if estado in ["espera", "anda"]: _toca("engole")
	create_tween().tween_method(func(u: float) -> void: _mat.set_shader_parameter("presa", u); _mat.set_shader_parameter("risco", smoothstep(0.35, 1.0, u)), 0.0, 1.0, 0.34); _pe.create_tween().tween_property(_pe, "scale", Vector3.ONE * escala, 0.3).from(Vector3(1.12, 0.92, 1.0) * escala).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
	if not ensinou and hostil and not Game.hud.voz.ocupada(): ensinou = true; Game.hud.voz.ja("tinta", "Ela guardou o seu golpe! Bata de outro jeito, e a tela rasga!")

func _rasga(dano: float, dir: Vector3, forca: float) -> void:
	var fx := Game.combate.fx; var solta := _forca * VOLTA; presa = ""; _segura = 0.0; _rasgou = true; muda("tonta"); Sound.toca("quebra_madeira", 0.0, 1.1); Sound.toca("papel", -2.0, 0.6); Game.cam.treme(0.45); fx.onda(Vector3(global_position.x, chao() + 0.03, global_position.z), 2.4, Color("8fc4ff"), 0.5, 0.18)
	_mat.set_shader_parameter("racha", 1.0); for k in 4: fx.respingo(centro() + Vector3(randf_range(-0.4, 0.4), randf_range(-0.5, 0.5), 0.3), Vector3(randf_range(-1, 1), 0.7, 0.8), 4.6, 8, [Color("f2e6c8"), Color("5aa0ff")] if k % 2 else LASCA, 0.15, 0.8)
	Game.hud.palavras.diz("rasgou!", centro() + Vector3(0, 0.9, 0.3), Color("ffe2a0"), 46); super.recebe(dano + solta, dir, forca)
func _limpa() -> void: _rasgou = false; presa = ""; _segura = 0.0; _mat.set_shader_parameter("presa", 0.0); _mat.set_shader_parameter("risco", 0.0)
func derruba(_seg := 1.1) -> void: pass

func _ia(dt: float) -> void:
	var d := ate_jogador(); var l := absf(d.x); global_position.y = chao(); _surdo -= dt; if absf(d.x) > 0.1 and estado in ["espera", "anda"]: lado = signf(d.x)
	rotation.y = lerp_angle(rotation.y, deg_to_rad(34.0) * lado, 1.0 - exp(-dt * 7.0)); var gira := 0.0; var sobe := 0.0; var tomba := 0.0; var abre := 0.12 + 0.08 * sin(t * 3.0)
	if presa != "" and estado in ["espera", "anda"] and not espera_cena and not Game.cena: _segura += dt; if _segura > GUARDA: muda("cospe")
	match estado:
		"espera":
			vel = vel.move_toward(Vector3.ZERO, dt * 10.0); gira = 0.03 * sin(t * 2.4); if espera_cena or Game.cena or t < _folego: return
			muda("anda" if l > 1.7 or absf(d.z) > 1.2 else "morde")
		"anda":                                                                              # de quina em quina, como quem empurra um armário
			_passo += dt * 6.4; gira = 0.20 * sin(_passo); sobe = 0.10 * absf(sin(_passo)); var k := absf(cos(_passo)); vel = Vector3(lado * ficha.velocidade * 1.5 * k, 0, clampf(d.z, -1.0, 1.0) * 1.1 * k) if not espera_cena else Vector3(lado * ficha.velocidade * k, 0, 0)
			if absf(sin(_passo)) < 0.12 and not _marcou.get("pe", false): _marcou.pe = true; Sound.toca("quebra_madeira", -16.0, 1.5); Game.combate.fx.respingo(global_position + Vector3(0.5 * signf(cos(_passo)), 0.05, 0.1), Vector3.UP, 1.4, 3, [Color("ffffff"), Color("dcebf8")], 0.08, 0.5)
			elif absf(sin(_passo)) > 0.5: _marcou.pe = false
			if espera_cena: pass
			elif l < 1.45 and absf(d.z) < 1.2: muda("morde")
			elif t > 4.0: muda("espera")
		"morde":                                                                             # recua, abre a boca e cai para a frente
			var u := smoothstep(0.0, 0.5, t); var b := smoothstep(0.65, 0.76, t); var v := smoothstep(1.0, 1.4, t); tomba = lerpf(lerpf(-0.30 * u, 0.55, b), 0.0, v); abre = lerpf(u, 0.0, b); vel = Vector3(lado * 4.4, 0, 0) if t > 0.62 and t < 0.78 else vel.move_toward(Vector3.ZERO, dt * 26.0)
			if t > 0.08 and not _marcou.has("avisa"): _marcou.avisa = true; Game.combate.fx.clarao(centro() + Vector3(0, 0.3, 0.4), 1.8, 0.35, 0.9, 1.2)
			if t > 0.68 and t < 0.84 and not _bateu:
				var q := Game.combate.golpe_em(global_position + Vector3(lado * 0.85, 0.9, 0), 0.62 * escala, ficha.dano, global_position)
				if q != "longe": _bateu = true; if q == "aparou": _limpa(); muda("tonta"); _mat.set_shader_parameter("racha", 0.7)
			if t > 0.74 and not _marcou.has("bate"): _marcou.bate = true; Sound.toca("pancada", -5.0, 1.25); Game.cam.treme(0.2)
			if t > 1.5: muda("espera")
		"cospe":                                                                             # incha, brilha e devolve
			vel = vel.move_toward(Vector3.ZERO, dt * 14.0); var w := smoothstep(0.0, 0.8, t); gira = 0.05 * sin(t * 42.0) * w; tomba = -0.22 * w if t < 0.85 else lerpf(0.30, 0.0, smoothstep(0.85, 1.3, t)); if t > 0.1 and not _marcou.has("avisa"): _marcou.avisa = true; Game.combate.fx.onda(Vector3(global_position.x, chao() + 0.04, global_position.z), 1.4, Color("ff5a6e"), 0.7, 0.1)
			if t > 0.85 and not _marcou.has("vai"): _marcou.vai = true; var j := Game.jogador; Sound.toca("sopro", -2.0, 1.3); Game.combate.atira(centro() + Vector3(lado * 0.5, 0.1, 0.2), j.centro(), ficha.dano * 0.9, 7.5, self); _limpa()
			if t > 1.35: muda("espera")
		"tonta":
			vel = vel.move_toward(Vector3.ZERO, dt * 7.0); gira = 0.16 * sin(t * 5.0) * (1.0 - t / TONTA); tomba = -0.18 * (1.0 - t / TONTA); if t > TONTA - 0.5: var w := clampf((TONTA - t) * 2.0, 0.0, 1.0); _mat.set_shader_parameter("racha", w); _mat.set_shader_parameter("presa", minf(w, 1.0 if _rasgou else 0.0))
			if t > TONTA: _limpa(); _mat.set_shader_parameter("racha", 0.0); Sound.toca("junta", -7.0, 1.2); muda("espera")
	_pe.rotation.z = lerp_angle(_pe.rotation.z, gira, 1.0 - exp(-dt * 22.0)); _pe.rotation.x = lerp_angle(_pe.rotation.x, tomba, 1.0 - exp(-dt * 24.0)); _pe.position.y = sobe; _mat.set_shader_parameter("boca", abre)

func _process(dt: float) -> void:
	if _morto: _acaba(dt); return
	if estado != "nasce": super._process(dt); return
	t += dt; lado = signf(alvo_pos().x - global_position.x) if Game.jogador and not espera_cena else lado; rotation.y = deg_to_rad(34.0) * lado; var q := t - nasce_t; visible = q > 0.0; global_position.y = chao(); if q < 0.0: return
	var k := smoothstep(0.0, 0.55, q); _pe.scale = Vector3(1, maxf(k, 0.02), 1) * escala; _pe.rotation.x = lerpf(-1.1, 0.0, smoothstep(0.15, 0.7, q))                # o quadro se levanta do chão
	if not _marcou.has("sai"): _marcou.sai = true; _toca("nasce"); param("some", 0.0); Sound.toca("quebra_madeira", -8.0, 0.8); Game.combate.fx.onda(Vector3(global_position.x, chao(), global_position.z), 1.6, Color("9440ff"), 0.6, 0.12); Game.combate.fx.respingo(global_position, Vector3.UP, 4.0, 14, InkFx.SOMBRA, 0.13, 0.7, 0.5)
	if q > 0.9: _pe.scale = Vector3.ONE * escala; muda("espera")

func _desfaz() -> void:
	alvejavel = false; _limpa(); _toca("morre"); _mat.set_shader_parameter("racha", 1.0); Sound.toca("quebra_madeira", 0.0, 0.8); Sound.toca("desfaz", -4.0, 1.1)
	for k in 5: Game.combate.fx.respingo(centro() + Vector3(randf_range(-0.5, 0.5), randf_range(-0.7, 0.7), 0.2), Vector3(randf_range(-1, 1), 0.8, 0.6), 5.0, 9, LASCA if k % 2 else InkFx.AZUL, 0.16, 0.9)
func _acaba(dt: float) -> void:
	t += dt; global_position.y = chao(); var u := clampf(t / 0.55, 0.0, 1.0); _pe.rotation.x = lerpf(0.0, -1.5, u * u); _mat.set_shader_parameter("azul", u)
	if t > 0.55 and not _marcou.has("cai"): _marcou.cai = true; Sound.toca("pancada", -5.0, 0.9); Game.combate.fx.respingo(global_position + Vector3(0, 0.1, 0), Vector3.UP, 3.4, 16, InkFx.AZUL, 0.13, 0.7)
	if t > 0.75: _pe.scale = Vector3.ONE * escala * maxf(1.0 - (t - 0.75) / 0.4, 0.01)
	if t > 1.2: queue_free()
