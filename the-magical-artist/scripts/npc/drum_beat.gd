class_name DrumBeat
## O compasso da festa. Quem dança (o povo, os Imitadores, a Máscara Risonha) lê a mesma batida daqui.
## A missão chama `DrumBeat.bate()` a cada golpe do tambor; sem ninguém batendo, a dança segue sozinha no último andamento.

const SOLTO := 1.6                             # batidas por segundo quando ninguém bate
static var fase := 0.0                         # batidas desde o começo; a parte inteira conta, a fração é o meio do passo
static var por_seg := SOLTO
static var acento := 0.0                       # 1 logo depois da batida, cai a 0
static var _desde := 9.0
static var _quadro := -1
static var _erro := 0.0                        # quanto falta acertar, para a dança não pular

## Um golpe do tambor: todos pisam juntos e as lanternas acendem.
static func bate(v := 1.0) -> void:
	if _desde > 0.18 and _desde < 1.6: por_seg = lerpf(por_seg, clampf(1.0 / _desde, 0.8, 4.0), 0.6)
	_erro = roundf(fase + _erro) - fase; _desde = 0.0; acento = maxf(acento, v)
	if Game.nivel and Game.nivel.get("festa") != null: Game.nivel.festa.bate(v)

## Chamado por quem dança, a cada quadro. Só o primeiro do quadro anda com o tempo.
static func passa(dt: float) -> void:
	var q := Engine.get_process_frames(); if q == _quadro: return
	_quadro = q; _desde += dt; acento = maxf(acento - dt * 3.2, 0.0); var c := _erro * (1.0 - exp(-dt * 12.0)); _erro -= c; fase += dt * por_seg + c
	if _desde > 4.0: por_seg = move_toward(por_seg, SOLTO, dt * 0.4)
