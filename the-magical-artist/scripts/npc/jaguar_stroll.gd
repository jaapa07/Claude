class_name JaguarStroll
extends Node
## Passear de Onça: depois do capítulo 6, com ela por perto e nenhum monstro, "Montar". O direcional leva, "pular" salta; atacar, defender, esquivar ou "Descer" põe os pés no chão.

const VEL := 9.6
const LIVRE := "o_molde"                        # a missão em que ela vira montaria
var ativo := false
var o: JaguarMount
var _v := 0.0
var _y := 0.0
var _vy := 0.0

func tem() -> bool: return LIVRE in Game.dados.feitas
## O corpo de montaria nasce com o lugar, atrás da tela de carregar: montar não pode custar uma travada.
func prepara(mundo: WorldLevel) -> void:
	if mundo.pista: o = mundo.pista.montaria
	elif tem(): o = JaguarMount.new(); mundo.add_child(o); o.corpo.cores(InkEnemy.AMIGO); JaguarMount.ensina(Game.jogador.corpo.mix); o.visible = false

func pode() -> bool:
	var m := Game.missoes; if ativo or o == null or not tem() or m.sala or m.em_luta or m.em_cena() or m.montado or Game.combate.vivos() > 0: return false
	var a := Game.invocacoes.ativa("onca"); return a != null and absf(a.global_position.x - Game.jogador.global_position.x) < 3.4

func monta() -> void:
	var j := Game.jogador; var a := Game.invocacoes.ativa("onca"); if a == null: return
	ativo = true; Game.hud.oferece(""); var p := a.global_position; a.some(); o.visible = true; o.poe_some(0.0); o.lado = j.lado; o.yaw = o.olha_y * j.lado; o.global_position = Vector3(p.x, Game.nivel.altura(p.x), j.global_position.z); o.anda(0.0); o.sobe(j); Game.cena = false; _v = 0.0; _y = 0.6; _vy = 0.0; Sound.toca("pouso", -5.0, 1.1); Sound.toca("ronrona", -4.0); Game.combate.fx.respingo(o.centro(), Vector3.UP, 3.0, 14, InkFx.AZUL, 0.08, 0.5)

func desce() -> void:
	if not ativo: return
	ativo = false; var p := o.global_position; o.desce(Vector3(p.x, Game.nivel.altura(p.x) + 0.05, p.z)); o.poe_some(1.0); o.visible = false; Game.jogador.sai_da_cena(); Game.hud.oferece(""); Game.combate.fx.respingo(p + Vector3(0, 0.8, 0), Vector3.UP, 3.0, 18, InkFx.AZUL, 0.09, 0.6); Sound.toca("pouso", -4.0)

func _physics_process(dt: float) -> void:
	if not ativo: return
	var j := Game.jogador; var m := Game.missoes
	if m.em_cena() or m.em_luta or Game.combate.vivos() > 0 or not is_instance_valid(o): desce(); return
	for a: String in ["atacar", "defender", "esquivar", "usar"]: if Input.is_action_just_pressed(a): desce(); return
	var d := Game.direcao(); var quer := d.x * VEL if absf(d.x) > 0.15 else 0.0; _v = move_toward(_v, quer, dt * (16.0 if absf(quer) > absf(_v) else 24.0)); if absf(d.x) > 0.15: o.lado = signf(d.x)
	var p := o.global_position; var x := clampf(p.x + _v * dt, j.limite.x, j.limite.y); var solo := Game.nivel.altura(p.x); var novo := Game.nivel.altura(x)
	if novo - (solo + _y) > 0.7 or _y < 0.25 and solo - novo > 2.2 or _y < 0.25 and not Game.nivel.buraco_em(x).is_empty() and not _ponte(x) or j.test_move(Transform3D(Basis.IDENTITY, Vector3(p.x, solo + _y + 0.35, p.z)), Vector3(x - p.x + signf(_v) * 0.6, 0, 0)): x = p.x; _v = 0.0; novo = solo
	if Input.is_action_just_pressed("pular") and _y <= 0.0: _vy = 9.2; _y = 0.01; o.salta(0.86); Sound.toca("bote", -7.0, 0.85)
	var alto := solo + _y; _y = maxf(alto + _vy * dt - novo, 0.0) if _y > 0.0 or solo - novo > 0.35 else 0.0; _vy = _vy - 21.0 * dt if _y > 0.0 else 0.0
	if _y <= 0.0 and not Game.nivel.buraco_em(x).is_empty() and not _ponte(x): var b := Game.nivel.buraco_em(x); x = float(b[0]) - 0.5 if x - float(b[0]) < float(b[1]) - x else float(b[1]) + 0.5; novo = Game.nivel.altura(x)      # não chegou do outro lado: volta para a beira
	if _y <= 0.0: o.anda(absf(_v))
	o.global_position = Vector3(x, novo + _y, clampf(p.z + d.y * dt * 2.4, -2.2, 2.0)); j.velocity = Vector3(_v, 0, 0)

## Há alguma coisa pintada por cima do buraco? Então é chão.
func _ponte(x: float) -> bool: var c := Game.jogador; var q := PhysicsRayQueryParameters3D.create(Vector3(x, Game.nivel.altura(x) + 0.5, 0), Vector3(x, Game.nivel.altura(x) - 0.4, 0), 1, [c.get_rid()]); return not c.get_world_3d().direct_space_state.intersect_ray(q).is_empty()
