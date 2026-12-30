class_name GrassCutter
extends Node
## Corta o capim do caminho. Não desenha nada: encurta as folhas que o cenário já desenhou (WorldLevel._folhas) e solta os pedaços no ar.

const CAPIM := [4, 5, 6, 7, 9, 11]              # fichas do atlas que são capim e flor
var _lotes: Array[MultiMesh] = []
var _onde: Array[Vector3] = []
var _alto := PackedFloat32Array()
var _qual := PackedInt32Array()                 # lote * 10000 + instância
var _cel := {}                                  # metro de x -> índices
var _pausa := 0.0
var cortados := 0

func liga(n: WorldLevel) -> void:
	var f: Array = n.dados.get("folhas", []); var k := 0
	for c in n.get_children():
		if not (c is MultiMeshInstance3D) or c.material_override != n._mat_folhas: continue
		_lotes.append((c as MultiMeshInstance3D).multimesh)
		for i in _lotes[-1].instance_count:
			if k >= f.size(): break
			var v: Array = f[k]; k += 1
			if int(v[7]) / 100 not in CAPIM or absf(v[2]) > 330 or v[4] > 120: continue
			_cel.get_or_add(floori(v[0] / 100.0), []).append(_onde.size()); _onde.append(Vector3(v[0], v[1], v[2]) / 100.0); _alto.append(v[4] / 100.0); _qual.append((_lotes.size() - 1) * 10000 + i)
	if k != f.size(): _cel.clear(); push_warning("capim: o cenário mudou o jeito de agrupar as folhas, corte desligado")

func _process(dt: float) -> void: _pausa = maxf(_pausa - dt, 0.0)

func corta(a: Vector3, b: Vector3, r: float) -> int:
	var n := 0; var plano := Vector3(1, 0, 1); var baixo := minf(a.y, b.y) - r; var p := Vector3.ZERO
	for q in range(floori(minf(a.x, b.x) - r), floori(maxf(a.x, b.x) + r) + 1):
		var l: Array = _cel.get(q, [])
		for i in range(l.size() - 1, -1, -1):
			var o := _onde[l[i]]; if baixo > o.y + _alto[l[i]] + 0.25 or Geometry3D.get_closest_point_to_segment(o * plano, a * plano, b * plano).distance_to(o * plano) > r + 0.22: continue
			_apara(l[i]); l.remove_at(i); n += 1; p = o
	if n == 0: return 0
	cortados += n; var cor := Game.missoes == null or p.x < Game.missoes.frente or p.distance_to(Game.jogador.global_position) < Game.jogador.aura
	if _pausa <= 0.0: _pausa = 0.09; Sound.toca("capim", -7.0, randf_range(0.9, 1.15)); Game.combate.fx.respingo(p + Vector3(0, 0.3, 0.1), Vector3(signf(p.x - a.x) * 0.5, 1.0, 0.2), 3.2, 12, [Color("2f6b3a"), Color("a8cf5e")] if cor else [Color("8d8690"), Color("f1e6cd")], 0.085, 0.7)
	if Game.combate.gotas and randf() < float(Game.ajuste.potes.capim) * n: Game.combate.gotas.solta(p + Vector3(0, 0.3, 0), 1)
	return n

func _apara(i: int) -> void:
	var mm := _lotes[_qual[i] / 10000]; var k := _qual[i] % 10000; var t := mm.get_instance_transform(k); var pe := t.origin - t.basis.y * 0.48; t.basis.y *= 0.30; t.origin = pe + t.basis.y * 0.48; mm.set_instance_transform(k, t)
