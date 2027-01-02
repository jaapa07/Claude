extends SummonAI
## A página Muralha de Papiro: um rolo se abre na frente dele e fica de pé. Para golpes e projéteis, prende no papel quem encosta e dá para subir nela.
## Aguenta `RESISTE` de dano; cada golpe parado gasta o papel. Chefes empurram, mas devagar.

const LARGO := 5.0                             # de um lado ao outro do caminho
const GROSSO := 0.62
const RESISTE := 130.0
const COLA := 1.6                              # segundos preso a cada vez que encosta
var alto := 1.5
var gasto := 0.0
var parados := 0                               # golpes e orbes que ela segurou
var _corpo_: StaticBody3D
var _folha: MeshInstance3D
var _rolos: Array[MeshInstance3D] = []
var _abre := 0.0
var _lado_de := {}                             # monstro -> de que lado da parede ele está
var _cola := {}
var _flash := 0.0
static var _malhas := {}

func _corpo() -> void:
	rotation = Vector3.ZERO; alto = 1.5 * ficha.escala; global_position.z = 0.0; var tx: Texture2D = load("res://assets/parchment/muralha_cor.png")
	for k in 3:
		var o := MeshInstance3D.new(); o.mesh = malha("folha" if k == 0 else "rolo"); var m := InkMaterials.toon(tx, 2.6); o.material_override = m; o.extra_cull_margin = 2.0; o.scale = Vector3(1, alto, 0.05 if k == 0 else 1.0); add_child(o); mats.append(m)
		if k == 0: _folha = o
		else: _rolos.append(o)
	_corpo_ = StaticBody3D.new(); _corpo_.collision_layer = 1; _corpo_.collision_mask = 0; _corpo_.add_to_group("muralha"); add_child(_corpo_); var cs := CollisionShape3D.new(); var b := BoxShape3D.new(); b.size = Vector3(GROSSO, alto, LARGO + 1.6); cs.shape = b; cs.position.y = alto / 2.0; cs.disabled = true; _corpo_.add_child(cs)
	Game.combate.muralhas.append(self); Sound.toca("muralha")

## Um triângulo com o lado de fora virado para `fora`. Cada ponto: [lugar, normal, uv].
static func _tri(s: SurfaceTool, l: Array, fora: Vector3) -> void:
	if ((l[1][0] - l[0][0]) as Vector3).cross(l[2][0] - l[0][0]).dot(fora) > 0.0: l = [l[0], l[2], l[1]]
	for v: Array in l: s.set_color(Color(1, 1, 0, 1)); s.set_normal(v[1]); s.set_uv(v[2]); s.add_vertex(v[0])

## A folha é uma onda em S, para a câmera ver o desenho; os rolos ficam nas pontas. Altura 1, comprimento LARGO.
static func _x(u: float) -> float: return 0.62 * sin((u - 0.5) * PI) * -1.0 + 0.07 * sin(u * TAU * 2.0)
static func malha(nome: String) -> ArrayMesh:
	if _malhas.has(nome): return _malhas[nome]
	var s := SurfaceTool.new(); s.begin(Mesh.PRIMITIVE_TRIANGLES); var n := 28 if nome == "folha" else 22; var h := 0.17
	if nome == "folha":
		for q in 3:                                                                         # frente, fundo e a beirada de cima
			for i in n:
				var u0 := float(i) / n; var u1 := float(i + 1) / n; var p0 := Vector3(_x(u0), 0, (u0 - 0.5) * LARGO); var p1 := Vector3(_x(u1), 0, (u1 - 0.5) * LARGO); var up := Vector3.UP; var l := Vector3(h, 0, 0)
				var c: Array = [[p0 + l, p1 + l, p1 + l + up, p0 + l + up], [p1 - l, p0 - l, p0 - l + up, p1 - l + up], [p0 + l + up, p1 + l + up, p1 - l + up, p0 - l + up]][q]; var uv: Array = [[Vector2(1.0 - u0, 1), Vector2(1.0 - u1, 1), Vector2(1.0 - u1, 0), Vector2(1.0 - u0, 0)], [Vector2(u1, 1), Vector2(u0, 1), Vector2(u0, 0), Vector2(u1, 0)], [Vector2(u0, 0.02), Vector2(u1, 0.02), Vector2(u1, 0.05), Vector2(u0, 0.05)]][q]
				var nn: Vector3 = (c[3] - c[0]).cross(c[1] - c[0]).normalized(); nn = up if q == 2 else nn * signf(nn.x) * (1.0 if q == 0 else -1.0); for q3: Array in [[0, 1, 2], [0, 2, 3]]: _tri(s, q3.map(func(v: int) -> Array: return [c[v], nn, uv[v]]), nn)
	else:
		for i in n:                                                                         # um cilindro com espiral na boca de cima, um pouco mais alto que a folha
			var a0 := TAU * i / n; var a1 := TAU * (i + 1) / n; var d0 := Vector3(cos(a0), 0, sin(a0)); var d1 := Vector3(cos(a1), 0, sin(a1)); var r := 0.24; var y1 := Vector3(0, 1.10, 0)
			var uv := func(d: Vector3, y: float) -> Vector2: return Vector2(0.02 + 0.05 * (0.5 + 0.5 * d.x), 0.95 - y * 0.8)
			var p := [[d0 * r, d0, uv.call(d0, 0.0)], [d1 * r, d1, uv.call(d1, 0.0)], [d1 * r + y1, d1, uv.call(d1, 1.0)], [d0 * r + y1, d0, uv.call(d0, 1.0)]]; _tri(s, [p[0], p[1], p[2]], d0); _tri(s, [p[0], p[2], p[3]], d0)
			_tri(s, [y1, d1 * r + y1, d0 * r + y1].map(func(v: Vector3) -> Array: return [v, Vector3.UP, Vector2(0.93 + v.x * 0.2, 0.08 + v.z * 0.2)]), Vector3.UP)
	s.index(); _malhas[nome] = s.commit(); return _malhas[nome]

func centro() -> Vector3: return global_position + Vector3(0, alto * 0.6, 0.6)
func topo() -> float: return global_position.y + alto
func de_pe() -> bool: return not _fim and _abre > 0.35

func _gasta(dano: float, p: Vector3) -> void:
	gasto += dano; parados += 1; _flash = 1.0; Sound.toca("papel", 0.0, randf_range(0.7, 0.85)); Sound.toca("bloqueio", -10.0, 0.8); Game.combate.fx.respingo(p, Vector3(signf(p.x - global_position.x), 0.5, 0.3), 3.0, 10, [Color("8a6a3c"), Color("f3e6c4")], 0.10, 0.5); if gasto >= RESISTE * ficha.duracao / 8.0: some()

## Um golpe (ou orbe) em `p`, vindo de `de`: a parede está no meio do caminho?
func para(p: Vector3, r: float, dano: float, de: Vector3) -> bool:
	if not de_pe(): return false
	var x := global_position.x; var j := Game.jogador.global_position; if j.y > topo() - 0.25 or p.y > topo() + r * 0.6: return false
	var bate_ := absf(p.x - x) < r + GROSSO * 0.5 if r < 0.3 else (de.x - x) * (j.x - x) < 0.0 and absf(p.x - x) < r + 1.4      # o projétil só para quando chega nela
	if bate_: _gasta(dano, Vector3(x + signf(de.x - x) * GROSSO * 0.6, clampf(p.y, global_position.y + 0.3, topo()), 0.5))
	return bate_

## O que não passa por CombatManager.golpe_em (ondas, espinhos) e chega direto nele pelo outro lado.
func absorve(dano: float, de: Vector3) -> bool:
	var x := global_position.x; var j := Game.jogador.global_position; if not de_pe() or j.y > topo() - 0.25 or (de.x - x) * (j.x - x) >= 0.0 or absf(j.x - x) > 5.0: return false
	_gasta(dano, Vector3(x + signf(de.x - x) * GROSSO * 0.6, global_position.y + 0.8, 0.5)); return true

func _age(dt: float) -> void:
	_abre = minf(_abre + dt / 0.34, 1.0); var u := 1.0 - pow(1.0 - _abre, 2.6); _folha.scale.z = maxf(u, 0.05); for k in 2: var v := 0.5 + (0.5 if k else -0.5) * u; _rolos[k].position = Vector3(_x(0.5 + (0.5 if k else -0.5)) * u, 0, (v - 0.5) * LARGO); _rolos[k].rotation.y = (1.0 - u) * 9.0 * (1.0 if k else -1.0)
	var cs: CollisionShape3D = _corpo_.get_child(0); if cs.disabled and _abre > 0.35: var j := Game.jogador; if absf(j.global_position.x - global_position.x) > GROSSO * 0.5 + 0.28 or j.global_position.y > topo(): cs.set_deferred("disabled", false)      # nunca nasce por cima dele
	_flash = maxf(_flash - dt * 5.0, 0.0); param("flash", _flash * 0.22); _folha.rotation.z = 0.03 * _flash * sin(t * 50.0)
	if not de_pe(): return
	var x := global_position.x
	for e: InkEnemy in Game.combate.inimigos:
		if not e.vivo() or not e.hostil or e.global_position.y > topo() - 0.1: _lado_de.erase(e); continue
		var d := e.global_position.x - x; var perto := e.raio + GROSSO * 0.5; if absf(d) > perto + 1.2: _lado_de.erase(e); continue
		if not _lado_de.has(e): _lado_de[e] = signf(d) if absf(d) > 0.01 else lado
		var s: float = _lado_de[e]; if d * s > perto: continue
		if e.chefe(): e.atrasa(0.0, 0.3); e.global_position.x = move_toward(e.global_position.x, x + s * perto, dt * 2.0); continue
		e.global_position.x = x + s * perto
		if t > float(_cola.get(e, -9.0)): _cola[e] = t + COLA + 1.1; e.prende(COLA); _flash = maxf(_flash, 0.4); Sound.toca("papel", -4.0, 1.2); Game.combate.fx.respingo(e.centro() - Vector3(s * e.raio, 0, 0), Vector3(s, 0.4, 0.3), 2.4, 8, [Color("8a6a3c"), Color("f3e6c4")], 0.09, 0.5)

func _exit_tree() -> void: if Game.combate: Game.combate.muralhas.erase(self)
func some() -> void:
	if _fim: return
	super(); (_corpo_.get_child(0) as CollisionShape3D).set_deferred("disabled", true); Game.combate.muralhas.erase(self); Sound.toca("papel", -2.0, 0.6); Game.combate.fx.respingo(global_position + Vector3(0, alto * 0.6, 0.5), Vector3.UP, 4.0, 18, [Color("8a6a3c"), Color("f3e6c4")], 0.14, 0.8)
