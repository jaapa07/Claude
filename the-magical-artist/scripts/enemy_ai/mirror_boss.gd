class_name MirrorBoss
extends BigBoss
## O Reflexo (capítulo 25): um cavaleiro de gelo que só existe do outro lado do espelho. Na sala não se vê nada dele, só a geada que o pé deixa no chão.
## Bate-se no ar, onde o reflexo está. Cansado, ele se ajoelha atrás do vidro, e um traço feito ao contrário o puxa para a sala: aí ele aparece, e todo mundo bate junto.
## Fase 1: parede e chão mostram onde ele está. Fase 2: a parede embaça e só o chão responde. Fase 3: a parede mostra três, e o chão mostra um.
## Enquanto está do outro lado as páginas e os amigos mal o alcançam (LONGE). Também serve de ator: MirrorBoss.ator(...).

const LONGE := 0.22                            # quanto passa do golpe de uma página pelo espelho
const AQUI := 1.35                             # o que ele leva a mais na sala
const FICA := 7.5                              # segundos puxado para a sala
const GELO := [Color("eaf7ff"), Color("9fd4f4"), Color("5aa8e6")]
const PASSOS := 0.34
signal veio                                    # foi puxado para a sala
var ator := false
var la := true                                 # do outro lado
var puxado := 0
var _fica := 0.0
var _passo := 0.0
var _convida := false
var _puxando := false
var _px := 0.0
var _vista := 0                                # a fase que os espelhos mostram agora

static func espelho() -> Mirror: return Game.nivel.espelho if Game.nivel else null
static func ator_em(pai: Node, p: Vector3, l := -1.0) -> MirrorBoss:
	var e := MirrorBoss.new(); e.tipo = "reflexo"; e.ator = true; e.hostil = false; e.segura = true; pai.add_child(e); e.global_position = p; e.lado = l; e.estado = "cena"; e._some = 0.0; e.param("some", 0.0); e.toca("parado", 0.0); e._vira_ja(); return e

func _ready() -> void:
	miragem = true; super(); _adorna(); var q := espelho(); if q == null: return
	if ator: q.reflete(self, "so_la"); return
	q.poe_modo(self, "so_la"); q.ecos = []; q.embaca(global_position.x if global_position.x != 0.0 else (arena.x + arena.y) * 0.5, 0.0, 0.1)
func cores(_c: Dictionary) -> void: super(HOSTIL)
func tinta() -> Array: return GELO

## Enquanto o modelo dele não chega da Arte: o corpo do Sincelo, com elmo de chifres, ombreiras e a casca inteira.
func _adorna() -> void:
	if ResourceLoader.exists("res://assets/creatures/reflexo.glb") or skel == null: return
	for m in InkMaterials.malhas(modelo): if m.name == "casca": m.material_override = load("res://scripts/enemy_ai/icicle_enemy.gd").gelo()
	var at := BoneAttachment3D.new(); skel.add_child(at); at.bone_name = "head"; var el := WorldKit.peca("ep_visor"); el.set_surface_override_material(0, WorldKit.nevado("ep_visor")); el.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; at.add_child(el); el.scale = Vector3.ONE * 0.92; el.position = Vector3(0, 0.02, 0.02); el.name = "elmo"

## No espelho tudo se inverte: para que a cara dele fique virada para nós lá, aqui ele fica de costas.
func _yaw(l: float) -> float: var a := deg_to_rad(float(d.get("yaw", 58.0))); return (PI - a if la else a) * l
func _vira_ja() -> void: yaw = _yaw(lado); rotation.y = yaw
const COTA := 0.27                             # quanto da vida ele pode perder a cada puxada: as três partes da luta sempre aparecem
var _cota := 0.0
const CANSA := 15.0                            # segundos de pé, apanhando, até ele se ajoelhar: puxar é a graça da luta, e não pode depender de sorte
var _de_pe := 0.0
var _sem := 0.0                                # segundos sem levar um golpe do outro lado
func vira_para(p: Vector3, dt: float, rap := 8.0) -> void:
	var q := p - global_position; if absf(q.x) > 0.3: lado = signf(q.x)
	yaw = lerp_angle(yaw, _yaw(lado), 1.0 - exp(-dt * rap)); rotation.y = yaw

func _entra(e: String) -> void:
	super(e)
	match e:
		"nasce": param("some", 0.0); _some = 0.0
		"golpe": if la: Sound.toca("racha_mascara", -12.0, 1.8)
		"tonto":
			if la: _px = clampf(espelho().vao(global_position.x), arena.x + 1.5, arena.y - 1.5) if espelho() else global_position.x; _fala_tonto()
		"volta": toca("parado", 0.2); alvejavel = false; vel = Vector3.ZERO; Sound.toca("seca", -2.0, 1.5)
func _fala_tonto() -> void:
	if puxado == 0: Game.hud.voz.ja("tinta", "Ele cansou! Encoste no vidro e puxe-o para cá!")

func exposto() -> bool: return estado == "tonto" or super()

func _ia(dt: float) -> void:
	var antes := fase; _pisa(dt)
	if estado == "volta":
		vel = Vector3.ZERO; global_position.z = move_toward(global_position.z, -2.4, dt * 3.0)
		if t > 0.55 and not la: _vai_para_la()
		if t > 1.0: muda("espera")
		return
	if not la and estado == "tonto":
		_fica -= dt; vel = vel.move_toward(Vector3.ZERO, dt * 9.0); _peso = 0.0; if _fica <= 0.0: _firme_t = 5.0; muda("volta")
		return
	if la and estado == "tonto": global_position.x = move_toward(global_position.x, _px, dt * 2.6); _tonto_seg = maxf(_tonto_seg, 6.5)
	super(dt); if fase != antes: _mostra(fase)
	_sem += dt; if la and _sem > 12.0 and not Game.hud.voz.ocupada() and estado != "tonto": _sem = -8.0; Game.hud.voz.ja("tinta", "O seu reflexo e o dele, lado a lado! Aí bata, mesmo sem ver nada!")      # faz tempo que ninguém o acerta
	_de_pe = 0.0 if estado == "tonto" else _de_pe + dt; if la and _de_pe > CANSA and _peso > 0.0 and estado in ["espera", "anda"]: _cai(6.5)

## O pé dele deixa geada na sala: a dica de quem ainda não achou o reflexo.
func _pisa(dt: float) -> void:
	if not la or not vivo(): return
	_passo -= dt; if _passo > 0.0: return
	_passo = PASSOS if vel.length() > 0.4 else 0.9; var p := Vector3(global_position.x + randf_range(-0.12, 0.12), chao() + 0.05, clampf(global_position.z + 0.5, -0.4, 0.6)); Game.combate.fx.onda(p, 0.55, Color("dff3ff"), 0.55, 0.10); Game.combate.fx.respingo(p, Vector3.UP, 0.9, 3, GELO, 0.06, 0.5)

## O que os espelhos mostram em cada fase.
func _mostra(f: int) -> void:
	var q := espelho(); if q == null or f == _vista: return
	_vista = f; Sound.toca("racha_mascara", 0.0, 0.8); Game.cam.treme(0.5)
	match f:
		1: q.embaca(global_position.x, 0.72, 1.6); _inclina(9.5, 2.0); Game.hud.voz.ja("sigrid", "Ele embaçou a parede! Olhe para baixo, {heroi}!")
		2: q.embaca(global_position.x, 0.0, 1.2); q.ecos = [-5.2, 5.2]; Game.hud.voz.ja("freya", "São três na parede! Mas no chão só tem um!")
## A câmera desce o olhar: mais chão na tela.
func _inclina(graus: float, alto_: float) -> void: var z: Dictionary = Game.nivel.dados.zonas[Game.nivel.zona_em(global_position.x)]; z.cam = [z.cam[0], graus, alto_]

func _vai_para_la() -> void:
	la = true; miragem = true; vida = vida; _vira_ja(); if espelho(): espelho().poe_modo(self, "so_la")
	var c := centro(); Game.combate.fx.clarao(c, 3.0, 0.3, 1.2, 1.3); for k in 4: Game.combate.fx.respingo(c + Vector3(0, -0.8 + 0.5 * k, 0), Vector3(0, 0.4, -1), 3.4, 9, GELO, 0.14, 0.7)

func recebe(dano: float, dir: Vector3, forca: float) -> void:
	var de_longe := com_que in SummonManager.IA or com_que in ["pagina_solta", "corte_amigo", "palma", "som"]
	if la and de_longe: dano *= LONGE
	elif not la:
		dano = minf(dano * AQUI, maxf(_cota, 1.0)); _cota -= dano
		if _cota <= 0.0: _fica = minf(_fica, 0.5)                     # já levou o que tinha de levar: ele volta para o vidro
	if la: var p := centro(); p.z = 0.4; Game.combate.fx.respingo(p, dir + Vector3(0, 0.4, 0.3), 3.4, 8, GELO, 0.10, 0.5)
	super(dano, dir, forca)
func _apanhou(q: float) -> void:
	_sem = minf(_sem, 0.0); if la: super(q)

func _vencido() -> void:
	var q := espelho(); if q: q.ecos = []; q.embaca(global_position.x, 0.0, 0.8)
	_solta_convite(); super()
func _exit_tree() -> void:
	_solta_convite(); var q := espelho(); if q: q.ecos = []; q.larga(self)
func _solta_convite() -> void: if _convida: _convida = false; if Game.missoes: Game.missoes.convite_extra = ""

# ---------------------------------------------------------------- puxar
func _process(dt: float) -> void:
	if ator: t += dt; global_position += vel * dt; global_position.y = chao(); param("pivo", global_position); rotation.y = yaw; return
	super(dt); var m := Game.missoes; if m == null: return
	var pode := la and estado == "tonto" and t > 0.35 and vivo() and not _puxando and not m._pintando and not m.em_cena() and Game.jogador.livre() and absf(Game.jogador.global_position.x - global_position.x) < 3.6
	if not pode: _solta_convite(); return
	if m.convite_extra != "" and not _convida: return
	_convida = true; m.convite_extra = "Puxar"; if Input.is_action_just_pressed("usar"): _solta_convite(); puxa()

## Um traço ao contrário, no vidro: o que a mão faz para um lado, a tinta faz para o outro. Ele atravessa.
func puxa() -> void:
	var m := Game.missoes; var fora: Array = [Game.invocacoes] + m.gente.values().filter(func(v: Villager) -> bool: return v.visible and absf(v.global_position.x - _px) < 4.5)
	var j := Game.jogador; _puxando = true; m._pintando = true; Game.hud.oferece(""); m.entra_cena(); Game.hud.cala(); m._para_tudo(true); process_mode = Node.PROCESS_MODE_DISABLED
	for n: Node3D in fora: n.visible = false                          # ninguém entre ele e o vidro
	if espelho(): espelho().embaca(_px, 0.0, 0.5)
	var x := _px; global_position.x = x; var s := 1.0 if j.global_position.x < x else -1.0; await MirrorStroke.risca(self, x, s, MirrorStroke.GANCHO)
	for n: Variant in fora: if is_instance_valid(n): n.visible = true
	if fase == 1 and espelho(): espelho().embaca(x, 0.72, 1.4)
	m._para_tudo(false); process_mode = Node.PROCESS_MODE_INHERIT; _sai_do_vidro(s); m.rito.guarda(); await m.sai_cena(0.5); m._pintando = false; _puxando = false

func _sai_do_vidro(s: float) -> void:
	puxado += 1; _cota = vida_max * COTA; if Game.auto: print("  puxou o cavaleiro: %d" % puxado)
	la = false; miragem = false; lado = -s; global_position = Vector3(global_position.x, chao(), -1.0); _vira_ja(); if espelho(): espelho().poe_modo(self, "igual")
	_fica = FICA - 0.8 * fase; muda("tonto"); alvejavel = true; var c := centro(); Sound.toca("racha_mascara", 2.0, 0.8); Sound.toca("completo"); Game.cam.treme(0.9); Game.combate.fx.clarao(c, 4.6, 0.4, 1.2, 1.5); Game.combate.fx.onda(Vector3(c.x, chao() + 0.05, 0.2), 2.8, Color("bfe6ff"), 0.6, 0.18)
	for k in 6: Game.combate.fx.respingo(Vector3(c.x + randf_range(-1, 1), chao() + 0.4 * k, -3.6), Vector3(randf_range(-0.6, 0.6), 0.5, 1.4), 5.4, 10, GELO, 0.17, 0.9)
	if puxado == 1: Game.hud.voz.ja("dylan", "Ele veio! Ele está aqui! Todo mundo nele!")
	veio.emit()
