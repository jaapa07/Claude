extends Node
## Pedidos: o que alguém pede no caminho, e ele só faz se quiser. Ficam fora da lista de missões, para o número da missão no jogo salvo não mudar.
## No capítulo: "pedidos": [{"id", "x", "de": missão em que passa a valer, "ate": (opcional) última missão em que vale, "raio": 1.6, "convite": texto do botão, "objetivo": texto do alto da tela, "chama": [quem, texto] (ao passar perto, uma vez),
##   "passos": [passos de missão, tocados em ordem], "premio": (opcional) {"vida", "tinta", "gotas", "pena": n, "aviso": texto}, "depois": [quem, texto],
##   "vivo": (opcional) nome em scripts/story de um Node3D que fica na fase desde que o pedido vale, e continua depois de feito: comeca(pedido, feito); "sempre": está lá antes de o pedido valer}]
## O registro do que foi feito é Game.dados.pedidos (lista de ids). Recusar é passar direto; em "Continuar explorando" todos valem.
const ESPERA := ["ir", "apanha"]                  # só enquanto a história espera por ele
var fazendo := false
var _chamou := {}
var _meu := false
var _vivos := {}

func _m() -> MissionManager: return get_parent()
func lista() -> Array: return _m().roteiro.get("pedidos", [])
func feito(id: String) -> bool: return id in Game.dados.pedidos
func vale(p: Dictionary) -> bool:
	var m := _m(); if feito(p.id): return false
	if m.explorando: return true
	var ids: Array = m.lista().map(func(q: Dictionary) -> String: return q.id); return m.atual >= ids.find(p.get("de", ids[0])) and (not p.has("ate") or m.atual <= ids.find(p.ate)) and m.lista()[m.atual].passos[int(Game.dados.passo)].tipo in ESPERA
## Em "Continuar explorando": o mais perto que ainda falta.
func proximo(x: float) -> Dictionary:
	var r := {}; for p: Dictionary in lista(): if not feito(p.id) and (r.is_empty() or absf(float(p.x) - x) < absf(float(r.x) - x)): r = p
	return r
func faltam() -> int: return lista().filter(func(p: Dictionary) -> bool: return not feito(p.id)).size()

func vivo(nome: String) -> Node3D: return _vivos.get(nome)
## Quem ou o que espera na duna por este pedido.
func _poe_vivos(m: MissionManager) -> void:
	for p: Dictionary in lista():
		if not p.has("vivo") or is_instance_valid(_vivos.get(p.vivo)): continue
		var ids: Array = m.lista().map(func(q: Dictionary) -> String: return q.id); if not feito(p.id) and not m.explorando and not p.get("sempre", false) and m.atual < ids.find(p.get("de", ids[0])): continue
		var n: Node3D = load("res://scripts/story/%s.gd" % p.vivo).new(); _vivos[p.vivo] = n; Game.nivel.add_child(n); n.call("comeca", p, feito(p.id))

func _process(_dt: float) -> void:
	var m := _m(); var j := Game.jogador; if fazendo or lista().is_empty(): return
	if j and m.atual >= 0: _poe_vivos(m)
	var q := {}
	if j and m.atual >= 0 and not m.em_cena() and not m.em_luta and not m._pintando and not m.mergulho and not m.montado and not m.passeio.ativo and m.sala == null and j.livre() and j.is_on_floor():
		for p: Dictionary in lista():
			var d := absf(j.global_position.x - float(p.x)); if d > 9.0 or not vale(p): continue
			if d < 7.0 and p.has("chama") and not _chamou.has(p.id) and not Game.hud.voz.ocupada(): _chamou[p.id] = true; Game.hud.voz.fala(p.chama[0], p.chama[1])
			if d < float(p.get("raio", 1.6)): q = p
	if not q.is_empty() and (m.convite_extra == "" or _meu): _meu = true; m.convite_extra = q.convite
	elif q.is_empty() and _meu: _meu = false; m.convite_extra = ""
	if _meu and Input.is_action_just_pressed("usar"): _meu = false; m.convite_extra = ""; atende(q)

func atende(p: Dictionary) -> void:
	var m := _m(); var j := Game.jogador; fazendo = true; var alvo := m.alvo_x; var lim := j.limite; var obj := Game.hud.objetivo_atual(); var gasto: bool = m._obj_gasto; Game.hud.oferece(""); m.alvo_x = INF
	for q: Dictionary in p.passos:
		await m._passo(q, true); if not m.is_inside_tree(): await m.nunca
	await m.sai_cena(0.6); Game.dados.pedidos.append(p.id); var r: Dictionary = p.get("premio", {})
	if r.has("vida"): Game.dados.vida_max = float(Game.dados.vida_max) + float(r.vida); Game.aviso.emit("Vida máxima +%d" % int(r.vida)); j.cura(999.0)
	if r.has("tinta"): Game.dados.tinta_max = float(Game.dados.tinta_max) + float(r.tinta); Game.aviso.emit("Tinta máxima +%d" % int(r.tinta)); j.tinta.soma(999.0)
	if r.has("pena"): Game.dados.penas = int(Game.dados.penas) + int(r.pena); Game.aviso.emit("Uma pena para o livro" if int(r.pena) == 1 else "%d penas para o livro" % int(r.pena))
	if r.has("aviso"): Game.aviso.emit(r.aviso)
	if r.has("gotas"): Game.combate.gotas.solta(j.global_position + Vector3(0, 1.4, 0.7), int(r.gotas))
	if p.has("depois"): Game.hud.voz.fala(p.depois[0], p.depois[1])
	m.alvo_x = alvo; j.limite = lim; m._obj_gasto = gasto; if obj != "": Game.hud.objetivo(obj)
	Game.mudou.emit(); if SaveManager.salva(Game.dados): Game.hud.salvou()
	fazendo = false
