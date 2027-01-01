class_name CameraRig
extends Node3D
## Câmera lateral pintada: acompanha o Sakray, abre nas lutas e se move como cinema nas cenas da história.

const FOV := 34.0
var cam := Camera3D.new()
var alvo: Node3D
var pos: PostFx                                # desfoque de fundo, brilho e cor
var dist := 12.0
var incl := 4.6                                # graus para baixo
var altura := 2.0
var giro := 0.0
var limites := Vector2(-INF, INF)              # até onde o centro da imagem vai
var foco := Vector3.ZERO
var luta := {}                                 # {a, b}: arena; a câmera enquadra a luta
var _d := 12.0
var _g := 0.0
var _i := 4.6
var _a := 2.0
var _olha_x := 0.0
var _treme := 0.0
var _t := 0.0
var _cena := 0.0                               # 0 = jogo, 1 = cena
var quer_cena := false                         # alguém pediu um enquadramento e ainda não o devolveu
var _cena_t := Transform3D.IDENTITY
var _cena_fov := FOV
var _cena_foco := 8.0                          # distância do assunto da cena
var _foco_d := 12.0
var _tw: Tween

func _ready() -> void:
	add_child(cam)
	cam.fov = FOV
	cam.far = 170.0
	cam.near = 0.15
	cam.current = true
	pos = PostFx.new(cam)
	add_child(pos)

func treme(v: float) -> void: _treme = maxf(_treme, v)

## Cada região tem o seu enquadramento: a vila de perto, o castelo de longe e de baixo.
func _regiao(k: float) -> void:
	if Game.nivel == null or Game.nivel.dados.get("zonas", []).is_empty(): return
	var c: Array = Game.nivel.dados.zonas[Game.nivel.zona_em(foco.x)].get("cam", [])
	if c.size() == 3: dist = lerpf(dist, c[0], k); incl = lerpf(incl, c[1], k); altura = lerpf(altura, c[2], k)

func salta() -> void:
	if alvo: foco = _onde(alvo.global_position)
	_regiao(1.0)
	_d = dist; _g = giro; _i = incl; _a = altura
	_poe(0.0)

func _onde(p: Vector3) -> Vector3: return Vector3(clampf(p.x, limites.x, limites.y), p.y, clampf(p.z * 0.35, -1.2, 1.2))

## Leva a câmera para um enquadramento de cena.
func cena(de: Vector3, para: Vector3, seg := 1.2, fov := FOV) -> void:
	quer_cena = true; var novo := Transform3D(Basis.looking_at(para - de), de)
	_cena_foco = de.distance_to(para)
	if seg <= 0.0: _foco_d = _cena_foco
	if _tw: _tw.kill()
	_tw = create_tween().set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_IN_OUT)
	if _cena <= 0.0 or seg <= 0.0:
		_cena_t = novo; _cena_fov = fov
		if seg <= 0.0: _cena = 1.0; _tw.kill(); return
		_tw.tween_property(self, "_cena", 1.0, seg)
	else:
		var a := _cena_t; var f := _cena_fov; var c := _cena
		_tw.tween_method(func(u: float) -> void:
			_cena_t = a.interpolate_with(novo, u); _cena_fov = lerpf(f, fov, u); _cena = lerpf(c, 1.0, u), 0.0, 1.0, seg)
	await _tw.finished

func volta(seg := 1.0) -> void:
	quer_cena = false
	if _tw: _tw.kill()
	if seg <= 0.0: _cena = 0.0; return
	_tw = create_tween().set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_IN_OUT)
	_tw.tween_property(self, "_cena", 0.0, seg)
	await _tw.finished

func em_cena() -> bool: return _cena > 0.5

func _process(dt: float) -> void:
	if alvo == null: return
	_t += dt
	var p := alvo.global_position
	var lado: float = alvo.lado if alvo is PlayerController else 0.0
	var quer := dist
	if not luta.is_empty(): quer = maxf(dist, luta.get("dist", 12.0)); lado = 0.0
	var tam := get_viewport().get_visible_rect().size
	var asp := maxf(tam.x / maxf(tam.y, 1.0), 0.4); quer *= clampf(1.55 / asp, 1.0, 1.9) * clampf(1.78 / asp, 0.90 if luta.is_empty() else 0.96, 1.0)      # telas estreitas recuam; o celular deitado, que é bem largo, chega mais perto
	var k := 1.0 - exp(-dt * 2.2)
	_regiao(1.0 - exp(-dt * 0.9))
	_d = lerpf(_d, quer, k); _g = lerpf(_g, giro, k); _i = lerpf(_i, incl, k); _a = lerpf(_a, altura, k)
	_olha_x = lerpf(_olha_x, lado * 1.25, 1.0 - exp(-dt * 1.6))
	var f := _onde(p + Vector3(_olha_x, 0, 0))
	foco.x = lerpf(foco.x, f.x, 1.0 - exp(-dt * 6.5))
	foco.z = lerpf(foco.z, f.z, 1.0 - exp(-dt * 4.0))
	var chao: bool = alvo.is_on_floor() if alvo is CharacterBody3D else true
	foco.y = lerpf(foco.y, f.y, 1.0 - exp(-dt * (5.0 if chao or f.y < foco.y - 1.2 or f.y > foco.y + 2.0 else 0.8)))
	_treme = move_toward(_treme, 0.0, dt * 1.7)
	_poe(dt)

func _poe(dt: float) -> void:
	var g := deg_to_rad(_g); var i := deg_to_rad(_i); var olho := foco + Vector3(0, _a, 0)
	var t := Transform3D(Basis.IDENTITY, olho + Vector3(sin(g) * cos(i), sin(i), cos(g) * cos(i)) * _d)
	t = t.looking_at(olho)
	var fov := FOV
	if _cena > 0.0: t = t.interpolate_with(_cena_t, _cena); fov = lerpf(FOV, _cena_fov, _cena)
	if _treme > 0.001:
		var q := _treme * _treme * 0.35
		t = t * Transform3D(Basis.from_euler(Vector3(sin(_t * 61.0), sin(_t * 53.0 + 1.0), sin(_t * 47.0 + 2.0)) * q * 0.05), Vector3(sin(_t * 57.0), cos(_t * 63.0), 0) * q)
	cam.global_transform = t
	cam.fov = fov
	var f := lerpf(_d, _cena_foco, _cena)
	if alvo:                                                                                    # quem importa nunca sai do foco
		var h := alvo.global_position + Vector3(0, 1.2, 0); var hd := -(t.affine_inverse() * h).z
		if hd > 0.3 and hd < f - 1.0 and cam.is_position_in_frustum(h): f = hd + 1.0
	_foco_d = lerpf(_foco_d, f, 1.0 - exp(-dt * 5.0)) if dt > 0.0 else f
	if pos: pos.foco(_foco_d)
	if Game.nivel: Game.nivel.acompanha(cam, foco, dt)

## Ponto do plano do jogador sob o cursor.
func aponta(tela: Vector2, z: float) -> Vector3:
	var o := cam.project_ray_origin(tela); var d := cam.project_ray_normal(tela)
	return o + d * ((z - o.z) / d.z) if absf(d.z) > 0.001 else o + d * 10.0
