class_name SaveManager
## Guarda o progresso em um arquivo só, com conferência da versão.

const ARQUIVO := "user://desenhista.json"
const VERSAO := 1

static func existe() -> bool: return FileAccess.file_exists(ARQUIVO)

static func salva(d: Dictionary) -> bool:
	var f := FileAccess.open(ARQUIVO, FileAccess.WRITE)
	if f == null: return false
	f.store_string(JSON.stringify({"versao": VERSAO, "dados": d}))
	f.close()
	return true

## Dicionário vazio se não há jogo salvo ou se o arquivo está estragado.
static func carrega(padrao: Dictionary) -> Dictionary:
	if not existe(): return {}
	var j: Variant = JSON.parse_string(FileAccess.get_file_as_string(ARQUIVO))
	if not (j is Dictionary) or not (j.get("dados") is Dictionary) or int(j.get("versao", 0)) != VERSAO: return {}
	var d := padrao.duplicate(true)
	for k: String in d:
		if j.dados.has(k) and typeof(j.dados[k]) == typeof(d[k]): d[k] = j.dados[k]
		elif j.dados.has(k) and d[k] is int and j.dados[k] is float: d[k] = int(j.dados[k])
	return d

static func apaga() -> void:
	if existe(): DirAccess.remove_absolute(ProjectSettings.globalize_path(ARQUIVO))
