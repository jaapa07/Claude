class_name FrameLog
extends Node
## Só com #fps no endereço da página: conta a ela o que está acontecendo no jogo, para cada travada anotada ter um nome.

var _dito := ""
var _bichos := {}

func _ready() -> void:
	process_mode = Node.PROCESS_MODE_ALWAYS; process_priority = -100
	if not OS.has_feature("web") or not bool(JavaScriptBridge.eval("/fps/.test(location.hash)")): queue_free()

func _process(_dt: float) -> void:
	var l: PackedStringArray = []; var m := Game.missoes; var c := Game.combate; var s := Game.invocacoes; var j := Game.jogador
	if m and m.atual >= 0 and m.atual < m.lista().size(): l.append("%s %s" % [m.lista()[m.atual].get("id", m.atual), Game.dados.get("passo", 0)])
	if s: for k: String in s._chamando: l.append("chama " + k)
	if s: for a in s.ativos: l.append("com " + a.pagina)
	if j and j.especial and is_instance_valid(j.especial): l.append("ESPECIAL")
	if c: for e in c.inimigos: if is_instance_valid(e) and not _bichos.has(e.tipo): _bichos[e.tipo] = 1; l.append("chega " + e.tipo)
	if c and not c.inimigos.is_empty(): l.append("%d inimigos" % c.inimigos.size())
	if Game.cena: l.append("cena")
	if Game.menu: l.append("livro")
	var t := ", ".join(l)
	if t != _dito: _dito = t; JavaScriptBridge.eval("window.jogoAgora=%s" % JSON.stringify(t))
