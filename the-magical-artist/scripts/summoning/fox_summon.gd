class_name FoxSummon
extends SummonAI
## A Raposa (capítulo 20): a isca que troca de lugar. Ela provoca, os monstros vão atrás; quem bate nela acerta uma coisa qualquer (um boneco, um barril, um vaso), e ela já está mordendo as costas dele.
## Diferente da Máscara Risonha: não estoura no fim e não fica parada. Chefes não caem nela.

const COISAS := [["boneco", 0.72], ["barril", 1.0], ["vaso", 1.25]]
var corpo: WhiteFox
var _para := Vector3.ZERO
var _coisa: MeshInstance3D
var _calma := 0.0
var _trocas := 0
var _ri := 0.8
var _fio := InkTrail.new().estilo("luz")

func _corpo() -> void:
	corpo = WhiteFox.new(0.56 * ficha.escala); add_child(corpo); corpo.corpo.une(); mats = corpo.corpo.mats; for k: String in WhiteFox.COR: param(k, WhiteFox.COR[k])
	rotation = Vector3.ZERO; _fio.vida = 0.7; add_child(_fio); _escolhe_lugar(); Sound.toca("bote", -6.0, 1.5); muda("vai")

func centro() -> Vector3: return global_position + Vector3(0, 0.5, 0)
func _exit_tree() -> void: if InkEnemy.isca == self: InkEnemy.isca = null

## Do outro lado de quem está mais perto do Sakray, para tirar o monstro de cima dele.
func _escolhe_lugar() -> void:
	var j := Game.jogador; var a := Game.combate.alvo_de(j.global_position, j.lado, 9.0); var x := j.global_position.x + j.lado * 3.6
	if a: x = a.global_position.x + signf(a.global_position.x - j.global_position.x + 0.01) * 2.2
	if ordem == "guarda": x = posto.x
	if j.limite.x > -1e8: x = clampf(x, j.limite.x + 0.8, j.limite.y - 0.8)
	if not Game.nivel.buraco_em(x).is_empty(): x = global_position.x
	_para = Vector3(x, 0, clampf(j.global_position.z + 0.3, -1.4, 1.2))
func _ordenada() -> void: if ordem == "guarda": _para = Vector3(posto.x, 0, 0.3); muda("vai")

func _age(dt: float) -> void:
	_calma -= dt; var c := chao()
	match estado:
		"vai":
			var d := _para - global_position; d.y = 0.0; var l := d.length(); var v := minf(8.5, l * 6.0 + 1.0); global_position += d.normalized() * minf(v * dt, l); corpo.olha_para(global_position + d + Vector3(0.001, 0, 0.001)); corpo.corpo.passo(v); _fio.ponto(centro(), 0.10, 0.8)
			if l < 0.25: muda("provoca")
		"provoca":
			if InkEnemy.isca != self: InkEnemy.isca = self; Game.combate.fx.onda(Vector3(global_position.x, c + 0.05, global_position.z), 2.2, Color("ffb45a"), 0.5, 0.13)
			var e := alvo(12.0); corpo.corpo.toca("sentado", 0.2); corpo.olha_para((e.global_position if e else Game.jogador.global_position) + Vector3(0, 0, 0.6)); _ri -= dt
			if _ri <= 0.0: _ri = 1.7; Sound.toca("riso", -9.0, 1.7); Game.combate.fx.respingo(centro() + Vector3(0, 0.4, 0), Vector3.UP, 2.2, 6, [Color("ff9a3a"), Color("ffffff")], 0.08, 0.7)
			if e and absf(e.global_position.x - global_position.x) > 5.5 and t > 2.2: _escolhe_lugar(); muda("vai")
		"coisa": if t > 0.75: _volta()
		"morde": if t > 0.45: _escolhe_lugar(); muda("vai")
	global_position.y = lerpf(global_position.y, c, 1.0 - exp(-dt * 18.0))

## Bateram nela: era um boneco. Ela reaparece nas costas de quem bateu.
func apanha(_de_onde: Vector3) -> void:
	if _fim or _calma > 0.0 or estado == "coisa": return
	_calma = 1.0; _trocas += 1; var q: Array = COISAS[_trocas % COISAS.size()]; _coisa = WorldKit.peca(q[0]); get_parent().add_child(_coisa); _coisa.global_position = global_position; _coisa.scale = Vector3.ONE * float(q[1]); _coisa.rotation.y = randf_range(-0.6, 0.6); corpo.visible = false; _fumaca(centro()); Sound.toca("desfaz", -4.0, 1.5); muda("coisa")
	if Game.hud and not Game.cena: Game.hud.palavras.diz("era só um " + String(q[0]), centro() + Vector3(0, 0.9, 0.2), Color("ffd08a"), 38)

func _volta() -> void:
	var de := global_position; if is_instance_valid(_coisa): _fumaca(_coisa.global_position + Vector3(0, 0.5, 0)); _coisa.queue_free()
	_coisa = null; corpo.visible = true; var melhor: InkEnemy = null; for e in Game.combate.inimigos: if e.vivo() and e.alvejavel and absf(e.global_position.x - de.x) < 7.0 and (melhor == null or absf(e.global_position.x - de.x) < absf(melhor.global_position.x - de.x)): melhor = e
	if melhor == null: muda("provoca"); return
	var l := signf(melhor.global_position.x - de.x); if l == 0.0: l = 1.0
	global_position = Vector3(melhor.global_position.x + l * (melhor.raio + 0.8), chao(), melhor.global_position.z + 0.1); corpo.olha_para(melhor.global_position); corpo.corpo.toca("bote", 0.03, 1.5, true); _fumaca(centro()); Sound.toca("bote", -3.0, 1.35)
	bate(melhor.centro(), 0.9, ficha.dano, 4.5); melhor.derruba(0.9); muda("morde")

func _fumaca(p: Vector3) -> void: Game.combate.fx.clarao(p + Vector3(0, 0, 0.3), 1.6, 0.25); for k in 2: Game.combate.fx.respingo(p, Vector3.UP, 3.0, 9, [Color("ffffff"), Color("cfe0f4"), Color("ff9a3a")], 0.13, 0.7)

func some() -> void:
	if _fim: return
	if InkEnemy.isca == self: InkEnemy.isca = null
	if is_instance_valid(_coisa): _coisa.queue_free()
	corpo.visible = true; super()
