extends Node
## Autoload "Sound": efeitos e trilhas. As trilhas trocam com transição suave.

const PASTA := "res://audio/"
var _vozes: Array[AudioStreamPlayer] = []
var _i := 0
var _faixas := {}
var _musica: Array[AudioStreamPlayer] = []
var _m := 0
var tocando := ""
var _db := -7.0
var _pagina := false                           # no navegador, quem toca as músicas é a página (tools/web/leve.js): não ocupam memória
var _som_na_pagina := false                    # e os efeitos também: cada um que o motor toca deixa 120 KB presos para sempre
var mudo := false                              # uma cena está sendo pulada

func _ready() -> void:
	process_mode = Node.PROCESS_MODE_ALWAYS; _pagina = OS.has_feature("web") and str(JavaScriptBridge.eval("typeof window.tmaMusicas")) == "object"
	for b: String in ["Musica", "Efeitos"]:
		if AudioServer.get_bus_index(b) < 0: AudioServer.add_bus(); AudioServer.set_bus_name(AudioServer.bus_count - 1, b)
	_som_na_pagina = OS.has_feature("web") and bool(JavaScriptBridge.eval("!!(window.tmaSom && tmaSom.pode())"))
	for i in 14: var p := AudioStreamPlayer.new(); p.bus = "Efeitos"; add_child(p); _vozes.append(p)
	for i in 2: var p := AudioStreamPlayer.new(); p.bus = "Musica"; p.volume_db = -60.0; add_child(p); _musica.append(p)

func _som(nome: String) -> AudioStream:
	if not _faixas.has(nome): var a := PASTA + nome + ".ogg"; _faixas[nome] = load(a) if ResourceLoader.exists(a) else null
	return _faixas[nome]

## No navegador as músicas chegam depois do resto: a que falta entra assim que chegar.
var _falta := ""
var _quando := 0.0
func _process(dt: float) -> void:
	if _pagina or not OS.has_feature("web"): return
	_quando += dt; if _quando < 1.0: return
	_quando = 0.0; Packs._abre(); if _falta == "" or not Packs.tem("res://audio/musica/%s.ogg" % _falta): return
	var n := _falta; _falta = ""; if tocando == n: tocando = ""; musica(n, 1.6, _db)

func toca(nome: String, db := 0.0, tom := 1.0) -> void:
	if mudo: return
	var s := _som("sfx/" + nome)
	if s == null: return
	if _som_na_pagina:
		if not AudioServer.is_stream_registered_as_sample(s): AudioServer.register_stream_as_sample(s)
		JavaScriptBridge.eval("tmaSom.toca('%d',%f,%f,%d)" % [s.get_instance_id(), db_to_linear(db), tom, AudioServer.get_bus_index("Efeitos")]); return
	var p := _vozes[_i]; _i = (_i + 1) % _vozes.size(); p.stream = s; p.volume_db = db; p.pitch_scale = tom; p.play()

## Quem caiu não perde a música: ela só fica longe até ele levantar.
func abafa(sim: bool, seg := 0.25) -> void:
	if _pagina: JavaScriptBridge.eval("tmaMusica.volume(%f,%f)" % [db_to_linear(_db - (15.0 if sim else 0.0)), seg]); return
	create_tween().tween_property(_musica[_m], "volume_db", _db - (15.0 if sim else 0.0), seg)

func musica(nome: String, seg := 1.6, db := -7.0) -> void:
	if nome == tocando: return
	_db = db
	if _pagina: tocando = nome; JavaScriptBridge.eval("tmaMusica.toca('%s',%f,%f)" % [nome, seg, db_to_linear(db)]); return
	tocando = nome; var velha := _musica[_m]; _m = 1 - _m; var nova := _musica[_m]; var tw := create_tween().set_parallel()
	tw.tween_property(velha, "volume_db", -60.0, seg); tw.chain().tween_callback(velha.stop)
	_falta = nome if nome != "" and not Packs.tem("res://audio/musica/%s.ogg" % nome) else ""; var s := _som("musica/" + nome) if nome != "" and _falta == "" else null
	if s is AudioStreamOggVorbis: (s as AudioStreamOggVorbis).loop = true
	if s: nova.stream = s; nova.volume_db = -34.0; nova.play(); create_tween().tween_property(nova, "volume_db", db, seg * 0.8)

## Em que segundo está a música.
func agora() -> float:
	if _pagina: return float(JavaScriptBridge.eval("tmaMusica.seg()"))
	return _musica[_m].get_playback_position() + AudioServer.get_time_since_last_mix()

## O volume das músicas mudou nas opções.
func geral(v: float) -> void: if _pagina: JavaScriptBridge.eval("tmaMusica.geral(%f)" % (v if v >= 0.02 else 0.0))
