extends SummonAI
## A página Arco Ilustrado: por alguns segundos o ataque dele é um arco (scripts/combat/ink_bow.gd). Uma cópia dela faz sair duas flechas.

var _arco: Node3D

func _corpo() -> void:
	rotation = Vector3.ZERO; _arco = Game.jogador.o_arco()
	if duplo: _arco.dobro = true; return
	_arco.pega(ficha.dano); mats.assign(_arco.mats)

func centro() -> Vector3: return _arco.global_position if _arco else global_position
func _age(_dt: float) -> void: global_position = Game.jogador.global_position

func some() -> void:
	if _fim: return
	super(); if duplo: _arco.dobro = false
	else: _arco.guarda()

func _exit_tree() -> void: if is_instance_valid(_arco) and not duplo and not _arco.ativo: _arco.visible = false
