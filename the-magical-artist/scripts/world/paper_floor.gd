class_name PaperFloor
extends Node3D
## O chão que vira papel e some (capítulo 22). Só existe em fases com "papel" no arquivo: {x, largura, n, trechos: [[de, ate]...]}, folhas de mesma largura numa fila só.
## Cada folha: neve -> papel (pisca, ainda segura) -> rasgada (não há chão) -> redesenhada pelo pincel. Quem cai volta ao chão firme mais perto: o papel nunca derruba ninguém.
## Quem apaga é a história (apaga, apaga_em); quem redesenha é o jogador: perto de um rasgo o botão oferece "Pintar", no meio da luta também.

signal comecou(x: float)                       # alguém começou a desenhar o chão: a Fera para e olha
signal pintou(x: float)
const FUNDO := 4.2
const ALCANCE := 2.1                           # de quantos metros da beirada já dá para pintar
var x0 := 0.0
var larg := 2.4
var n := 0
var est := PackedFloat32Array()                # o que o sombreador mostra, folha por folha
var azul := PackedFloat32Array()
var cai_em := PackedFloat32Array()             # segundos até rasgar (-1 = ninguém a condenou)
var trechos: Array = []
var ativo := true                              # a história pode calar o convite
var pintando := false
var feitos := 0                                # quantas vezes ele redesenhou o chão
var quedas := 0
var so_frente := false                         # fugindo: o rasgo que ficou para trás não se oferece mais
var recomeco := 1.0                            # de que parte da vida a Fera recomeça, se ele perder
var nivel: WorldLevel
var mat: ShaderMaterial
var _corpos: Array[StaticBody3D] = []
var _vaos := {}                                # folha -> a entrada dela em nivel._buracos
var _meu_convite := false
var _mudou := true
var _caindo := false
var _venceram := false

func monta(w: WorldLevel, d: Dictionary) -> void:
	nivel = w; name = "ChaoDePapel"; x0 = d.x; larg = d.largura; n = int(d.n); trechos = d.trechos; est.resize(n); azul.resize(n); cai_em.resize(n); cai_em.fill(-1.0); w._buracos = w._buracos.filter(func(b: Array) -> bool: return b[3] != "papel")
	mat = ShaderMaterial.new(); mat.shader = load("res://assets/environments/gelo/neve_papel.gdshader"); mat.set_shader_parameter("areia", load("res://assets/environments/deserto/areia.webp")); mat.set_shader_parameter("folha_onde", Vector3(x0, larg, n)); _manda()
	for mi in w.get_children(): if mi is MeshInstance3D and mi.material_override is ShaderMaterial and mi.material_override.shader == load("res://assets/environments/gelo/neve.gdshader"): mi.material_override = mat
	for i in n:
		var c: StaticBody3D = null
		if tem(centro(i)):
			c = StaticBody3D.new(); c.collision_layer = 1; add_child(c); c.position = Vector3(centro(i), w.terreno(centro(i)) - 0.5, 0); var cs := CollisionShape3D.new(); var b := BoxShape3D.new(); b.size = Vector3(larg + 0.02, 1.0, 14.0); cs.shape = b; c.add_child(cs)
		_corpos.append(c)
	for t: Array in trechos: _vazio(t[0], t[1])

## A caixa por baixo do trecho: só se vê pelos rasgos.
func _vazio(a: float, b: float) -> void:
	var y := nivel.terreno((a + b) * 0.5); var m := ShaderMaterial.new(); m.shader = load("res://assets/environments/gelo/vazio.gdshader"); m.set_shader_parameter("topo", y); var st := SurfaceTool.new(); st.begin(Mesh.PRIMITIVE_TRIANGLES); a -= 0.5; b += 0.5
	for q: Array in [[Vector3(a, 0, -4.0), Vector3(b, 0, -4.0), Vector3(b, -FUNDO, -4.0), Vector3(a, -FUNDO, -4.0)], [Vector3(a, -FUNDO, -4.0), Vector3(b, -FUNDO, -4.0), Vector3(b, -FUNDO, 4.4), Vector3(a, -FUNDO, 4.4)], [Vector3(a, 0, 4.4), Vector3(a, 0, -4.0), Vector3(a, -FUNDO, -4.0), Vector3(a, -FUNDO, 4.4)], [Vector3(b, 0, -4.0), Vector3(b, 0, 4.4), Vector3(b, -FUNDO, 4.4), Vector3(b, -FUNDO, -4.0)]]:
		for k: int in [0, 1, 2, 0, 2, 3]: st.add_vertex(q[k])
	var mi := MeshInstance3D.new(); mi.mesh = st.commit(); mi.material_override = m; mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; add_child(mi); mi.position.y = y - 0.02

func tem(x: float) -> bool: return trechos.any(func(t: Array) -> bool: return x > float(t[0]) and x < float(t[1]))
func centro(i: int) -> float: return x0 + (i + 0.5) * larg
func folha(x: float) -> int: var i := floori((x - x0) / larg); return i if i >= 0 and i < n and tem(x) else -1
func firme(i: int) -> bool: return est[i] < 0.05 and cai_em[i] < 0.0
func sumiu(i: int) -> bool: return est[i] >= 1.995
func sumidas(a := -INF, b := INF) -> int:
	var k := 0; for i in n: if est[i] > 0.05 and centro(i) > a and centro(i) < b: k += 1
	return k

## A folha vira papel agora e some depois de `aviso` segundos.
func apaga(i: int, aviso := 1.2) -> void:
	if i < 0 or i >= n or _corpos[i] == null or not firme(i): return
	cai_em[i] = aviso; Sound.toca("papel", -5.0, randf_range(0.7, 0.9)); var p := Vector3(centro(i), nivel.terreno(centro(i)) + 0.1, 0.4); if Game.combate: Game.combate.fx.respingo(p, Vector3.UP, 2.6, 9, PAPEIS, 0.12, 0.9, 0.9)
const PAPEIS := [Color("ede0c0"), Color("f7eed6"), Color("b9a4e0")]
func apaga_em(x: float, raio: float, aviso := 1.2) -> void: for i in n: if absf(centro(i) - x) < raio + larg * 0.5 - 0.3: apaga(i, aviso)
## Já começa sem chão (o que ela apagou antes de ele chegar).
func some_ja(a: float, b: float) -> void: for i in n: if centro(i) > a and centro(i) < b and _corpos[i]: est[i] = 2.0; cai_em[i] = -1.0; _abre(i)
## A neve de volta, sem festa: luta que recomeça, missão que passou.
func refaz(a := -INF, b := INF) -> void: for i in n: if centro(i) > a and centro(i) < b: est[i] = 0.0; azul[i] = 0.0; cai_em[i] = -1.0; _fecha(i)

func _abre(i: int) -> void:
	_mudou = true; if _corpos[i]: _corpos[i].collision_layer = 0
	if not _vaos.has(i): _vaos[i] = [x0 + i * larg, x0 + (i + 1) * larg, 3.6, "papel"]; nivel._buracos.append(_vaos[i])
func _fecha(i: int) -> void:
	_mudou = true; if _corpos[i]: _corpos[i].collision_layer = 1
	if _vaos.has(i): nivel._buracos.erase(_vaos[i]); _vaos.erase(i)
func _manda() -> void: mat.set_shader_parameter("folha_est", est); mat.set_shader_parameter("folha_azul", azul); _mudou = false

func _physics_process(dt: float) -> void:
	var parado: bool = pintando or Game.cena
	for i in n:
		if azul[i] > 0.0 and not pintando: azul[i] = maxf(azul[i] - dt * 0.9, 0.0); _mudou = true
		if cai_em[i] < 0.0 or parado: continue
		cai_em[i] -= dt; est[i] = minf(est[i] + dt * 4.0, 1.0) if cai_em[i] > 0.25 else minf(est[i] + dt * 4.0, 2.0); _mudou = true
		if cai_em[i] <= 0.0: est[i] = 2.0; cai_em[i] = -1.0; _abre(i); Sound.toca("papel", -2.0, 0.6); Game.combate.fx.respingo(Vector3(centro(i), nivel.terreno(centro(i)), 0.3), Vector3.DOWN, 3.0, 16, PAPEIS, 0.16, 1.1, 1.0)
	if _mudou: _manda()
	_cuida_dele()

## O último chão firme dele nunca é uma folha que sumiu. Cair no papel assusta, mas não machuca de verdade.
func _cuida_dele() -> void:
	var j := Game.jogador; if j == null or nivel != Game.nivel: return
	if j.estado == PlayerController.VENCIDO: _venceram = true
	elif _venceram: _venceram = false; refaz(j.limite.x, j.limite.y)          # a luta recomeça com o chão inteiro: ele não cai num rasgo da vez passada
	var i := folha(j._seguro.x)
	if i >= 0 and not firme(i):
		for k in range(1, n):
			for s: int in ([-1, 1] if j._seguro.x < centro(i) else [1, -1]):
				var q := i + s * k; var x := x0 + (q + 0.5) * larg
				if (folha(x) < 0 or firme(folha(x))) and x > j.limite.x and x < j.limite.y: j._seguro = Vector3(x, nivel.terreno(x) + 0.05, j._seguro.z); i = -1; break
			if i < 0: break
	var y := j.global_position.y - nivel.terreno(j.global_position.x)
	if y < -0.9 and not _caindo and tem(j.global_position.x): _caindo = true; quedas += 1; Sound.toca("papel", 2.0, 0.5); Game.combate.fx.respingo(j.global_position + Vector3(0, 1, 0), Vector3.UP, 6.0, 30, PAPEIS, 0.2, 1.2, 1.0)
	elif y > -0.2: _caindo = false

# ---------------------------------------------------------------- o pincel
## O rasgo que ele alcança daqui: [primeira folha, última folha, lado de onde se pinta] (vazio = nenhum).
func rasgo(p: Vector3) -> Array:
	var melhor: Array = []; var d := ALCANCE
	for i in n:
		if est[i] < 0.5 or _corpos[i] == null or so_frente and centro(i) < p.x: continue
		var q := maxf(absf(centro(i) - p.x) - larg * 0.5, 0.0); if q < d: d = q; melhor = [i, i]
	if melhor.is_empty(): return []
	while melhor[1] - melhor[0] < 2 and melhor[1] + 1 < n and est[melhor[1] + 1] > 0.5 and _corpos[melhor[1] + 1]: melhor[1] += 1
	while melhor[1] - melhor[0] < 2 and melhor[0] > 0 and est[melhor[0] - 1] > 0.5 and _corpos[melhor[0] - 1]: melhor[0] -= 1
	return melhor

func _process(_dt: float) -> void:
	var m := Game.missoes; var j := Game.jogador; if m == null or j == null or nivel != Game.nivel: return
	var r := rasgo(j.global_position) if ativo and not pintando and not m._pintando and j.livre() and j.is_on_floor() and not m.em_cena() and m.noite.ao_alcance(j.global_position) == null else []
	if r.is_empty():
		if _meu_convite: _meu_convite = false; m.convite_extra = ""
		return
	if m.convite_extra != "" and not _meu_convite: return
	_meu_convite = true; m.convite_extra = "Pintar o chão"
	if Input.is_action_just_pressed("usar"): _meu_convite = false; m.convite_extra = ""; pinta(r)

## Um traço por cima do rasgo, de onde ele está para o outro lado. No meio da luta os outros esperam; a Fera fica olhando.
func pinta(r: Array) -> void:
	var m := Game.missoes; var j := Game.jogador; var luta := m.em_luta; pintando = true; m._pintando = true; Game.hud.oferece(""); var antes := m.em_cena(); m.entra_cena(); Game.hud.cala(); m.rito.sozinho = Game.auto; var parados: Array = []
	if luta:
		Game.combate.limpa_orbes(); for e: Node in Game.combate.inimigos + Game.invocacoes.ativos: if not e.has_method("olha_o_pincel"): e.process_mode = Node.PROCESS_MODE_DISABLED; parados.append(e)
	var a := x0 + float(r[0]) * larg; var b := x0 + float(r[1] + 1) * larg; var s := 1.0 if j.global_position.x < (a + b) * 0.5 else -1.0; var meio := (a + b) * 0.5; var y := nivel.terreno(meio); comecou.emit(meio)
	for i in range(r[0], r[1] + 1): cai_em[i] = -1.0
	var fora := (a if s > 0.0 else b) - s * 0.65; if folha(fora) >= 0 and not firme(folha(fora)): fora = j.global_position.x
	if absf(j.global_position.x - fora) < 3.2 and not (j.global_position.x > a + 0.3 and j.global_position.x < b - 0.3): await j.vai_para(Vector3(fora, y, clampf(j.global_position.z, -0.6, 1.2)), 4.2)
	j.vira(Vector3(meio, y, 1.4)); var fera: Node3D = null; for e: Node3D in Game.combate.inimigos: if e.has_method("olha_o_pincel"): fera = e
	var vx := meio if fera == null else lerpf(meio, clampf(fera.global_position.x, meio - 9.0, meio + 9.0), 0.42); Game.cam.cena(Vector3(vx, y + 3.0, (8.4 if fera == null else 10.4) + (b - a) * 0.35), Vector3(vx, y + (0.5 if fera == null else 0.9), 0), 0.45, 40.0)
	var plano := Node3D.new(); add_child(plano); plano.global_position = Vector3(meio, y + 0.12, 1.25); var l := PackedVector2Array(); var w := (b - a) * 0.5 + 0.15; for k in 33: var u := lerpf(-1.0, 1.0, k / 32.0); l.append(Vector2(s * w * u, 0.14 * sin(u * 4.2)))
	var de: Array = []; for i in range(r[0], r[1] + 1): de.append(est[i])
	var q: int = r[1] - r[0] + 1
	var leva := func(u: float) -> void:
		for k in q: var c := k if s > 0.0 else q - 1 - k; var v := clampf(u * (q + 0.35) - k, 0.0, 1.0); est[r[0] + c] = lerpf(de[c], 0.0, smoothstep(0.0, 0.9, v)); azul[r[0] + c] = v
		_mudou = true
	Game.invocacoes.visible = false; await m.rito.conduz("", plano, [l], leva, 0.9); Game.invocacoes.visible = true; leva.call(1.4)
	for i in range(r[0], r[1] + 1): _fecha(i); est[i] = 0.0; azul[i] = 1.0; Game.combate.fx.onda(Vector3(centro(i), nivel.terreno(centro(i)) + 0.05, 0.4), 1.7, Color("7fd8ff"), 0.6, 0.13)
	feitos += 1; Sound.toca("completo"); Game.combate.fx.clarao(Vector3(meio, y + 0.5, 0.8), 3.4, 0.4, 1.0, 1.2); m.rito.guarda(); plano.queue_free(); pintou.emit(meio)
	for e: Variant in parados: if is_instance_valid(e): e.process_mode = Node.PROCESS_MODE_INHERIT
	pintando = false; if not antes: await m.sai_cena(0.45)
	m._pintando = false
