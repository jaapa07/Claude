class_name MaskDouble
extends InkEnemy
## Uma cópia do Mestre das Máscaras, só de tinta: ri e balança. Um golpe a desfaz. Fica pronta desde o começo da luta e só aparece quando ele se multiplica.

var dono: MaskMasterEnemy
var espera_cena := false
var em_cena := false
var corpo: Node3D
var _quando := 0.0

func _corpo() -> void: firme = 0.0; corpo = MaskMasterEnemy.faz_corpo("riso", true); add_child(corpo); _esconde()
func cores(_c: Dictionary) -> void: pass
func param(n: StringName, v: Variant) -> void: if corpo and n in [&"flash"]: corpo.call("param", n, v)
func ocupa() -> bool: return false
func vivo() -> bool: return false if not em_cena else super.vivo()
func centro() -> Vector3: return global_position + Vector3(0, 1.25, 0)
func _esconde() -> void: em_cena = false; visible = false; alvejavel = false

func surge(p: Vector3, espera: float) -> void: global_position = p; _quando = 0.42 + espera; em_cena = false
func vai_embora() -> void: _quando = 0.0; if em_cena: Game.combate.fx.respingo(centro(), Vector3.UP, 4.0, 20, InkFx.SOMBRA, 0.14, 0.7); _esconde()
func recebe(_dano: float, _dir: Vector3, _forca: float) -> void: if em_cena: vai_embora(); dono.acertou_duplo(self)

func _process(dt: float) -> void:
	t += dt
	if _quando > 0.0:
		_quando -= dt; if _quando <= 0.0: em_cena = true; visible = true; alvejavel = true; MaskMasterEnemy.toca_em(corpo, "gargalha", 0.0); corpo.set("fala", 1.0); Game.combate.fx.respingo(centro(), Vector3.UP, 4.0, 22, InkFx.SOMBRA, 0.15, 0.7)
	if not em_cena: return
	vira_para(Game.jogador.global_position, dt); corpo.rotation.z = 0.10 * sin(t * 5.0); if int(t / 2.4) != int((t - dt) / 2.4): MaskMasterEnemy.toca_em(corpo, "gargalha", 0.2)
