class_name Packs
## Os pacotes de arquivos da versão de navegador: a página baixa primeiro o que o capítulo escolhido usa, e o resto chega por trás.
## Fora do navegador (ou se a página não conhece pacotes) tudo já está no jogo e nada disto faz diferença.

const PASTA := "/pacotes/"
static var _abertos := {}

static func _js(c: String) -> Variant: return JavaScriptBridge.eval(c) if OS.has_feature("web") else null

## Espera o que falta para o capítulo `n` e abre. `quanto` recebe de 0 a 1 enquanto baixa.
static func garante(n: int, quanto := Callable()) -> void:
	if not OS.has_feature("web") or _js("typeof window.pacotesDo") != "function": return
	_js("window.pacotesPede(%d)" % n)
	while true:
		var u := float(_js("window.pacotesDo(%d)" % n)); _abre()
		if u >= 1.0: break
		if quanto.is_valid(): quanto.call(u)
		await (Engine.get_main_loop() as SceneTree).create_timer(0.2, true, false, true).timeout
	_abre()

## Abre todos os que já chegaram. Devolve se chegou algum novo.
static func _abre() -> bool:
	var novo := false
	for a: String in DirAccess.get_files_at(PASTA):
		if a.ends_with(".pck") and not _abertos.has(a): _abertos[a] = ProjectSettings.load_resource_pack(PASTA + a, false); novo = true
	return novo

## O arquivo já chegou? As músicas vêm por último, e o jogo não espera por elas.
static func tem(caminho: String) -> bool:
	if not OS.has_feature("web") or _js("typeof window.pacotesDo") != "function": return true
	_abre(); return ResourceLoader.exists(caminho)
