class_name Keepsakes
## As lembranças do diário e a que ele entregou a {morgana} (capítulo 29). Nada do que o jogador conquistou depende disto: some a lembrança, nunca a página, o baú ou o poder.
## Nos capítulos seguintes: `Keepsakes.entregue()` diz qual foi ("onca", "capa", "meninos" ou "" se ele ainda não escolheu, ou se ela já devolveu, no 49).
## Numa missão: {"tipo": "lembra", "onca": [[quem, texto]...], "capa": [...], "meninos": [...]}. Dentro de uma cena, o mesmo dicionário no meio de uma lista de falas.

const QUAIS := ["onca", "capa", "meninos"]
static var _d := {}

static func todas() -> Dictionary:
	if _d.is_empty(): _d = JSON.parse_string(FileAccess.get_file_as_string("res://data/lembrancas.json"))
	return _d
static func ficha(id: String) -> Dictionary: return todas().get(id, {})
static func entregue() -> String: return String(Game.dados.get("entregue", ""))
static func entrega(id: String) -> void:
	for q: String in QUAIS: if ficha(q).diario not in Game.dados.memorias: Game.dados.memorias.append(ficha(q).diario)
	Game.dados.entregue = id; Game.mudou.emit()
## {morgana} devolve (capítulo 49).
static func devolve() -> void: Game.dados.entregue = ""; Game.mudou.emit()

## As falas que dependem da escolha.
static func falas(d: Dictionary) -> Array: return d.get(entregue() if entregue() != "" else "onca", [])

## O que o diário mostra: [[texto, sumiu]...]
static func diario() -> Array:
	var fora: String = ficha(entregue()).get("diario", "") if entregue() != "" else ""
	return (Game.dados.memorias as Array).map(func(t: String) -> Array: return [ficha(entregue()).vazio, true] if t == fora else [t, false])
