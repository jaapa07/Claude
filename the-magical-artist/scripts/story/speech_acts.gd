extends RefCounted
## Gesto de certas falas (data/gestos_falas.json): começo do texto -> {quem: movimento}. Quem fala e, às vezes, quem escuta.
## Nunca espera nem atrasa a fala. Quem está andando, sentado, na garupa ou no meio de outro gesto fica como está.

static var _l := {}

static func faz(m: MissionManager, texto: String) -> void:
	if _l.is_empty(): _l = JSON.parse_string(FileAccess.get_file_as_string("res://data/gestos_falas.json"))
	for k: String in _l:
		if not texto.begins_with(k): continue
		for quem: String in _l[k]:
			var g: String = _l[k][quem]; var v: Villager = m.gente.get(quem)
			if v == null: m.festa.gesto(quem, g)
			elif v._gesto == "" and not v._sentado and v._passo <= 0.0: v.gesto(g, 2.4)
		return
