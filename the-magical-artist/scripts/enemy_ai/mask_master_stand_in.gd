class_name MaskMasterStandIn
extends Node3D
## Corpo provisório do Mestre das Máscaras, com as mesmas chamadas do modelo definitivo (scripts/enemy_ai/mask_master_body.gd): é o homem das máscaras do capítulo 4, crescido e tingido pelo humor.
## Os gestos que ele não tem são os dele mesmo, em outra velocidade, somados a uma inclinação do corpo inteiro. Para trocar de corpo: MaskMasterEnemy.MODELO.

const TOM := {"riso": Color("a06bff"), "furia": Color("dc1f12"), "choro": Color("5aa6ff")}
const TAM := 1.28
## gesto do modelo -> [gesto do homem das máscaras, velocidade, inclina (graus), avança (m), gira (voltas)]
const GESTOS := {"parado_riso": ["parado", 1.3, 0, 0, 0], "parado_furia": ["parado", 1.9, 14, 0, 0], "parado_choro": ["rosto_virado", 0.8, 12, 0, 0], "anda_riso": ["anda", 1.8, -4, 0, 0], "anda_furia": ["anda", 2.4, 18, 0, 0], "anda_choro": ["anda", 1.0, 14, 0, 0], "chovendo": ["rosto_virado", 0.7, 16, 0, 0],
	"joga": ["oferece", 1.9, -8, 0, 0], "engana": ["reverencia", 2.6, 6, 0, 1], "gargalha": ["ri", 1.2, -12, 0, 0], "urra": ["oferece", 1.6, -20, 0, 0], "dano": ["vira_rosto", 2.4, -14, -0.15, 0], "tonto": ["vira_rosto", 1.2, 20, 0, 0], "golpe": ["reverencia", 2.4, 24, 0.5, 0], "cima": ["reverencia", 2.2, 26, 0.3, 0], "varre": ["oferece", 1.3, 12, 0, 0], "salta": ["reverencia", 2.0, 10, 0, 0], "chama": ["oferece", 0.8, -6, 0, 0], "baixa": ["parado", 1.0, 0, 0, 0], "cai": ["vira_rosto", 0.8, 34, 0, 0]}
var humor := "riso"
var corpo: MaskMaker
var pessoa: FestivalBody
var _incl := 0.0
var _quer := 0.0
var _avanca := 0.0
var _racha := 0.0
var _t := 0.0
var _clarao := 0.0
var fala := 0.0

func _init(h := "riso") -> void: corpo = MaskMaker.new(h); add_child(corpo); corpo.scale = Vector3.ONE * TAM; humor = h
func _ready() -> void: veste(humor)
func _tinge(k: float) -> void: corpo.param(&"tint", Color.WHITE.lerp(TOM[humor], k))
func veste(h: String) -> void: humor = h; corpo.cara_ja(h); _tinge(0.42)
func vira(h: String, seg := 0.7) -> void: humor = h; corpo.cara_ja(h); create_tween().tween_method(_tinge, 1.0, 0.42, seg)
func poe_mascara(h: String) -> void: if h != "": corpo.cara_ja(h)
func param(n: StringName, v: Variant) -> void: corpo.param(n, v)
func rachadura(v: float) -> void: _racha = v
func mao(l: String) -> Vector3: return pessoa.mao(l) if pessoa else corpo.mao(l).global_position
func ponta(l: String, _u := 1.0) -> Vector3: return mao(l)
func rosto() -> Vector3: return pessoa.rosto() if pessoa else corpo.cabeca()

func toca(nome: String, mistura := 0.25, vel := 1.0) -> void:
	if pessoa: pessoa.toca("ajoelhada" if nome in ["cai", "gente"] else nome, mistura); return
	var g: Array = GESTOS.get(nome, ["parado", 1.0, 0, 0, 0]); corpo.toca(g[0], mistura, float(g[1]) * vel); _quer = deg_to_rad(g[2]); _avanca = g[3]
	if int(g[4]) > 0: corpo.rotation.y = 0.0; corpo.create_tween().tween_property(corpo, "rotation:y", TAU * int(g[4]), 0.55).set_trans(Tween.TRANS_SINE)

## A máscara parte ao meio e as metades caem.
func parte(h: String) -> void:
	var o := rosto(); var k: int = {"riso": 3, "furia": 2, "choro": 4}[h]
	for s: float in [-1.0, 1.0]:
		var n := MeshInstance3D.new(); n.mesh = FestivalBody.malha_da_mascara(k); n.material_override = FestivalBody.material_da_mascara(k); Game.nivel.add_child(n); n.global_position = o + Vector3(0.05 * s, 0, 0.1); n.scale = Vector3(0.5, 1, 1) * 1.1; var y := Game.nivel.altura(o.x) + 0.06
		var tw := n.create_tween().set_parallel(); tw.tween_property(n, "global_position", Vector3(o.x + 0.5 * s, y, o.z + 0.5), 0.6).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_IN); tw.tween_property(n, "rotation", Vector3(-1.3, s * 0.6, s * 2.0), 0.6); tw.chain().tween_interval(6.0); tw.chain().tween_property(n, "scale", Vector3.ONE * 0.01, 0.6); tw.chain().tween_callback(n.queue_free)

## Só a pessoa, sem chapéu e sem tinta.
func gente() -> void:
	if pessoa: return
	pessoa = FestivalBody.new("festeiro", -1, 5, 1); add_child(pessoa); pessoa.tinta(0.0); pessoa.ganha_rosto(0); pessoa.toca("ajoelhada", 0.0); corpo.visible = false

func _process(dt: float) -> void:
	_t += dt; _incl = lerpf(_incl, _quer, 1.0 - exp(-dt * 9.0)); corpo.rotation.x = _incl + 0.02 * sin(_t * 1.7); corpo.position.z = lerpf(corpo.position.z, _avanca, 1.0 - exp(-dt * 10.0)); corpo.rotation.z = 0.05 * sin(_t * 23.0) * (_racha + fala * 0.5)
