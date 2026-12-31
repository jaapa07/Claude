extends StoryScene
## Pegadas que não somem: ficam no chão e levam o jogador até alguém. passo: {de, ate, z}
func _cena(p: Dictionary) -> void:
	var s: Node3D = load("res://scripts/story/sand_marks.gd").new(); Game.nivel.add_child(s); var n: int = s.pegadas(p.de, p.ate, p.get("z", 0.6), 0.42, Color("5a3a34")); for i in n: s.mostra(i, 0.85)
