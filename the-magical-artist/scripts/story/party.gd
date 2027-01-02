class_name Party
extends Node
## A festa das máscaras: quem está nela, o povo que dança e o tambor. O passo "festa" das missões chega aqui.
## O corpo de cada um é de FestivalBody e FestivalCrowd (docs/capitulos/04_bichos.md); aqui fica só a marcação de cena.

const FORA_DO_TEMPO := 0.17                    # até que parte da batida ainda conta como "no tempo"
const COMPASSO := {"festa": 112.0, "danca": 132.0}      # batidas por minuto das trilhas: o tambor da cena cai junto com elas
var gente := {}                                # nome -> FestivalBody (ou o dono dela)
var povo := {}                                 # nome -> FestivalCrowd
var por_seg := 0.0                             # batidas por segundo que o tambor dá sozinho (0 = calado)
var no_tempo := 0                              # quantos golpes saíram junto com o tambor
var _t := 0.0
var _andam := {}                               # nome -> [destino, velocidade, giro no fim]
var m: MissionManager:
	get: return get_parent()

func quem(id: String) -> Node3D: return gente[id] if gente.has(id) and is_instance_valid(gente[id]) else null

func limpa() -> void:
	for g: Dictionary in [gente, povo]:
		for k: String in g: if is_instance_valid(g[k]): (g[k] as Node).queue_free()
		g.clear()
	_andam.clear(); por_seg = 0.0; _t = 0.0

## "festa" no começo de uma missão: a lista de passos que montam a cena.
func prepara(ini: Dictionary) -> void:
	limpa(); if m.mundo == null or m.mundo.festa == null: return
	var f := m.mundo.festa; f.cor(FestLights.LARANJA, 0.0, Color("ff6a4a")); f.forca(1.0, 0.0); f.sorri(0.0, 0.0); f.danca(1.0, 0.0)
	for p: Dictionary in ini.get("festa", []): passo(p)

## [nome, corpo, máscara, roupa, gesto, x, z, giro, rosto (0 a 3: ver FestivalBody.ganha_rosto; -1: tomado pela tinta)]. O corpo "dono" é quem faz as máscaras (scripts/npc/mask_maker.gd); "pai" é ele depois da luta (scripts/npc/mask_father.gd), e o último número é o alívio (0 ou 1).
func poe(q: Array) -> Node3D:
	if quem(q[0]): gente[q[0]].queue_free()
	var c: Node3D = MaskFather.new(float(q[8])) if q[1] == "pai" else load("res://scripts/npc/mask_maker.gd").new() if q[1] == "dono" and ResourceLoader.exists("res://scripts/npc/mask_maker.gd") else FestivalBody.new("festeiro" if q[1] == "dono" else q[1], 3 if q[1] == "dono" else int(q[2]), int(q[3]), int(q[3]))
	Game.nivel.add_child(c); c.global_position = m.bichos.ponto(q[5], q[6]); c.rotation.y = deg_to_rad(q[7] if q.size() > 7 else 0.0); gente[q[0]] = c
	if c is FestivalBody: c.tinta(1.0 if q.size() > 8 and int(q[8]) == -1 else 0.0); if q.size() > 8 and int(q[8]) >= 0: c.ganha_rosto(int(q[8]))
	c.toca(q[4]); return c

func passo(p: Dictionary) -> void:
	var f: FestLights = m.mundo.festa; var s: float = p.get("seg", 0.6); var c := quem(p.get("id", ""))
	match p.que:
		"poe": for q: Array in p.l: poe(q)
		"tira": for k: String in p.ids: if quem(k): quem(k).queue_free(); gente.erase(k)
		"toca": if c: c.toca(p.gesto)
		"faz":                                                                    # os gestos de quem faz as máscaras
			if not c is MaskMaker: return
			match p.gesto:
				"sentado": c.sentado_ja()
				"troca": if p.get("espera", true): await c.troca(p.cara)
				"troca_ja": c.cara_ja(p.cara)
				"solta": c.recolhe()
				_: if p.get("espera", true): await c.call(p.gesto)
			if p.get("espera", true): return
			if p.gesto == "troca": c.troca(p.cara)
			elif c.has_method(p.gesto): c.call(p.gesto)
		"olha": if c: _gira(c, atan2(Game.jogador.global_position.x - c.global_position.x, Game.jogador.global_position.z - c.global_position.z), 0.4)
		"gira": if c: _gira(c, deg_to_rad(p.giro), s)
		"vai":
			if c == null: return
			c.toca("anda", 0.2, clampf(float(p.get("vel", 1.1)) / 1.1, 0.7, 2.0)); _andam[p.id] = [m.bichos.ponto(p.x, p.get("z", c.global_position.z)), float(p.get("vel", 1.1)), p.get("giro", null), p.get("fica", "parado")]
			if p.get("espera", true): while _andam.has(p.id) and is_inside_tree(): await get_tree().process_frame
		"some": if c: _some(p.id, s); if p.get("espera", false): await m.espera(s)
		"tinta": if c is FestivalBody: c.tinta(p.v)
		"alivia": if c is MaskFather: c.alivia(s)
		"roda":
			_tira_povo(p.id); var r := FestivalCrowd.new().roda(m.bichos.ponto(p.x, p.get("z", 0.0)), int(p.n), p.get("rx", 4.4), p.get("rz", 2.3), p.get("volta", 32.0)); Game.nivel.add_child(r); povo[p.id] = r
		"fila": _tira_povo(p.id); var r := FestivalCrowd.new().fila(p.l, p.get("danca", -1)); Game.nivel.add_child(r); povo[p.id] = r
		"povo_para": for k: String in povo: if is_instance_valid(povo[k]): povo[k].para(s, p.get("vivo", false))
		"povo_danca": for k: String in povo: if is_instance_valid(povo[k]): povo[k].volta_a_dancar(s)
		"povo_some": for k: String in p.get("ids", povo.keys()): if povo.has(k) and is_instance_valid(povo[k]): _leva(povo[k], s); povo.erase(k)
		"cor": f.cor(Color(p.a), s, Color(p.b) if p.has("b") else Color(0, 0, 0, 0))
		"forca": f.forca(p.v, s)
		"sorri": f.sorri(p.v, s); f.danca(1.0 - float(p.v), s)
		"tambor": por_seg = p.v; _t = 0.0
		"bate": _golpe(p.get("v", 1.0))

func _tira_povo(k: String) -> void: if povo.has(k) and is_instance_valid(povo[k]): povo[k].queue_free()
func _leva(c: FestivalCrowd, s: float) -> void: await c.some(s); if is_instance_valid(c): c.queue_free()
func _gira(c: Node3D, y: float, s: float) -> void: c.create_tween().tween_property(c, "rotation:y", c.rotation.y + angle_difference(c.rotation.y, y), maxf(s, 0.01)).set_trans(Tween.TRANS_SINE)
func _some(k: String, s: float) -> void:
	var c := quem(k); gente.erase(k); Game.combate.fx.respingo(c.global_position + Vector3(0, 0.9, 0.2), Vector3.UP, 3.0, 20, InkFx.SOMBRA, 0.10, 0.8)
	if c is FestivalBody: c.create_tween().tween_method(func(v: float) -> void: c.param(&"some", v), 0.0, 1.0, s)
	elif c.has_method("some"): c.some(s)
	var tw := c.create_tween(); tw.tween_interval(s + 0.1); tw.tween_callback(c.queue_free)

func _golpe(v := 1.0) -> void: DrumBeat.bate(v); Sound.toca("tambor", -7.0 + 5.0 * v, 1.0)

func _process(dt: float) -> void:
	for k: String in _andam.keys():
		var c := quem(k); var a: Array = _andam[k]; if c == null: _andam.erase(k); continue
		var d: Vector3 = (a[0] as Vector3) - c.global_position; d.y = 0.0; var anda := minf(float(a[1]) * dt, d.length()); c.global_position += d.normalized() * anda; c.global_position.y = Game.nivel.altura(c.global_position.x)
		if d.length() > 0.08: c.rotation.y = lerp_angle(c.rotation.y, atan2(d.x, d.z), minf(dt * 8.0, 1.0)); continue
		_andam.erase(k); c.toca(a[3]); if a[2] != null: _gira(c, deg_to_rad(a[2]), 0.4)
	if por_seg <= 0.0 or m.sala != null: return
	var antes := _t; _t = _na_musica(dt); if _t < antes - 0.3 / por_seg: _golpe(0.8 if not m.em_luta else 1.0)
	if m.em_luta and Game.jogador.livre() and Input.is_action_just_pressed("atacar"): _confere_tempo()

## Quanto passou desde a última batida, em segundos. Com música que tem compasso conhecido, quem conta é ela.
func _na_musica(dt: float) -> float:
	var v: float = COMPASSO.get(Sound.tocando, 0.0) / 60.0; if v <= 0.0 or Game.pedido("robo"): return fposmod(_t + dt, 1.0 / por_seg)
	var n := maxf(roundf(v / por_seg), 1.0); return fposmod(Sound.agora(), n / v) / (n / v) / por_seg

## Quem bate junto com o tambor ganha um pouco de brilho.
func _confere_tempo() -> void:
	var u := _t * por_seg; if minf(u, 1.0 - u) > FORA_DO_TEMPO: return
	no_tempo += 1; var j := Game.jogador; j.brilho = minf(j.brilho + 2.0, 100.0); Sound.toca("nota", -8.0, PaintGap.ESCALA[no_tempo % 7])
	if no_tempo % 3 == 1: Game.hud.palavras.diz("No tempo!", j.centro() + Vector3(0, 1.3, 0.2), Color("ffc46a"), 42, 0.6)

## Quem fala mexe as mãos. O nome na fala nem sempre é o do corpo em cena: sem um dono certo, é a pessoa da festa mais perto do Sakray.
const CORPO := {"mascareiro": "dono", "pai": "torv", "mulher_livre": "mulher"}
func corpo_de(nome: String) -> Node3D:
	var c := quem(CORPO.get(nome, nome)); if c != null or not nome in ["mascarado", "liberto", "povo"]: return c
	var d := 3.5; var x := Game.jogador.global_position
	for k: String in gente: var g := quem(k); if g is FestivalBody and g.global_position.distance_to(x) < d: d = g.global_position.distance_to(x); c = g
	return c
func fala(nome: String, sim: bool) -> void:
	var c := corpo_de(nome)
	if c is MaskMaker: (c as MaskMaker).fala(sim)
	elif c != null and c.has_method("conversa"): c.call("conversa", sim)
## Um gesto pedido por uma fala: só para quem está de pé e à toa.
func gesto(nome: String, qual: String) -> void:
	var c := corpo_de(nome)
	if c is MaskMaker and (c as MaskMaker)._clip.trim_suffix("_s") in ["parado", "fala", "fala2"] and c.has_method(qual): c.call(qual)
	elif c is MaskFather and String(c.ap.current_animation) in ["parado_gente", "fala_gente"]: c.toca(qual, 0.35)
	elif c is FestivalBody and c.ap.current_animation in ["parado", "fala_a", "fala_b"]: c.toca(qual, 0.25)
