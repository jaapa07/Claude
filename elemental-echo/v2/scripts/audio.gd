# Música com crossfade e efeitos (autoload "Sfx"). Áudio CC0 da v1 (assets/audio/CREDITOS.md).
extends Node

var tracks := {}
var current := ""
var pool: Array[AudioStreamPlayer] = []
var streams := {}

func _ready() -> void:
	process_mode = Node.PROCESS_MODE_ALWAYS
	for i in 8:
		var p := AudioStreamPlayer.new()
		add_child(p)
		pool.append(p)

func _stream(name: String) -> AudioStream:
	if not streams.has(name):
		var s = load("res://assets/audio/%s.mp3" % name)
		streams[name] = s
	return streams[name]

func play_music(name: String) -> void:
	if name == current:
		return
	current = name
	if name != "" and not tracks.has(name):
		var s: AudioStreamMP3 = _stream(name).duplicate()
		s.loop = true
		var p := AudioStreamPlayer.new()
		p.stream = s
		p.volume_db = -60.0
		add_child(p)
		p.play()
		tracks[name] = p

func _process(delta: float) -> void:
	for n in tracks.keys():
		var p: AudioStreamPlayer = tracks[n]
		var target := -9.0 if (n == current and Game.music_on) else -60.0
		if get_tree().paused and n == current:
			target -= 8.0
		p.volume_db = move_toward(p.volume_db, target, delta * (40.0 if target > p.volume_db else 25.0))
		if n != current and p.volume_db <= -59.0:
			p.queue_free()
			tracks.erase(n)

# Efeitos: nome do arquivo fx*.mp3, volume em dB e variação de altura.
func play(name: String, db := -4.0) -> void:
	if not Game.sound_on:
		return
	for p in pool:
		if not p.playing:
			p.stream = _stream(name)
			p.volume_db = db
			p.pitch_scale = randf_range(0.94, 1.06)
			p.play()
			return
