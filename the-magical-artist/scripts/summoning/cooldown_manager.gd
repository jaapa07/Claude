class_name CooldownManager
extends RefCounted
## Tempo de descanso de cada página.

var _falta := {}
var _total := {}

func comeca(nome: String, seg: float) -> void:
	_falta[nome] = seg
	_total[nome] = maxf(seg, 0.01)

func pronto(nome: String) -> bool: return falta(nome) <= 0.0
func falta(nome: String) -> float: return _falta.get(nome, 0.0)

## 1 = acabou de usar, 0 = pronto.
func fracao(nome: String) -> float: return falta(nome) / float(_total.get(nome, 1.0))

func zera() -> void: _falta.clear()

func passa(dt: float) -> void:
	for k: String in _falta: _falta[k] = maxf(_falta[k] - dt, 0.0)
