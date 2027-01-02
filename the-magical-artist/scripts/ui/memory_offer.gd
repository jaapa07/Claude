class_name MemoryOffer
extends TraitOffer
## Três lembranças do diário, e uma vai embora (capítulo 29). Os mesmos dois toques dos traços: o primeiro levanta a folha, o segundo entrega.

func pergunta(l: Array[String], fala := "") -> String: _titulo.text = "Qual lembrança você entrega?"; return await oferece(l, fala)
func _faz(id: String) -> Control:
	var f := Keepsakes.ficha(id); var c := Control.new(); c.size = CARTA; c.pivot_offset = CARTA / 2; c.mouse_filter = Control.MOUSE_FILTER_IGNORE; var luz := UiKit.figura(UiKit.tx("papel_carta.webp"), Rect2(-8, -8, CARTA.x + 16, CARTA.y + 16), Color(0.45, 0.80, 1.25)); luz.name = "luz"; luz.modulate.a = 0.0; c.add_child(luz)
	c.add_child(UiKit.figura(UiKit.tx("papel_carta.webp"), Rect2(Vector2.ZERO, CARTA))); var tx := UiKit.painel(f.pintura); var q := Rect2(30, 30, CARTA.x - 60, 196); var t := AtlasTexture.new(); t.atlas = tx; var w := float(tx.get_width()); var h := float(tx.get_height()); var j: Array = f.get("janela", [0.0, 0.0, 1.0, 1.0]); var lw := w * float(j[2]); var lh := minf(lw * q.size.y / q.size.x, h); lw = lh * q.size.x / q.size.y; t.region = Rect2(w * float(j[0]), clampf(h * (float(j[1]) + float(j[3]) / 2.0) - lh / 2.0, 0.0, h - lh), lw, lh)
	c.add_child(UiKit.figura(t, q)); _linha(c, f.titulo, 240, 32, UiKit.TINTA, "titulo"); _linha(c, f.carta, 300, 25, UiKit.TINTA, "historia", 4); return c
func _carimba(_id: String, r: Rect2) -> Control: var c := UiKit.figura(UiKit.icone("gota"), r, Color("2060ff")); c.pivot_offset = r.size / 2; return c
func _diz_dica() -> String: return "Toque de novo para entregar" if Game.toque else "%s para entregar" % ("Botão de ataque" if Game.controle else "Clique, Enter ou J")
