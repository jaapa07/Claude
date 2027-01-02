class_name EndScreen
extends Control
## Fim de um capítulo: o convite para o próximo, o que ele conseguiu até aqui e, se ficou alguma coisa fechada para trás, a volta.

var margem := Vector4(20, 14, 20, 14)
var _menu: BrushMenu

func _init() -> void: UiKit.cheio(self); visible = false

func mostra() -> String:
	for c in get_children(): remove_child(c); c.queue_free()
	visible = true; mouse_filter = Control.MOUSE_FILTER_STOP; var d := Game.dados; var s := size; var v := ColorRect.new(); v.color = Color(0.03, 0.035, 0.10, 0.62); UiKit.cheio(v); add_child(v); var x := margem.x + 64; var y := s.y * 0.13; var l: Array = []; var cap := Game.missoes.capitulo; var ha := Chapters.existe(cap + 1); var fim: Dictionary = Game.missoes.roteiro.get("fim", {})
	var a := UiKit.rotulo("A seguir" if ha else String(fim.get("acima", "Continua no")), 58, UiKit.CLARO, "titulo", 12); a.position = Vector2(x + 6, y); add_child(a); l.append(a); var b := UiKit.rotulo("Capítulo %d" % (cap + 1) if ha else String(fim.get("grande", "Capítulo %d" % (cap + 1))), 118, UiKit.PAPEL, "titulo", 18); b.position = Vector2(x + 14, y + 40); add_child(b); l.append(b); var r := UiKit.figura(UiKit.tx("sublinha.png"), Rect2(x + 10, y + 218, 500, 28), UiKit.VERMELHO); add_child(r); l.append(r)
	var f := UiKit.rotulo(Chapters.titulo(cap + 1) if ha else fim.get("frase", ""), 34 if ha else 28, UiKit.PAPEL, "historia", 8); f.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART; f.position = Vector2(x + 14, y + 256); f.size = Vector2(560, 80); add_child(f); l.append(f); var todas: Array = Game.missoes.fechaduras().values(); var ficou := todas.filter(func(z: Node3D) -> bool: return not z.feita).size() + Game.missoes.pedidos.faltam(); var op: Array = [{"id": "volta", "texto": "Voltar ao início"}]; if ficou > 0: op.push_front({"id": "explora", "texto": "Continuar explorando"})
	if ha: op.push_front({"id": "segue", "texto": "Continuar"})
	_menu = BrushMenu.new(op, 480, 78, 42); _menu.position = Vector2(x + 16, s.y - margem.w - 26 - 84.0 * op.size()); add_child(_menu); _menu.ativo = false; l.append(_menu)
	var w := 470.0; var px := s.x - margem.z - w - 60; var py := s.y / 2 - 262; var p := UiKit.figura(UiKit.tx("papel_carta.webp"), Rect2(px, py, w, 510)); p.rotation = deg_to_rad(1.4); add_child(p); l.append(p); var t := UiKit.rotulo("Capítulo %d" % cap, 38, Color("8c2f22"), "titulo"); t.position = Vector2(48, 34); p.add_child(t); var seg := int(d.tempo)
	var q := [["Tempo", "%d min" % maxi(roundi(seg / 60.0), 1)], ["Rostos devolvidos", "%d de %d" % [Cast.presos().filter(func(k: String) -> bool: return Cast.estado(k) >= 2).size(), Cast.presos().size()]], ["Páginas do livro", str(d.paginas.size())], ["Artefatos", "%d de 5" % d.artefatos.size()], ["Vestígios", str(d.vestigios.size())], ["Quedas", str(int(d.quedas))]]; if not todas.is_empty(): q.insert(3, ["Fechaduras abertas", "%d de %d" % [todas.size() - ficou, todas.size()]])
	for i in q.size():
		var yy := 100 + i * 51; var n := UiKit.rotulo(q[i][0], 24, UiKit.TINTA, "historia"); n.position = Vector2(48, yy); p.add_child(n); var k := UiKit.rotulo(q[i][1], 27, Color("1d47b8"), "interface"); k.position = Vector2(w - 48 - 130, yy - 1); k.size.x = 130; k.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT; p.add_child(k)
		var g := UiKit.figura(UiKit.tx("sublinha.png"), Rect2(46, yy + 34, w - 92, 6), Color(UiKit.CINZA, 0.35)); p.add_child(g)
	for i in l.size(): var c: Control = l[i]; c.modulate.a = 0.0; var tw := create_tween(); tw.tween_interval(0.25 * i); tw.tween_property(c, "modulate:a", 1.0, 0.6)
	Sound.toca("conquista", -2.0, 0.8); await get_tree().create_timer(1.2, true, false, true).timeout; _menu.ativo = true; return await _menu.escolheu
