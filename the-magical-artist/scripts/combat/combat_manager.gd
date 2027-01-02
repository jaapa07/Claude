class_name CombatManager
extends Node3D
## Tudo que acerta e é acertado: armas, golpes dos monstros, orbes, escolha de alvo e efeitos de impacto.

signal venceu(e: InkEnemy)
signal flechou(onde: Vector3, em: Node)        # uma flecha tocou: um monstro, quem está no grupo "alvo_de_flecha", uma parede, ou null (chão, ou acabou o voo)
const TIPOS := {"kellan": "res://scripts/enemy_ai/copy_boss.gd", "copiador": "res://scripts/enemy_ai/copy_boss.gd", "escorpiao": "res://scripts/enemy_ai/big_boss.gd", "capitao": "res://scripts/enemy_ai/big_boss.gd", "rasgado": "res://scripts/enemy_ai/big_boss.gd", "fera": "res://scripts/enemy_ai/beast_boss.gd", "reflexo": "res://scripts/enemy_ai/mirror_boss.gd", "traca": "res://scripts/enemy_ai/moth_enemy.gd", "afogado": "res://scripts/enemy_ai/drowned_enemy.gd", "traca_mae": "res://scripts/enemy_ai/moth_queen.gd", "escultor": "res://scripts/enemy_ai/sculptor_boss.gd", "rascunho": "res://scripts/enemy_ai/sketch_enemy.gd", "papel": "res://scripts/enemy_ai/paper_enemy.gd", "sedento": "res://scripts/enemy_ai/thirsty_enemy.gd", "sincelo": "res://scripts/enemy_ai/icicle_enemy.gd", "monge": "res://scripts/enemy_ai/monk_enemy.gd", "moldura": "res://scripts/enemy_ai/frame_enemy.gd", "marionete": "res://scripts/enemy_ai/marionette_enemy.gd", "contrarregra": "res://scripts/enemy_ai/stagehand_enemy.gd", "mestre": "res://scripts/enemy_ai/mask_master_enemy.gd", "mestre_duplo": "res://scripts/enemy_ai/mask_double.gd", "respingo": "res://scripts/enemy_ai/splat_enemy.gd", "ladrao": "res://scripts/enemy_ai/thief_splat.gd", "mancha_viva": "res://scripts/enemy_ai/stain_enemy.gd", "olho": "res://scripts/enemy_ai/eye_enemy.gd", "caco": "res://scripts/enemy_ai/shard_enemy.gd", "breu": "res://scripts/enemy_ai/gloom_enemy.gd", "sopro": "res://scripts/enemy_ai/hold_breath.gd", "uivo": "res://scripts/enemy_ai/howl_enemy.gd", "imitador": "res://scripts/enemy_ai/mimic_enemy.gd", "golem": "res://scripts/enemy_ai/golem_boss.gd", "onca": "res://scripts/enemy_ai/jaguar_boss.gd", "caligrafo": "res://scripts/enemy_ai/calligrapher_enemy.gd"}
var cerco: Array[WallGate] = []                # portões que apanham (scripts/story/wall_siege.gd)
var cerco_dano := 0.5
var inimigos: Array[InkEnemy] = []
var fx := InkFx.new()
var orbes: Array[InkOrb] = []
var traco: LiveStroke                          # a sequência de golpes misturados
var tracos: InkTraits                          # os traços que ele escolheu guardar (data/tracos.json)
var fraquezas: Weakness                        # o golpe que cada monstro teme e o que ele aguenta
var sem_mouse := false                         # testes automáticos
var coisas: Breakables                         # vasos, barris e caixotes do caminho
var capim: GrassCutter
var muralhas: Array = []                       # scripts/summoning/scroll_summon.gd: param golpes e projéteis
var gotas: ColorDrops

func _ready() -> void:
	add_child(fx)
	Game.combate = self
	traco = LiveStroke.new(); add_child(traco); tracos = InkTraits.new(); add_child(tracos); fraquezas = Weakness.new(); add_child(fraquezas)

func cria(tipo: String, p: Vector3, opcoes := {}) -> InkEnemy:
	var e: InkEnemy = load(TIPOS[tipo]).new()
	e.tipo = tipo
	for k: String in opcoes: e.set(k, opcoes[k])
	add_child(e); e.global_position = p; inimigos.append(e); if Game.missoes and e.hostil: var f: float = Game.missoes.roteiro.get("forca", {}).get("vida", 1.0); e.vida_max *= f; e.vida *= f
	if e.ficha.pagina != "" and e.ficha.pagina not in Game.dados.encontros: Game.dados.encontros.append(e.ficha.pagina)
	return e

func tira(e: InkEnemy) -> void: inimigos.erase(e)

func limpa() -> void:
	for e: InkEnemy in inimigos.duplicate(): e.queue_free()
	inimigos.clear(); limpa_orbes(); get_tree().call_group("libertos", "queue_free")

func limpa_orbes() -> void:
	for o: InkOrb in orbes.duplicate(): o.queue_free()
	orbes.clear()

# ---------------------------------------------------------------- a flecha-traço
var _flechas: Array = []                       # prontas para voar
var _chamas: Array = []                        # scripts/combat/ink_glow.gd

## Uma flecha de `de` na direção de `para` (e além). `forca` 1 = um tiro bem puxado. Avisa em `flechou` cada coisa que tocar.
func flecha(de: Vector3, para: Vector3, forca := 1.0) -> Node3D:
	var f: Node3D = _flechas.pop_back() if not _flechas.is_empty() else null
	if f == null: f = load("res://scripts/combat/ink_arrow.gd").new(); add_child(f)
	f.parte(de, para, forca); return f
func devolve_flecha(f: Node3D) -> void: _flechas.append(f)

## Deixa uma chama de tinta por alguns segundos (de noite, ela é luz). `em`: quem a leva consigo.
func acende(p: Vector3, seg := 3.0, em: Node = null, raio := 3.4) -> void:
	var melhor: Node3D = null
	for g: Node3D in _chamas: if g.livre(): melhor = g; break
	if melhor == null and _chamas.size() < 4: melhor = load("res://scripts/combat/ink_glow.gd").new(); add_child(melhor); _chamas.append(melhor)
	if melhor == null: melhor = _chamas.pop_front(); _chamas.append(melhor)
	melhor.acende(p, seg, em, raio)

func vivos() -> int: return inimigos.filter(func(e: InkEnemy) -> bool: return e.vivo()).size()

# ---------------------------------------------------------------- alvos
## O melhor alvo: perto, e de preferência na frente.
func alvo_de(p: Vector3, lado: float, alcance: float) -> InkEnemy:
	var melhor: InkEnemy = null; var nota := 1e9
	for e in inimigos:
		if not e.vivo() or not e.alvejavel: continue
		var d := e.centro() - p; d.y *= 0.5; var l := maxf(d.length() - e.raio, 0.0)
		if l > alcance or e.miragem and l > 1.9 and alcance < 50.0: continue                     # quem só existe no espelho tem de ser procurado com os olhos
		if d.x * lado < -0.2: l = l * 1.8 + 1.0
		if e.clara < 0.5: l += 2.5                                                          # quem está no escuro só é alvo se não houver ninguém na luz
		if l < nota: nota = l; melhor = e
	return melhor

func perto_de(p: Vector3, r: float) -> InkEnemy:
	for e in inimigos:
		if e.vivo() and e.alvejavel and e.centro().distance_to(p) < r + e.raio: return e
	return null

func pontos_de_alvo(p: Vector3, alcance: float) -> Array:
	var l: Array = []
	for e in inimigos:
		if e.vivo() and e.alvejavel and not e.miragem and e.centro().distance_to(p) < alcance: l.append(e.centro())
	return l

# ---------------------------------------------------------------- golpes do lado do Sakray
## Um trecho de lâmina passa pelos inimigos. `ja` guarda quem já levou este golpe.
func arma_toca(a: Vector3, b: Vector3, r: float, dano: float, forca: float, ja: Dictionary, de: Vector3, sozinho := false, tipo_ := "") -> int:
	var n := 0; if tipo_ == "estocada": tracos.grava(a, b, r, dano, forca, de)
	for e: InkEnemy in inimigos.duplicate():
		if ja.has(e) or not e.vivo(): continue
		var p := e.global_position; var q := Geometry3D.get_closest_points_between_segments(a, b, p + Vector3(0, e.raio, 0), p + Vector3(0, maxf(e.alto - e.raio, e.raio + 0.01), 0)); var d := q[0].distance_to(q[1])
		if d > r + e.raio: continue
		ja[e] = true; n += 1; acerta(e, dano, forca, q[0].lerp(q[1], 0.5), de, sozinho, tipo_)
	for o: InkOrb in orbes.duplicate():
		if o.hostil and Geometry3D.get_closest_point_to_segment(o.global_position, a, b).distance_to(o.global_position) < r + 0.45: o.rebate(de)
	if coisas: coisas.toca(a, b, r, de)
	if capim: capim.corta(a, b, r)
	return n

## `golpe`: que golpe foi (corte1, estocada, guiada, devolvido, especial, o nome da página...). O Traço Vivo conta por ele.
## `sozinho`: o golpe é de uma invocação. Ela não para o tempo, senão o Sakray perderia quadros de resposta por golpes que não são dele.
func acerta(e: InkEnemy, dano: float, forca: float, onde: Vector3, de: Vector3, sozinho := false, golpe := "") -> void:
	if StillTime.agora and StillTime.agora.guarda(e, dano, forca, onde, de, golpe): return                # o tempo está parado: o golpe acontece quando ele voltar
	var dir := e.centro() - de; dir.y = 0.0; dir = dir.normalized() if dir.length() > 0.01 else Vector3.RIGHT
	if Game.missoes and Game.missoes.noite.atravessa(e, golpe): Game.missoes.noite.fura(e, onde, dir, sozinho); return
	var q := Weakness.quanto(e.tipo, golpe) if e.medo == "" else -1; if e.medo != "": dano *= 0.3
	onde.z += 0.35; dano = tracos.dano(e, dano * Weakness.vale(q), golpe); if e is CopyBoss: dano *= (e as CopyBoss).aprende(golpe)
	e.com_que = golpe; e.recebe(dano, dir, forca); tracos.acertou(e, golpe); fx.clarao(onde, (1.1 + forca * 0.12) * (0.6 if q < 0 else 1.0), 0.15, 1.1, 1.3); fx.respingo(onde, dir + Vector3(0, 0.35, 0.2), 4.0 + forca * 0.6, (12 + int(forca)) / (3 if q < 0 else 1), e.tinta(), 0.12)
	if q != 0: fraquezas.marca(e, q, onde, dir, sozinho)
	if not sozinho: Game.congela(0.035 + 0.008 * forca + (0.03 if q > 0 else 0.0))
	Game.cam.treme((0.12 + 0.045 * forca) * (0.45 if sozinho else 1.0)); Sound.toca("impacto", (-5.0 if sozinho else 0.0) - (7.0 if q < 0 else 0.0), randf_range(0.92, 1.1)); traco.conta(golpe if golpe not in InkTraits.ECOS else ""); Game.jogador.tinta.soma(1.6 * traco.vale("tinta")); Game.jogador.soma_brilho((2.6 + forca * 0.3) * traco.vale("brilho"))

## Dano em área (portais, golens, explosões do lado do Sakray).
func explode(p: Vector3, r: float, dano: float, forca: float, golpe := "") -> void:
	fx.respingo(p, Vector3.UP, 6.0, 20, InkFx.AZUL, 0.15); fx.clarao(p, r * 1.6, 0.22, 1.2); Game.cam.treme(0.3)
	for e: InkEnemy in inimigos.duplicate():
		if e.vivo() and e.centro().distance_to(p) < r + e.raio: acerta(e, dano, forca, e.centro().lerp(p, 0.4), p - Vector3(Game.jogador.lado, 0, 0), false, golpe)
	if coisas: coisas.estoura(p, r)

## A arma girando devolve os orbes que tocarem o disco.
func rebate(p: Vector3, r: float, de: Vector3) -> void:
	for o: InkOrb in orbes.duplicate():
		if o.hostil and o.global_position.distance_to(p) < r: o.rebate(de); Game.jogador.soma_brilho(8.0); Game.jogador.tinta.soma(5.0)

# ---------------------------------------------------------------- golpes dos monstros
## Golpe em arco: acerta se o Sakray estiver a menos de `r` do ponto. Devolve o resultado da defesa.
func golpe_em(p: Vector3, r: float, dano: float, de: Vector3) -> String:
	for m: Node3D in muralhas.duplicate(): if m.para(p, r, dano, de): return "defendeu"
	if coisas: coisas.estoura(p, r * 0.8)
	var j := Game.jogador; var c := j.global_position; var q := Geometry3D.get_closest_point_to_segment(p, c + Vector3(0, 0.25, 0), c + Vector3(0, 1.35, 0))
	if q.distance_to(p) > r + 0.25:
		if is_instance_valid(InkEnemy.isca) and InkEnemy.isca.centro().distance_to(p) < r + 0.9: InkEnemy.isca.apanha(de)      # caiu na Máscara Risonha
		for g in cerco: if g.toca(p, r): g.apanha(dano * cerco_dano * (Game.invocacoes.guarda(g, dano, de) if Game.invocacoes else 1.0), de); return "portao"
		return "longe"
	return j.recebe(dano, de)

func atira(de: Vector3, para: Vector3, dano: float, vel := 7.0, dono_: InkEnemy = null) -> InkOrb:
	var o := InkOrb.new(); add_child(o); o.global_position = de; o.vel = (para - de).normalized() * vel; o.dano = dano; o.autor = dono_; orbes.append(o)
	return o
