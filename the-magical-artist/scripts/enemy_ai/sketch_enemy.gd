class_name SketchEnemy
extends InkEnemy
## Um desenho que a {mae} largou no meio (capítulo 16). Apanhar não acaba com ele: só o deita. Quem pinta o traço que falta ganha um amigo até o fim da luta.
## opções na onda: {"desenho": "gato", "voz": [quem, texto]}. A onça amassada pede três traços: "vozes", uma lista de falas, uma para cada.

const FOLHA := "res://assets/story/rascunhos.png"
const DEITADO := 11.0                          # segundos até ele se levantar de novo, se ninguém terminar
## voa: altura em que paira; pulo e longe: o bote; foge: corre dele em vez de bater; vida: vezes a da ficha; folga: descanso entre os botes.
const JEITOS := {
	"pardal": {"voa": 1.15, "vel": 3.0, "pulo": 0.0, "longe": 3.6, "folga": 1.5, "vida": 0.8},
	"gato": {"vel": 2.6, "pulo": 4.2, "longe": 3.2, "folga": 1.3, "vida": 1.1},
	"peixe": {"vel": 2.8, "pulo": 5.4, "longe": 3.0, "folga": 0.9, "vida": 0.9, "salta": 4.2},
	"coelho": {"vel": 4.2, "pulo": 3.4, "longe": 0.0, "folga": 1.0, "vida": 0.5, "salta": 3.4, "foge": true},
	"sapo": {"vel": 2.0, "pulo": 7.2, "longe": 4.6, "folga": 1.5, "vida": 1.3, "salta": 3.6, "baque": 1.5},
	"borboleta": {"voa": 1.45, "vel": 1.7, "pulo": 0.0, "longe": 3.0, "folga": 1.9, "vida": 0.7},
	"tartaruga": {"vel": 1.1, "pulo": 2.6, "longe": 2.0, "folga": 1.6, "vida": 1.9},
	"onca": {"vel": 2.6, "pulo": 5.6, "longe": 5.4, "folga": 1.35, "vida": 3.4, "baque": 1.7}}
static var _dados := {}
static var _malha: ArrayMesh
static var _dono: SketchEnemy                  # quem está mostrando o convite
static func dados() -> Dictionary:
	if _dados.is_empty(): _dados = JSON.parse_string(FileAccess.get_file_as_string("res://data/rascunhos.json"))
	return _dados
## A cor da tinta que ela moeu no começo da tarde (scripts/story/grind_ink.gd).
static func cor_da_tinta() -> Color: return {"funda": Color("142a8c"), "clara": Color("4f9fe0")}.get(String(Game.dados.marcas.get("tinta_dela", "")), Color("1f55e0"))

var desenho := "gato"
var voz: Array = []
var vozes: Array = []
var k := {}
var feitos := 0                                # traços já pintados
var tam := 1.1
var amigo := false
var _papel: MeshInstance3D
var _mt := ShaderMaterial.new()
var _y := 0.0
var _vy := 0.0
var _bateu := false
var _alvo := Vector3.ZERO
var _espera := 0.6
var _amassa := 1.0
var _quer := 0.30                              # o amassado que ele procura
var _gira := 0.0
var _cansa := 1.2
var _fora := 0.0

## A folha: 8 x 8, com um tremido guardado na cor de cada ponto.
static func malha() -> ArrayMesh:
	if _malha: return _malha
	var st := SurfaceTool.new(); st.begin(Mesh.PRIMITIVE_TRIANGLES); var n := 8; var r := RandomNumberGenerator.new(); r.seed = 32
	for y in n + 1: for x in n + 1: st.set_color(Color(r.randf(), r.randf(), r.randf())); st.set_uv(Vector2(x, y) / n); st.add_vertex(Vector3(float(x) / n - 0.5, 0.5 - float(y) / n, 0.0))
	for y in n: for x in n: var a := y * (n + 1) + x; for i: int in [a, a + 1, a + n + 2, a, a + n + 2, a + n + 1]: st.add_index(i)
	_malha = st.commit(); return _malha

static func material(qual: String) -> ShaderMaterial:
	var mt := ShaderMaterial.new(); mt.shader = WarmUp.shader("rascunho"); mt.set_shader_parameter("folha", load(FOLHA)); mt.set_shader_parameter("cela", float(dados()[qual].cela)); mt.set_shader_parameter("cor", Color(dados()[qual].cor)); mt.set_shader_parameter("tinta", cor_da_tinta()); return mt

func etapas() -> int: return (dados()[desenho].faltas as Array).size()
func grande() -> bool: return etapas() > 1

func _corpo() -> void:
	k = JEITOS[desenho]; if grande(): tam = 2.7; raio = 0.95; alto = 2.1; firme = 0.12
	vida_max = ficha.vida * float(k.vida); vida = vida_max; _mt = material(desenho); _mt.set_shader_parameter("tam", tam); _papel = MeshInstance3D.new(); _papel.mesh = malha(); _papel.material_override = _mt; _papel.extra_cull_margin = 2.0; add_child(_papel); mats = [_mt]
func cores(_c: Dictionary) -> void: pass
func param(nome: StringName, v: Variant) -> void: if nome == &"flash": _mt.set_shader_parameter("flash", v)
func tinta() -> Array: return InkFx.AZUL if amigo else [Color("e9dcc0"), Color("fff8e6")]
func centro() -> Vector3: return global_position + Vector3(0, _y + alto * 0.5, 0)
func ocupa() -> bool: return grande() and estado != "caido"
func _brota() -> void: Game.combate.fx.respingo(global_position + Vector3(0, 0.3, 0), Vector3.UP, 3.4, 10, tinta(), 0.09, 0.6); Sound.toca("papel", -3.0, randf_range(0.9, 1.2))
func _desfaz() -> void: Sound.toca("papel")

func _entra(e: String) -> void:
	match e:
		"espera": _quer = 0.30; _espera = float(k.folga) * randf_range(0.5, 1.0)
		"arma": _quer = 0.52; Sound.toca("papel", -6.0, 1.3)
		"bote":
			_bateu = false; var d := _alvo - global_position; d.y = 0.0; var voo := maxf(2.0 * float(k.pulo) / 12.0, 0.55); vel = d.normalized() * clampf(d.length() / voo, 2.0, 9.0); _vy = float(k.pulo); _quer = 0.16; Sound.toca("bote", -6.0, 0.8 if grande() else 1.3)
		"caido": _quer = 0.10; alvejavel = false; vel = Vector3.ZERO

func _ia(dt: float) -> void:
	if estado == "caido": _deitado(dt); return
	var d := ate_jogador(); d.y = 0.0; var l := d.length(); var no_chao := _y <= 0.001; var voa: float = k.get("voa", 0.0)
	match estado:
		"espera":
			if k.get("foge", false):
				var s := -signf(d.x); if arena.x > -1e8 and (global_position.x - arena.x < 1.4 and s < 0.0 or arena.y - global_position.x < 1.4 and s > 0.0): s = 0.0           # encurralado: pula no lugar
				if no_chao and t > 0.34: t = 0.0; _vy = float(k.salta); Sound.toca("papel", -14.0, 1.5)
				vel = vel.move_toward(Vector3(s * float(k.vel) * 0.62, 0, -signf(global_position.z) * 0.4) if l < 4.2 else Vector3.ZERO, dt * 12.0)
				return
			var longe: float = k.longe; var s3 := 1.0 if l > longe * 0.8 else -0.35; vel = vel.move_toward(d.normalized() * float(k.vel) * s3 if l > 0.1 else Vector3.ZERO, dt * 9.0)
			if voa <= 0.0 and no_chao: _vy = float(k.get("salta", 2.1)); Sound.toca("papel", -16.0, 1.4)
			if t > _espera + 0.3 and l < longe and no_chao or t > _espera + 0.3 and l < longe and voa > 0.0: if _vez_dele(): muda("arma")
		"arma":
			vel = vel.move_toward(Vector3.ZERO, dt * 14.0); _alvo = alvo_pos()
			if t > (0.72 if grande() else 0.55): muda("bote")
		"bote":
			if not _bateu and Game.combate.golpe_em(global_position + Vector3(0, _y + alto * 0.45, 0), raio + 0.15, ficha.dano * (2.0 if grande() else 1.0), global_position - vel) != "longe": _bateu = true; vel *= -0.3
			if (no_chao and t > 0.15) if voa <= 0.0 else t > 0.75:
				if k.has("baque"): _baque()
				vel *= 0.2; muda("recupera"); _quer = 0.42
		"recupera":
			vel = vel.move_toward(Vector3.ZERO, dt * 9.0); if t > float(k.folga) * 0.7: muda("espera")
		"tonta":
			vel = vel.move_toward(Vector3.ZERO, dt * 7.0); if t > 0.36: muda("espera")

## O sapo e a onça caem com peso: um anel no chão, que se pula ou se defende.
func _baque() -> void:
	var p := Vector3(global_position.x, chao(), global_position.z); Game.combate.fx.onda(p + Vector3(0, 0.1, 0), float(k.baque), Color("fff1cf"), 0.45); Game.cam.treme(0.25); Sound.toca("pouso", -2.0, 0.7)
	if not _bateu and Game.jogador.global_position.y - p.y < 0.5 and Game.jogador.global_position.distance_to(p) < float(k.baque): _bateu = true; Game.jogador.recebe(ficha.dano * 0.7, p)

## Dois por vez no bote, para dar tempo de olhar os desenhos.
func _vez_dele() -> bool: return Game.combate.inimigos.filter(func(e: InkEnemy) -> bool: return e != self and e is SketchEnemy and e.estado in ["arma", "bote"]).size() < 1

func _apanhou(_d: float) -> void:
	_amassa = minf(_amassa + 0.35, 0.8); Sound.toca("papel", -4.0, randf_range(0.8, 1.1))
	if estado != "bote" and vida > 0.0 and not grande(): muda("tonta"); _vy = 1.8

func derruba(seg := 1.1) -> void: if vivo() and estado not in ["nasce", "caido"] and not grande(): muda("tonta"); t = 0.36 - seg

## Acabou o fôlego: ele se deita, e o pontilhado do que falta acende.
func _vencido() -> void:
	vida = 1.0; _some = 0.0; param("some", 0.0); larga_tinta(); muda("caido"); _vy = 0.0; Sound.toca("desfaz", -6.0, 1.3); _mt.set_shader_parameter("chama", 1.0); Game.combate.fx.respingo(centro(), Vector3.UP, 3.0, 10, tinta(), 0.09, 0.6); Game.combate.limpa_orbes()
	if not Game.dados.marcas.has("rascunho_visto"): Game.dados.marcas.rascunho_visto = true; Game.hud.voz.ja("tinta", "Ele só está pela metade! Chegue perto e termine o que falta.")

func _deitado(_dt: float) -> void:
	var m := Game.missoes; var j := Game.jogador; var d := Vector2(j.global_position.x - global_position.x, j.global_position.z - global_position.z).length()
	if m._pintando: return
	if m.guia == Vector3.INF or m.guia.distance_to(j.global_position) > global_position.distance_to(j.global_position) + 0.4: m.guia = global_position
	var perto := d < 1.5 + raio and j.livre() and j.is_on_floor() and not m.em_cena()
	if perto and (not is_instance_valid(_dono) or _dono == self or _dono.estado != "caido"): _dono = self; m.convite_extra = "Terminar o desenho"
	elif _dono == self and not perto: _solta()
	if perto and _dono == self and Input.is_action_just_pressed("usar"): _termina(); return
	if t > DEITADO and not perto: _solta(); _mt.set_shader_parameter("chama", 0.0); alvejavel = true; vida = vida_max * 0.5; m.guia = Vector3.INF; _vy = 2.6; muda("espera"); Sound.toca("papel", -2.0, 0.9)

func _solta() -> void: if _dono == self: _dono = null; Game.missoes.convite_extra = ""
func _exit_tree() -> void: if Game.missoes: _solta(); Game.missoes.guia = Vector3.INF

## O traço que faltava. A luta espera.
func _termina() -> void:
	var m := Game.missoes; var j := Game.jogador; _solta(); m.guia = Vector3.INF; m._pintando = true; _na_mao = self; Game.hud.oferece(""); m.entra_cena(); Game.hud.cala(); m._para_tudo(true); process_mode = Node.PROCESS_MODE_INHERIT; var n := etapas(); var f: Array = dados()[desenho].faltas[feitos]
	var l := signf(j.global_position.x - global_position.x); if l == 0.0: l = -1.0
	if arena.x > -1e8 and (global_position.x + l * (1.1 + tam * 0.5) > arena.y or global_position.x + l * (1.1 + tam * 0.5) < arena.x): l = -l
	var c := Vector3(global_position.x, chao() + maxf(1.45, tam * 0.55), global_position.z); _ergue = 1.0; estado = "pintado"; lado = 1.0; Game.cam.cena(c + Vector3(l * 0.45, 0.15, 2.9 + tam * 1.0), c + Vector3(l * 0.30, -0.12, 0), 0.5, 42.0); await j.vai_para(Vector3(global_position.x + l * (0.85 + tam * 0.5), 0, global_position.z + 0.35), 4.2); j.vira(c)
	var esc := 1.0 if grande() else 1.45; var pl := Node3D.new(); Game.nivel.add_child(pl); pl.global_position = c + Vector3(0, 0, 0.16); var tr := PackedVector2Array(); for q: Array in f: tr.append(Vector2(q[0], q[1]) * 0.9 * tam * esc)
	m.rito.sozinho = Game.auto; await m.rito.conduz("", pl, [tr], func(u: float) -> void: _mt.set_shader_parameter("feito", (feitos + u) / n), clampf(tam * esc * 0.42, 0.55, 1.0)); feitos += 1; _mt.set_shader_parameter("feito", float(feitos) / n); pl.queue_free(); m.rito.guarda(); _ergue = 0.0
	if feitos < n: await _quase(m)
	else: _pronto(m)
	j.corpo.base("loco", 0.25); m._para_tudo(false); await m.sai_cena(0.45); m._pintando = false; _na_mao = null

static var _na_mao: SketchEnemy                # o que ela está terminando agora
static var _prontos := 0
var _lugar := 0                                # a vez de cada um na fila atrás dela, para não empilhar
var _ergue := 0.0                              # 1 = de pé diante dela, para pintar
## A onça ainda não acabou: sacode a folha e volta.
func _quase(m: MissionManager) -> void:
	_mt.set_shader_parameter("chama", 0.0); Sound.toca("rosna", -2.0, 1.1); Game.cam.treme(0.3); _amassa = 0.7; if vozes.size() >= feitos: await m.diz(vozes[feitos - 1][0], vozes[feitos - 1][1]); Game.hud.cala()
	alvejavel = true; vida_max *= 0.85; vida = vida_max; _vy = 4.0; estado = "recupera"; t = 0.0

func _pronto(m: MissionManager) -> void:
	_mt.set_shader_parameter("chama", 0.0); _mt.set_shader_parameter("feito", 1.0); create_tween().tween_method(func(v: float) -> void: _mt.set_shader_parameter("cheio", v), 0.0, 1.0, 0.7); _quer = 0.0; Sound.toca("completo", -2.0, 1.1); var fx := Game.combate.fx; fx.clarao(centro() + Vector3(0, 0.4, 0.3), 1.6 * tam, 0.4, 1.0, 1.2); fx.respingo(centro() + Vector3(0, 0.4, 0.2), Vector3.UP, 4.0, 18, [Color(dados()[desenho].cor), Color("fff3d6")], 0.11, 0.8)
	_lugar = _prontos; _prontos += 1; amigo = true; hostil = false; rendido = true; alvejavel = false; estado = "amigo"; t = 0.0; var j := Game.jogador; Game.combate.tira(self); j.tinta.soma(ficha.tinta); j.soma_brilho(ficha.brilho * (3.0 if grande() else 1.0)); j.cura(6.0); if Game.combate.gotas: Game.combate.gotas.solta(centro(), 3 if grande() else 1, false, Vector3.ZERO, [Color(dados()[desenho].cor)])
	morreu.emit(); var f: Array = vozes[feitos - 1] if vozes.size() >= feitos else voz; if not f.is_empty(): Game.hud.voz.ja(f[0], f[1])

# ---------------------------------------------------------------- pronto: luta do lado dela, e depois volta para o varal
func _process(dt: float) -> void:
	if not amigo: super._process(dt); return
	t += dt; _pose(dt); var m := Game.missoes; var j := Game.jogador; if m == null or j == null or j.estado == PlayerController.VENCIDO: queue_free(); return
	if is_instance_valid(_na_mao) and m._pintando:                                        # ela está terminando outro: os prontos abrem espaço e ficam olhando
		var ax := global_position.x - _na_mao.global_position.x; var alvo := Vector3(_na_mao.global_position.x + (1.0 if ax >= 0.0 else -1.0) * (3.1 + 0.5 * (_lugar % 3) + _na_mao.tam * 0.3), global_position.y, _na_mao.global_position.z - 0.9 - 0.25 * (_lugar % 3)); global_position = global_position.lerp(alvo, 1.0 - exp(-dt * 7.0)); return
	if m._pintando or m.em_cena() and m.em_luta: return
	_fora = 0.0 if m.em_luta else _fora + dt
	if _fora > 0.5:                                                                       # acabou: sobe como uma pipa
		vel = vel.move_toward(Vector3(2.0, 0, -1.4), dt * 3.0); _y += dt * (1.0 + 2.0 * (_fora - 0.5)); global_position += vel * dt; if _fora > 3.4: queue_free()
		return
	_cansa -= dt; var al := Game.combate.alvo_de(global_position, lado, 9.0); var onde := al.global_position if al and _cansa < 0.6 else j.global_position + Vector3((-1.5 - 1.05 * (_lugar % 4)) * j.lado, 0, -0.7 - 0.2 * (_lugar % 2)); var d := onde - global_position; d.y = 0.0
	vel = vel.move_toward(d.limit_length(1.0) * (6.5 if al and _cansa < 0.6 else 3.4), dt * 16.0); global_position += vel * dt; global_position.y = Game.nivel.altura(global_position.x)
	if al and _cansa <= 0.0 and d.length() < 1.0 + al.raio: _cansa = 2.1; _vy = 3.0; Game.combate.acerta(al, 9.0 * (2.0 if grande() else 1.0), 3.0, al.centro(), global_position, true, "")

func _pose(dt: float) -> void:
	var voa: float = k.get("voa", 0.0) if estado not in ["caido", "pintado", "nasce"] else 0.0; var q := voa + (0.16 * sin(t * 3.0) if voa > 0.0 else 0.0)
	if amigo and _fora > 0.5: pass
	elif voa > 0.0: _y = lerpf(_y, 0.25 if estado == "bote" else q, 1.0 - exp(-dt * (9.0 if estado == "bote" else 4.0)))
	else: _vy -= dt * 12.0; _y = maxf(_y + _vy * dt, 0.0); if _y <= 0.0: _vy = maxf(_vy, 0.0)
	_amassa = lerpf(_amassa, _quer if _some <= 0.0 or amigo else 1.0, 1.0 - exp(-dt * 6.0)); var treme := 0.06 * sin(t * 40.0) if estado == "arma" else 0.05 * sin(t * 13.0) if estado == "caido" else 0.0
	if absf(vel.x) > 0.3 and estado not in ["tonta", "pintado"]: lado = signf(vel.x)
	elif estado in ["espera", "arma"]: lado = signf(ate_jogador().x) if ate_jogador().x != 0.0 else lado
	_gira = lerp_angle(_gira, 0.0 if lado > 0.0 or estado in ["caido", "pintado"] else PI, 1.0 - exp(-dt * 12.0)); var deita := -1.15 if estado == "caido" else 0.0; var s := clampf(1.0 - _some, 0.0, 1.0) if not amigo else 1.0
	_mt.set_shader_parameter("amassado", clampf(_amassa, 0.0, 1.0)); rotation = Vector3.ZERO; _papel.rotation = Vector3(lerp_angle(_papel.rotation.x, deita, 1.0 - exp(-dt * 9.0)), _gira, treme + clampf(-vel.x * 0.05, -0.3, 0.3))
	var alvo_y := _y + (tam * 0.5 if estado != "caido" else 0.34) + 0.02; if _ergue > 0.0: alvo_y = maxf(1.45, tam * 0.55)
	_papel.position.y = lerpf(_papel.position.y, alvo_y, 1.0 - exp(-dt * 20.0)); var e := 1.45 if _ergue > 0.0 and not grande() else 1.0; _papel.scale = _papel.scale.lerp(Vector3.ONE * e * maxf(s, 0.02) * (1.0 - clampf((_fora - 2.2) * 0.8, 0.0, 0.95)), 1.0 - exp(-dt * 10.0))
	global_position.y = chao()
