class_name HandGame
extends StoryScene
## Base das brincadeiras da festa: ele fica parado num lugar, a câmera mostra o brinquedo e um botão só decide a hora.

func comeca(onde: Vector3, olha: Vector3) -> void:
	m.alvo_x = onde.x; m.alvo_z = onde.z
	while absf(j.global_position.x - onde.x) > 0.9 or not j.livre() or not j.is_on_floor(): await passa()
	m.alvo_x = INF; m.alvo_z = 0.0; Game.invocacoes.limpa(); j.entra_em_cena(); await j.vai_para(onde, 2.8); j.vira(olha); Game.cena = false; m.montado = true
func passa() -> void: await m.get_tree().physics_frame; if not m.is_inside_tree(): await m.nunca
func dt() -> float: return m.get_physics_process_delta_time()
func apertou() -> bool: return Input.is_action_just_pressed("atacar") or Input.is_action_just_pressed("usar")
func acaba() -> void:
	m.montado = false; m.pede_golpe = false; m.pede_salto = false; m.pede_giro = false; hud.tira_dica(); cam.volta(0.9); Game.cena = true; await espera(0.4); j.sai_da_cena()
