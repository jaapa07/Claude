extends StoryScene
## A última imagem do capítulo 11: o fogo, todos dormindo, o copista escrevendo; e, na crista da duna, alguém com a silhueta do Sakray. passo: {quem, x, longe: [x, y], falas, fim}
func _cena(p: Dictionary) -> void:
	await hud.pincel.cobre(0.7); hud.cala(); var y := chao(p.x); load("res://scripts/story/camp_night.gd").acende(p.x, -1.7); var v: Villager = m.gente[p.quem]
	var lugar := [-3.8, -5.2, 4.6, 6.0, 7.4]; var i := 0
	for k: String in m.gente:
		if k == p.quem: continue
		var g: Villager = m.gente[k]; var x0: float = p.x + lugar[i % lugar.size()]; g.segue(0.0); g.poe(Vector3(x0, chao(x0), -1.5), signf(p.x - x0)); g.senta(); i += 1
	v.poe(Vector3(p.x + 1.7, y, -1.1), -1.0); v.gesto("le", 90.0); j.global_position = Vector3(p.x - 2.6, y + 0.05, -0.6); j.vira(Vector3(p.x, y, -1.0)); j.corpo.base("ajoelhado", 0.0); cam.cena(Vector3(p.x + 1.6, y + 1.5, 7.2), Vector3(p.x + 0.4, y + 0.9, -1.0), 0.0, 40.0); await espera(0.4); await hud.pincel.lava(1.0)
	cam.cena(Vector3(p.x + 2.4, y + 1.35, 3.6), Vector3(p.x + 1.7, y + 1.15, -1.1), 3.2, 36.0); await espera(2.4); await falas(p.get("falas", [])); hud.cala(); Sound.toca("pena", -10.0, 0.8); await espera(1.2)
	var x: float = p.longe[0]; var g := chao(x); var s := InkGhostWalk.new(); Game.nivel.add_child(s); s.global_position = Vector3(x + 3.0, g + float(p.longe[1]) * 0.0, -2.2); s.de = x + 3.0; s.ate = x - 3.0; cam.cena(Vector3(x - 3.0, g + 1.2, 11.0), Vector3(x - 0.5, g + 1.9, -2.0), 0.0, 40.0); Sound.musica("noite", 1.6); await espera(3.2); await falas(p.get("fim", [])); hud.cala(); await espera(1.0); j.corpo.base("loco", 0.3)

## Um Sakray de papel, chato e azul-escuro, andando pela crista.
class InkGhostWalk extends Node3D:
	var de := 0.0
	var ate := 0.0
	var _u := 0.0
	var _c: Node3D
	func _ready() -> void: _c = PaperSakray.new(); add_child(_c); _c.call("anda", true)
	func _process(dt: float) -> void: _u = minf(_u + dt / 9.0, 1.0); var x := lerpf(de, ate, _u); global_position = Vector3(x, Game.nivel.altura(x), global_position.z); rotation.y = deg_to_rad(-72.0)
