extends StoryScene
## Como o degelo está no começo de uma missão (capítulo 27). Na sequência não muda nada do que já aconteceu; quem começa daqui encontra o mundo certo.
## passo: {cheia: a comporta já encheu, acordou: até que x a gente da rua acordou (ou "tudo"), xicara: "mao" | "mesa" | "", avo: "abraca" | "foi", mar: "solto" se a onda já terminou, treno: x do trenó com o pescador, firmes: nenhuma placa afunda, momentos: monta a gente das cenas antes}
func _cena(p: Dictionary) -> void:
	if p.get("momentos", false): MomentStage.monta()
	var t := Game.nivel.degelo as Thaw; if p.get("mar", "") == "solto": t.mar_solto()
	var Copo := load("res://scripts/story/warm_cup.gd"); t.seca()
	if p.get("cheia", false): t._poe_nivel("comporta", 8.70); t.elevador = true
	var g: Node3D = m.mundo.lacunas.get("ponte_corrida"); if g and not g.feita: g.ja(); g.visible = true
	if p.get("momentos", false) and not t.gente().any(func(q: FrozenPerson) -> bool: return q.has_meta("avo")):          # a avó, no meio da praça
		var a2 := FrozenPerson.new([211.0, -1.9, 24, "festeira", 2, 3, "parado", 0.1, 2, 1.0, 0.0, 0.0, true]); Game.nivel.gelo.add_child(a2); a2._cores[3] = Color("ece9f2"); CityWear.veste(a2, "avo"); a2.position = Vector3(211.0, chao(211.0), -1.9); a2.set_meta("avo", true); Game.nivel.gelo.gente.append(a2); Thaw.acorda(a2, "fala_a", true)
	if p.get("firmes", false): for q: IceFloe in t.placas.values(): if q.tipo == "fina": q.tipo = "firme"; q.afunda = 0.0          # no passeio de depois dá para ir e voltar por qualquer placa
	if p.has("acordou"): for q: FrozenPerson in t.gente(): if p.acordou is String or q.position.x < float(p.acordou): if q.mov != "ajoelhada": Thaw.acorda(q, "", true)
	if p.has("treno"): load("res://scripts/story/pull_sled.gd").poe(float(p.treno), p.get("pescador", "parado"))
	match String(p.get("xicara", "-")):
		"mao": Copo.na_mao(j)
		"mesa": Copo.poe_na_mesa(157.7)
		"": Copo.larga()
	var a: Array = MomentStage.cenas.get("avo27", {}).get("gente", [])
	if a.size() == 2:
		(a[1] as Node3D).set_meta("neto", true); Copo.pinga(m, "avo27")
		if p.get("avo", "abraca") == "foi": for q: Node3D in a: q.visible = false; Game.nivel.gelo.gente.erase(q)
