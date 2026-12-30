class_name ShardEnemy
extends GolemBoss
## Caco do Golem: um pedaço de barro que ainda obedece à Sombra. Pesado e lento como ele, mas cai de uma vez e não volta.

func _init() -> void: menor = true
func _molde() -> String: return "golem"
func _corpo() -> void: super._corpo(); firme = 0.22

func _vencido() -> void: _ondas.clear(); morre()
func _desfaz() -> void: super._desfaz(); Sound.toca("quebra_vaso", -2.0, 0.7); Game.cam.treme(0.35)
