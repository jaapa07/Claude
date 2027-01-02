extends SummonAI
## O Escorpião de Tinta: anda sozinho, crava o ferrão e deixa o alvo com veneno que escorre dano e o deixa lento. Enquanto o veneno corre, belisca com as pinças.

const CORPO := preload("res://scripts/summoning/scorpion_body.gd")
const VENENO := 5.0                            # segundos
const ESCORRE := 0.38                          # parte da força por segundo
const BATE := {"pinca": 0.24, "ferrao": 0.27}
var corpo: Node3D
var ferroadas := 0
var _bateu := false
var _al: InkEnemy
var _cansa := 0.0
var _passo := 0.0

func _corpo() -> void: corpo = CORPO.new(ficha.escala); add_child(corpo); mats = corpo.mats; cores(InkEnemy.AMIGO); muda("nasce"); Sound.toca("ferrao", -4.0, 0.7)
func centro() -> Vector3: return global_position + Vector3(0, 0.6, 0)

func _entra(e: String) -> void:
	_bateu = false
	if e in ["pinca", "ferrao"]: corpo.toca(e, 0.06, 1.0, true); Sound.toca("pinca" if e == "pinca" else "corda", -8.0, 1.0 if e == "pinca" else 1.6)

func _age(dt: float) -> void:
	var j := Game.jogador; _cansa -= dt
	if not is_instance_valid(_al) or not _al.vivo(): _al = alvo(10.0)
	match estado:
		"nasce":
			if t > 0.45: muda("segue")
		"segue":
			var ir := casa() + (Vector3(-j.lado * 1.7, 0, -0.55) if ordem == "comigo" else Vector3.ZERO); var perto := 1.15 * ficha.escala
			if _al:
				vira_para(_al.global_position, dt, 11.0); ir = _al.global_position - Vector3(lado * (perto + _al.raio), 0, -0.12); var la := absf(_al.global_position.x - global_position.x) - _al.raio
				if la < perto + 0.35 and absf(_al.global_position.z - global_position.z) - _al.raio < 0.45 and _cansa <= 0.0: muda("pinca" if _al.envenenado() and _al._ven > 1.4 else "ferrao"); return
			var d := ir - global_position; d.y = 0.0; var l := d.length(); vel = vel.move_toward(d.normalized() * clampf(l * 3.4, 0.0, 6.8 if _al or l > 4.0 else 4.6) if l > 0.25 else Vector3.ZERO, dt * 30.0); global_position += vel * dt
			if vel.length() > 0.6:
				corpo.toca("anda", 0.12, clampf(vel.length() / 5.0, 0.5, 1.5)); _passo -= dt * vel.length()
				if _al == null: vira_para(global_position + vel, dt, 9.0)
			else: corpo.toca("parado", 0.2); if _al == null: vira_para(global_position + Vector3(j.lado, 0, 0.5), dt, 4.0)
			if _passo <= 0.0: _passo = 1.6; Sound.toca("raspa", -26.0, 2.4)
		"pinca":
			if t > BATE.pinca and not _bateu: _bateu = true; bate(_onde(), 0.85, ficha.dano * 0.6, 2.0)
			if t > 0.52: _cansa = 0.16; muda("segue")
		"ferrao":
			if is_instance_valid(_al) and t < BATE.ferrao: vira_para(_al.global_position, dt, 12.0)
			if t > BATE.ferrao and not _bateu: _bateu = true; _ferroa()
			if t > 0.66: _cansa = 0.22; muda("segue")
	global_position.y = lerpf(global_position.y, chao(), 1.0 - exp(-dt * 16.0))

func _onde() -> Vector3:
	var la := clampf(absf(_al.global_position.x - global_position.x), 0.3, 1.5) if is_instance_valid(_al) else 1.1; return global_position + Vector3(lado * la, clampf(_al.centro().y - global_position.y, 0.4, 1.7) if is_instance_valid(_al) else 0.6, 0)

func _ferroa() -> void:
	var p := _onde(); var n := 0; ferroadas += 1; Sound.toca("ferrao", -1.0, randf_range(0.95, 1.1))
	for e: InkEnemy in Game.combate.inimigos.duplicate():
		if e.vivo() and e.alvejavel and e.centro().distance_to(p) < 0.9 + e.raio: e.envenena(ficha.dano * ESCORRE * Weakness.vale(Weakness.quanto(e.tipo, pagina)), VENENO); n += 1
	bate(p, 0.9, ficha.dano, 1.4); if n > 0: Game.combate.fx.respingo(p + Vector3(0, 0.2, 0.3), Vector3.UP, 3.6, 14, InkEnemy.VENENO, 0.12, 0.7); Game.combate.fx.clarao(p + Vector3(0, 0, 0.3), 1.6, 0.2, 1.0, 1.4)
