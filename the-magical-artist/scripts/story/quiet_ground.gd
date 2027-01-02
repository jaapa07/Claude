class_name QuietGround
extends Node
## Alivia uma luta cheia para o telefone: o cenário de trás perde o contorno (é a mesma malha desenhada duas vezes), e amigos, monstros e invocações usam as versões leves.
## Liga-se no passo da luta com "fundo": [nomes de peças] (thirsty_lesson.gd, friend_fight.gd e hats.gd). Tudo volta ao que era quando as invocações se desfazem.
const LEVE := 0.3
var _m: MissionManager
var _sem: Array = []                            # o que BookShelf.sem_contorno guardou
var _antes: Array = []                          # [malha, lod_bias de antes]
var _n := 0
var _acabou := false
var _resto := 6.0

## Devolve null quando a luta não pede nada.
static func na(m: MissionManager, p: Dictionary) -> QuietGround:
	if not p.has("fundo"): return null
	var q := QuietGround.new(); q._m = m; q._comeca(p.fundo); m.add_child(q); return q

func _comeca(pecas: Array) -> void:
	var nos: Array = []; for k: String in pecas: nos.append_array(Game.nivel.pecas.get(k, []))
	for c: Node in Game.nivel.get_children(): if String(c.name).begins_with("fechadura_"): nos.append(c)
	_sem = BookShelf.sem_contorno(nos); for k: String in _m.gente: _leve(_m.gente[k])

func _leve(n: Node) -> void:
	for g: Node in n.find_children("*", "MeshInstance3D", true, false): if g.lod_bias > LEVE: _antes.append([g, g.lod_bias]); g.lod_bias = LEVE

func _physics_process(dt: float) -> void:
	_n += 1
	if _n % 10 == 1: for o: Node in Game.combate.inimigos + Game.invocacoes.get_children(): if not o.has_meta("fundo_leve"): o.set_meta("fundo_leve", true); BookShelf.simples(o, LEVE)
	if not _acabou: return
	_resto -= dt; if _resto <= 0.0 or Game.invocacoes.get_child_count() == 0: volta()

func acaba() -> void: _acabou = true
func volta() -> void:
	BookShelf.com_contorno(_sem); _sem = []
	for q: Array in _antes: if is_instance_valid(q[0]): q[0].lod_bias = q[1]
	_antes = []; queue_free()
