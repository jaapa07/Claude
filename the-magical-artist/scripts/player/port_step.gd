extends Node
## A dança do porto, depois que ele aprende (Game.dados.danca): um toque no Sakray, ou a tecla B, e ele dança. Quem está por perto entra na onda. Andar, pular ou bater interrompe.
const PASSOS := ["puxa", "joga", "puxa", "joga", "pula"]
var _vez := 0
var _danca := false

func _pode() -> bool:
	var j := Game.jogador; var m := Game.missoes; return Game.dados.get("danca", false) and not _danca and j != null and m != null and j.livre() and j.is_on_floor() and not m.em_luta and not m.em_cena() and not m.montado and not m.mergulho and not m.passeio.ativo and m.convite_extra == "" and Game.combate.vivos() == 0
func _input(e: InputEvent) -> void:
	var quer: bool = e is InputEventKey and e.pressed and not e.echo and e.physical_keycode == KEY_B
	if e is InputEventScreenTouch and e.pressed and _pode():
		var c := get_viewport().get_camera_3d(); var p := c.unproject_position(Game.jogador.centro()); var s := get_viewport().get_visible_rect().size; quer = (e.position - p).length() < s.y * 0.11 and e.position.x > s.x * 0.28 and e.position.x < s.x * 0.71     # os botões ficam de fora
	if quer and _pode(): _faz()
func _faz() -> void:
	_danca = true; _vez += 1; var v := _vez; var j := Game.jogador; var l: Array = Game.missoes.gente.values().filter(func(q: Villager) -> bool: return q.visible and absf(q.global_position.x - j.global_position.x) < 7.0 and q.papel != "kellan"); j.estado = PlayerController.CENA; j.olha_para = 0.0
	for q: String in PASSOS:
		PortSteps.heroi(q); PortSteps.onda(q, l, j.global_position.x); Sound.toca("tambor", -8.0); var t := 0.0
		while t < 0.44 and v == _vez and j.estado == PlayerController.CENA and not Game.cena:
			await get_tree().physics_frame; if not is_inside_tree() or not is_instance_valid(j): return
			t += get_physics_process_delta_time(); if t > 0.12 and (Game.direcao().length() > 0.35 or Input.is_action_just_pressed("atacar") or Input.is_action_just_pressed("pular") or Input.is_action_just_pressed("esquivar")): _vez += 1
		if v != _vez or Game.cena: break
	_danca = false; if not Game.cena and j.estado == PlayerController.CENA: j.estado = PlayerController.LIVRE; j.olha_para = null; j.corpo.rotation.z = 0.0; j.corpo.base("loco", 0.2)
