extends StoryScene
## Luta com o Sedento em que a Tinta conta o que está vendo, cada coisa uma vez só: o chapéu voou, ele secou, ele bebe, ele pegou o chapéu de volta, ele usa a sombra que você pintou.
## passo: {luta: {o passo "luta" inteiro}, falas: {"voou"|"seca"|"bebe"|"veste"|"toldo": [quem, texto]}, dica: texto}

var _fim := false
var _disse := {}
var _folga := 2.0

func _cena(p: Dictionary) -> void:
	_vigia(p); if p.has("dica"): hud.dica("defender", p.dica)
	var leve := QuietGround.na(m, p); await m._luta(p.luta); _fim = true; if leve: leve.acaba()
	hud.tira_dica()

func _vigia(p: Dictionary) -> void:
	var tinha := {}
	while not _fim and m.is_inside_tree():
		await m.get_tree().process_frame; _folga -= m.get_process_delta_time()
		if j.estado == PlayerController.VENCIDO: continue
		for e: InkEnemy in Game.combate.inimigos:
			if e.tipo != "sedento" or not e.vivo() or e.estado == "nasce": continue
			var com: bool = e.get("chapeu"); var antes: bool = tinha.get(e, true); tinha[e] = com
			if antes and not com: _diz(p, "voou", true)
			elif com and not antes: _diz(p, "veste", true)
			elif e.estado == "seca" and e.t > 1.0: _diz(p, "seca")
			elif e.estado == "bebe" and e.t > 0.6: _diz(p, "bebe")
			elif not com and e.estado == "espera" and e.t > 0.2 and Game.nivel.deserto.na_sombra(e.global_position): _diz(p, "toldo")

func _diz(p: Dictionary, k: String, ja := false) -> void:
	if _disse.has(k) or not p.falas.has(k) or _folga > 0.0 and not ja: return
	_disse[k] = true; _folga = 4.0; var f: Array = p.falas[k]
	if ja: hud.voz.ja(f[0], f[1])
	else: hud.voz.fala(f[0], f[1])
