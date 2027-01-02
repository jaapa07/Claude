class_name MothEnemy
extends InkEnemy
## Traça (mundo 4): mariposa de papel velho. Come traço: vem na luz e pousa onde a marca está acesa, e comendo não vê ninguém. É a hora dela.
## No escuro voa à toa. Se a única luz é ele, ela mergulha nele. Fora do Abismo, mergulha sempre.

const ALTO := 1.75
var corpo: MothBody
var _alto := ALTO
var _quer_alto := ALTO
var _fase := randf() * TAU
var _folego := 1.0
var _mesa: Node3D                              # onde ela está comendo
var _onde := Vector3.ZERO
var _bateu := false
var _vez := randi() % 2
var _tonta := 1.2

func _corpo() -> void: corpo = MothBody.new(); modelo = corpo; add_child(corpo); corpo.scale = Vector3.ONE * escala * 0.86; mats = corpo.mats

func _ready() -> void: super(); param("da_noite", 0.6 if hostil else 0.0)                       # no escuro ainda se lê o olho das asas
func _luz() -> Dictionary:
	var d := DeepDark.aqui(); return d.chama(global_position, 16.0) if d else {"p": alvo_centro(), "no": Game.jogador, "forca": 1.0, "ele": true}

func _entra(e: String) -> void:
	match e:
		"espera": _folego = randf_range(0.9, 1.7); _quer_alto = ALTO; corpo.abre = 1.0; corpo.bate = 11.0; param("energia", 1.0); _mesa = null
		"vem": corpo.bate = 17.0; Sound.toca("folhas", -7.0, 1.5)
		"come": corpo.bate = 3.0; _quer_alto = 0.62 * escala; Sound.toca("raspa", -6.0, 1.7)
		"mira": corpo.bate = 26.0; param("energia", 2.6); Sound.toca("mira", -6.0, 1.3)
		"bote": _bateu = false; corpo.bate = 4.0; corpo.abre = 0.75; var d := _onde - global_position; d.y = 0.0; vel = d.normalized() * 9.5; Sound.toca("bote", -5.0, 1.6)
		"tonta": corpo.bate = 2.0; corpo.abre = 0.35; _quer_alto = 0.55 * escala; param("energia", 0.5)

func _ia(dt: float) -> void:
	match estado:
		"espera":
			var a := alvo_pos(); var s := signf(global_position.x - a.x); if s == 0.0: s = 1.0
			var quer := Vector3(a.x + s * (3.6 + 1.2 * sin(t * 0.9 + _fase)), 0, 0.9 * sin(t * 1.4 + _fase)); var v := quer - global_position; v.y = 0.0; vel = vel.lerp(v.limit_length(ficha.velocidade), 1.0 - exp(-dt * 2.4))
			if t > _folego:
				var l := _luz(); _vez += 1
				if l.is_empty(): _folego = t + 0.5                                                   # escuro: ela não acha nada
				elif l.ele or (l.forca < 2.0 and _vez % 3 == 0 and DeepDark.aqui() and not DeepDark.aqui().escuro()): muda("mira")
				else: _mesa = l.no; muda("vem")
		"vem":
			if not is_instance_valid(_mesa) or t > 3.0: muda("espera"); return
			var v := _mesa.global_position + Vector3(0.3 * sin(_fase), 0, 0.45) - global_position; v.y = 0.0; vel = vel.lerp(v.limit_length(7.0), 1.0 - exp(-dt * 7.0)); if v.length() < 0.45: muda("come")
		"come":
			vel = vel.lerp(Vector3.ZERO, 1.0 - exp(-dt * 9.0)); if is_instance_valid(_mesa): _mesa.call("come", dt)
			if fmod(t, 0.34) < dt: Game.combate.fx.respingo(global_position + Vector3(0, 0.1, 0.3), Vector3.UP, 1.8, 4, InkFx.AZUL, 0.07, 0.5)
			if not is_instance_valid(_mesa) or t > 3.4 or (_mesa is DeepDark.Pilha and not _mesa.acesa()): muda("espera"); _folego = 0.7
		"mira":
			vel = vel.lerp(Vector3.ZERO, 1.0 - exp(-dt * 6.0)); _quer_alto = ALTO + 0.5; if t < 0.5: _onde = alvo_pos()
			if t > 0.8: muda("bote")
		"bote":
			_quer_alto = 0.75; if not _bateu:
				var r := Game.combate.golpe_em(centro(), raio + 0.2, ficha.dano, global_position - vel)
				if r == "aparou": derruba(1.7); return
				if r != "longe": _bateu = true
			if t > 0.62: muda("espera")
		"tonta":
			vel = vel.move_toward(Vector3.ZERO, dt * 9.0); if t > _tonta: muda("espera")

func derruba(seg := 1.2) -> void: if vivo() and estado != "nasce": _tonta = seg; muda("tonta")
func _apanhou(_d: float) -> void: if vida > 0.0 and estado not in ["tonta", "come"]: derruba(0.7)
func recebe(dano: float, dir: Vector3, forca: float) -> void: super(dano * (1.5 if estado == "come" else 1.0), dir, forca * (0.3 if estado == "come" else 1.0))
func _desfaz() -> void: super(); for k in 2: Game.combate.fx.respingo(centro(), Vector3.UP, 3.4, 10, [Color("d8c8a0"), Color("8a7aa0")], 0.16, 1.0)

func _pose(dt: float) -> void:
	_alto = lerpf(_alto, 0.2 if _morto else _quer_alto, 1.0 - exp(-dt * (9.0 if estado == "bote" else 4.0))); global_position.y = chao() + _alto + 0.10 * sin(t * 3.1 + _fase) * float(estado in ["espera", "vem"])
	var a := alvo_pos() - global_position; if absf(a.x) > 0.3: lado = signf(a.x)
	corpo.rotation = Vector3(-0.25 if estado == "come" else (0.5 if estado == "bote" else 0.12), 0.30 * lado, clampf(-vel.x * 0.07, -0.45, 0.45))
func centro() -> Vector3: return global_position + Vector3(0, 0.05, 0)
func ocupa() -> bool: return false
