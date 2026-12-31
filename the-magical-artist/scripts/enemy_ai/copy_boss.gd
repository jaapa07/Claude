class_name CopyBoss
extends BigBoss
## O vilão do mundo 2, com as duas caras (capítulo 18): "kellan", o amigo que luta com as páginas do jogador, e "copiador", o velho que segura a pena.
## Os dois aprendem: o mesmo tipo de golpe repetido passa a mal ferir, e ele o devolve em roxo. Golpe que ele não viu pega em cheio. Nunca pune quem é lento, só quem repete.

const TROCA := {"tonto": "medo", "morre": "triste", "dano": "susto"}
const DEVOLVE := {"corte": "lanca", "ponta": "lanca", "onca": "onca", "lobo": "onca"}
var cabeca: BoneAttachment3D
var _viu := {}                                 # tipo de golpe -> quantas vezes seguidas
var _disse := -9.0
var _s := 0.0

func _corpo() -> void:
	super._corpo(); if tipo != "kellan": return
	mats.clear()
	for m in InkMaterials.malhas(modelo):
		for s in m.mesh.get_surface_count(): var mt := InkMaterials.toon(load("res://assets/characters/moradores/kellan_cor.png"), 1.6); m.set_surface_override_material(s, mt); mats.append(mt)
	cabeca = BoneAttachment3D.new(); skel.add_child(cabeca); cabeca.bone_name = "head"

## A máscara trincada, com a tinta acesa nas rachaduras; `branco`: cabelo branco e chifres de tinta.
func trinca(branco := false) -> void: veste(cabeca, modelo, mats, branco)
static func veste(no: Node3D, corpo: Node3D, mt: Array, branco: bool, clip := "trinca") -> AnimationPlayer:
	var r: AnimationPlayer; (corpo.find_child("mascara", true, false) as Node3D).visible = false; for c in no.get_children(): c.queue_free()
	for a: String in (["kellan_racha", "kellan_chifres"] if branco else ["kellan_racha"]):
		var o: Node3D = (load("res://assets/characters/moradores/%s.glb" % a) as PackedScene).instantiate(); no.add_child(o)
		for m in InkMaterials.malhas(o): m.material_override = InkMaterials.toon(load("res://assets/characters/moradores/%s_cor.png" % a), 1.2)
		var l := o.find_children("*", "AnimationPlayer", true, false); if not l.is_empty(): r = l[0]; r.get_animation("trinca").loop_mode = Animation.LOOP_LINEAR; r.play(clip, 0.0)
	if branco: for q: Material in mt: InkMaterials.ajusta(q, "tex", load("res://assets/characters/moradores/kellan_branco_cor.png"))
	return r

func toca(n: String, fade := 0.2, v := 1.0) -> void: super.toca(TROCA.get(n, n) if tipo == "kellan" else n, fade, v)
func cores(c: Dictionary) -> void: if tipo != "kellan": super.cores(c)

## Quanto vale este golpe agora (combat_manager.acerta pergunta).
func aprende(golpe: String) -> float:
	var g := Weakness.grupo(golpe); if g == "": return 1.0
	for k: String in _viu: if k != g: _viu[k] = maxf(float(_viu[k]) - 1.5, 0.0)
	var n := float(_viu.get(g, 0.0)); _viu[g] = minf(n + 1.0, 11.0); var lim := float(d.get("aprende", 7))
	if n < 1.0: return 1.5
	if n < lim: return 1.0
	if _s - _disse > 3.4: _disse = _s; Game.hud.palavras.diz("já copiei", global_position + Vector3(0, alto + 0.5, 0.3), Color("b98bff"), 44); Sound.toca("copia", -4.0); if d.golpes.has(DEVOLVE.get(g, "")): quer = DEVOLVE[g]
	return 0.28

func _ia(dt: float) -> void: _s += dt; super._ia(dt)
