class_name Cast
## O elenco. Os nomes moram só em data/elenco.json; no código e nas falas cada um é chamado pelo papel, como "{menina}".
## Quem está "preso" não tem nome nem rosto até cair o monstro que o guarda (Game.dados.rostos: 0 sombra, 1 voz, 2 rosto).

const ARQUIVO := "res://data/elenco.json"
const PRESO := Color("4b4366")                 # a cor de quem ainda está preso
static var _d := {}

static func todos() -> Dictionary:
	if _d.is_empty(): _d = JSON.parse_string(FileAccess.get_file_as_string(ARQUIVO))
	return _d

static func ficha(papel: String) -> Dictionary: return todos().get(papel, {})
static func preso(papel: String) -> bool: return ficha(papel).get("preso", false)
static func presos() -> Array: return todos().keys().filter(preso)
static func estado(papel: String) -> int: return Game.rosto(papel) if preso(papel) else 2
static func nome(papel: String) -> String: return ficha(papel).get("nome", papel) if estado(papel) >= 2 else "???"
static func titulo(papel: String) -> String: return ficha(papel).get("titulo", "")
static func cor(papel: String) -> Color: return Color(ficha(papel).get("cor", "2f6fe4")) if estado(papel) >= 2 else PRESO

## Troca "{papel}" pelo nome de quem faz o papel.
static func texto(s: String) -> String:
	if "{" not in s: return s
	for k: String in todos(): s = s.replace("{%s}" % k, nome(k))
	return s

static func retrato(papel: String, cara := "") -> Texture2D:
	var r: String = ficha(papel).get("retrato", papel)
	for n: String in ["%s_%s" % [r, cara], r]:
		var a := "res://assets/ui/retratos/%s.webp" % n
		if ResourceLoader.exists(a): return load(a)
	return null

static func modelo(papel: String) -> String: return ficha(papel).get("modelo", papel)
