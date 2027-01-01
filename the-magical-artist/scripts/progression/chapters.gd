class_name Chapters
## Os capítulos da campanha. Cada um é um arquivo em data/missoes: o 1 é mundo1.json, os outros são cap02.json, cap03.json...
## Um capítulo novo é só o arquivo novo (e, se quiser, os brindes dele em data/brindes, com o mesmo nome). O campo "fase" diz em que cenário ele acontece.

static var _lidos := {}

static func nome(n: int) -> String: return "mundo1" if n <= 1 else "cap%02d" % n
## Testes: --rascunho=/pasta lê de lá os capítulos (e os brindes) que ainda não moram no jogo.
static func _arq(pasta: String, n: int) -> String: var r := Game.valor("rascunho") + "/" + pasta + "/" + nome(n) + ".json"; return r if Game.pedido("rascunho") and FileAccess.file_exists(r) else "res://data/%s/%s.json" % [pasta, nome(n)]
## Um capítulo com "rascunho": true ainda não foi aprovado pelo autor: para quem joga, ele não existe (menu, tela de fim, continuar). Só aparece quando o teste pede por ele: --capitulo=19 (ou --rascunhos).
static func existe(n: int) -> bool: return n >= 1 and FileAccess.file_exists(_arq("missoes", n)) and (not le(n).get("rascunho", false) or Game.pedido("rascunhos") or int(Game.valor("capitulo")) == n)

static func le(n: int) -> Dictionary:
	if not _lidos.has(n): _lidos[n] = JSON.parse_string(FileAccess.get_file_as_string(_arq("missoes", n)))
	return _lidos[n]

static func fase(n: int) -> String: return le(n).get("fase", le(n).get("mundo", "mundo1"))
## A pintura que representa o capítulo na tela de escolha.
static func capa(n: int) -> String: return le(n).get("capa", "vila")
## Quem dá nome ao capítulo aparece pelo nome de verdade, mesmo que o jogador ainda não o tenha libertado.
static func titulo(n: int) -> String:
	var t: String = le(n).get("titulo", ""); for k: String in Cast.todos(): t = t.replace("{%s}" % k, Cast.ficha(k).get("nome", k))
	return t

## Os que vieram antes no mesmo cenário: o que eles pintaram, abriram e devolveram continua lá.
static func antes_no_lugar(n: int) -> Array: return range(1, n).filter(func(k: int) -> bool: return fase(k) == fase(n)).map(le)

static func brindes(n: int) -> Dictionary:
	var a := _arq("brindes", n); var b: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(a)) if FileAccess.file_exists(a) else {}; var l := {}
	for k: int in range(1, n): if fase(k) == fase(n): l.merge(brindes(k).get("lacunas", {}), true)
	l.merge(b.get("lacunas", {}), true); b.lacunas = l; return b

## Passa os dados do jogador para o capítulo seguinte. O que ele é atravessa (páginas, rostos, traços, níveis, o que pintou e abriu); o ponto da história recomeça.
static func avanca(d: Dictionary) -> void:
	d.capitulo = int(d.capitulo) + 1; d.missao = 0; d.passo = 0; d.livre = false; d.emprestado = {}; d.marcas = {}; d.gotas = []; d.quebrados = []
