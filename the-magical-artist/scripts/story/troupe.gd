class_name Troupe
extends Node
## Quem a história conduz fora das lutas: o lobo e as sombras de gente. Os passos "lobo", "vulto" e "vultos" chegam aqui.
## O corpo de cada um é de WolfActor e ShadePerson (docs/capitulos/03_bichos.md); aqui fica só a marcação de cena.

var lobo: WolfActor
var vultos := {}                               # id -> ShadePerson
var m: MissionManager:
	get: return get_parent()

func _x(x: float) -> float: return x + (m.sala.origem.x if m.sala else 0.0)
func ponto(x: float, z := 0.0) -> Vector3: return Vector3(_x(x), Game.nivel.altura(_x(x)), z)

func limpa() -> void:
	if is_instance_valid(lobo): lobo.queue_free()
	lobo = null; for k: String in vultos: if is_instance_valid(vultos[k]): (vultos[k] as Node).queue_free()
	vultos.clear()

## {"lobo": [x, z, lado, perna, descanso], "vultos": [[id, idade, pose, x, z, lado, y]]}: como a missão começa.
func prepara(ini: Dictionary) -> void:
	limpa(); if ini.has("lobo"): var l: Array = ini.lobo; poe_lobo(l[0], l[1], l[2], l[3] if l.size() > 3 else 0.0, l[4] if l.size() > 4 else "parado")
	poe_vultos(ini.get("vultos", []))

func poe_lobo(x: float, z: float, l: float, perna := 0.0, descansa := "parado") -> WolfActor:
	if is_instance_valid(lobo) and lobo.get_parent() != Game.nivel: lobo.queue_free(); lobo = null
	if not is_instance_valid(lobo): lobo = WolfActor.new(); Game.nivel.add_child(lobo)
	lobo.poe(ponto(x, z), l); lobo.perna(perna); lobo.descanso = descansa; lobo.corpo.toca(descansa, 0.0); return lobo

## A sombra com este nome, se ela ainda estiver em cena.
func quem(id: String) -> ShadePerson: return vultos[id] if vultos.has(id) and is_instance_valid(vultos[id]) else null

func poe_vultos(l: Array) -> void:
	var i := vultos.size()
	for q: Array in l:
		if vultos.has(q[0]) and is_instance_valid(vultos[q[0]]): (vultos[q[0]] as Node).queue_free()
		var s := ShadePerson.new(q[1], q[2], i); i += 1; Game.nivel.add_child(s); s.global_position = ponto(q[3], q[4]) + Vector3(0, q[6] if q.size() > 6 else 0.0, 0); s.lado = q[5] if q.size() > 5 else 1.0; s.rotation.y = 1.1 * s.lado; vultos[q[0]] = s

## {que: "poe" | "vai" | "salta" | "gesto" | "olha" | "carrega" | "larga" | "some" | "aparece" | "tira" | "perna", x, z, lado, modo, gesto, seg, espera}
func passo_lobo(p: Dictionary) -> void:
	if p.que == "poe": poe_lobo(p.x, p.get("z", -0.4), p.get("lado", 1.0), p.get("perna", 0.0), p.get("fica", "parado")); return
	if not is_instance_valid(lobo): return
	var c: Callable
	match p.que:
		"vai": c = lobo.vai_para.bind(ponto(p.x, p.get("z", lobo.global_position.z)), p.get("modo", "anda"))
		"salta": c = lobo.salta.bind(ponto(p.x, p.get("z", lobo.global_position.z)), p.get("alto", 1.6), p.get("seg", 0.7))
		"gesto": c = lobo.gesto.bind(p.gesto, p.get("seg", 0.0))
		"olha": lobo.olha(Game.jogador if p.get("ele", true) else null); return
		"carrega": lobo.carrega(true); return
		"larga": lobo.carrega(false); return
		"perna": lobo.perna(p.k); return
		"some": c = lobo.some.bind(p.get("seg", 0.7))
		"aparece": c = lobo.aparece.bind(p.get("seg", 0.7))
		"tira": lobo.queue_free(); lobo = null; return
	if p.get("espera", true): await c.call()
	else: c.call()

## {id ou ids, que: "vai" | "pose" | "some" | "sorri", x, z, pose, vel, espera}
func passo_vulto(p: Dictionary) -> void:
	var ult: ShadePerson = null; var i := 0
	for k: String in p.get("ids", [p.get("id", "")]):
		var s := quem(k); if s == null: continue
		match p.que:
			"vai": s.vai_para(ponto(float(p.x) - 1.1 * i, float(p.get("z", s.global_position.z)) + 0.45 * (i % 3)), p.get("vel", 0.9)); ult = s if ult == null else ult
			"pose": s.pose(p.pose)
			"some": s.some()
			"sorri": s.sorri(true)
		i += 1
	if p.get("espera", false): while is_instance_valid(ult) and ult._anda and is_inside_tree(): await get_tree().process_frame
