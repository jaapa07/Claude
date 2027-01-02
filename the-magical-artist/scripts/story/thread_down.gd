extends StoryScene
## O fio que desce (capítulo 29): {mapeiro} vem do alto por um caminho que ele mesmo desenhou, e traço aceso chama Traça. Enquanto a luta dura, elas comem o fio; comido, ele para no ar até alguém riscar o pé dele de novo. Ninguém cai.
## passo: {x, alto, luta: {o passo "luta"}, falas: {comeu: [..], voltou: [..], longe: [[quem, texto]...]}}
const FORCA := 5.0
func _cena(p: Dictionary) -> void:
	var b := DeepDark.aqui(); var x: float = p.x; var v: Villager = m.gente[p.quem]; var f := Fio.new(); Game.nivel.add_child(f); f.global_position = Vector3(x, chao(x), -0.9); b.iscas.append(f); v.visible = true; v.segue(0.0); var alto: float = p.get("alto", 15.0); var fim := [false]; f.alto = alto; f.quem = v
	var refaz := func(q: Vector3) -> void:
		if f.inteiro or absf(q.x - x) > 2.6: return
		f.remenda(); hud.voz.ja(p.falas.voltou[0], p.falas.voltou[1])
	b.riscou.connect(refaz); f.cortou.connect(func() -> void: hud.voz.ja(p.falas.comeu[0], p.falas.comeu[1])); _conversa(p.falas.get("longe", []), fim)
	_guia(f, fim); await m._luta(p.luta); fim[0] = true; m.guia = Vector3.INF; m.pede_golpe = false; b.riscou.disconnect(refaz); if not f.inteiro: f.remenda()
	f.desce_tudo = true; m.set_meta("fio", f)
func _conversa(l: Array, fim: Array) -> void:
	for q: Array in l:
		await m.get_tree().create_timer(6.0, false).timeout; if fim[0] or not m.is_inside_tree(): return
		if not hud.voz.ocupada(): hud.voz.fala(q[0], q[1])
## Com o fio comido, o lugar aonde vale ir é o pé dele.
func _guia(f: Fio, fim: Array) -> void:
	while not fim[0] and m.is_inside_tree():
		await m.get_tree().physics_frame; if fim[0]: return
		if not f.inteiro: m.guia = Vector3(f.global_position.x - 0.9, 0, 0.2); m.pede_golpe = true
		elif m.pede_golpe: m.guia = Vector3.INF; m.pede_golpe = false

class Fio extends Node3D:
	signal cortou
	var alto := 15.0
	var quem: Villager
	var vida := FORCA
	var inteiro := true
	var desce_tudo := false
	var y := 15.0
	var _mi := MeshInstance3D.new()
	var _pe := 0.0                                # de que altura o fio começa: comido, o pé sobe
	var _t := 0.0
	var _luz := NightFlame.new(0.6, 1.1)
	func _ready() -> void:
		y = alto; var q := QuadMesh.new(); q.size = Vector2(1, 1); q.center_offset = Vector3(0, 0.5, 0); _mi.mesh = q; var mt := ShaderMaterial.new(); mt.shader = load("res://assets/environments/abismo/fio.gdshader"); _mi.material_override = mt; _mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; _mi.extra_cull_margin = 20.0; add_child(_mi); _mi.scale = Vector3(0.34, 30.0, 1); add_child(_luz); _luz.so_clarao(); _luz.cor(Color("1c4fff"), Color("d8f6ff"), Color("5aa8ff"))
	func acesa() -> bool: return inteiro
	func come(dt: float) -> void:
		if not inteiro or desce_tudo: return
		vida -= dt; if vida <= 0.0: inteiro = false; Sound.toca("racha_mascara", -4.0, 1.4); Game.combate.fx.respingo(global_position + Vector3(0, 1.0, 0), Vector3.UP, 4.0, 18, InkFx.AZUL, 0.12, 0.8); cortou.emit()
	func remenda() -> void: inteiro = true; vida = FORCA; Sound.toca("completo", -4.0, 1.1); Game.combate.fx.clarao(global_position + Vector3(0, 1.0, 0.3), 2.6, 0.3, 1.1, 1.3)
	func _process(dt: float) -> void:
		_t += dt; _pe = move_toward(_pe, 0.0 if inteiro else 3.4, dt * 9.0); _mi.position.y = _pe; if inteiro: y = maxf(y - dt * (4.6 if desce_tudo else 0.20), 0.0 if desce_tudo else 4.6)
		_luz.position.y = _pe + 0.9; _luz.forca = 0.9 if inteiro else 0.3; NightLight.poe(self, global_position + Vector3(0, 0.9, 0.5), 2.7 if inteiro else 0.0)
		if is_instance_valid(quem): quem.global_position = global_position + Vector3(0.30 + 0.05 * sin(_t * 1.3), y, 0.12); quem.rotation.z = 0.05 * sin(_t * 1.1)
	func _exit_tree() -> void:
		NightLight.tira(self); if is_instance_valid(quem): quem.rotation.z = 0.0
