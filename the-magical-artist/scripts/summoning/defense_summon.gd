class_name DefenseSummon
extends SummonAI
## O Defensor: armadura gigante de tinta e luz em volta do Sakray. Nada passa por ela, e a espada dela acompanha os golpes dele.

var ap: AnimationPlayer
var modelo: Node3D
var _nasce := 0.0
var _pausa := 1.2
var _golpe := ""
var _t_golpe := 9.0
var _bateu := false
var _bloq := 0.0
var _rastro: InkTrail
var _flash := 0.0
var _fecho := 0.0
const CORTE := {"golpe": [0.30, 0.56, 1.05], "golpe2": [0.33, 0.52, 1.0]}

func _corpo() -> void:
	modelo = (load("res://assets/creatures/defensor.glb") as PackedScene).instantiate(); add_child(modelo); modelo.scale = Vector3.ONE * ficha.escala; ap = modelo.find_children("*", "AnimationPlayer", true, false)[0]; ap.playback_default_blend_time = 0.18
	for n in ap.get_animation_list(): ap.get_animation(n).loop_mode = Animation.LOOP_LINEAR if n in ["parado", "bloqueia"] else Animation.LOOP_NONE
	for m in InkMaterials.malhas(modelo):
		m.extra_cull_margin = 4.0; m.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		for s in m.mesh.get_surface_count(): var mt := WorldLevel.shader("ink_espirito"); mt.set_shader_parameter("tex", load("res://assets/creatures/defensor_cor.png")); mt.set_shader_parameter("nasce", 0.0); mt.set_shader_parameter("altura", 5.2); m.set_surface_override_material(s, mt); mats.append(mt)
	_rastro = InkTrail.new().estilo("raio"); _rastro.vida = 0.30; _rastro.max_pontos = 60; add_child(_rastro); ap.play("surge"); Sound.toca("defensor"); Game.cam.treme(0.8); var j := Game.jogador; Game.combate.fx.onda(j.global_position, 4.0, Color("5fa8ff"), 0.9, 0.2); _coloca(1.0); _some = 0.0

func centro() -> Vector3: return global_position + Vector3(0, 2.2, 0)

func _coloca(k: float) -> void:
	var j := Game.jogador; lado = j.lado if ordem != "guarda" or _al_perto() == null else signf(_al_perto().global_position.x - posto.x); global_position = global_position.lerp(casa() + Vector3(-lado * 0.25, 0, -0.85), k); yaw = lerp_angle(yaw, deg_to_rad(52.0) * lado, k); rotation.y = yaw

## Todo golpe bate na armadura: gasta o tempo dela, não a vida dele.
func _al_perto() -> InkEnemy: return alvo()
func absorve(dano: float, de: Vector3) -> bool:
	if ordem != "comigo": return false
	return _segura(dano, de, Game.jogador.global_position + Vector3(0, 0.9, 0))

func _segura(dano: float, de: Vector3, onde: Vector3) -> bool:
	resta -= dano * 0.045; _bloq = 0.7; _flash = 0.6; var s := signf(de.x - onde.x); var p := onde + Vector3(s * 1.1, 0.6, 0.4); Game.combate.fx.clarao(p, 2.4, 0.22, 1.2, 1.5); Game.combate.fx.respingo(p, Vector3(s, 0.6, 0.2), 4.0, 14, InkFx.AZUL, 0.12); Sound.toca("bloqueio", 0.0, 0.7); Game.cam.treme(0.35); Game.jogador.soma_brilho(5.0)
	return true

func corta() -> void: _golpe = "golpe2" if _golpe == "golpe" else "golpe"; _t_golpe = 0.0; _bateu = false; ap.stop(true); ap.play(_golpe, 0.10); ap.speed_scale = 1.25; _rastro.limpa(); Sound.toca("corte", 1.0, 0.55); _pausa = 1.5

func _age(dt: float) -> void:
	_nasce = minf(_nasce + dt * 1.6, 1.0); param("nasce", _nasce); _coloca(1.0 - exp(-dt * 12.0)); _pausa -= dt; _bloq -= dt; _flash = maxf(_flash - dt * 4.0, 0.0); param("flash", _flash * 0.5); _t_golpe += dt * 1.25
	param("some", clampf(1.0 - resta / 0.6, 0.0, 1.0) * 0.5)
	var j := Game.jogador; var atacou := j.arma.estado == MindWeapon.GOLPE and j.arma.t < 0.1
	if _golpe != "" and _t_golpe < float(CORTE[_golpe][2]):
		var c: Array = CORTE[_golpe]; var o := casa(); o.y = chao()
		if _t_golpe > c[0] and _t_golpe < c[1]:
			var u := (_t_golpe - float(c[0])) / (float(c[1]) - float(c[0])); var a := lerpf(2.2, -0.6, u) if _golpe == "golpe" else lerpf(-0.4, 2.4, u); var r := Vector3(lado * cos(a), sin(a), 0.25 * sin(u * PI)); _rastro.ponto(o + Vector3(lado * 0.4, 1.7, 0.1) + r * 2.6 * ficha.escala, 1.3, 1.0, r)
		if _t_golpe > lerpf(c[0], c[1], 0.45) and not _bateu:
			_bateu = true; var p := o + Vector3(lado * 2.6, 1.1, 0); bate(p, 2.3, ficha.dano, 7.0, true); Game.cam.treme(0.7); Game.combate.fx.onda(Vector3(p.x, chao(), p.z), 2.6, Color("5fa8ff"), 0.5)
		return
	ap.speed_scale = 1.0
	if _nasce >= 1.0 and (atacou and ordem == "comigo" or (_pausa <= 0.0 and (Game.combate.alvo_de(j.global_position, lado, 4.2) if ordem == "comigo" else _al_perto()))) and _pausa < 0.9: corta(); return
	var quer := "bloqueia" if _bloq > 0.0 or j.arma.guardando() else "parado"
	if ap.current_animation != quer and not (ap.current_animation == "surge" and _nasce < 1.0): ap.play(quer, 0.22)
