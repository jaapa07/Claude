extends StoryScene
## O despertar do Defensor: o golem ergue os braços sobre a sombra do menino e o Sakray fica na frente, como os pais ficaram.

func _cena(p: Dictionary) -> void:
	var g := m.chefe_e as GolemBoss; var v: Villager = m.gente[p.quem]; g.espera_cena = true; Game.combate.limpa_orbes(); Sound.musica("", 0.6); Game.invocacoes.limpa(); hud.jogo.visible = false; await hud.pincel.cobre(0.5)
	var base := v.global_position; var lugar := Vector3(base.x + 1.7, 0, 0.35); lugar.y = chao(lugar.x); j.aparece(lugar, 1.0); g.global_position = Vector3(base.x + 5.0, chao(base.x + 5.0), 0.1); g.muda("espera"); g._ondas.clear(); g.vel = Vector3.ZERO; g.param("energia", 1.0); cam.cena(Vector3(base.x - 1.5, lugar.y + 1.15, 4.4), Vector3(base.x + 2.6, lugar.y + 1.3, 0), 0.0, 44.0); j.vira(g.global_position); j.corpo.olhar = g.centro() + Vector3(0, 0.8, 0); await espera(0.2); await hud.pincel.lava(0.5)
	g.muda("ergue"); g.param("energia", 2.6); Sound.toca("golem", 0.0, 0.7); cam.treme(0.5); cam.cena(Vector3(base.x + 0.5, lugar.y + 0.75, 8.0), Vector3(base.x + 2.7, lugar.y + 0.95, 0), 2.4, 44.0); await espera(0.7);          # o menino, ele e o golem inteiros por cima da caixa de fala g.ap.speed_scale = 0.05; await falas(p.antes); hud.cala()
	Sound.musica("triste", 0.8); hud.historia.abre(false)
	for q: Dictionary in p.lembranca: await hud.historia.mostra(q.pintura, q.falas, q)
	await hud.historia.fecha(0.5); cam.cena(Vector3(lugar.x + 1.5, lugar.y + 1.25, 2.9), Vector3(lugar.x, lugar.y + 1.12, 0), 0.0, 36.0); j.corpo.base("escudo", 0.2); j.corpo.rosto("grito"); await falas(p.fica); hud.cala()
	cam.cena(Vector3(base.x - 1.0, lugar.y + 1.6, 9.4), Vector3(base.x + 2.4, lugar.y + 2.3, 0), 1.0, 42.0); anima(penumbra, 0.0, 1.0, 0.5); j.corpo.base("despertar", 0.12); Sound.musica("chefe", 0.6)
	if not Game.tem("defensor"): Game.dados.paginas.append("defensor")
	var inv := Game.invocacoes; inv.livre_de_custo = true; inv.descanso.zera(); await espera(0.35); g.ap.speed_scale = 1.0; await inv.invoca("defensor"); var d := inv.ativa("defensor"); await espera(0.15); Sound.toca("pancada"); if d: d.absorve(1.0, g.global_position)
	cam.treme(1.0); Game.congela(0.3, 0.12); fx.clarao(j.centro() + Vector3(1.6, 1.6, 0.8), 6.0, 0.6, 1.4, 1.6); fx.onda(j.global_position, 7.0, Color("6fb8ff"), 1.0, 0.22); fx.respingo(j.centro() + Vector3(1.5, 1.2, 0.4), Vector3(0.8, 1, 0.2), 7.0, 26, InkFx.AZUL, 0.18, 1.0); g.muda("tonto"); g.vel = Vector3(4.0, 0, 0); await espera(1.5); anima(penumbra, 1.0, 0.0, 0.8); inv.livre_de_custo = false; cam.cena(Vector3(base.x - 0.4, lugar.y + 1.4, 11.2), Vector3(base.x + 2.5, lugar.y + 1.36, 0), 1.3, 42.0); await espera(0.5); await falas(p.depois); hud.cala()
	_atalho("defensor"); Game.pagina_ganha.emit("defensor"); await hud.conquista.pagina("defensor", "O Defensor despertou"); j.corpo.livro.alvo_luz = 0.0; j.corpo.alvo_livro = 0.0; g.espera_cena = false; g.muda("tonto"); j.vida = Game.dados.vida_max; j.brilho = 100.0; if d and is_instance_valid(d): d.resta = d.ficha.duracao + 5.0
	Game.mudou.emit()

## O Defensor sempre ganha lugar entre os quatro atalhos.
func _atalho(pg: String) -> void:
	var a: Array = Game.dados.atalhos
	if pg in a: return
	if a.size() < 4: a.append(pg)
	else: a[3] = pg
