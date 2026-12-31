class_name SaveManager
## Guarda o progresso em um arquivo só, com conferência da versão.
## O que se começa pela tela de capítulos fica em outro arquivo, um por capítulo: o jogo principal não é tocado.

const ARQUIVO := "user://desenhista.json"
const VERSAO := 1
static var _qual := ARQUIVO                    # o arquivo em uso

static func do_capitulo(n: int) -> String: return "user://capitulo_%d.json" % n
static func usa(n: int) -> void: _qual = do_capitulo(n)
static func usa_o_principal() -> void: _qual = ARQUIVO
static func existe_o_principal() -> bool: return FileAccess.file_exists(ARQUIVO)

## O que está guardado à parte para um capítulo, sem trocar o arquivo em uso. Vazio se não há nada.
static func espia(n: int) -> Dictionary:
	var antes := _qual; usa(n); var d := carrega(Game.NOVO); _qual = antes; return d

static func existe() -> bool: return FileAccess.file_exists(_qual)

static func salva(d: Dictionary) -> bool:
	var f := FileAccess.open(_qual, FileAccess.WRITE)
	if f == null: return false
	if is_same(d, Game.dados): d = Game.para_guardar()                                        # com outra pessoa no comando, o que é do Sakray vai como estava
	f.store_string(JSON.stringify({"versao": VERSAO, "dados": d}))
	f.close()
	return true

## Dicionário vazio se não há jogo salvo ou se o arquivo está estragado.
static func carrega(padrao: Dictionary) -> Dictionary:
	if not existe(): return {}
	var j: Variant = JSON.parse_string(FileAccess.get_file_as_string(_qual))
	if not (j is Dictionary) or not (j.get("dados") is Dictionary) or int(j.get("versao", 0)) != VERSAO: return {}
	var d := padrao.duplicate(true)
	for k: String in d:
		if j.dados.has(k) and typeof(j.dados[k]) == typeof(d[k]): d[k] = j.dados[k]
		elif j.dados.has(k) and d[k] is int and j.dados[k] is float: d[k] = int(j.dados[k])
	return d

static func apaga() -> void:
	if existe(): DirAccess.remove_absolute(ProjectSettings.globalize_path(_qual))
