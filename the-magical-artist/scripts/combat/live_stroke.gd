class_name LiveStroke
extends Node
## Traço Vivo: a sequência de golpes que o Sakray mistura. Golpe de outro tipo faz o traço crescer; o mesmo de sempre só o segura, e cada vez menos.
## Sem acertar, ele seca um nível por vez; se o Sakray se fere, acaba. Os valores ficam em data/diversao.json, "combo".

signal mudou(nivel: int, antes: int)
signal contou(tipo: String, cresceu: bool)
var c: Dictionary = Game.ajuste.combo
var pontos := 0.0
var nivel := 1
var resta := 0.0                               # segundos até secar
var sequencia := 0                             # golpes que fizeram crescer: a nota do impacto sobe com eles
var melhor := 1
var _t := 0.0
var _ultimos: Array[String] = []
var _quando := {}
var _cansou := 0.0

func tempo() -> float: return float(c.tempo_toque if Game.toque else c.tempo)
func vale(nome: String) -> float: return float(c[nome][nivel - 1])
func ligado() -> bool: return resta > 0.0
func cansado() -> float: return clampf(_cansou, 0.0, 1.0)      # 0..1: há quanto tempo ele só repete

func conta(tipo: String) -> void:
	if tipo == "" or Game.cena or _t - float(_quando.get(tipo, -9.0)) < 0.12: return      # um golpe que pega três monstros conta uma vez
	_quando[tipo] = _t; var vezes := _ultimos.count(tipo); var ganho := float(c.novo) if vezes == 0 else float(c.igual) if vezes < int(c.repete) else 0.0
	_ultimos.append(tipo); if _ultimos.size() > int(c.memoria): _ultimos.pop_front()
	if ganho > 0.0: pontos = minf(pontos + ganho, float(c.niveis.back()) + 4.0); sequencia += 1; _cansou = 0.0; resta = tempo()
	else: _cansou += float(c.cansa); resta = maxf(resta, tempo() * (1.0 - _cansou))        # repetir segura o traço, mas não para sempre
	_confere(); contou.emit(tipo, ganho > 0.0); _nota()

func _confere() -> void:
	var n := 1; var tipos := {}
	for q in _ultimos: tipos[q] = true
	for i in c.niveis.size(): if pontos >= float(c.niveis[i]) and (i < nivel or tipos.size() >= int(c.variado[i])): n = i + 1      # subir pede golpes diferentes; ficar, não
	if n != nivel: var antes := nivel; nivel = n; melhor = maxi(melhor, n); mudou.emit(n, antes)

## A nota do impacto: sobe pela pentatônica de ré menor, o tom de todas as músicas da Parte 1.
func _nota() -> void:
	var e: Array = c.escala; var k := maxi(sequencia - 1, 0); if k >= e.size(): k = e.size() - 5 + (k - e.size()) % 5
	var s := float(e[k]); var som := "nota"; if s >= 12.0: som = "nota_alta"; s -= 12.0
	Sound.toca(som, vale("volume"), pow(2.0, s / 12.0))

## Ele se feriu: o traço acaba de uma vez.
func quebra() -> void:
	if pontos <= 0.0: return
	var antes := nivel; _zera(); if antes > 1: mudou.emit(1, antes)

func _zera() -> void: pontos = 0.0; nivel = 1; resta = 0.0; sequencia = 0; _cansou = 0.0; _ultimos.clear(); _quando.clear()

func _process(dt: float) -> void:
	_t += dt
	if Game.cena: quebra(); return
	if resta <= 0.0: return
	resta -= dt * (1.0 if Game.combate.vivos() > 0 else float(c.sem_alvo))                  # entre uma leva e outra o tempo anda devagar
	if resta > 0.0: return
	if nivel == 1: _zera(); return
	pontos = (float(c.niveis[nivel - 2]) + float(c.niveis[nivel - 1])) / 2.0; sequencia = maxi(sequencia - 3, 0); resta = tempo() * float(c.seca); _confere()
