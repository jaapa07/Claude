class_name Retouch
extends Node3D
## Retoque: a mesma tinta que luta também fecha ferida. Segurando o livro, o Sakray vira lápis e se redesenha, dos pés à cabeça.
## Ele fica parado e pode ser ferido: um golpe ou outro comando interrompe sem gastar tinta e, se ele continua segurando, tudo recomeça. Os valores ficam em data/diversao.json, "retoque".

signal acabou(inteiro: bool)
const OUTROS := ["atacar", "defender", "pular", "esquivar", "especial", "pagina_1", "pagina_2", "pagina_3", "pagina_4"]
const ALTO := 1.72
var dono: PlayerController
var c: Dictionary = Game.ajuste.retoque
var fazendo := false
var vezes := 0
var anda := 0.0                                # quanto ele consegue andar enquanto se retoca (um traço muda isso)
var barato := 1.0                              # parte do custo que se paga
var _segura := -1.0                            # segundos com o botão apertado; -1 = solto
var _negou := false                            # este aperto já teve resposta
var _toque := false                            # ainda pode ser só um toque: soltar agora abre o livro
var _folga := 0.0                              # quem largou o retoque para agir espera um pouco mais até ele voltar
var _t := 0.0
var _lapis := 0.0
var _g := 0.0
var _vulto := InkGhost.new()
var _fita := InkTrail.new().estilo("luz")
var _pincel: GreatBrush

func _ready() -> void:
	top_level = true; _fita.vida = 0.50; _fita.max_pontos = 80; _fita.entra = 0.3; add_child(_fita); add_child(_vulto); dono.feriu.connect(_ferido)

func custo() -> float: return float(c.custo) * barato
func precisa() -> bool: return dono.vida < Game.dados.vida_max - 0.5 and dono.estado != PlayerController.VENCIDO
func pode() -> bool: return not Game.sem_livro and precisa() and dono.tinta.tem(custo())
func freio() -> float: return anda if fazendo else 1.0
## 0 a 1: do aperto até ficar pronto. É o anel que enche no botão.
func fracao() -> float: return clampf((minf(_segura, float(c.espera)) + _t) / (float(c.espera) + float(c.seg)), 0.0, 1.0) if _segura >= 0.0 and not _negou and pode() or fazendo else 0.0

func aperta() -> void:
	if Game.sem_livro: _segura = -1.0; Game.aviso.emit("O livro não está com você"); Sound.toca("nega", -8.0); return
	_segura = 0.0; _negou = false; _toque = true; _folga = 0.0
## O aperto que fechou o livro: soltar não abre de novo, e continuar segurando é pedir o retoque.
func fechou_o_livro() -> void: aperta(); _toque = false
## Soltou o botão. Verdadeiro se foi só um toque: aí é o livro que abre.
func solta() -> bool:
	var toque := _segura >= 0.0 and _toque and not fazendo and not _negou; _segura = -1.0; if fazendo: para()
	return toque

func _tenta() -> void:
	if not dono.livre() or dono.estado != PlayerController.LIVRE or not dono.is_on_floor(): return      # no meio de um pulo ou de uma esquiva: espera
	_negou = true
	if Game.missoes and Game.missoes.noite.quer_azul(dono.global_position): dono.molha(); return      # perto de uma coisa quebrada, o livro aberto é o tinteiro
	if not precisa():                                                                         # inteiro, não há o que retocar: quem segura também quer o livro
		if _toque: Game.hud.livro.abre()
	elif not pode(): Game.aviso.emit("Falta tinta"); Sound.toca("nega", -6.0)
	else: _comeca()

func _comeca() -> void:
	var k := dono.corpo; fazendo = true; _toque = false; _t = 0.0; _g = PI * 0.5 - dono.lado * 0.9; dono.ag.solta(); k.gesto("comandar", 0.10); _fita.limpa(); Sound.toca("retoque", -3.0); Game.hud.heroi.vida.marca = minf(dono.vida + float(c.cura), Game.dados.vida_max) / Game.dados.vida_max
	if not is_instance_valid(_pincel): _pincel = GreatBrush.new(); _pincel.fica = true; add_child(_pincel)
	_pincel.esc = 0.95; _pincel.direto = true; _pincel.surge(dono.global_position + Vector3(0, 0.1, 0.5)); _pincel.toca = true

func _faz(dt: float) -> void:
	for a: String in OUTROS: if Input.is_action_just_pressed(a): _larga(0.45); return        # quem precisa agir larga o retoque na hora
	if not dono.livre() or dono.estado != PlayerController.LIVRE: _larga(0.45); return
	_t += dt; var u := clampf(_t / float(c.seg), 0.0, 1.0); var x := u * u * (3.0 - 2.0 * u); var o := dono.corpo.global_position; _lapis = move_toward(_lapis, 1.0, dt * 9.0); dono.corpo.parametro("desenho", _lapis)
	_vulto.veste(dono.corpo, ALTO * x)
	for i in 3:                                                                              # duas voltas e meia em torno dele, com pontos bastantes para a fita sair redonda
		var v := clampf((_t - dt * (2 - i) / 3.0) / float(c.seg), 0.0, 1.0); var w := v * v * (3.0 - 2.0 * v); var g := _g + w * TAU * 2.5; var r := 0.60 - 0.16 * w; var p := o + Vector3(cos(g) * r, 0.05 + ALTO * w, sin(g) * r)
		_fita.ponto(p, 0.20 * (0.5 + 0.5 * sin(PI * clampf(w * 0.9 + 0.08, 0.0, 1.0))), 1.0, Vector3.UP); _pincel.alvo = p; _pincel.normal = Vector3(cos(g), 0.25, sin(g)).normalized()
	if u >= 1.0: _pronto(o)

func _pronto(o: Vector3) -> void:
	var fx := Game.combate.fx; dono.tinta.gasta(custo()); dono.cura(float(c.cura)); vezes += 1; fx.clarao(o + Vector3(0, 0.95, 0.4), 2.6, 0.34, 1.0, 1.2); fx.onda(o, 1.7, Color("7fd8ff"), 0.5, 0.14); fx.respingo(o + Vector3(0, 1.2, 0), Vector3.UP, 3.4, 16, InkFx.BRANCO, 0.10, 0.7); Sound.toca("refeito", -3.0)
	if _segura >= 0.0 and pode(): _t = 0.0; Sound.toca("retoque", -4.0, 1.06); Game.hud.heroi.vida.marca = minf(dono.vida + float(c.cura), Game.dados.vida_max) / Game.dados.vida_max; return     # continua segurando: outro retoque
	_fim(true)

func para() -> void: Sound.toca("desfaz", -14.0, 1.5); Game.combate.fx.respingo(_pincel.alvo, Vector3.UP, 2.4, 8, InkFx.AZUL, 0.09, 0.45); _fim(false)

## Interrompido. Quem continua segurando não precisa apertar de novo: assim que ele fica livre, a tinta volta.
func _larga(folga := 0.0) -> void:
	para()
	if _segura >= 0.0: _segura = 0.0; _negou = false; _folga = folga

func _ferido() -> void:
	_toque = false                                                                            # apanhou com o dedo no botão: não era só um toque, soltar agora não pode abrir o livro no meio do golpe
	if fazendo: _larga()

func _fim(inteiro: bool) -> void:
	fazendo = false; _t = 0.0; _negou = true; _vulto.desfaz(0.42 if inteiro else 0.16); _fita.some(0.4 if inteiro else 0.2); _pincel.vai_embora(); Game.hud.heroi.vida.marca = 0.0
	if dono.corpo.mix.cima.nome.begins_with("comandar"): dono.corpo.solta_gesto()
	acabou.emit(inteiro)

## A primeira vez que a vida cai da metade: a Tinta conta, e o botão se acende.
func _ensina() -> void:
	if "retoque" in Game.dados.ensinos or dono.vida <= 0.0 or dono.vida > Game.dados.vida_max * float(c.ensina) or not dono.livre() or not pode() or Game.hud == null: return
	Game.ensina("retoque"); Game.hud.dica("retocar", "Segure para se retocar")

func _process(dt: float) -> void:
	if Game.cena: _segura = -1.0
	if _segura >= 0.0:
		_segura += dt; if not fazendo and not _negou and _segura >= float(c.espera) + _folga: _tenta()
	if fazendo: _faz(dt)
	elif _lapis > 0.0: _lapis = move_toward(_lapis, 0.0, dt * 3.2); dono.corpo.parametro("desenho", _lapis)
	_ensina()
