class_name WatchLog
extends Node3D
## O diário de bordo no banco do beliche pequeno (pedido "a_ultima_ronda", capítulo 14). Refeito, a ronda volta a valer: os lampiões do navio que ele acendia ficam acesos, e acendem de novo se alguém apagar.
const RONDA := ["alto_4", "alto_5", "alto_8", "alto_6", "mesa", "alto_7", "salao_3"]
var pedido: Dictionary
var feita := false
var pequena: Node3D                            # a lanterna que ele deixou ao pé da cama pequena
var _chama: NightFlame
var _brilho: NightFlame
var _t := 0.0

func comeca(p: Dictionary, feito: bool) -> void:
	pedido = p; var x: float = p.x; var o := Vector3(x, Game.nivel.altura(x), -1.75); position = o
	for q: Array in [[Vector3(0.62, 0.42, 0.40), Vector3(0, 0.21, 0), "6b3a24"], [Vector3(0.48, 0.07, 0.34), Vector3(0, 0.47, 0), "24306e"], [Vector3(0.43, 0.05, 0.30), Vector3(0.01, 0.52, 0), "efe2c0"]]:
		var b := BoxMesh.new(); b.size = q[0]; var n := MeshInstance3D.new(); n.mesh = b; var mt := StandardMaterial3D.new(); mt.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; mt.cull_mode = BaseMaterial3D.CULL_DISABLED; mt.albedo_color = Color(q[2]); n.material_override = mt; n.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; add_child(n); n.position = q[1]; n.rotation.y = 0.35
	_brilho = NightFlame.new(0.30, 0.9); add_child(_brilho); _brilho.cor(Color("1c49c8"), Color("bfeaff"), Color("4a96ff")); _brilho.so_clarao(); _brilho.position = Vector3(0, 0.62, 0.2); _brilho.forca = 0.0 if feito else 0.9
	if feito: refaz()

## A ronda vale de novo.
func refaz() -> void: feita = true; _brilho.forca = 0.0; if pequena == null: deixa_luz()
func deixa_luz() -> void:
	pequena = WorldKit.peca("lanterna_mao"); add_child(pequena); pequena.position = Vector3(-0.95, 0.0, 0.45); _chama = NightFlame.new(0.30, 1.0); add_child(_chama); _chama.cor(Color("2f7bff"), Color("eafcff"), Color(1.0, 0.66, 0.36)); _chama.position = pequena.position + Vector3(0, 0.28, 0.12)
func _exit_tree() -> void: NightLight.tira(self)

func _process(dt: float) -> void:
	_t += dt; if not feita: _brilho.forca = 0.7 + 0.25 * sin(_t * 2.2)
	if _chama: NightLight.poe(self, global_position + Vector3(-0.95, 0.5, 0.9), 2.3 + 0.05 * sin(_t * 3.1))
	if not feita or Game.missoes == null: return
	var porao := Game.missoes.em_luta and Game.jogador.limite.x < 134.0                     # na luta do porão o jogo é acender e soprar
	for id: String in RONDA:
		var l: Node3D = Game.nivel.lampadas.get(id); if l and l.estado == "apagada" and not (porao and l.position.x < 134.0): Game.missoes.noite.poe(id, "azul")
