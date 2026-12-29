class_name Cast
## O elenco. Os nomes moram só em data/elenco.json; no código e nas falas cada um é chamado pelo papel, como "{menina}".

const ARQUIVO := "res://data/elenco.json"
static var _d := {}

static func todos() -> Dictionary:
	if _d.is_empty(): _d = JSON.parse_string(FileAccess.get_file_as_string(ARQUIVO))
	return _d

static func ficha(papel: String) -> Dictionary: return todos().get(papel, {})
static func nome(papel: String) -> String: return ficha(papel).get("nome", papel)
static func cor(papel: String) -> Color: return Color(ficha(papel).get("cor", "2f6fe4"))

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

## O modelo do morador; enquanto o novo não existe, vale o antigo.
static func modelo(papel: String) -> String:
	for n: String in [ficha(papel).get("modelo", papel), ficha(papel).get("antigo", "")]:
		if n != "" and ResourceLoader.exists("res://assets/characters/moradores/%s.glb" % n): return n
	return ""
