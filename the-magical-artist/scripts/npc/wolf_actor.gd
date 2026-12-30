class_name WolfActor
extends Node3D
## O lobo da mata funda: nem inimigo nem amigo. As missões o conduzem (docs/capitulos/03_bichos.md).
## Tudo que demora pode ser esperado com `await`: `await lobo.vai_para(p)`, `await lobo.gesto("uiva")`.

signal chegou
signal gesto_acabou(nome: String)
signal acertou(e: InkEnemy)                    # mordeu um monstro enquanto lutava junto

const VEL := {"anda": 2.0, "trota": 4.2, "corre": 9.0}
const FICAM := {"deita": "deitado", "cai": "caido", "senta": "sentado"}                    # gestos que acabam em outra posição
var corpo: WolfBody
var escala := 1.0
var alto := 1.9
var raio := 0.9
var lado := 1.0
var yaw := 0.0
var vel := Vector3.ZERO
var estado := "parado"                         # parado, vai, gesto, luta, salta
var descanso := "parado"                       # o que ele faz quando ninguém pede nada
var olhar: Variant = null                      # Vector3, Node3D ou null
var energia := 1.0
var _some := 0.0
var _some_quer := 0.0
var _some_vel := 1.6
var _ate := Vector3.ZERO
var _modo := "anda"
var _vez := 0                                  # cada ordem nova cancela a anterior
var _t := 0.0
var _luta := false
var _al: InkEnemy
var _bateu := false
var _cansa := 0.0
var _de := Vector3.ZERO
var _guarda: Variant = null
var _carga: Node3D

func _init(k := 1.0) -> void: escala = k; alto *= k; raio *= k; name = "Lobo"

func _ready() -> void:
	corpo = WolfBody.new(escala); add_child(corpo); if corpo.pose: corpo.pose.alvo = olhar
	corpo.cores(WolfBody.NEUTRO); corpo.perna(0.0); corpo.toca(descanso, 0.0); yaw = deg_to_rad(62.0) * lado; rotation.y = yaw

# ---------------------------------------------------------------- lugar
func chao(x: float) -> float: return Game.nivel.altura(x) if Game.nivel else 0.0
func centro() -> Vector3: return global_position + Vector3(0, alto * 0.55, 0)
func cabeca() -> Vector3: return corpo.osso("head")
func boca() -> Vector3: return corpo.ponto("jaw", Vector3(0, -0.05, 0.17))
func pata() -> Vector3: return corpo.osso("hand_R")
func ombro() -> Vector3: return corpo.osso("arm_R")

## Põe o lobo em um lugar, na hora. lado: 1 = olha para a direita.
func poe(p: Vector3, l := 1.0) -> void: _vez += 1; global_position = Vector3(p.x, chao(p.x), p.z); lado = l; yaw = deg_to_rad(62.0) * l; rotation.y = yaw; vel = Vector3.ZERO; estado = "parado"; corpo.toca(descanso, 0.0)

## Vai até o ponto e espera chegar. modo: "anda", "trota" ou "corre".
func vai_para(p: Vector3, modo := "anda") -> void:
	_vez += 1; var v := _vez; _ate = p; _modo = modo; estado = "vai"; descanso = "parado"; _t = 0.0
	while v == _vez and estado == "vai" and is_inside_tree(): await get_tree().process_frame
	if v == _vez: chegou.emit()

func para() -> void: _vez += 1; estado = "parado"; vel = Vector3.ZERO; corpo.toca(descanso, 0.3)
func vira(p: Vector3) -> void: lado = signf(p.x - global_position.x) if absf(p.x - global_position.x) > 0.05 else lado

## Um pulo até o ponto (vão, tronco, entrada em cena).
func salta(p: Vector3, alto_ := 1.6, seg := 0.7) -> void:
	_vez += 1; var v := _vez; estado = "salta"; vira(p); corpo.toca("salto", 0.08, corpo.dura("salto") / (seg + 0.25), true); await _espera(0.12); var de := global_position; var t := 0.0
	while t < seg and v == _vez and is_inside_tree():
		t = minf(t + get_process_delta_time(), seg); var u := t / seg; var q := de.lerp(p, u); global_position = Vector3(q.x, lerpf(de.y, chao(p.x), u) + sin(PI * u) * alto_, q.z); await get_tree().process_frame
	if v != _vez: return
	Sound.toca("pouso", -4.0, 0.8); await _espera(0.13)
	if v == _vez: estado = "parado"; corpo.toca(descanso, 0.25)

# ---------------------------------------------------------------- gestos
## "fareja", "rosna", "uiva", "deita", "levanta", "senta", "treme", "pata", "carinho", "cai". Volta quando o gesto acaba.
## Os que são ciclo (fareja, rosna, treme) duram `seg`; "deita", "senta" e "cai" deixam o lobo naquela posição até outra ordem.
func gesto(nome: String, seg := 0.0) -> void:
	_vez += 1; var v := _vez; estado = "gesto"; vel = Vector3.ZERO; var ciclo := nome in WolfBody.CICLOS; var dur := seg if ciclo and seg > 0.0 else (1.8 if ciclo else corpo.dura(nome)); corpo.toca(nome, 0.25, 1.0, not ciclo); _som(nome); await _espera(dur * (1.0 if ciclo else 0.94))
	if v != _vez: gesto_acabou.emit(nome); return
	descanso = FICAM.get(nome, "parado"); estado = "parado"; corpo.toca(descanso, 0.35); gesto_acabou.emit(nome)

func _som(nome: String) -> void:
	match nome:
		"uiva": Sound.toca("uivo", 0.0, 0.85)
		"rosna": Sound.toca("rosna", -3.0, 0.7)
		"carinho", "pata": Sound.toca("ronrona", -6.0, 0.7)
		"cai": Sound.toca("pancada", -5.0, 0.8)

## Para onde a cabeça olha: um ponto, um nó que se mexe, ou null.
func olha(alvo: Variant) -> void:
	olhar = alvo
	if corpo and corpo.pose: corpo.pose.alvo = alvo

# ---------------------------------------------------------------- a pata
## 0 = só rascunho, 1 = terminada. Enquanto ela não está pronta ele manca. A cor de tinta viva chega junto.
func perna(k: float) -> void:
	corpo.perna(k)
	for q: String in WolfBody.NEUTRO: corpo.param(q, (WolfBody.NEUTRO[q] as Color).lerp(WolfBody.AMIGO[q], smoothstep(0.35, 1.0, k)))
	if estado == "parado" and k >= 0.5: corpo.toca(descanso, 0.6)

## O traço que o jogador faz para terminar a pata: um plano de frente para a câmera e as linhas, em metros, do ombro ao chão.
## Uso: var t := lobo.traco_da_perna(); await rito.conduz("", t.plano, t.linhas, lobo.perna); t.plano.queue_free()
func traco_da_perna() -> Dictionary:
	var a := ombro(); var b := corpo.osso("fore_R"); var c := pata(); var n := Vector3(0, 0, 1); var cam := get_viewport().get_camera_3d()
	if cam: n = cam.global_position - a; n.y = 0.0; n = n.normalized()
	var plano := Node3D.new(); get_parent().add_child(plano); plano.global_transform = Transform3D(Basis.looking_at(-n), a + n * 0.35); var inv := plano.global_transform.affine_inverse(); var pt := func(p: Vector3) -> Vector2: var q: Vector3 = inv * p; return Vector2(q.x, q.y)
	var l := PackedVector2Array(); var pa: Vector2 = pt.call(a); var pb: Vector2 = pt.call(b); var pc: Vector2 = pt.call(c)
	for i in 49: var u := i / 48.0; l.append(pa.lerp(pb, u).lerp(pb.lerp(pc, u), u))
	return {"plano": plano, "linhas": [l]}

# ---------------------------------------------------------------- a sombra na boca
## Leva uma sombra pequena na boca, com cuidado. `quem` pode ser um nó já em cena; sem ele, nasce uma criança.
func carrega(sim: bool, quem: Node3D = null) -> Node3D:
	if sim:
		_solta(); _carga = quem if quem else ShadePerson.new("crianca", "na_boca")
		if _carga.get_parent() == null: add_child(_carga)
		if _carga is ShadePerson: (_carga as ShadePerson).pose("na_boca", 0.0)
		_boca(1.0); return _carga
	return _solta()

func _boca(v: float) -> void: if corpo.pose: corpo.pose.boca = v

## Pousa a sombra no chão, à frente dele. Devolve quem estava na boca.
func _solta() -> Node3D:
	var c := _carga; _carga = null; _boca(0.0)
	if is_instance_valid(c): var p := global_position + Vector3(lado * 1.2, 0, 0.2); c.global_position = Vector3(p.x, chao(p.x), p.z); c.global_rotation = Vector3(0, yaw, 0)
	if c is ShadePerson: (c as ShadePerson).pose("dormindo", 0.4)
	return c

# ---------------------------------------------------------------- a luta
## Ligado, ele ataca os monstros por conta própria. `guarda`: ponto de onde não se afasta mais que 5 m (a entrada da toca).
func luta_junto(sim: bool, guarda: Variant = null) -> void: _luta = sim; _guarda = guarda; _al = null; _vez += 1; estado = "luta" if sim else "parado"; _t = 0.0; corpo.toca("parado", 0.2)

func _lutar(dt: float) -> void:
	_cansa -= dt; var casa: Vector3 = _guarda if _guarda != null else (Game.jogador.global_position + Vector3(-1.6 * Game.jogador.lado, 0, -0.9) if Game.jogador else global_position)
	if not is_instance_valid(_al) or not _al.vivo() or not _al.alvejavel: _al = Game.combate.alvo_de(global_position, lado, 9.0) if Game.combate else null
	if _al and absf(_al.global_position.x - casa.x) > (5.0 if _guarda != null else 9.0): _al = null
	match estado:
		"luta":
			var ir := _al.global_position - Vector3(signf(_al.global_position.x - global_position.x) * (1.7 + _al.raio), 0, 0.35) if _al else casa; var d := ir - global_position; d.y = 0.0
			if _al and _cansa <= 0.0 and absf(_al.global_position.x - global_position.x) < 3.4 + _al.raio: estado = "bote"; _t = 0.0; _bateu = false; _de = global_position; vira(_al.global_position); corpo.toca("bote", 0.06, 1.0, true); Sound.toca("rosna", -5.0, 0.8); return
			var v := clampf(d.length() * 3.0, 0.0, 8.0 if _al else 4.0); vel = vel.move_toward(d.normalized() * v if d.length() > 0.4 else Vector3.ZERO, dt * 30.0); global_position += vel * dt; _passo()
			if vel.length() < 0.3 and _al: vira(_al.global_position); corpo.toca("rosna", 0.2)
		"bote":
			var u := clampf((_t - 0.12) / 0.30, 0.0, 1.0)
			if is_instance_valid(_al): var a := _al.global_position - Vector3(lado * (1.0 + _al.raio), 0, 0.2); global_position = Vector3(lerpf(_de.x, a.x, u), chao(global_position.x), lerpf(_de.z, a.z, u))
			if u > 0.75 and not _bateu:
				_bateu = true
				if is_instance_valid(_al) and _al.vivo() and absf(_al.global_position.x - global_position.x) < 2.2 + _al.raio: Game.combate.acerta(_al, 9.0, 5.0, _al.centro(), global_position, true, "lobo"); _al.derruba(1.0); acertou.emit(_al)
			if _t > 0.62: estado = "luta"; _cansa = 0.9; _al = null

# ---------------------------------------------------------------- aparecer e sumir
func some(seg := 0.7) -> void: _some_quer = 1.0; _some_vel = 1.0 / maxf(seg, 0.01); await _espera(seg)
func aparece(seg := 0.7) -> void: visible = true; _some_quer = 0.0; _some_vel = 1.0 / maxf(seg, 0.01); await _espera(seg)
func _espera(seg: float) -> void: await get_tree().create_timer(maxf(seg, 0.01), false).timeout

func _passo() -> void:
	var v := vel.length()
	if v > 0.35: vira(global_position + vel); corpo.passo(v)
	else: corpo.toca(descanso, 0.25)

func _process(dt: float) -> void:
	_t += dt
	if _some != _some_quer: _some = move_toward(_some, _some_quer, dt * _some_vel); corpo.param("some", _some); visible = _some < 0.999
	if _luta and estado in ["luta", "bote"]: _lutar(dt)
	elif estado == "vai":
		var d := _ate - global_position; d.y = 0.0; var m: float = VEL.get(_modo, 2.0); vel = vel.move_toward(d.normalized() * minf(m, maxf(d.length() * 3.0, 0.6)), dt * (30.0 if _modo == "corre" else 9.0)); global_position += vel * dt; _passo()
		if d.length() < 0.12 or (d.length() < 0.5 and _t > 0.3 and vel.dot(d) <= 0.0): vel = Vector3.ZERO; estado = "parado"; corpo.toca(descanso, 0.3)
	if estado != "salta": global_position.y = lerpf(global_position.y, chao(global_position.x), 1.0 - exp(-dt * 16.0))
	yaw = lerp_angle(yaw, deg_to_rad(62.0) * lado, 1.0 - exp(-dt * 6.0)); rotation.y = yaw
	if is_instance_valid(_carga): var b := boca(); _carga.global_position = b + Basis(Vector3.UP, yaw) * Vector3(0, 0, 0.13) - Vector3(0, 0.70, 0); _carga.global_rotation = Vector3(0.10 * sin(_t * 5.2), yaw - lado * 0.9, 0.07 * sin(_t * 2.6))      # pendurada pela gola, como filhote
