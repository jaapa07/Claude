extends Node
## Ninguém fica perdido: quando a história espera alguma coisa e ele não avança, a Tinta diz o que falta e para que lado.
## Vale para qualquer passo jogado. Quem quiser dizer com as próprias palavras põe no passo "rumo": [quem, texto] (ou uma lista delas, em ordem).

const PRIMEIRA := 20.0                          # segundos sem avançar até a primeira ajuda
const OUTRAS := 24.0
## As brincadeiras em que saber para que lado ir não basta: da segunda vez em diante (ou já em cima do lugar) ela diz como se faz.
const COMO := {
	"bow_lamps": "Segure o ataque para puxar a corda. Solte, e a flecha acha o lampião.",
	"hands_lesson": "Segure o ataque até a arma brilhar. Depois solte no gelo.",
	"choir": "Chegue perto do sino, segure o ataque até brilhar e solte.",
	"disguise_hunt": "Uma destas coisas não combina com as outras. Chegue perto e jogue tinta.",
	"hats": "Fique parado e olhe: um dos chapéus treme.",
	"sundial": "Ande devagar. A sombra do mastro vai com você até o papiro.",
	"shell_sound": "Ande e escute. Onde a onda soa mais alta, cave.",
	"buried": "Quanto mais depressa o pincel bate, mais perto você está.",
	"false_doors": "A porta de verdade é a que ficou por terminar.",
	"paper_chase": "Corra atrás das folhas. Elas cansam antes de você.",
	"mirror_bells": "Os sinos só existem no espelho. Bata no ar, onde o reflexo está.",
	"mirror_armor": "Conte as armaduras no espelho. Bata onde está a que falta aqui.",
	"drawn_pair": "Sozinho não dá: pinte quem falta e puxe o outro lado.",
	"fog_eyes": "Olhos fechados, ande. Olhos abertos, não se mexa.",
	"statues": "Com a música, ande. No silêncio, não se mexa.",
	"light_bowls": "Chegue perto de uma bacia e vire. A luz pula de uma para a outra.",
	"tiptoe": "Ele puxa o ar: ande. Ele solta: pare."}
var t := 0.0                                    # há quanto tempo ele não avança
var vezes := 0
var _mao := 0.0                               # há quanto tempo as mãos não fazem nada, numa brincadeira
var _passo := ""
var _alvo := INF
var _melhor := INF

func _process(dt: float) -> void:
	var m := Game.missoes; var h := Game.hud; var j := Game.jogador
	if m == null or h == null or j == null or not h.em_jogo or m.atual < 0 or m.explorando: return
	var k := "%d:%d" % [m.atual, int(Game.dados.passo)]; if k != _passo: _passo = k; vezes = 0; _zera(); var i := int(Game.dados.passo) - 1; if i >= 0 and i < (m.lista()[m.atual].passos as Array).size() and m.lista()[m.atual].passos[i].tipo in m.JOGO and m.lista()[m.atual].passos[i].tipo != "dica": h.dica_ult = []
	if (m.montado or m.quieto) and not Game.menu and not m.em_cena():                          # uma brincadeira de hora certa: a instrução volta para quem ficou parado
		_mao = 0.0 if Input.is_anything_pressed() or h._dica_acao != "" else _mao + dt
		if _mao > 6.0 and h.dica_ult.size() == 3: _mao = 0.0; h.dica.callv(h.dica_ult)
		return
	if Game.cena or Game.menu or m.em_luta or m.em_cena() or m._pintando or m.montado or m.quieto or m.mergulho or Game.combate.vivos() > 0 or not j.livre(): return
	dt = minf(dt / maxf(Engine.time_scale, 0.05), 0.05); var x := j.global_position.x
	if m.alvo_x != _alvo and (m.alvo_x == INF or _alvo == INF or absf(m.alvo_x - _alvo) > 2.0): _zera()
	_alvo = m.alvo_x; var d := absf(_alvo - x) if _alvo != INF else INF
	if d < _melhor - 1.0: _melhor = d; t = 0.0                                              # está chegando
	t += dt; if t < (PRIMEIRA if vezes == 0 else OUTRAS) or h.voz.ocupada(): return
	t = 0.0; _melhor = d; var f := frase(m, x); vezes += 1; if f.size() > 1: h.voz.ja(f[0], f[1])

func _zera() -> void: t = 0.0; _melhor = INF

## O que falta, em uma frase: a da missão, ou a que dá para montar com o que o jogo sabe.
func frase(m: MissionManager, x: float) -> Array:
	var p: Dictionary = m.lista()[m.atual].passos[int(Game.dados.passo)]; var quem: String = m.roteiro.get("quedas_de", "tinta" if Game.quem == "heroi" and not Game.sem_livro else Game.quem); var l: Variant = p.get("rumo")
	if l is Array and not (l as Array).is_empty(): return l[mini(vezes, l.size() - 1)] if l[0] is Array else l
	if m.convite_extra != "": return [quem, ("Toque no botão do pincel para: %s." if Game.toque else "Aperte %s para: %%s." % Game.tecla("usar")) % _baixa(m.convite_extra)]
	if p.tipo == "jogo" and COMO.has(p.get("nome", "")) and (vezes > 0 or m.alvo_x == INF or absf(m.alvo_x - x) < 3.0): return [quem, COMO[p.nome]]
	var obj: String = Game.hud.objetivo_atual(); if m.alvo_x == INF or absf(m.alvo_x - x) < 1.2: return [quem, "Ainda falta uma coisa aqui: %s." % _baixa(obj)] if obj != "" else []
	var lado := "para a direita" if m.alvo_x > x else "para a esquerda"
	if m.sobe > 0.0: return [quem, "É lá no alto, %s. Pule nos degraus." % lado]
	match p.tipo:
		"lacuna": return [quem, "Falta pintar um pedaço do caminho. Vá %s e chegue perto dele." % lado]
		"quebra": return [quem, "Tem uma pilha no caminho, %s. Bata nela." % lado]
		"apanha": return [quem, "Ainda tem cor solta. Vá %s e pegue." % lado]
		"mergulho": return [quem, "A água está %s. Chegue na beira e mergulhe." % lado]
	return [quem, ["É %s. Siga a seta." % lado, "Por aqui não. Vá %s. Se algo fechar o caminho, pule ou bata." % lado][mini(vezes, 1)]]

func _baixa(s: String) -> String: return s.left(1).to_lower() + s.substr(1)
