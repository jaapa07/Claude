class_name OffStage
extends Node
## Alivia uma luta cheia para o telefone: amigo que saiu da tela deixa de ser desenhado, e as malhas de quem está em volta usam as versões mais leves.
## Liga-se na luta com "alivia": true, ou com uma lista de peças do fundo que também podem ficar leves (mission_manager.gd, _luta).
## No fim tudo volta ao que era, e quem tinha sumido entra andando, vindo de fora da tela.
var m: MissionManager
var _fora: Array[String] = []
var _leves: Array = []                          # [malha, lod_bias de antes]
var _n := 0
var esconde := true                             # nos chefes os amigos ficam onde estão: só as malhas aliviam, e a do chefe não muda
var _k := 0.3

## `pecas`: nomes de peças do cenário que ficam atrás de tudo.
func _init(missoes: MissionManager, pecas: Array = [], k := 0.16) -> void:
	m = missoes; _k = k; name = "ForaDeCena"
	for q: String in m.gente: leve(m.gente[q], k)
	for n: Node in Game.nivel.get_children(): if String(n.name).begins_with("fechadura_") or String(n.name).begins_with("rolo_") or n.has_method("comeca"): leve(n, 0.15)
	for p: String in pecas: for n: Node in Game.nivel.pecas.get(p, []): leve(n, 0.3)
func leve(n: Node, k: float) -> void:
	var l: Array = n.find_children("*", "MeshInstance3D", true, false); if n is GeometryInstance3D: l.append(n)
	for g: GeometryInstance3D in l: if g.lod_bias > k: _leves.append([g, g.lod_bias]); g.lod_bias = k
## Meia largura da tela na altura de quem está em `z`, com um passo de sobra.
func _beira(z: float) -> float: var c := m.get_viewport().get_camera_3d(); var t := m.get_viewport().get_visible_rect().size; return absf(c.global_position.z - z) * tan(deg_to_rad(c.fov) * 0.5) * (t.x / t.y if c.keep_aspect == Camera3D.KEEP_HEIGHT else 1.0) + 1.2
func _physics_process(_dt: float) -> void:
	_n += 1; var x := m.get_viewport().get_camera_3d().global_position.x; var lutam := m.find_children("*", "", false, false).filter(func(f: Node) -> bool: return f is FriendFighter).map(func(f: FriendFighter) -> Villager: return f.v)
	if Game.cena: return
	if esconde: for q: String in m.gente: var g: Villager = m.gente[q]; if g.visible and not g in lutam and absf(g.global_position.x - x) > _beira(g.global_position.z): g.visible = false; _fora.append(q)
	if _n % 3 == 1: for o: Node in Game.combate.inimigos + Game.invocacoes.get_children(): if is_instance_valid(o) and not o.has_meta("leve") and not (o is InkEnemy and o.chefe()): o.set_meta("leve", true); BookShelf.simples(o, _k)
## Entram pelo lado de onde vieram; quem segue o Sakray chega até ele andando.
func volta() -> void:
	var x := m.get_viewport().get_camera_3d().global_position.x; var i := 0
	for q: String in _fora:
		if not m.gente.has(q): continue
		var g: Villager = m.gente[q]; var de: float = minf(g.global_position.x, x - _beira(g.global_position.z) - 0.9 * i); i += 1; g.poe(Vector3(de, Game.nivel.altura(de), g.global_position.z), 1.0); g.visible = true
	for q: Array in _leves: if is_instance_valid(q[0]): q[0].lod_bias = q[1]
	_fora.clear(); _leves.clear(); queue_free()
