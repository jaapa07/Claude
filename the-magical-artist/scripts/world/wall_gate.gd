class_name WallGate
extends Node3D
## Um portão da velha muralha (bloco "portoes" da fase): duas folhas que se abrem, sacodem e caem, e o selo que o Sakray pinta nelas.
## Para a história ele é uma lacuna como as outras (id, que, feita, d, perto, ja, pinta): caído no meio do cerco, aparece "Pintar" e ele se levanta.

signal pronta(id: String)
signal apanhou(quanto: float)
signal caiu
signal voltou
const VAO := 2.15                              # da dobradiça ao meio
var id := ""
var que := "portao"
var feita := false                             # selado
var d := {"historia": true}
var numero := 1
var vida := 100.0
var vida_max := 100.0
var caido := false
var abertura := 0.0                            # 0 fechado, 1 aberto
var cerca := 0.0                               # segundos desde o último golpe (para o painel piscar)
var miolo := 1.0                               # o traço do meio do sinal (no portão do meio, faltou sempre)
var atras: Array = []                          # as casas do lado de dentro: só aparecem com o portão aberto
var _folhas: Array[MeshInstance3D] = []
var _selo: MeshInstance3D
var _mat: ShaderMaterial
var _feito := 0.0
var _brilho := 0.0
var _treme := 0.0
var _tomba := 0.0                              # 1 = no chão
var _calma := 0.0
var _t := 0.0

func _init(l: Dictionary) -> void: id = l.id; numero = int(id.right(1)); name = id; miolo = l.get("miolo", 1.0); position = Vector3(l.x, l.y, l.z); cerca = 9.0

func _ready() -> void:
	for s: float in [-1.0, 1.0]:
		var f := WorldKit.peca("folha_portao"); add_child(f); f.position = Vector3(VAO * s, 0.02, 0); f.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; _folhas.append(f)
	var q := QuadMesh.new(); q.size = Vector2(3.3, 3.3); _selo = MeshInstance3D.new(); _selo.mesh = q; _mat = ShaderMaterial.new(); _mat.shader = load("res://assets/shaders/selo_portao.gdshader"); _selo.material_override = _mat; _selo.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; _selo.position = Vector3(0, 1.92, 0.24); add_child(_selo); _pose()

func centro() -> Vector3: return global_position + Vector3(0, 1.9, 0.4)
## Onde quem ataca encosta. `dx` espalha os que batem juntos.
func frente(dx := 0.0) -> Vector3: return Vector3(global_position.x + clampf(dx, -1.9, 1.9), global_position.y, -3.5)
func de_pe() -> bool: return not caido
func fracao() -> float: return 0.0 if caido else clampf(vida / vida_max, 0.0, 1.0)

# ---------------------------------------------------------------- apanhar, cair e voltar
## O golpe de um monstro passou por aqui? Verdadeiro se acertou o portão.
func toca(p: Vector3, r: float) -> bool: return not caido and abertura < 0.1 and absf(p.x - global_position.x) < 2.9 + r * 0.5 and p.z - r < -2.85 and p.y < global_position.y + 4.6

func apanha(dano: float, de: Vector3) -> void:
	if caido or _calma > 0.0: return
	_calma = 0.12; cerca = 0.0; _treme = 1.0; vida -= dano; _brilho = 0.7; var p := Vector3(clampf(de.x, global_position.x - 1.8, global_position.x + 1.8), global_position.y + 1.2, global_position.z + 0.5); Game.combate.fx.respingo(p, Vector3(0, 0.6, 1), 3.6, 7, InkFx.AZUL if vida > vida_max * 0.4 else InkFx.SOMBRA, 0.10, 0.6); Sound.toca("bloqueio", -5.0, 0.62); apanhou.emit(dano)
	if vida <= 0.0: cai()

func cai() -> void:
	if caido: return
	caido = true; vida = 0.0; feita = false; d.historia = false; Sound.toca("pancada", 1.0, 0.6); Sound.toca("estoura", -3.0, 0.6); Game.cam.treme(1.0); var c := centro(); Game.combate.fx.clarao(c + Vector3(0, 0, 0.6), 6.0, 0.4, 0.9, 1.1); Game.combate.fx.respingo(c, Vector3(0, 0.5, 1), 6.5, 34, InkFx.SOMBRA, 0.18, 0.9, 1.4); caiu.emit()

## Conserta um tanto (as poças azuis, os baldes de tinta, o fim de uma leva).
func remenda(k: float) -> void: if not caido: vida = minf(vida + vida_max * k, vida_max); _brilho = 1.0

func levanta(k := 1.0) -> void: caido = false; feita = true; d.historia = true; vida = vida_max * k; _brilho = 1.0; voltou.emit()

## O cerco vai começar: inteiro outra vez.
func arruma(maximo := 100.0) -> void: vida_max = maximo; caido = false; vida = maximo; feita = true; d.historia = true; _feito = 1.0; _tomba = 0.0; abertura = 0.0; cerca = 9.0

## O selo secou: só madeira, à espera de ser pintado pela história.
func apaga_selo() -> void: feita = false; d.historia = true; caido = false; _feito = 0.0; Game.dados.lacunas.erase(id)

# ---------------------------------------------------------------- abrir
func abre(seg := 1.6, k := 1.0) -> void: Sound.toca("porta", 0.0, 0.7); Sound.toca("golem", -8.0, 0.6); create_tween().tween_property(self, "abertura", k, seg).set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_IN_OUT)
func fecha(seg := 1.0) -> void: var tw := create_tween(); tw.tween_property(self, "abertura", 0.0, seg).set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_IN); tw.tween_callback(func() -> void: Sound.toca("pancada", -4.0, 0.8); _treme = 1.0)

func _process(dt: float) -> void:
	_t += dt; cerca += dt; _calma -= dt; _treme = maxf(_treme - dt * 3.4, 0.0); _brilho = maxf(_brilho - dt * 1.3, 0.0); _tomba = move_toward(_tomba, 1.0 if caido else 0.0, dt * (2.6 if caido else 3.6)); _pose()
	var ve := abertura > 0.01 or _tomba > 0.01
	for q: Node3D in atras: q.visible = ve

func _pose() -> void:
	var f := fracao(); var mole := (1.0 - f) * 0.07 if feita else 0.0; var cai_ := _tomba * _tomba
	for i in 2:
		var s := 1.0 if i == 0 else -1.0; var o := _folhas[i]; var a := (0.0 if i == 0 else PI) + s * (abertura * deg_to_rad(104.0) + mole + 0.05 * _treme * sin(_t * 46.0 + i)); var b := Basis(Vector3.UP, a + s * cai_ * 0.5)
		if cai_ > 0.0: b = Basis(Vector3.RIGHT, -cai_ * (1.42 - 0.22 * i)) * Basis(Vector3.BACK, s * cai_ * 0.10) * b
		o.basis = b; o.position = Vector3(-VAO * s, 0.02 + 0.12 * cai_, -0.2 * cai_)
	_selo.visible = _feito > 0.01 and abertura < 0.2 and not (caido and _tomba > 0.3)
	if _selo.visible: _mat.set_shader_parameter("feito", _feito); _mat.set_shader_parameter("miolo", miolo); _mat.set_shader_parameter("vida", lerpf(0.10, 1.0, f)); _mat.set_shader_parameter("brilho", _brilho + _treme * 0.4); _mat.set_shader_parameter("apaga", 1.0 - clampf(abertura * 5.0, 0.0, 1.0))

# ---------------------------------------------------------------- pintar o selo
func perto(p: Vector3) -> bool: return not feita and absf(p.x - global_position.x) < 2.8 and absf(p.y - global_position.y) < 2.0
func ja() -> void: feita = true; _feito = 1.0; caido = false; vida = vida_max; d.historia = true

func pinta(rito: PaintRitual) -> float:
	if feita: return 1.0
	var j := Game.jogador; var o := global_position; var era := caido; var s := -1.0 if j.global_position.x < o.x else 1.0; var lugar := Vector3(o.x + s * 1.5, o.y, -1.7); var plano := Node3D.new(); add_child(plano); plano.position = Vector3(0, 1.92, 0.55)
	if era: caido = false; vida = vida_max * 0.6; Sound.toca("golem", -5.0, 0.8)                                       # as folhas voltam para o lugar, e o traço é que as prende
	_feito = 0.0; Game.cam.cena(o + Vector3(s * 1.0, 2.7, 10.2), o + Vector3(s * 0.35, 1.75, 0), 0.7 if era else 1.0, 38.0); await j.vai_para(lugar, 4.6 if era else 3.0); j.vira(o + Vector3(0, 1.6, 1.0))
	var l := PackedVector2Array()
	for i in 41: var a := PI * 0.5 - TAU * 1.02 * i / 40.0; l.append(Vector2(cos(a), sin(a)) * 1.29)
	var nota := await rito.conduz("", plano, [l], func(u: float) -> void: _feito = maxf(_feito, u * 0.97), 1.35)
	_feito = 1.0; feita = true; d.historia = true; _brilho = 1.0; rito.larga_pincel(); await get_tree().create_timer(0.2, false).timeout; var p := centro() + Vector3(0, 0, 0.4); var fx := Game.combate.fx; Sound.toca("completo"); Game.cam.treme(0.35); fx.clarao(p, 5.0, 0.5, 1.0, 1.4); fx.respingo(p, Vector3.UP, 5.0, 22, InkFx.AZUL, 0.12, 0.8); fx.onda(Vector3(o.x, o.y + 0.06, -2.6), 3.4); rito.guarda(); plano.queue_free(); if era: voltou.emit()
	j.corpo.gesto("comandar", 0.2); await get_tree().create_timer(0.35 if era else 0.75, false).timeout; j.corpo.solta_gesto(); Game.cam.volta(0.6 if era else 1.2); pronta.emit(id); return nota
