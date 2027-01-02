class_name InkEnemy
extends Node3D
## Base dos monstros de tinta: vida, empurrão, chão, clarão ao apanhar, nascer e se desfazer.
## Hostil tem borda violeta e veios vermelhos; quando a imagem vira do Sakray, a tinta volta a ser azul.

signal morreu
const HOSTIL := {"cor": Color("7a30ff"), "borda": Color("9440ff"), "veio": Color("ff4a6e"), "plano": Color("3a1068"), "fundo": Color("0d0618")}
const AMIGO := {"cor": Color("2a6cff"), "borda": Color("2154ff"), "veio": Color("6be1ff"), "plano": Color("0d166b"), "fundo": Color("05071d")}

var tipo := ""
var ficha: EnemyData
var vida := 30.0
var vida_max := 30.0
var raio := 0.45
var alto := 1.0
var escala := 1.0
var hostil := true
var alvejavel := true
var vel := Vector3.ZERO
var arena := Vector2(-INF, INF)
var nasce_t := 0.0
var estado := ""
var t := 0.0
var lado := -1.0
var segura := false                            # a história pede que ele espere (entrada do chefe)
var firme := 1.0                               # quanto resiste ao empurrão (chefes = 0)
var modelo: Node3D
var mats: Array[ShaderMaterial] = []
var _flash := 0.0
var _some := 1.0
var _morto := false
var rendido := false                           # vencido, mas ainda em cena (chefes)
var yaw := 0.0
var clara := 1.0                               # de noite: 0 no escuro (só um vulto), 1 na luz de uma lanterna
var medo := ""                                 # a página que ele teme (A gota certa, capítulo 13): até ela sair, os outros golpes mal arranham
var com_que := ""                              # o golpe que está chegando agora (o Monge só cai com o pesado ou com som)
var miragem := false                           # só existe do outro lado do espelho: a mira não o acha de longe (scripts/world/mirror.gd)
var tres_quartos := false                      # mostra a cara para a câmera

func _ready() -> void:
	ficha = load("res://data/enemies/%s.tres" % tipo); vida_max = ficha.vida * (escala if escala < 1.0 else 1.0); vida = vida_max; escala *= ficha.escala; raio = ficha.raio * escala / ficha.escala; alto = ficha.alto * escala / ficha.escala
	_corpo(); cores(HOSTIL if hostil else AMIGO); param("some", 1.0); if _de_noite(): param("da_noite", 1.0 if Game.nivel.breu == null else 0.45); clara = 0.0
	if miragem and Game.nivel and Game.nivel.espelho: Game.nivel.espelho.poe_modo(self, "so_la")
	muda("nasce")

func _carrega(tex := true) -> void:
	var qual := _molde(); modelo = (load("res://assets/creatures/%s.glb" % qual) as PackedScene).instantiate(); add_child(modelo); modelo.scale = Vector3.ONE * escala
	for m in InkMaterials.malhas(modelo):
		m.extra_cull_margin = 3.0
		for s in m.mesh.get_surface_count(): var mt := InkMaterials.vivo(load("res://assets/creatures/%s_cor.png" % qual) if tex else null, 2.2); m.set_surface_override_material(s, mt); mats.append(mt)
	ShadowKit.bicho(modelo, "res://assets/creatures/" + qual, mats[-1])

func cores(c: Dictionary) -> void:
	for k: String in c: param(k, c[k])

func param(nome: StringName, v: Variant) -> void:
	for m in mats: InkMaterials.ajusta(m, nome, v)

func _de_noite() -> bool: return hostil and Game.missoes != null and Game.missoes.noite.ativa and Game.missoes.no_escuro()

func vivo() -> bool: return not _morto and not rendido and is_inside_tree()
func ocupa() -> bool: return firme == 0.0      # corpo grande: o Sakray não fica parado dentro dele
func centro() -> Vector3: return global_position + Vector3(0, alto * 0.55, 0)
func muda(e: String) -> void: estado = e; t = 0.0; _entra(e)
func chao() -> float: return Game.nivel.altura(global_position.x)
## Quem ele persegue: o Sakray, ou a Máscara Risonha enquanto ela ri por perto. Chefes não caem nela.
static var isca: Node3D
const ISCA_ALCANCE := 9.0
func isca_por_perto() -> bool: return hostil and firme > 0.0 and is_instance_valid(isca) and isca.is_inside_tree() and isca.global_position.distance_to(global_position) < ISCA_ALCANCE
func alvo_pos() -> Vector3: return isca.global_position if isca_por_perto() else meta.frente(meta_dx) if quer_portao() else Game.jogador.global_position
func alvo_centro() -> Vector3: return isca.centro() if isca_por_perto() else meta.centro() if quer_portao() else Game.jogador.centro()
## No cerco: o portão que ele veio derrubar. Apanhou, ou o Sakray chegou bem perto: larga o portão e luta com ele por uns segundos.
var meta: WallGate
var meta_dx := 0.0
var bravo := 0.0
func quer_portao() -> bool: return meta != null and is_instance_valid(meta) and meta.de_pe() and bravo <= 0.0
func ate_jogador() -> Vector3: return alvo_pos() - global_position

func tinta() -> Array: return InkFx.SOMBRA if hostil else InkFx.AZUL                           # a cor do que espirra dele
func _corpo() -> void: _carrega()
func _molde() -> String: return tipo           # de qual modelo ele é feito
func _entra(_e: String) -> void: pass
func _ia(_dt: float) -> void: pass
func _apanhou(_dano: float) -> void: pass
## Foi ao chão (o Lobo pulou nele). Chefes não caem.
func derruba(_seg := 1.1) -> void: pass
func _pose(_dt: float) -> void: pass

func recebe(dano: float, dir: Vector3, forca: float) -> void:
	if _morto or rendido: return
	bravo = 2.6 if firme > 0.0 else 1.2; vida -= dano; _flash = 1.0 if firme > 0.0 else 0.42; vel += dir * forca * firme; _apanhou(dano)
	if vida <= 0.0: _vencido()

func _vencido() -> void: morre()

func morre() -> void:
	_morto = true; estado = "morto"; t = 0.0; Game.combate.tira(self); _desfaz(); var j := Game.jogador
	if hostil:
		if ficha.tinta >= 4.0: Game.combate.fx.flui(centro(), func() -> Vector3: return j.corpo.mao("L"), 3 + int(ficha.tinta / 14.0), 0.8)
		j.tinta.soma(ficha.tinta); j.soma_brilho(ficha.brilho); Game.combate.venceu.emit(self)
	morreu.emit()

## O que se vê e se ouve quando ele se desfaz.
func _desfaz() -> void: Sound.toca("desfaz"); Game.combate.fx.respingo(centro(), Vector3.UP, 5.5, 26, InkFx.SOMBRA, 0.17, 0.8); Game.combate.fx.mancha(Vector3(global_position.x, chao(), global_position.z), 1.6 + alto, InkFx.SOMBRA, 3.5)

## O que se vê quando ele brota do chão.
func _brota() -> void: var c: Array = InkFx.SOMBRA if hostil else InkFx.AZUL; Game.combate.fx.mancha(Vector3(global_position.x, chao(), global_position.z), 2.2 * alto, c, 2.5); Game.combate.fx.respingo(global_position, Vector3.UP, 4.5, 18, c, 0.14, 0.7, 0.5); Sound.toca("nasce", -4.0)

# ---------------------------------------------------------------- tinta no corpo: preso, lento, envenenado (páginas do deserto)
var _preso := 0.0
var _lerdo := 0.0
var _lerdo_k := 1.0
var _ven := 0.0
var _ven_dps := 0.0
var _ven_q := 0.0
const CHEFE_LENTO := 0.62                      # um chefe nunca anda mais devagar do que isto
const CHEFE_VENENO := 0.55
func chefe() -> bool: return firme <= 0.0

## Cola no lugar por `seg`. Chefes só ficam lentos.
func prende(seg: float) -> void:
	if chefe(): atrasa(0.0, seg)
	else: _preso = maxf(_preso, seg)
## O tempo dele passa a `k` do normal por `seg`.
func atrasa(k: float, seg: float) -> void:
	if chefe(): k = maxf(k, CHEFE_LENTO)
	_lerdo_k = minf(k, _lerdo_k) if _lerdo > 0.0 else k; _lerdo = maxf(_lerdo, seg)
## Tinta que escorre: `dps` de dano por segundo e metade da pressa. Outra dose renova, não soma.
func envenena(dps: float, seg: float) -> void: _ven = maxf(_ven, seg); _ven_dps = maxf(dps, _ven_dps); atrasa(0.55, seg)
func preso() -> bool: return _preso > 0.0
func envenenado() -> bool: return _ven > 0.0
func larga_tinta() -> void: _preso = 0.0; _lerdo = 0.0; _ven = 0.0; _ven_dps = 0.0

func _tinta_no_corpo(dt: float) -> float:
	var k := 0.04 if _preso > 0.0 else _lerdo_k if _lerdo > 0.0 else 1.0; _preso -= dt; _lerdo -= dt; _flash = maxf(_flash - dt * 7.0 * (1.0 - k), 0.0)
	if _ven > 0.0 and not Game.cena:
		_ven -= dt; _ven_q -= dt; if _ven <= 0.0: _ven_dps = 0.0
		if _ven_q <= 0.0:
			_ven_q = 0.4; var d := _ven_dps * 0.4 * (CHEFE_VENENO if chefe() else 1.0); Game.combate.fx.respingo(centro() + Vector3(randf_range(-0.6, 0.6) * raio, randf_range(-0.2, 0.3) * alto, raio * 0.7), Vector3.DOWN, 0.7, 3, VENENO, 0.10, 0.7, 0.4)
			if alvejavel and d > 0.0 and not segura:
				if chefe() or d >= vida: recebe(d, Vector3.ZERO, 0.0)
				else: vida -= d; _flash = maxf(_flash, 0.4)                                    # goteja sem interromper o que ele faz
	return k
const VENENO := [Color("1a0a4a"), Color("8a5cff")]

func _process(dt: float) -> void:
	if (_preso > 0.0 or _lerdo > 0.0 or _ven > 0.0) and not _morto: dt *= _tinta_no_corpo(dt)
	if _de_noite() and not _morto:                                                     # a luz prende: dentro dela tudo nele anda mais devagar
		clara = move_toward(clara, Game.nivel.luz_em(centro()), dt * 6.0); if firme > 0.0 and Game.nivel.breu == null: dt *= lerpf(1.0, float(Game.ajuste.noite.lento), clara)
	else: clara = 1.0
	bravo -= dt; if meta and bravo < 0.4 and firme > 0.0 and Game.jogador.global_position.distance_to(global_position) < 1.5: bravo = 0.9
	t += dt; _flash = maxf(_flash - dt * 7.0, 0.0); param("flash", _flash * 0.85)
	if _morto:
		_some = minf(_some + dt * 1.9, 1.0); param("some", _some); vel = vel.move_toward(Vector3.ZERO, dt * 8.0); global_position += vel * dt; _pose(dt)
		if _some >= 1.0: queue_free()
		return
	if estado == "nasce":
		if t >= nasce_t:
			if _some == 1.0: _brota()
			_some = maxf(_some - dt * 1.8, 0.0); param("some", _some)
			if _some <= 0.0: muda("espera")
	elif not segura: _ia(dt)
	global_position += vel * dt
	if arena.x > -1e8 and not is_inf(arena.x): global_position.x = clampf(global_position.x, arena.x + raio, arena.y - raio)
	global_position.z = clampf(global_position.z, -2.7, 2.5)
	for o in Game.combate.inimigos:                                                  # não ficam uns dentro dos outros
		if o == self or not o.vivo(): continue
		var d := global_position - o.global_position; d.y = 0.0; var m := (raio + o.raio) * 0.9; var l := d.length()
		if l < m and l > 0.001: global_position += d / l * (m - l) * minf(dt * 6.0, 1.0) * (1.0 if firme > 0.0 else 0.0)
	if hostil and vivo() and ocupa() and (clara > 0.4 or tipo == "breu"): Game.jogador.afasta(global_position, raio * 0.75 + 0.3, alto)
	_pose(dt)

func vira_para(p: Vector3, dt: float, rap := 8.0) -> void:
	var d := p - global_position
	if absf(d.x) > 0.05: lado = signf(d.x)
	var a := atan2(d.x, d.z); if tres_quartos: a = deg_to_rad(48.0) * lado
	yaw = lerp_angle(yaw, a, 1.0 - exp(-dt * rap)); rotation.y = yaw
