class_name InkResource
extends RefCounted
## A tinta da pena: paga as invocações, volta aos poucos e enche mais rápido em combate.

signal mudou
var valor := 60.0
var maximo := 100.0
var volta := 2.6                               # por segundo

func _init(m := 100.0) -> void:
	maximo = m
	valor = m * 0.6

func tem(q: float) -> bool: return valor >= q

func gasta(q: float) -> bool:
	if valor < q: return false
	valor -= q
	mudou.emit()
	return true

func soma(q: float) -> void:
	valor = clampf(valor + q, 0.0, maximo)
	mudou.emit()

func passa(dt: float) -> void: valor = minf(valor + volta * dt, maximo)
