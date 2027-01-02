class_name NightWatch
extends Node
## A noite e a luz segura. Fora da luz, um monstro é só um vulto: o golpe do Sakray atravessa e o dele acerta. Dentro da luz de uma lanterna ele fica preso no papel: anda devagar e o golpe conta.
## Aqui moram as lanternas da fase, a defesa de um lugar até o amanhecer e o rastro que só aparece na luz. Os números estão em data/diversao.json, "noite".

signal passou(e: InkEnemy)                     # um golpe atravessou um vulto
signal onda(n: int)
var v: Dictionary = Game.ajuste.noite
var ativa: bool:                               # já é noite: a regra da luz vale
	get: return m.mundo != null and m.mundo.hora > 0.5 and m.mundo.festa == null      # na festa há lanterna em todo canto
var defendendo := false
var postes: Array = []                         # as lanternas desta defesa, da esquerda para a direita
var t := 0.0                                   # quanto da noite já passou nesta defesa
var seg := 1.0                                 # quanto ela dura
var furos := 0
var procurando := false                        # segue um rastro: a luz tem de ir com ele
var sem_luz := 0                               # quantas ondas recomeçaram porque tudo se apagou
var escuro := 0.0                              # segundos sem nenhuma lanterna acesa
var _valeu := false                            # alguma já acendeu: daí em diante, ficar sem luz perde a onda
var _ajudas: Array = []
var _avisou := 0.0
var _grilo := 3.0

var m: MissionManager:
	get: return get_parent()

func lampadas() -> Dictionary: return m.mundo.lampadas if m.mundo else {}
func lamp(id: String) -> Node3D: return lampadas().get(id)
func acesa(l: Node3D) -> bool: return l != null and l.estado == "acesa"

func poe(id: String, estado: String) -> void: var l := lamp(id); if l: l.de_azul = estado == "azul"; l.ja("acesa" if estado == "azul" else estado)

func anoitece(k: float, s := 0.0) -> void: m.mundo.noite(k, s); if k > 0.5: m.mundo.lua(1.0)

## O começo de uma missão: a hora do dia e como está cada lanterna.
func prepara(k: float, como: Dictionary) -> void:
	defendendo = false; anoitece(k); if m.capitulo < 2: return
	Game.molhado = 0.0; for id: String in lampadas(): poe(id, como.get(id, "apagada"))

func _process(dt: float) -> void:
	if not ativa or get_tree().paused: return
	if m.mundo.breu: return                                                             # no Abismo não há grilo
	_grilo -= dt; if _grilo <= 0.0: _grilo = randf_range(2.5, 6.5); if not m.em_luta and m.sala == null: Sound.toca("grilo", randf_range(-12.0, -4.0), randf_range(0.92, 1.08))

# ---------------------------------------------------------------- a regra da luz na luta
func na_luz(p: Vector3) -> bool: return not ativa or m.mundo.breu != null or not m.no_escuro() or m.mundo.luz_em(p) > 0.5

## O golpe atravessa? Orbe devolvido e Portal das Luzes acertam em qualquer lugar: eles são luz.
func atravessa(e: InkEnemy, golpe: String) -> bool: return ativa and e.hostil and golpe not in ["devolvido", "especial", "lanterna", "arco"] and not na_luz(e.centro())

func fura(e: InkEnemy, onde: Vector3, dir: Vector3, sozinho: bool) -> void:
	furos += 1; passou.emit(e); var fx := Game.combate.fx; fx.respingo(onde, dir + Vector3(0, 0.2, 0), 3.0, 7, InkFx.SOMBRA, 0.09, 0.5); if sozinho: return
	Sound.toca("vulto", -5.0, randf_range(0.9, 1.15)); if m._t - _avisou > 2.4: _avisou = m._t; Game.hud.palavras.diz(v.passou, onde + Vector3(0, 0.7, 0.2), Color("a99be0"), 40)

# ---------------------------------------------------------------- pintar uma lanterna
## A que está ao alcance e pede alguma coisa dele.
func ao_alcance(p: Vector3) -> Node3D:
	if not ativa and m.mundo and m.mundo.gelo == null: return null                                     # no reino do gelo, fogueira se acende a qualquer hora
	for l: Node3D in lampadas().values(): if l.perto(p) and (l.estado != "acesa" or defendendo and l in postes and not l.de_azul and float(l.carga) < float(v.reaviva)): return l
	return null
func convite(l: Node3D) -> String: return "Acender" if l.estado == "apagada" else "Reavivar" if l.estado == "acesa" else "Refazer" if Game.molhado > 0.0 else ""
func o_que_falta(l: Node3D) -> String: return "" if l.estado != "quebrada" or Game.molhado > 0.0 else v.seca if "azul" in Game.dados.tinteiros else v.quebrada
## Segurar o livro perto de uma coisa quebrada molha o pincel em vez de fechar feridas.
func quer_azul(p: Vector3) -> bool: var l := ao_alcance(p); return l != null and l.estado == "quebrada" and Game.molhado <= 0.0 and "azul" in Game.dados.tinteiros

func pinta(l: Node3D) -> void:
	if convite(l) == "": return
	var luta := m.em_luta; m._pintando = true; Game.hud.oferece(""); Game.hud.falta(""); m.entra_cena(); Game.hud.cala(); m.rito.sozinho = Game.auto; if luta: m._para_tudo(true)
	m.abre_vista(l.global_position)                                                       # ninguém entre ele e o traço
	if l.estado == "quebrada": Game.molhado = 0.0; await l.refaz(m.rito)
	else: if l.estado == "acesa": l.estado = "apagada"                                      # reavivar é acender de novo
	if l.estado == "apagada": await l.acende(m.rito)
	m.fecha_vista(); if luta: m._para_tudo(false)
	await m.sai_cena(0.45 if luta else 0.8); Game.jogador.inv = maxf(Game.jogador.inv, 0.7); m._pintando = false

## O passo "lampada": {id ou ids, que: "acende" | "refaz" | "apaga" | "quebra"}. Acender e refazer são do jogador; o resto acontece sozinho.
func lampada(p: Dictionary) -> void:
	var ids: Array = p.get("ids", [p.get("id", "")])
	if p.que in ["apaga", "quebra"]:
		for id: String in ids: lamp(id).call(p.que); await m.espera(p.get("entre", 0.18))
		return
	for id: String in ids: if lamp(id) and not acesa(lamp(id)): await _espera_por(lamp(id), p)
	m.alvo_x = INF

## Só anda quando ele pintar esta lanterna.
func _espera_por(l: Node3D, p: Dictionary) -> void:
	var j := Game.jogador; m.alvo_x = l.global_position.x; if p.has("voz"): Game.hud.voz.ja(p.voz[0], p.voz[1])
	var disse := false
	while is_inside_tree() and not acesa(l):                                              # o convite aparece de perto e é ele quem aceita
		if l.estado == "quebrada" and not disse and quer_azul(j.global_position): disse = true; Game.hud.dica("tinteiro", v.dica_toque if Game.toque else v.dica)
		await get_tree().physics_frame
	while m._pintando and is_inside_tree(): await get_tree().process_frame

# ---------------------------------------------------------------- defender um lugar
## {arena, dist, postes, seg, ondas: [{em, quem: [[tipo, x, z]], voz}], ajudas, avisos, dura, objetivo, amanhece}.
## O relógio corre até o amanhecer. Sem monstro em cena, a noite dispara até a próxima onda: quem luta bem não espera.
func defesa(p: Dictionary) -> void:
	var a := Vector2(p.arena[0], p.arena[1]); var j := Game.jogador; var ondas: Array = p.ondas; var i := 0; var ditos := {}; Game.folga = 0.0; seg = p.seg; t = 0.0; furos = 0; escuro = 0.0; defendendo = true
	postes = (p.postes as Array).map(lamp); _valeu = postes.any(acesa); _ajudas = (p.get("ajudas", []) as Array).map(func(q: Dictionary) -> Dictionary: return {"quem": q.quem, "que": q.que, "t": 3.0, "disse": false})
	if p.has("objetivo"): Game.hud.objetivo(p.objetivo)
	Game.hud.vigia.abre(p.get("amanhece", false)); var ponto := _ponto(0)
	while is_inside_tree():
		m._arena(a, p.get("dist", 12.8)); Sound.musica(p.get("musica", "noite_luta"), 0.8); var perdeu := ""
		while is_inside_tree() and perdeu == "":
			await get_tree().process_frame; if not is_inside_tree(): await m.nunca
			if m._pintando or get_tree().paused: continue
			var dt := get_process_delta_time(); var vivos := Game.combate.vivos(); var vazio := vivos == 0 and (i > 0 or t >= float(ondas[0].em)); var alvo: float = float(ondas[i].em) if i < ondas.size() else seg
			t = minf(t + dt * (float(v.dispara) if vazio and alvo - t > 1.4 else 1.0), alvo if vazio else seg); _gasta(dt, p.get("dura", v.dura)); _ajuda(dt)
			if i < ondas.size() and t >= float(ondas[i].em) and (vivos <= int(ondas[i].get("sobra", 2))):
				ponto = _ponto(i); _solta(ondas[i], a); i += 1; onda.emit(i)
			for q: Dictionary in p.get("avisos", []): if not ditos.has(q.texto) and _na_hora(q, i): ditos[q.texto] = true; Game.hud.voz.ja(q.quem, q.texto)
			if postes.any(acesa): _valeu = true; escuro = 0.0
			elif _valeu:
				if escuro == 0.0: Game.ensina("sem_luz"); Sound.toca("coracao")
				escuro += dt; if escuro > float(v.folga): perdeu = "luz"
			if j.estado == PlayerController.VENCIDO: perdeu = "vida"
			if i >= ondas.size() and (Game.combate.vivos() == 0 or t >= seg): break
		if perdeu == "": break
		var fim: Dictionary = ondas[maxi(i - 1, 0)]; await m._caiu(a, p, "olho" if perdeu == "luz" else fim.quem[-1][0], clampf(t / seg, 0.0, 1.0), Vector2i(maxi(i - 1, 0), ondas.size()))
		i = ponto.i; t = ponto.t; escuro = 0.0; for k in postes.size(): poe(postes[k].id, ponto.como[k])
		if not postes.any(acesa) and _valeu and ponto.i > 0: postes[0].ja("acesa")
		if perdeu == "luz": sem_luz += 1; Game.hud.voz.ja("tinta", v.perdeu)
	Game.dados.marcas.erase(m._chave_da_luta()); if j.estado == PlayerController.VENCIDO: j.levanta()
	while m._pintando and is_inside_tree(): await get_tree().process_frame
	t = seg; for e: InkEnemy in Game.combate.inimigos.duplicate(): if e.vivo(): e.call("_desfaz"); e.queue_free(); Game.combate.inimigos.erase(e)      # a luz do dia desfaz quem sobrou
	Game.combate.limpa_orbes(); if p.get("amanhece", false): anoitece(0.0, 7.0); Sound.toca("galo", -4.0)
	defendendo = false; Game.hud.vigia.fecha(); m._fim_arena(p); await m.espera(0.6)

## O que volta quando a onda recomeça.
func _ponto(i: int) -> Dictionary: return {"i": i, "t": t, "como": postes.map(func(l: Node3D) -> String: return "azul" if l.estado == "acesa" and l.de_azul else l.estado)}

func _solta(o: Dictionary, a: Vector2) -> void:
	var atraso := 0.0; if o.has("voz"): Game.hud.voz.ja(o.voz[0], o.voz[1])
	for q: Array in o.quem: var x: float = clampf(float(q[1]), a.x + 0.6, a.y - 0.6); Game.combate.cria(q[0], Vector3(x, Game.nivel.altura(x), q[2]), {"arena": a, "nasce_t": atraso}); atraso += 0.35

func _na_hora(q: Dictionary, i: int) -> bool:
	if q.has("apagada") and acesa(lamp(q.apagada)): return false
	return (not q.has("seg") or t >= float(q.seg)) and (not q.has("furos") or furos >= int(q.furos)) and (not q.has("onda") or i >= int(q.onda)) and (not q.has("acesa") or acesa(lamp(q.acesa)))

## O tempo gasta a luz, menos a das que foram refeitas com o Azul. Quem sopra é o Olho (eye_enemy.gd).
func _gasta(dt: float, dura: float) -> void: for l: Node3D in postes: if acesa(l) and not l.de_azul: l.carga = maxf(float(l.carga) - dt / dura, 0.0); if l.carga <= 0.0: l.apaga()

## Qual lanterna este Olho vai apagar: a acesa mais perto que nenhum outro esteja soprando.
func para_soprar(e: InkEnemy) -> Node3D:
	if not ativa or not m.em_luta: return null
	var outros: Array = Game.combate.inimigos.map(func(o: InkEnemy) -> Variant: return o.get("lampada") if o != e and o.vivo() else null); var melhor: Node3D = null
	var j := Game.jogador; var quais: Array = postes if defendendo else lampadas().values().filter(func(l: Node3D) -> bool: return l.position.x > j.limite.x and l.position.x < j.limite.y)
	for l: Node3D in quais: if acesa(l) and l not in outros and (melhor == null or absf(l.global_position.x - e.global_position.x) < absf(melhor.global_position.x - e.global_position.x)): melhor = l
	return melhor
func soprada(l: Node3D) -> bool: return Game.combate.inimigos.any(func(o: InkEnemy) -> bool: return o.vivo() and o.estado == "sopra" and o.get("lampada") == l)

## Cada pessoa ajuda do seu jeito: quem "segura" empurra o que chega perto, quem dá "gotas" joga tinta, quem conta "estrela" acende um pedaço do chão embaixo de um monstro.
func _ajuda(dt: float) -> void:
	var c := Game.combate; var fx := c.fx
	for q: Dictionary in _ajudas:
		q.t -= dt; var g: Villager = m.gente.get(q.quem); if q.t > 0.0 or g == null: continue
		match q.que:
			"segura":
				for e: InkEnemy in c.inimigos.duplicate():
					if not e.vivo() or e.estado == "nasce" or absf(e.global_position.x - g.global_position.x) > float(v.segura_a): continue
					var dir := Vector3(signf(e.global_position.x - g.global_position.x), 0, 0.15); var o := e.centro(); e.recebe(float(v.segura_dano), dir, 10.0); fx.clarao(o + Vector3(0, 0, 0.4), 2.2, 0.25, 1.1, 1.3); fx.onda(g.global_position, 2.2); Sound.toca("bloqueio"); Game.cam.treme(0.25); g.feliz(0.8); q.t = float(v.segura_seg)
					if not q.disse: q.disse = true; Game.hud.palavras.diz(v.segura, g.cabeca() + Vector3(0, 0.5, 0.2), Color("ffd873"), 44)
					break
			"gotas": if c.gotas: c.gotas.solta(g.centro(), 4, false, Vector3(signf(Game.jogador.global_position.x - g.global_position.x) * 1.6, 0.6, 0.6)); g.feliz(1.0); q.t = float(v.gotas_seg)
			"estrela":
				var l: Array = c.inimigos.filter(func(e: InkEnemy) -> bool: return e.vivo() and e.estado != "nasce" and not na_luz(e.centro())); if l.is_empty(): continue
				var alvo: Vector3 = (l.pick_random() as InkEnemy).global_position; StarLight.new(alvo, m.mundo); g.feliz(1.0); q.t = float(v.estrela_seg)

# ---------------------------------------------------------------- rastro que só aparece na luz
## {pontos: [[x, z]], falas: {"2": [quem, texto]}, raio}. Cada marca acende quando a luz dele chega nela; a última termina o passo.
func rastro(p: Dictionary) -> void:
	var j := Game.jogador; var marcas: Array = []; var n := 0; var sem := 0.0; var calma := 0.0; var n0 := Game.nivel; var ox := m.sala.origem.x if m.sala else 0.0; var pts: Array = (p.pontos as Array).map(func(q: Array) -> Array: return [float(q[0]) + ox, q[1]])
	for i in pts.size():
		var x: float = pts[i][0]; var ant: Array = pts[maxi(i - 1, 0)]; var q := StoryScene.quadro(UiKit.painel(p.get("pintura", "pegada")), Vector2(0.62, 0.62), 1.0); n0.add_child(q); q.position = Vector3(x, n0.altura(x) + 0.04, pts[i][1]); q.rotation = Vector3(-PI / 2, 0.0, (-PI / 2 if x >= float(ant[0]) and i > 0 or i == 0 and float(pts[1][0]) > x else PI / 2)); (q.material_override as StandardMaterial3D).albedo_color = Color(p.get("cor", "ffffff"), 0.0); marcas.append({"no": q, "a": 0.0})
	procurando = true
	while is_inside_tree() and n < pts.size():
		m.alvo_x = pts[n][0]; var dt := get_physics_process_delta_time(); await get_tree().physics_frame
		for k: Dictionary in marcas: var acha: float = 1.0 if marcas.find(k) < n else 0.75 * m.mundo.luz_em(k.no.global_position + Vector3(0, 0.3, 0)); k.a = move_toward(k.a, acha, dt * 2.6); (k.no.material_override as StandardMaterial3D).albedo_color.a = k.a
		var o: Vector3 = marcas[n].no.global_position; var clara: bool = m.mundo.luz_em(o + Vector3(0, 0.3, 0)) > 0.4; sem = 0.0 if clara else sem + dt; calma -= dt
		if sem > 5.0 and Game.tem("lanterna") and Game.invocacoes.ativa("lanterna") == null: sem = -14.0; Game.hud.dica("pagina", v.chame, "lanterna")
		if calma > 0.0 or not clara or absf(o.x - j.global_position.x) > float(p.get("raio", 1.6)): continue
		n += 1; calma = p.get("calma", 0.0); Sound.toca("nota", -4.0, PaintGap.ESCALA[n % 7]); Game.combate.fx.clarao(o + Vector3(0, 0.2, 0.2), 1.2, 0.3, 0.9, 1.1); Game.combate.fx.respingo(o, Vector3.UP, 2.2, 8, InkFx.BRANCO, 0.05, 0.7)
		var f: Array = p.get("falas", {}).get(str(n), []); if not f.is_empty(): Game.hud.voz.fala(f[0], f[1])
	procurando = false; m.alvo_x = INF; get_tree().create_timer(6.0, false).timeout.connect(func() -> void: for k: Dictionary in marcas: if is_instance_valid(k.no): k.no.queue_free())
