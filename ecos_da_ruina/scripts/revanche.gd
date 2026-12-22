class_name Revanche
## Provas da Harmonia (pós-jogo): revanche contra os ecos dos cinco guardiões (data/revanche.json).
## O Salão da Harmonia tem um pedestal por guardião; interagir leva à ARENA ORIGINAL do chefe carregada em modo de prova:
## uma cópia do mapa com só o que a luta usa (chefe, portas, válvulas, balestras), sem santuário, baús, moradores nem saídas.
## O chefe é o mesmo script boss_*.gd, com os números de "ajustes" por cima de bosses.json.
## - Vitória: recompensa própria (nunca Eco, flag de história, memória ou artefato) e volta ao Salão.
## - Derrota: volta ao Salão de vida cheia, sem perder fragmentos. Desistência: menu de pausa ou o portal da antessala.
## - O modo dura exatamente um mapa: qualquer load_map que não venha de iniciar() o encerra (título, carregar save, morte).
## - Salvar durante a prova grava a posição no Salão, nunca dentro da arena.

const PATH := "res://data/revanche.json"
## O que a arena mantém além do chefe e das portas.
const KEEP := ["balestra"]
const NUNCA := "tmp_rev_nunca"      # flag que ninguém marca: porta de saída da arena fica fechada

static var atual := ""              # guardião da prova em andamento ("" fora de prova)
static var venceu := false
static var _dados := {}
static var _pendente := ""
static var _ultimo := ""            # último guardião desafiado (para onde voltar no Salão)
static var _corrida := 0            # muda a cada mapa: retornos agendados de outra corrida não valem

static func dados() -> Dictionary:
	if _dados.is_empty():
		var p = JSON.parse_string(FileAccess.get_file_as_string(PATH))
		_dados = p if p is Dictionary else {}
		if _dados.is_empty():
			push_error("[DADOS] data/revanche.json ausente ou inválido")
	return _dados

static func ecos() -> Dictionary:
	return dados().get("ecos", {})

static func on() -> bool:
	return atual != ""

static func vencido(id: String) -> bool:
	return Game.has_flag("rev_%s_ok" % id)

static func vitorias(id: String) -> int:
	return int(Game.stats.get("revanche", {}).get(id, 0))

# =============================================================== ENTRADA
## Pedestal do Salão: mostra o desafio e pede confirmação.
static func abrir(w: Node, id: String) -> void:
	var c: Dictionary = ecos()[id]
	var loot: Dictionary = c["repete"] if vencido(id) else c["primeira"]
	var msg := "A arena de origem, com o guardião mais forte. Você entra de vida cheia.\nPerder ou desistir não tira fragmentos nem progresso.\n\n%s: %s." % [
		"Vencido %dx. Recompensa" % vitorias(id) if vencido(id) else "Primeira vitória", loot_text(loot)]
	w.ui._confirm("Eco: " + str(Data.bosses[id]["nome"]), msg, func(): iniciar(w, id))

static func loot_text(loot: Dictionary) -> String:
	var parts: Array = []
	for k in loot:
		var nm: String = "fragmentos" if k == "fragmentos" else str(Data.items.get(k, {}).get("nome", k))
		parts.append("%d %s" % [int(loot[k]), nm] if k == "fragmentos" else ("%s x%d" % [nm, int(loot[k])] if int(loot[k]) > 1 else nm))
	return ", ".join(parts)

static func iniciar(w: Node, id: String) -> void:
	if on() or w.transition_busy or not ecos().has(id):
		return
	_pendente = id
	Game.heal_team()
	Game.refill_flasks()
	await w.travel(str(ecos()[id]["mapa"]), "revanche")
	if is_instance_valid(w) and atual == id:
		w.say(str(ecos()[id]["abertura"]))

# =============================================================== MAPA (gancho de World.load_map)
## Mapa a carregar: o original, ou a cópia da arena se iniciar() acabou de pedir uma prova.
static func map_for(id: String) -> Dictionary:
	var p := _pendente
	_pendente = ""
	atual = ""
	venceu = false
	_corrida += 1
	if p == "" or str(ecos()[p]["mapa"]) != id:
		return Data.maps[id]
	atual = p
	_ultimo = p
	return _arena(p)

static func _arena(id: String) -> Dictionary:
	var c: Dictionary = ecos()[id]
	var m: Dictionary = (Data.maps[str(c["mapa"])] as Dictionary).duplicate(true)
	m["name"] = "Prova: " + str(Data.bosses[id]["nome"])
	m["spawns"]["revanche"] = c["spawn"]
	var morte := str(Data.bosses[id]["flag_morte"])
	var ents: Array = []
	for e in m["entities"]:
		match str(e["type"]):
			"boss":
				e["flag_done"] = NUNCA
				ents.append(e)
			"door":
				if e.has("open_flags"):
					e["open_flags"] = [NUNCA] if morte in e["open_flags"] else []
				ents.append(e)
			"exit":
				_murar(m["tiles"], e)
			"valve":
				if e.get("boss", false):
					ents.append(e)
			_:
				if str(e["type"]) in KEEP:
					ents.append(e)
	ents.append({"type": "saida_prova", "id": "rev_saida", "x": int(c["saida"][0]), "y": int(c["saida"][1])})
	m["entities"] = ents
	return m

## Sem as saídas do mapa, o vão na borda vira parede (o mesmo desenho da parede logo acima).
static func _murar(tiles: Array, e: Dictionary) -> void:
	var x := int(e["x"]); var y := int(e["y"])
	var parede: String = str(tiles[y - 1])[x]
	for j in int(e["h"]):
		for i in int(e["w"]):
			var row: String = tiles[y + j]
			row[x + i] = parede
			tiles[y + j] = row

# =============================================================== CHEFE (ganchos dos boss_*.gd)
## Dados do chefe: os de bosses.json ou, na prova, com os ajustes por cima. Também dá o nome de eco à barra de vida.
static func bdef(id: String, b: Node) -> Dictionary:
	if atual != id:
		return Data.bosses[id]
	var d: Dictionary = (Data.bosses[id] as Dictionary).duplicate(true)
	d.merge(ecos()[id]["ajustes"], true)
	b.shown_name = "Eco: " + str(d["nome"])
	return d

## Primeira linha de _give_rewards dos guardiões: na prova, substitui toda a recompensa de história.
static func vitoria(b: Node) -> bool:
	if not on():
		return false
	var w: Node = b.world
	var id := atual
	var c: Dictionary = ecos()[id]
	venceu = true
	if b.has_method("_clear_copies"):
		b._clear_copies(true)
	for p in w.get_tree().get_nodes_in_group("projectiles"):
		p.queue_free()
	w.set_darkness(false)
	Game.clear_tmp_flags()               # portas, água, piso e ruínas da arena voltam ao normal
	var primeira := not vencido(id)
	Game.give_loot(c["primeira"] if primeira else c["repete"])
	Game.set_flag("rev_%s_ok" % id)
	var n: Dictionary = Game.stats.get("revanche", {})
	n[id] = int(n.get(id, 0)) + 1
	Game.stats["revanche"] = n
	Game.award_encounter_xp(int(c["xp"]), int(dados()["nivel"]))
	for u in b.participants:
		Game.bond_activity(str(u), "revanche:" + id)
	for f in dados()["provas"]:
		if (dados()["provas"][f] as Array).all(func(g): return vencido(g)):
			Game.set_flag(f)
	if not Game.has_flag("rev_todos_ok") and ecos().keys().all(func(g): return vencido(g)):
		Game.set_flag("rev_todos_ok")
		Game.give_loot(dados()["todas"])
	w.boss_finished(b)
	Audio.play("boss_die")
	w.shake(4.0, 1.0)
	w.say("Prova vencida! O eco volta ao Salão com você.")
	_voltar_depois(w, _corrida)
	return true

# =============================================================== SAÍDA
static func _voltar_depois(w: Node, corrida: int) -> void:
	await w.get_tree().create_timer(2.6, false).timeout
	while is_instance_valid(w) and corrida == _corrida and (w.ui.is_modal() or w.ui.has_screen()):
		await w.get_tree().process_frame
	if is_instance_valid(w) and corrida == _corrida:
		sair(w)

## Encerra a prova e volta ao pedestal (vitória, portal da antessala ou "Desistir da prova" no menu de pausa).
static func sair(w: Node) -> void:
	if not on() or w.transition_busy or w.player.state == Player.S.DEAD:
		return
	var ganhou := venceu
	w.frozen = true                      # nada fere o herói enquanto a tela escurece
	Game.heal_team()
	w.ui.boss_bar(null)
	await w.travel(str(dados()["salao"]), "rev_" + _ultimo)
	if is_instance_valid(w):
		w.frozen = false
		if not ganhou:
			w.say("Você deixou a prova e voltou ao Salão.")

static func desistir(w: Node) -> void:
	w.ui._confirm("Desistir da prova?", "Você volta ao Salão da Harmonia, sem recompensa e sem perder fragmentos nem progresso.", func():
		w.ui.close_all()
		sair(w))

## Posição gravada nos saves feitos durante a prova: em frente ao pedestal, no Salão.
static func retorno() -> Dictionary:
	var mapa := str(dados()["salao"])
	var s: Array = Data.maps[mapa]["spawns"]["rev_" + _ultimo]
	return {"map": mapa, "spawn": "rev_" + _ultimo, "pos": [float(s[0]) * 16.0 + 8.0, float(s[1]) * 16.0 + 8.0]}

## Queda do herói na prova (gancho de World.on_player_died, com a tela já escura): sem perda de fragmentos.
static func derrota(w: Node) -> void:
	var ganhou := venceu
	Game.heal_team()
	w.frozen = false
	Game.save_block = 0
	w.ui.boss_bar(null)
	w.load_map(str(dados()["salao"]), "rev_" + _ultimo)
	w.player.reset_resources()
	w.player.state = Player.S.FREE
	await w.ui.fade(0.0, 0.5)
	w._death_pending = false
	w.say("Você caiu junto com o eco, mas a prova está vencida." if ganhou else "O eco venceu desta vez. Você não perdeu fragmentos: tente de novo quando quiser.")
	w.autosave()
