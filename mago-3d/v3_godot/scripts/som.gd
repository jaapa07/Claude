class_name Som
extends Node
## Sons e música. Tudo é sintetizado por tools/gerar_sons.py (composição própria).
## Uso em qualquer lugar: Som.tocar("nome", volume_db, variação_de_tom, posição_no_mundo).

static var eu: Som

var vol_musica := 0.7
var vol_efeitos := 0.9
## Quem ouve (o mago): sons com posição ficam mais baixos com a distância.
var ouvinte: Node3D
var combate := false
var _tocadores: Array[AudioStreamPlayer] = []
var _prox := 0
var _sons := {}
var _ultimo := {}
var _calma: AudioStreamPlayer
var _luta: AudioStreamPlayer
var _mistico: AudioStreamPlayer
## Nas regiões antigas toca a música do Santuário no lugar da de exploração.
var mistico := false
var _mix2 := 0.0
var _mix := 0.0  # 0 = exploração, 1 = combate
var _espera := 0.0


func _enter_tree() -> void:
	eu = self


func _exit_tree() -> void:
	if eu == self:
		eu = null


func _ready() -> void:
	process_mode = Node.PROCESS_MODE_ALWAYS
	for i in 16:
		var p := AudioStreamPlayer.new()
		add_child(p)
		_tocadores.append(p)
	_calma = _musica("musica_exploracao")
	_luta = _musica("musica_batalha")
	_mistico = _musica("musica_santuario")


func _musica(nome: String) -> AudioStreamPlayer:
	var p := AudioStreamPlayer.new()
	var s := load("res://assets/sons/%s.ogg" % nome) as AudioStreamOggVorbis
	s.loop = true
	p.stream = s
	p.volume_db = -80
	add_child(p)
	return p


## Começa a trilha (chamado depois do primeiro toque/clique: os navegadores exigem).
func iniciar_musica() -> void:
	if not _calma.playing:
		_calma.play()


static func tocar(nome: String, vol := 0.0, varia := 0.06, pos := Vector3.INF) -> void:
	if eu:
		eu._tocar(nome, vol, varia, pos)


func _tocar(nome: String, vol: float, varia: float, pos: Vector3) -> void:
	var agora := Time.get_ticks_msec()
	if vol_efeitos <= 0.01 or agora - int(_ultimo.get(nome, -1000)) < 45:
		return
	if pos != Vector3.INF and ouvinte:
		var dist := pos.distance_to(ouvinte.global_position)
		if dist > 45.0:
			return
		vol -= maxf(0.0, dist - 6.0) * 0.55
	_ultimo[nome] = agora
	if not _sons.has(nome):
		_sons[nome] = load("res://assets/sons/%s.ogg" % nome)
	var p := _tocadores[_prox]
	for k in _tocadores.size():  # prefere um tocador livre
		var c := _tocadores[(_prox + k) % _tocadores.size()]
		if not c.playing:
			p = c
			break
	_prox = (_prox + 1) % _tocadores.size()
	p.stream = _sons[nome]
	p.volume_db = vol + linear_to_db(vol_efeitos)
	p.pitch_scale = randf_range(1.0 - varia, 1.0 + varia)
	p.play()


func _process(dt: float) -> void:
	if not _calma.playing and not _luta.playing:
		return
	# a música de combate segura alguns segundos depois da última ameaça
	_espera = 4.0 if combate else _espera - dt
	_mix = move_toward(_mix, 1.0 if _espera > 0 else 0.0, dt / (0.8 if _espera > 0 else 2.5))
	if _mix > 0 and not _luta.playing:
		_luta.play()
	elif _mix <= 0 and _luta.playing:
		_luta.stop()
	_mix2 = move_toward(_mix2, 1.0 if mistico else 0.0, dt / 2.5)
	if _mix2 > 0 and not _mistico.playing:
		_mistico.play()
	elif _mix2 <= 0 and _mistico.playing:
		_mistico.stop()
	_calma.volume_db = linear_to_db(maxf(0.0001, vol_musica * cos(_mix * PI / 2) * cos(_mix2 * PI / 2) * 0.75))
	_mistico.volume_db = linear_to_db(maxf(0.0001, vol_musica * cos(_mix * PI / 2) * sin(_mix2 * PI / 2) * 0.75))
	_luta.volume_db = linear_to_db(maxf(0.0001, vol_musica * sin(_mix * PI / 2) * 0.75))
