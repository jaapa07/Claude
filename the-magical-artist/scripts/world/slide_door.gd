class_name SlideDoor
extends Node3D
## Uma porta de correr do castelo do vale (bloco "portas" da fase): abre, solta quem está atrás, e guarda um desenho desbotado que o Sakray pode pintar.
## O que se pinta nela sai por ela (scripts/world/door_power.gd). Para a história ela é uma lacuna como as outras (id, que, feita, d, perto, ja, pinta).

signal pronta(id: String)
const ALTO := 2.62
const LARG := 2.94
const DESENHOS := ["onda", "sol", "vento"]
var id := ""
var que := "porta"
var feita := false
var d := {"historia": true}
var desenho := "onda"
var aberta := 0.0
var mal := 0.0                                  # o roxo de quem vai sair
var recarga := 0.0                             # segundos até poder ser pintada de novo
var _quer_mal := 0.0
var _esboco := 0.0
var _feito := 0.0
var _brilho := 0.0
var _gasto := 0.0
var _treme := 0.0
var _mat := ShaderMaterial.new()
var _mi := MeshInstance3D.new()
var _tw: Tween
static var _dados := {}

static func dados() -> Dictionary:
	if _dados.is_empty(): _dados = JSON.parse_string(FileAccess.get_file_as_string("res://data/palco.json"))
	return _dados
## As pinceladas de um desenho de data/palco.json, em metros: `alto` é a altura do quadro, a origem fica no meio dele.
static func pinceladas(l: Array, alto: float) -> Array:
	var r: Array = []
	for t: Array in l:
		var q := PackedVector2Array()
		for a: Array in t: q.append(Vector2(a[0], a[1] - 0.5) * alto)
		r.append(q)
	return r

func _init(l: Dictionary) -> void: id = l.id; name = id; desenho = l.get("desenho", "onda"); position = Vector3(l.x, l.y, -4.13)
func _ready() -> void:
	var q := QuadMesh.new(); q.size = Vector2(LARG, ALTO); _mi.mesh = q; _mat.shader = load("res://assets/shaders/porta.gdshader"); _mat.set_shader_parameter("desenhos", load("res://assets/environments/portas.png")); _mi.material_override = _mat; _mi.position.y = ALTO / 2.0 + 0.02; _mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; add_child(_mi); troca(desenho); _poe()

## Muda o desenho que ela guarda.
func troca(q: String) -> void: desenho = q; _mat.set_shader_parameter("qual", float(DESENHOS.find(q)))
func centro() -> Vector3: return global_position + Vector3(0, 1.35, 0.15)
## Onde aparece quem sai por ela.
func soleira(dx := 0.0) -> Vector3: return Vector3(global_position.x + dx, global_position.y, -2.6)
func fechada() -> bool: return aberta < 0.03

# ---------------------------------------------------------------- abrir, avisar, esquecer
func abre(seg := 0.32, k := 1.0) -> void: _corre(k, seg); Sound.toca("porta", -3.0, 1.35)
func fecha(seg := 0.26) -> void: _corre(0.0, seg); Sound.toca("pancada", -13.0, 1.7)
func _corre(k: float, seg: float) -> void:
	if _tw: _tw.kill()
	_tw = create_tween(); _tw.tween_property(self, "aberta", k, seg).set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_OUT)
## O papel fica roxo e treme: vem alguém.
func avisa(sim := true) -> void: _quer_mal = 1.0 if sim else 0.0; _treme = 1.0 if sim else _treme; Sound.toca("sombra", -9.0 if sim else -60.0, 1.5)
## O desenho desbotado aparece (ou some). `pinta_se`: já dá para chegar e pintar.
func mostra(sim := true, pinta_se := true) -> void: var tw := create_tween(); tw.tween_method(func(v: float) -> void: _esboco = v; _poe(), _esboco, 1.0 if sim else 0.0, 0.5); d.historia = not (sim and pinta_se)
## Mostra o desenho já pintado até `u` (o corredor do segundo andar: 1 = terminado, menos = ficou por terminar).
func pronto_ate(u: float) -> void: _feito = u * 1.02; _esboco = 0.0; _brilho = 0.0; _poe()
## Volta a ser uma porta lisa, à espera.
func apaga() -> void: feita = false; _feito = 0.0; _gasto = 0.0; _brilho = 0.0; Game.dados.lacunas.erase(id); _poe()
## A tinta já fez o que tinha de fazer: fica no papel, sem luz.
func gasta() -> void: create_tween().tween_method(func(v: float) -> void: _gasto = v; _poe(), 0.0, 1.0, 0.8)

func _process(dt: float) -> void:
	recarga = maxf(recarga - dt, 0.0); var parado := is_equal_approx(mal, _quer_mal) and _brilho <= 0.0 and _treme <= 0.0 and (_tw == null or not _tw.is_running()); if parado: return
	mal = move_toward(mal, _quer_mal, dt * 3.2); _brilho = maxf(_brilho - dt * 1.1, 0.0); _treme = maxf(_treme - dt * 1.6, 0.0); _mi.position.x = 0.022 * _treme * sin(Time.get_ticks_msec() * 0.07); _poe()

func _poe() -> void:
	for k: Array in [["aberta", aberta], ["mal", mal], ["esboco", _esboco], ["feito", _feito], ["brilho", _brilho], ["gasto", _gasto]]: _mat.set_shader_parameter(k[0], k[1])

# ---------------------------------------------------------------- pintar
func perto(p: Vector3) -> bool: return not feita and fechada() and recarga <= 0.0 and absf(p.x - global_position.x) < 1.75 and absf(p.y - global_position.y) < 1.6
## O que ela era quando o jogo foi salvo não importa: a cada luta as portas voltam a esperar.
func ja() -> void: pass
func pinta(rito: PaintRitual) -> float:
	if feita: return 1.0
	var j := Game.jogador; var o := global_position; var s := -1.0 if j.global_position.x < o.x else 1.0; var plano := Node3D.new(); add_child(plano); plano.position = Vector3(0, _mi.position.y, 0.16); avisa(false); _esboco = 1.0
	Game.cam.cena(o + Vector3(s * 0.75, 1.75, 6.6), o + Vector3(s * 0.22, 1.34, 0), 0.55, 38.0); await j.vai_para(Vector3(o.x + s * 1.45, o.y, -2.3), 4.8); j.vira(o + Vector3(0, 1.4, 0))
	var some: Array = (Game.invocacoes.ativos + Game.combate.inimigos).filter(func(e: Node3D) -> bool: return is_instance_valid(e) and e.visible and absf(e.global_position.x - o.x - s * 0.5) < 4.0)      # ninguém fica entre a porta e o jogador
	for e: Node3D in some: e.visible = false
	var nota := await rito.conduz("", plano, pinceladas(dados().portas[desenho], ALTO), func(u: float) -> void: _feito = maxf(_feito, u * 0.96); _poe(), 1.0)
	_feito = 1.02; feita = true; d.historia = true; _brilho = 1.4; _poe(); rito.larga_pincel(); Sound.toca("completo"); var fx := Game.combate.fx; fx.clarao(centro() + Vector3(0, 0, 0.3), 3.8, 0.4, 1.0, 1.4); fx.respingo(centro(), Vector3(0, 0.4, 1), 5.0, 18, InkFx.AZUL, 0.11, 0.7); rito.guarda(); plano.queue_free(); for e: Variant in some: if is_instance_valid(e): e.visible = true
	j.corpo.gesto("comandar", 0.15); await get_tree().create_timer(0.22, false).timeout; j.corpo.solta_gesto(); Game.cam.volta(0.5); pronta.emit(id); return nota
