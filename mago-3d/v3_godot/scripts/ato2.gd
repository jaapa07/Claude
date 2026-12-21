class_name Ato2
extends Node3D
## O segundo ato da história (capítulos 5 a 8) e as tarefas livres. Funciona junto com Missoes, que guarda a
## lista, os faróis e o progresso; aqui ficam as peças e as regras de cada missão:
##  5 Bosque: alcançar os Lumes fugitivos; cortar as raízes podres da Árvore-Mãe.
##  6 Ruínas: girar os espelhos até a luz chegar à estátua; aguentar a Vigília (três ondas).
##  7 Inverno: derreter o gelo que prende os aprendizes; levar a chama de braseiro em braseiro contra o tempo.
##  8 Fenda: quebrar as âncoras (cada uma troca de elemento); vencer o Arauto do Vazio e fechar o rasgo.
##  Livres: despertar os dez cristais do vale e os Contratos da Ordem (caçadas que se renovam).

const MISSOES := [
	{"id": "lumes", "cap": 5, "titulo": "Os Lumes Perdidos", "resumo": "Alcance as 6 luzes do bosque. Elas fogem uma vez antes de confiar em você.", "progresso": "0/6", "cor": Color("7fffe0"),
		"lore": "Os Lumes são as lembranças da Árvore-Mãe. Sem eles, ela dormia sem sonhar."},
	{"id": "arvore", "cap": 5, "titulo": "A Árvore-Mãe", "resumo": "Destrua as 5 raízes podres. Ar corta melhor; Água quase não faz efeito.", "progresso": "0/5", "cor": Color("9ad04a"),
		"lore": "A Árvore-Mãe abriu os olhos e disse um nome que ninguém ouvia há mil anos. Era o seu."},
	{"id": "espelhos", "cap": 6, "titulo": "A Luz do Arquimago", "resumo": "Acerte os espelhos para girá-los até o raio chegar à estátua. O Ar gira ao contrário.", "progresso": "0/4", "cor": Color("ffd860"),
		"lore": "O primeiro arquimago não deixou livro nenhum. Deixou uma luz, para quem tivesse paciência."},
	{"id": "vigilia", "cap": 6, "titulo": "A Vigília", "resumo": "Entre no círculo das ruínas e resista a três ondas.", "progresso": "", "cor": Color("ff9a5a"),
		"lore": "Toda ordem tem uma noite em que só resta um de pé. Naquela noite, foi você."},
	{"id": "aprendizes", "cap": 7, "titulo": "Presos no Gelo", "resumo": "Liberte os 4 aprendizes. Fogo derrete rápido, Terra quebra, Água só engrossa o gelo.", "progresso": "0/4", "cor": Color("9fe6ff"),
		"lore": "Eles tinham vindo procurar o inverno. O inverno os encontrou primeiro."},
	{"id": "chama", "cap": 7, "titulo": "A Chama Levada", "resumo": "Pegue a chama no arco de gelo e acenda os 5 braseiros antes que ela se apague.", "progresso": "0/5", "cor": Color("ffa040"),
		"lore": "Um inverno só termina quando alguém carrega o fogo até o fim, com as próprias mãos."},
	{"id": "ancoras", "cap": 8, "titulo": "As Âncoras da Fenda", "resumo": "Quebre as 4 âncoras. Cada uma troca de elemento: olhe a cor e use a fraqueza.", "progresso": "0/4", "cor": Color("ff5a9a"),
		"lore": "Alguém prendeu o rasgo aberto, com quatro pregos de pedra. Alguém queria que ele ficasse assim."},
	{"id": "arauto", "cap": 8, "meta": 1, "conta": 0, "titulo": "O Arauto do Vazio", "resumo": "Sem as âncoras, o Arauto vem em pessoa. Vença-o e feche a Fenda.", "progresso": "", "cor": Color("b060ff"),
		"lore": "O Arauto pediu silêncio, e o vale respondeu com música. A Fenda se fechou. As estrelas, enfim, em ordem."},
	{"id": "cristais", "cap": -1, "livre": true, "desde": 2, "titulo": "Canção dos Cristais", "resumo": "", "progresso": "0/10", "cor": Color("9fe0ff"),
		"lore": "Dez cristais, dez notas. Juntos, tocam a canção que segura o céu no lugar."},
	{"id": "contrato", "cap": -1, "livre": true, "desde": 3, "titulo": "Contrato", "resumo": "", "progresso": "", "cor": Color("ffd36a"), "lore": ""},
]
const COR_LUME := Color("8fffe8")

var ms: Missoes
var inimigos: Inimigos
var lumes: Array = []
var raizes: Array = []
var espelhos: Array = []
var presos: Array = []
var braseiros: Array = []
var ancoras: Array = []
var cristais: Array = []
var achados: Array = []
var contrato := {"tipo": "", "n": 0, "conta": 0, "feitos": 0}
var vigilia := {"onda": 0, "estado": "dormindo", "t": 0.0, "vivos": []}
var chama := {"viva": false, "t": 0.0, "passo": 0}
var _chama_no: Node3D
var _anel: MeshInstance3D
var _t := 0.0
var _mi := 0.0


func montar() -> void:
	for m in MISSOES:
		var d: Dictionary = m.duplicate()
		d["feito"] = false
		d["x"] = 0.0
		d["z"] = 0.0
		ms.lista.append(d)
	seed(77)
	_montar_lumes()
	_montar_raizes()
	_montar_espelhos()
	_montar_vigilia()
	_montar_presos()
	_montar_braseiros()
	_montar_ancoras()
	_montar_cristais()
	randomize()
	_posicionar("espelhos", _c("ruinas"))
	_posicionar("vigilia", _c("ruinas"))
	_posicionar("arvore", _c("bosque"))
	_posicionar("arauto", _c("fenda"))
	_posicionar("contrato", Vector2(0, 0))


func _c(id: String) -> Vector2:
	return Vector2(Cenario.REGIOES[id]["x"], Cenario.REGIOES[id]["z"])


func _pos(p: Vector2, alto := 0.0) -> Vector3:
	return Vector3(p.x, ms.magias.chao(p.x, p.y) + alto, p.y)


func _posicionar(id: String, p: Vector2) -> void:
	var m := ms.missao(id)
	m["x"] = p.x
	m["z"] = p.y


func _aviso(t: String, c: Color) -> void:
	ms.aviso.emit(t, c)


func _progresso(id: String, t: String) -> void:
	var m := ms.missao(id)
	if m["progresso"] != t:
		m["progresso"] = t
		ms.mudou.emit()


# ------------------------------------------------------------ peças
func _montar_lumes() -> void:
	var c := _c("bosque")
	for k in 6:
		var p := c + Vector2.from_angle(TAU * k / 6.0 + 0.3) * (11.0 + 5.0 * (k % 3))
		var no := Node3D.new()
		add_child(no)
		no.global_position = _pos(p, 1.4)
		var s := SphereMesh.new()
		s.radius = 0.2
		s.height = 0.4
		ms._malha(s, Cenario.toon(Color("d8fff6"), COR_LUME * 0.8), no)
		for q in 2:
			var asa := ms._malha(Formas.folha(0.28, 0.5, 0.2), ms._mat_aditivo(Color(COR_LUME, 0.5)), no, Vector3(0, 0.05, 0.05))
			asa.rotation = Vector3(0.4, 0, 1.0 if q else -1.0)
		var r := ms.magias._rastro([COR_LUME, Color.WHITE], 0.14, 0.9, 16, 0.3)
		no.add_child(r)
		no.visible = false
		lumes.append({"no": no, "p": p, "fugas": 0, "pego": false, "f": randf() * TAU, "alvo": p})


func _montar_raizes() -> void:
	var c := _c("bosque")
	var podre := Cenario.toon(Color("5a3a5a"), Color(0.08, 0.0, 0.1), true)
	var esp := Cenario.toon(Color("b8e04a"), Color(0.3, 0.5, 0.05))
	var laco := func(p: Vector3) -> Vector3: return p + Vector3(sin(p.y * 1.7) * 0.5, 0, cos(p.y * 1.4) * 0.35 - 0.35)
	for k in 5:
		var p := c + Vector2.from_angle(TAU * k / 5.0 + 0.5) * 6.6
		var a := ms._alvo(_pos(p), 1.2, 1.1, 1.7)
		for q in 4:
			var giro := TAU * q / 4.0 + k
			ms._malha(Formas.torno([Vector2(0.34, -0.4), Vector2(0.26, 0.7), Vector2(0.17, 1.6), Vector2(0, 2.6)], 9, laco), podre, a, Vector3(cos(giro), 0, sin(giro)) * 0.45).rotation.y = giro
			for e in 3:
				ms._malha(Formas.torno([Vector2(0.07, 0), Vector2(0, 0.32)], 5), esp, a, Vector3(cos(giro) * 0.7, 0.4 + e * 0.5, sin(giro) * 0.7)).rotation = Vector3(sin(giro), 0, -cos(giro))
		a.dados = {"tipo": "raiz", "vida": 3.0, "viva": true}
		a.miravel = false
		raizes.append(a)


func _montar_espelhos() -> void:
	var c := _c("ruinas")
	# o sol entra pelo primeiro; cada um aponta para o próximo e o último para a estátua
	var ps: Array = [Vector2(-9.5, -5.0), Vector2(7.5, -9.0), Vector2(9.0, 7.0), Vector2(-7.0, 8.5)]
	var pedra := Cenario.toon(Color("b8ac94"), Color.BLACK, true)
	var ouro := Cenario.toon(Color("e0b04a"), Color(0.15, 0.09, 0.0), true)
	for k in 4:
		var p: Vector2 = c + ps[k]
		var a := ms._alvo(_pos(p), 0.95, 1.7, 1.5)
		ms._malha(Formas.torno([Vector2(0.75, -0.3), Vector2(0.75, 0.2), Vector2(0.4, 0.3), Vector2(0.34, 1.0), Vector2(0.55, 1.1), Vector2(0, 1.12)], 8, Callable(), true), pedra, a)
		var cab := Node3D.new()
		a.add_child(cab)
		cab.position.y = 1.95
		var aro := TorusMesh.new()
		aro.inner_radius = 0.62
		aro.outer_radius = 0.76
		aro.rings = 24
		aro.ring_segments = 8
		ms._malha(aro, ouro, cab).rotation.x = PI / 2
		var disco := CylinderMesh.new()
		disco.top_radius = 0.63
		disco.bottom_radius = 0.63
		disco.height = 0.08
		disco.radial_segments = 24
		var vidro := Cenario.toon(Color("cfeaff"), Color(0.1, 0.18, 0.25))
		ms._malha(disco, vidro, cab).rotation.x = PI / 2
		ms._malha(Formas.torno([Vector2(0.09, 0), Vector2(0, 0.5)], 6, Callable(), true), ouro, cab, Vector3(0, 0, -0.1)).rotation.x = -PI / 2
		var feixe := _feixe()
		var alvo: Vector2 = c + (ps[k + 1] if k < 3 else Vector2.ZERO)
		var d := alvo - p
		a.dados = {"tipo": "espelho", "idx": k, "cab": cab, "vidro": vidro, "feixe": feixe, "certo": atan2(-d.x, -d.y), "dist": d.length(), "k": 1 + (k * 2 + 1) % 5, "giro": 0.0}
		a.dados["giro"] = a.dados["certo"] + a.dados["k"] * TAU / 6.0
		cab.rotation.y = a.dados["giro"]
		a.miravel = false
		espelhos.append(a)
	_raios()


func _feixe() -> MeshInstance3D:
	var cm := CylinderMesh.new()
	cm.top_radius = 0.09
	cm.bottom_radius = 0.09
	cm.height = 1.0
	cm.radial_segments = 8
	cm.rings = 1
	var mi := ms._malha(cm, ms._mat_aditivo(Color(1.0, 0.82, 0.4, 0.75)), self)
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	mi.visible = false
	return mi


func _estender(f: MeshInstance3D, a: Vector3, b: Vector3) -> void:
	var d := b - a
	f.global_transform = Transform3D(Basis(Quaternion(Vector3.UP, d.normalized())) * Basis.from_scale(Vector3(1, d.length(), 1)), (a + b) * 0.5)


## Desenha o caminho da luz: segue de espelho em espelho enquanto cada um aponta para o próximo.
func _raios() -> int:
	var aceso := true
	var certos := 0
	for e in espelhos:
		var d: Dictionary = e.dados
		var f: MeshInstance3D = d["feixe"]
		f.visible = aceso and _mostrar_ruinas()
		(d["vidro"] as ShaderMaterial).set_shader_parameter("emissao", Color(1.0, 0.75, 0.3) if f.visible else Color(0.1, 0.18, 0.25))
		if f.visible:
			var o: Vector3 = e.global_position + Vector3(0, 1.95, 0)
			var giro: float = d["giro"]
			var dir := Vector3(-sin(giro), 0, -cos(giro))
			var fim := o + dir * float(d["dist"])
			if d["k"] == 0:
				if d["idx"] < 3:
					fim = espelhos[d["idx"] + 1].global_position + Vector3(0, 1.95, 0)
				else:
					fim = ms.cenario.estatua["pos"] + Vector3(0, 3.6, 0)
			_estender(f, o, fim)
		if aceso and d["k"] == 0:
			certos += 1
		else:
			aceso = false
	return certos


func _mostrar_ruinas() -> bool:
	return ms.capitulo >= 6


func _montar_vigilia() -> void:
	_anel = ms.magias._plano_textura(ms.magias.tex_circulo, Color("ffb060"), 22.0, true)
	_anel.global_position = _pos(_c("ruinas"), 0.25)
	_anel.visible = false


func _montar_presos() -> void:
	var c := _c("gelo")
	var gelo := StandardMaterial3D.new()
	gelo.albedo_color = Color(0.6, 0.87, 1.0, 0.45)
	gelo.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	gelo.roughness = 0.1
	gelo.emission_enabled = true
	gelo.emission = Color(0.08, 0.2, 0.3)
	var cores := [Color("c8503a"), Color("4a9a50"), Color("d0a040"), Color("8a58c0")]
	for k in 4:
		var p := c + Vector2.from_angle(TAU * k / 4.0 + 0.55) * (12.5 + 3.5 * (k % 2))
		var a := ms._alvo(_pos(p), 1.15, 1.2, 1.6)
		var ap := _aprendiz(cores[k])
		a.add_child(ap)
		ap.rotation.y = randf() * TAU
		var bl := ms._malha(Formas.pedra(Vector3(1.15, 1.6, 1.1), 90 + k, true, 0.1), gelo.duplicate(), a, Vector3(0, 1.1, 0))
		a.dados = {"tipo": "preso", "vida": 3.0, "bloco": bl, "aprendiz": ap, "livre": false, "cor": cores[k]}
		a.miravel = false
		presos.append(a)


## Aprendiz da Ordem: túnica, capuz pontudo e olhos.
func _aprendiz(cor: Color) -> Node3D:
	var n := Node3D.new()
	var tun := Cenario.toon(cor, Color.BLACK, true)
	var pele := Cenario.toon(Color("f0c49a"))
	ms._malha(Formas.torno([Vector2(0.38, 0), Vector2(0.3, 0.45), Vector2(0.2, 0.85), Vector2(0.24, 1.0), Vector2(0, 1.05)], 14), tun, n)
	ms._malha(SphereMesh.new(), pele, n, Vector3(0, 1.22, -0.02)).scale = Vector3(0.44, 0.44, 0.42)
	ms._malha(Formas.torno([Vector2(0.42, 0), Vector2(0.38, 0.05), Vector2(0.23, 0.1), Vector2(0.12, 0.45), Vector2(0, 0.75)], 14, func(p: Vector3) -> Vector3: return p + Vector3(0, 0, p.y * p.y * 0.5)), tun, n, Vector3(0, 1.33, 0))
	var olho := Cenario.toon(Color("241a30"))
	for lado in [-1.0, 1.0]:
		ms._malha(SphereMesh.new(), olho, n, Vector3(0.08 * lado, 1.23, -0.215)).scale = Vector3(0.05, 0.075, 0.03)
		ms._malha(Formas.torno([Vector2(0.11, 0), Vector2(0.07, 0.4), Vector2(0, 0.42)], 8), tun, n, Vector3(0.36 * lado, 0.5, -0.05)).rotation.z = 0.4 * lado
		ms._malha(SphereMesh.new(), pele, n, Vector3(0.37 * lado, 0.5, -0.05)).scale = Vector3.ONE * 0.13
	return n


func _montar_braseiros() -> void:
	var c := _c("gelo")
	var t := Cenario.trilha("gelo")
	var ps: Array = [t[t.size() - 5] + Vector2(1.0, 3.6)]  # o primeiro, ao lado do arco, já está aceso
	for k in 5:
		ps.append(c + Vector2.from_angle(2.0 + k * 1.15) * (15.0 if k % 2 == 0 else 19.0))
	var ferro := Cenario.toon(Color("5a5e78"), Color.BLACK, true)
	for k in ps.size():
		var no := Node3D.new()
		add_child(no)
		no.global_position = _pos(ps[k])
		ms._malha(Formas.torno([Vector2(0.6, -0.2), Vector2(0.3, 0.15), Vector2(0.18, 0.7), Vector2(0.62, 1.05), Vector2(0.55, 1.1), Vector2(0, 0.95)], 8, Callable(), true), ferro, no)
		var fogo := _fogo(no, Vector3(0, 1.25, 0), 0.5)
		fogo.visible = k == 0
		var luz := OmniLight3D.new()
		luz.light_color = Color("ff9a40")
		luz.light_energy = 0.0 if k else 1.6
		luz.omni_range = 8.0
		luz.position.y = 1.8
		no.add_child(luz)
		var circ := ms.magias._plano_textura(ms.magias.tex_circulo, Color("ffb050"), 4.4, true)
		circ.global_position = no.global_position + Vector3(0, 0.15, 0)
		circ.visible = false
		braseiros.append({"no": no, "p": ps[k], "fogo": fogo, "luz": luz, "circ": circ, "aceso": k == 0})
	_chama_no = Node3D.new()
	add_child(_chama_no)
	_fogo(_chama_no, Vector3.ZERO, 0.32)
	var l := OmniLight3D.new()
	l.light_color = Color("ffa050")
	l.light_energy = 2.0
	l.omni_range = 9.0
	_chama_no.add_child(l)
	_chama_no.visible = false


func _fogo(pai: Node3D, pos: Vector3, tam: float) -> CPUParticles3D:
	var f := ms.magias._particulas(18, [Color("ffd060"), Color("ff7a1e"), Color("ff4a2a")], tam, 0.7)
	f.emission_shape = CPUParticles3D.EMISSION_SHAPE_SPHERE
	f.emission_sphere_radius = tam * 0.5
	f.direction = Vector3.UP
	f.spread = 12
	f.initial_velocity_min = tam * 2.0
	f.initial_velocity_max = tam * 4.5
	f.gravity = Vector3.ZERO
	f.emitting = true
	pai.add_child(f)
	f.position = pos
	return f


func _montar_ancoras() -> void:
	var c := _c("fenda")
	var pedra := Cenario.toon(Color("4a3a58"), Color.BLACK, true)
	for k in 4:
		var p := c + Vector2.from_angle(TAU * k / 4.0 + 0.4) * 14.0
		var a := ms._alvo(_pos(p), 1.1, 1.9, 2.0)
		ms._malha(Formas.torno([Vector2(1.0, -0.4), Vector2(0.9, 0.3), Vector2(0.45, 0.5), Vector2(0.4, 0.9), Vector2(0, 0.95)], 6, Callable(), true), pedra, a)
		var mc := Cenario.toon(Color.WHITE, Color.WHITE, true)
		var cr := ms._malha(Formas.torno([Vector2(0, -1.2), Vector2(0.5, 0), Vector2(0, 1.6)], 6, Callable(), true), mc, a, Vector3(0, 2.4, 0))
		var f := _feixe()
		(f.material_override as StandardMaterial3D).albedo_color = Color(1.0, 0.3, 0.65, 0.5)
		_estender(f, a.global_position + Vector3(0, 2.6, 0), ms.cenario.portal["pos"])
		a.dados = {"tipo": "ancora", "vida": 5.0, "viva": true, "el": k, "t": 7.0 + k, "cristal": cr, "mat": mc, "feixe": f}
		a.miravel = false
		_pintar_ancora(a)
		ancoras.append(a)


func _pintar_ancora(a: Missoes.Alvo) -> void:
	var cor: Color = Magias.ELEMENTOS[Magias.ORDEM_ELEMENTOS[a.dados["el"]]]["cor"]
	(a.dados["mat"] as ShaderMaterial).set_shader_parameter("cor", cor)
	(a.dados["mat"] as ShaderMaterial).set_shader_parameter("emissao", cor * 0.5)


func _montar_cristais() -> void:
	for c in ms.mundo.info["cristais"]:
		var p := Vector2(c["x"], c["z"])
		var halo := ms.magias._plano_textura(ms.magias.tex_circulo, Color("9fe0ff"), 5.0, true)
		halo.global_position = _pos(p, 0.15)
		halo.visible = false
		cristais.append({"p": p, "halo": halo})


# ------------------------------------------------------------ progresso
## Liga e desliga as peças conforme o capítulo (chamado quando o capítulo abre ou o jogo é retomado).
func atualizar() -> void:
	var a := func(id: String) -> bool: return ms.ativa(id)
	for l in lumes:
		(l["no"] as Node3D).visible = a.call("lumes") and not l["pego"]
	for r in raizes:
		r.visible = not ms.missao("arvore")["feito"] and r.dados["viva"]
		r.miravel = a.call("arvore") and r.dados["viva"]
	for e in espelhos:
		e.miravel = a.call("espelhos")
	_raios()
	for p in presos:
		p.visible = not ms.missao("aprendizes")["feito"]
		p.miravel = a.call("aprendizes") and not p.dados["livre"]
	for an in ancoras:
		an.visible = an.dados["viva"] and not ms.missao("ancoras")["feito"]
		an.miravel = a.call("ancoras") and an.dados["viva"]
		(an.dados["feixe"] as Node3D).visible = an.visible and ms.capitulo >= 7
	for k in cristais.size():
		(cristais[k]["halo"] as Node3D).visible = k in achados
	_anel.visible = a.call("vigilia")
	if contrato["tipo"] == "" and ms.capitulo >= 3:
		_novo_contrato()
	_mostrar_contrato()
	if ms.capitulo == 8 and ms.missao("ancoras")["feito"] and not ms.missao("arauto")["feito"]:
		inimigos.invocar_arauto()


func estado() -> Dictionary:
	return {"cristais": achados, "contrato": contrato}


func restaurar(e: Dictionary) -> void:
	for k in e.get("cristais", []):
		achados.append(int(k))
	var c: Dictionary = e.get("contrato", {})
	if Inimigos.TIPOS.has(c.get("tipo", "")):
		contrato = {"tipo": c["tipo"], "n": int(c["n"]), "conta": int(c["conta"]), "feitos": int(c["feitos"])}
	ms.missao("cristais")["progresso"] = "%d/10" % achados.size()
	if ms.missao("arvore")["feito"]:
		ms.cenario.curar_arvore(false)
	if ms.missao("espelhos")["feito"]:
		for x in espelhos:
			x.dados["k"] = 0
			x.dados["giro"] = x.dados["certo"]
			(x.dados["cab"] as Node3D).rotation.y = x.dados["certo"]
		ms.cenario.acender_estatua()
	if ms.missao("aprendizes")["feito"]:
		_na_praca()
	if ms.missao("chama")["feito"]:
		for b in braseiros:
			_acender(b, false)
	if ms.missao("arauto")["feito"]:
		ms.cenario.fechar_portal(false)


# ------------------------------------------------------------ magias chegando
func impacto(pos: Vector3, els: Array, raio: float, atingido: Node3D, forca: float) -> void:
	if atingido is Missoes.Alvo and (atingido as Missoes.Alvo).dados.get("tipo", "") == "espelho" and ms.ativa("espelhos"):
		_girar_espelho(atingido, -1 if els == ["ar"] else 1)
	for a in raizes + presos + ancoras:
		var al := a as Missoes.Alvo
		if not al.miravel:
			continue
		if al == atingido or (Vector2(al.global_position.x - pos.x, al.global_position.z - pos.z).length() < raio + al.raio_alvo and absf(al.global_position.y - pos.y) < 5.0):
			match al.dados["tipo"]:
				"raiz": _reagir_raiz(al, els, forca)
				"preso": _reagir_preso(al, els, forca)
				"ancora": _reagir_ancora(al, els, forca)


func _maior(els: Array, tabela: Dictionary) -> float:
	var m := 0.0
	for e in els:
		m = maxf(m, tabela.get(e, 0.0))
	return m


func _balancar(a: Node3D) -> void:
	var tw := create_tween()
	tw.tween_property(a, "scale", Vector3(1.12, 0.9, 1.12), 0.06)
	tw.tween_property(a, "scale", Vector3.ONE, 0.25).set_trans(Tween.TRANS_BACK)


func _contar(lista: Array, chave: String, valor: bool) -> int:
	return lista.filter(func(x): return x.dados[chave] == valor).size()


func _reagir_raiz(a: Missoes.Alvo, els: Array, forca: float) -> void:
	a.dados["vida"] -= _maior(els, {"ar": 1.6, "fogo": 1.0, "terra": 0.8, "agua": 0.4}) * forca
	_balancar(a)
	ms.magias.explosao(a.global_position + Vector3(0, 1.2, 0), 14, [Color("8a5a8a"), Color("b8e04a")], 3.0, 0.2, 0.6)
	if "ar" in els:
		ms._descobrir("raiz_ar", "O vento poda", "Raiz podre não aguenta lâmina de vento: o Ar corta o que a Terra segura.")
	if a.dados["vida"] > 0:
		return
	a.dados["viva"] = false
	a.miravel = false
	ms.magias.alvos.erase(a)
	ms.magias.explosao(a.global_position + Vector3(0, 1, 0), 60, [Color("9ad04a"), Color("7fffe0"), Color("5a3a5a")], 6.0, 0.3, 1.0)
	Som.tocar("criatura_morre", 0.0, 0.1, a.global_position)
	create_tween().tween_property(a, "scale", Vector3(0.01, 0.01, 0.01), 0.5).finished.connect(a.hide)
	inimigos.convocar("cepo", a.global_position + (a.global_position - ms.cenario.arvore["pos"]).normalized() * 3.0)
	var n := _contar(raizes, "viva", false)
	_progresso("arvore", "%d/5" % n)
	ms.jogador.ganhar_xp(12)
	if n == 5:
		ms.cenario.curar_arvore()
		ms._concluir("arvore")
	else:
		_aviso("Raiz destruída (%d/5). Um Cepo saiu da terra!" % n, Color("b8e04a"))


func _girar_espelho(a: Missoes.Alvo, sentido: int) -> void:
	var d: Dictionary = a.dados
	d["k"] = posmod(int(d["k"]) + sentido, 6)
	d["giro"] = d["certo"] + d["k"] * TAU / 6.0
	Som.tocar("impacto_magico", -3.0, 0.1, a.global_position)
	var cab: Node3D = d["cab"]
	create_tween().tween_property(cab, "rotation:y", cab.rotation.y + wrapf(d["giro"] - cab.rotation.y, -PI, PI), 0.3).set_trans(Tween.TRANS_BACK)
	var n := _raios()
	_progresso("espelhos", "%d/4" % n)
	if n == 4:
		for e in espelhos:
			e.miravel = false
		ms.cenario.acender_estatua()
		var p: Vector3 = ms.cenario.estatua["pos"] + Vector3(0, 6, 0)
		ms.magias.explosao(p, 120, [Color("ffe08a"), Color.WHITE], 9.0, 0.35, 1.6, -1.0, 1.0)
		ms.magias.clarao(p, Color("ffd860"), 30.0, 1.2)
		ms.jogador.ganhar_xp(30)
		ms._concluir("espelhos")
	elif d["k"] == 0:
		ms._descobrir("espelho_luz", "Luz tem memória", "Cada espelho das ruínas lembra para onde a luz deveria ir. Basta ajudar.")


func _reagir_preso(a: Missoes.Alvo, els: Array, forca: float) -> void:
	var d: Dictionary = a.dados
	var f := _maior(els, {"fogo": 1.5, "terra": 1.0, "ar": 0.5})
	if f == 0.0:
		d["vida"] = minf(3.5, d["vida"] + 0.3)
		_aviso("A água congelou e engrossou o gelo!", Color("9fe6ff"))
		ms._descobrir("gelo_agua", "Água vira gelo", "No Vale do Inverno Preso, toda água lançada congela no ar.")
	else:
		d["vida"] -= f * forca
		if "fogo" in els:
			ms._descobrir("gelo_fogo", "Degelo", "O Fogo derrete o inverno preso sem ferir quem está dentro.")
	_balancar(a)
	Som.tocar("magia_gelo", -4.0, 0.1, a.global_position)
	ms.magias.explosao(a.global_position + Vector3(0, 1.2, 0), 18, [Color("c8f0ff"), Color.WHITE], 3.5, 0.2, 0.7)
	(d["bloco"] as Node3D).scale = Vector3.ONE * (0.72 + 0.09 * clampf(d["vida"], 0.0, 3.5))
	if d["vida"] > 0:
		return
	d["livre"] = true
	a.miravel = false
	ms.magias.alvos.erase(a)
	(d["bloco"] as Node3D).visible = false
	ms.magias.explosao(a.global_position + Vector3(0, 1.1, 0), 70, [Color("c8f0ff"), Color.WHITE, Color("ffe08a")], 7.0, 0.3, 1.0)
	var ap: Node3D = d["aprendiz"]
	var tw := create_tween()
	for k in 3:  # pula de alegria e volta para a vila num clarão
		tw.tween_property(ap, "position:y", 0.7, 0.18).set_ease(Tween.EASE_OUT)
		tw.tween_property(ap, "position:y", 0.0, 0.18).set_ease(Tween.EASE_IN)
	tw.tween_interval(0.6)
	tw.tween_callback(func():
		ap.visible = false
		ms.magias.explosao(a.global_position + Vector3(0, 1, 0), 40, [d["cor"], Color.WHITE], 3.0, 0.25, 0.9, 0.0, 1.5))
	var n := _contar(presos, "livre", true)
	_progresso("aprendizes", "%d/4" % n)
	ms.jogador.ganhar_xp(15)
	if n == 4:
		_na_praca()
		ms._concluir("aprendizes")
	else:
		_aviso("Aprendiz libertado (%d/4)" % n, Color("9fe6ff"))


## Os aprendizes salvos passam a ficar na praça.
func _na_praca() -> void:
	for k in 4:
		var ap := _aprendiz(presos[k].dados["cor"])
		add_child(ap)
		var p := Vector2.from_angle(0.5 + k * 0.42) * 8.4
		ap.global_position = _pos(p)
		ap.rotation.y = atan2(p.x, p.y) + PI * 0.0
		ap.set_meta("praca", k)
		_moradores.append(ap)


var _moradores: Array = []


func _reagir_ancora(a: Missoes.Alvo, els: Array, forca: float) -> void:
	var d: Dictionary = a.dados
	var mult := Inimigos.multiplicador(els, Magias.ORDEM_ELEMENTOS[d["el"]])
	d["vida"] -= mult * 0.8 * forca
	_balancar(a)
	Som.tocar("impacto_magico", -2.0 if mult > 1.0 else -8.0, 0.1, a.global_position)
	ms.magias.explosao(a.global_position + Vector3(0, 2.4, 0), 30 if mult > 1.0 else 10, [Color("ff5a9a"), Color.WHITE], 5.0, 0.25, 0.6)
	if d["vida"] > 0:
		if mult < 1.0:
			_aviso("A âncora resiste a esse elemento. Olhe a cor dela.", Color("ff9ac0"))
		return
	d["viva"] = false
	a.miravel = false
	ms.magias.alvos.erase(a)
	(d["cristal"] as Node3D).visible = false
	(d["feixe"] as Node3D).visible = false
	ms.magias.explosao(a.global_position + Vector3(0, 2.4, 0), 100, [Color("ff5a9a"), Color("b060ff"), Color.WHITE], 9.0, 0.35, 1.2)
	ms.magias.camera.tremor = 0.6
	Som.tocar("guardiao_golpe", 0.0, 0.05, a.global_position)
	var n := _contar(ancoras, "viva", false)
	_progresso("ancoras", "%d/4" % n)
	ms.jogador.ganhar_xp(20)
	if n == 4:
		ms._concluir("ancoras")
		_aviso("A Fenda treme… algo está vindo.", Color("ff9ac0"))
		get_tree().create_timer(3.0).timeout.connect(atualizar)
	else:
		_aviso("Âncora quebrada (%d/4)" % n, Color("ff9ac0"))
		inimigos.convocar("lobo", a.global_position + Vector3(3, 0, 1))
		inimigos.convocar(["fagulha", "silfo"][n % 2], a.global_position + Vector3(-3, 0, 1))


# ------------------------------------------------------------ caçadas
func derrotou(tipo: String) -> void:
	if tipo != contrato["tipo"] or ms.capitulo < 3:
		return
	contrato["conta"] += 1
	if contrato["conta"] >= contrato["n"]:
		contrato["feitos"] += 1
		var xp: int = 40 + 10 * mini(contrato["feitos"], 6)
		ms.jogador.ganhar_xp(xp)
		_aviso("Contrato cumprido! +%d xp" % xp, Color("ffd36a"))
		Som.tocar("missao", -2.0, 0.0)
		cumpriu_contrato.emit(contrato["feitos"])
		_novo_contrato()
	_mostrar_contrato()


signal cumpriu_contrato(total: int)
signal cristais_completos


func _novo_contrato() -> void:
	var op: Array = []
	for c in Inimigos.CAMPOS:
		if c["cap"] <= ms.capitulo and c["tipo"] != contrato["tipo"] and not c["tipo"] in op:
			op.append(c["tipo"])
	if op.is_empty():
		return
	contrato["tipo"] = op.pick_random()
	contrato["n"] = randi_range(3, 5)
	contrato["conta"] = 0


func _mostrar_contrato() -> void:
	if contrato["tipo"] == "":
		return
	var m := ms.missao("contrato")
	m["titulo"] = "Caçar " + str(Inimigos.TIPOS[contrato["tipo"]]["nome"])
	m["progresso"] = "%d/%d" % [contrato["conta"], contrato["n"]]
	ms.mudou.emit()


# ------------------------------------------------------------ a cada quadro
func _process(dt: float) -> void:
	if ms == null or ms.jogador == null or ms.capitulo < 1:
		return
	_t += dt
	var jp := ms.jogador.global_position
	var j := Vector2(jp.x, jp.z)
	for ap in _moradores:
		(ap as Node3D).position.y = ms.magias.chao(ap.position.x, ap.position.z) + absf(sin(_t * 3.0 + ap.get_meta("praca"))) * 0.06
	_cristais(j)
	if ms.ativa("lumes"):
		_lumes(j, dt)
	if ms.capitulo >= 6 and ms.ativa("vigilia"):
		_vigilia(j, dt)
	if ms.ativa("chama"):
		_chama(j, jp, dt)
	for a in ancoras:
		if a.dados["viva"] and a.visible:
			(a.dados["cristal"] as Node3D).rotation.y = _t * 1.2
			a.dados["t"] -= dt
			if a.dados["t"] <= 0:
				a.dados["t"] = 7.0
				a.dados["el"] = (a.dados["el"] + 1) % 4
				_pintar_ancora(a)
	_mi -= dt
	if _mi <= 0:  # para onde apontam o mapa e a distância das missões
		_mi = 0.5
		_apontar(j)


func _perto(j: Vector2, pontos: Array) -> Vector2:
	var m := Vector2.ZERO
	var d := INF
	for p in pontos:
		if j.distance_squared_to(p) < d:
			d = j.distance_squared_to(p)
			m = p
	return m


func _apontar(j: Vector2) -> void:
	var xz := func(a) -> Vector2: return Vector2(a.global_position.x, a.global_position.z)
	if ms.ativa("lumes"):
		_posicionar("lumes", _perto(j, lumes.filter(func(l): return not l["pego"]).map(func(l): return l["p"])))
	if ms.ativa("aprendizes"):
		_posicionar("aprendizes", _perto(j, presos.filter(func(p): return not p.dados["livre"]).map(xz)))
	if ms.ativa("ancoras"):
		_posicionar("ancoras", _perto(j, ancoras.filter(func(p): return p.dados["viva"]).map(xz)))
	if ms.ativa("chama"):
		_posicionar("chama", braseiros[_proximo() if chama["viva"] else chama["passo"]]["p"])
	var falta: Array = []
	for k in cristais.size():
		if not k in achados:
			falta.append(cristais[k]["p"])
	if not falta.is_empty():
		_posicionar("cristais", _perto(j, falta))
	if contrato["tipo"] != "":
		_posicionar("contrato", _perto(j, Inimigos.CAMPOS.filter(func(c): return c["tipo"] == contrato["tipo"] and c["cap"] <= ms.capitulo).map(func(c): return Vector2(c["x"], c["z"]))))


func _cristais(j: Vector2) -> void:
	if ms.capitulo < 2 or achados.size() >= cristais.size():
		return
	for k in cristais.size():
		if k in achados or j.distance_to(cristais[k]["p"]) > 4.0:
			continue
		achados.append(k)
		var p := _pos(cristais[k]["p"])
		(cristais[k]["halo"] as Node3D).visible = true
		ms.magias.explosao(p + Vector3(0, 1.5, 0), 50, [Color("9fe0ff"), Color.WHITE], 5.0, 0.25, 1.2, 0.0, 1.0)
		Som.tocar("magia_arcana", -2.0, 0.0)
		ms.jogador.mp = 100.0
		ms.jogador.ganhar_xp(15)
		var n := achados.size()
		_progresso("cristais", "%d/10" % n)
		if n >= cristais.size():
			ms._concluir("cristais")
			cristais_completos.emit()
		else:
			_aviso("Cristal desperto (%d/10): mana cheia" % n, Color("9fe0ff"))


func _lumes(j: Vector2, dt: float) -> void:
	var c := _c("bosque")
	for l in lumes:
		if l["pego"]:
			continue
		var no: Node3D = l["no"]
		l["p"] = (l["p"] as Vector2).move_toward(l["alvo"], dt * 9.0)
		var p: Vector2 = l["p"]
		no.global_position = _pos(p, 1.4 + sin(_t * 2.0 + l["f"]) * 0.3)
		no.rotation.y += dt * 1.5
		var d := j.distance_to(p)
		if d < 5.5 and l["fugas"] < 1 and p.distance_to(l["alvo"]) < 0.5:
			l["fugas"] += 1
			# foge para longe do mago, sem sair do bosque nem entrar no tronco
			var a := (p - c).angle() + (0.9 if randf() < 0.5 else -0.9)
			l["alvo"] = c + Vector2.from_angle(a) * randf_range(9.0, 20.0)
			Som.tocar("esquiva", -8.0, 0.2, no.global_position)
			ms._descobrir("lume", "Luz arisca", "O Lume foge de quem chega. Na segunda vez, ele já lembra de você.")
		elif d < 1.9:
			l["pego"] = true
			no.visible = false
			ms.magias.explosao(no.global_position, 40, [COR_LUME, Color.WHITE], 4.0, 0.2, 1.0)
			Som.tocar("magia_arcana", -4.0, 0.12)
			ms.jogador.ganhar_xp(8)
			var n := lumes.filter(func(x): return x["pego"]).size()
			_progresso("lumes", "%d/6" % n)
			if n == 6:
				ms._concluir("lumes")
			else:
				_aviso("Lume recolhido (%d/6)" % n, COR_LUME)


const ONDAS := [["sentinela", "sentinela", "silfo"], ["silfo", "silfo", "golem", "sentinela"], ["sentinela", "sentinela", "fagulha", "fagulha", "ondina"]]


func _vigilia(j: Vector2, dt: float) -> void:
	var c := _c("ruinas")
	var dist := j.distance_to(c)
	var v := vigilia
	_anel.rotation.y += dt * 0.4
	if v["estado"] == "dormindo":
		if dist < 9.0 and not ms.ativa("espelhos"):  # primeiro a luz, depois a vigília
			v["estado"] = "pausa"
			v["onda"] = 0
			v["t"] = 3.0
			_aviso("A luz acordou os guardas. Resista a três ondas!", Color("ffb060"))
		return
	if dist > 32.0 or ms.jogador.morto > 0:
		inimigos.dispensar(v["vivos"])
		v["vivos"] = []
		v["estado"] = "dormindo"
		_progresso("vigilia", "")
		_aviso("A Vigília foi interrompida. Volte ao círculo para recomeçar.", Color("ff8a8a"))
		return
	if v["estado"] == "pausa":
		v["t"] -= dt
		if v["t"] <= 0:
			v["estado"] = "luta"
			var tipos: Array = ONDAS[v["onda"]]
			for k in tipos.size():
				v["vivos"].append(inimigos.convocar(tipos[k], _pos(c + Vector2.from_angle(TAU * k / tipos.size() + _t) * 11.0)))
			_progresso("vigilia", "onda %d/3" % (v["onda"] + 1))
			Som.tocar("guardiao_ruge", -4.0, 0.1)
		return
	v["vivos"] = v["vivos"].filter(func(i): return is_instance_valid(i) and not i.morto)
	if v["vivos"].is_empty():
		v["onda"] += 1
		if v["onda"] >= 3:
			v["estado"] = "fim"
			_anel.visible = false
			ms.jogador.ganhar_xp(40)
			ms._concluir("vigilia")
		else:
			v["estado"] = "pausa"
			v["t"] = 4.0
			ms.jogador.hp = minf(100.0, ms.jogador.hp + 35.0)
			_aviso("Onda vencida. Respire: +35 de vida.", Color("ffd36a"))


func _proximo() -> int:
	return mini(int(chama["passo"]) + 1, braseiros.size() - 1)


func _acender(b: Dictionary, festa := true) -> void:
	b["aceso"] = true
	(b["fogo"] as Node3D).visible = true
	(b["luz"] as OmniLight3D).light_energy = 1.6
	(b["circ"] as Node3D).visible = false
	if festa:
		var p: Vector3 = (b["no"] as Node3D).global_position + Vector3(0, 1.4, 0)
		ms.magias.explosao(p, 50, [Color("ffd060"), Color("ff7a1e")], 5.0, 0.3, 0.8)
		Som.tocar("impacto_fogo", 0.0, 0.05, p)


func _chama(j: Vector2, jp: Vector3, dt: float) -> void:
	var viva: bool = chama["viva"]
	var alvo: Dictionary = braseiros[_proximo() if viva else chama["passo"]]
	for b in braseiros:
		(b["circ"] as Node3D).visible = b == alvo
	(alvo["circ"] as Node3D).rotation.y += dt
	_chama_no.visible = viva
	if viva:
		_chama_no.global_position = jp + Vector3(0, 2.5 + sin(_t * 4.0) * 0.08, 0)
		chama["t"] -= dt
		_progresso("chama", "%d/5 · %d s" % [chama["passo"], ceili(chama["t"])])
		if chama["t"] <= 0 or ms.jogador.morto > 0:
			chama["viva"] = false
			_progresso("chama", "%d/5" % chama["passo"])
			_aviso("A chama se apagou. Volte ao último braseiro aceso.", Color("9fe6ff"))
			Som.tocar("negado")
			return
	if j.distance_to(alvo["p"]) > 2.6:
		return
	if viva:
		chama["passo"] += 1
		_acender(alvo)
		ms.jogador.ganhar_xp(10)
		if chama["passo"] >= 5:
			chama["viva"] = false
			_chama_no.visible = false
			for b in braseiros:
				(b["circ"] as Node3D).visible = false
			_progresso("chama", "5/5")
			ms._concluir("chama")
			return
		_aviso("Braseiro aceso (%d/5)! Corra para o próximo." % chama["passo"], Color("ffa040"))
	else:
		chama["viva"] = true
		_aviso("Você carrega a chama. Siga o losango no mapa!", Color("ffa040"))
		ms._descobrir("chama_levada", "Fogo emprestado", "A chama do arco de gelo vive poucos segundos longe de um braseiro.")
	var d: float = j.distance_to(braseiros[_proximo()]["p"])
	chama["t"] = 9.0 + d / 3.0
