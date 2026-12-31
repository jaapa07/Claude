class_name MaskFather
extends MaskMasterBody
## O homem que era o Mestre, depois da luta: tamanho de gente, sem tinta e com a máscara que é só dele. A festa o põe em cena como qualquer outra pessoa (scripts/story/party.gd).

const GESTOS := {"parado": "parado_gente", "anda": "anda_gente", "ajoelhada": "gente", "fala": "fala_gente", "treme": "treme_gente", "alivio": "alivio_gente"}
const RITMO := 1.1 / 1.3                       # a festa conta o passo a 1,1 m/s; o dele é de 1,3

func _init(leve := 0.0) -> void:
	super("choro"); scale = Vector3.ONE * GENTE; veu = 0.0; param(&"gente", 1.0); poe_mascara(""); gente(false); alivio = leve
	ap.animation_finished.connect(func(n: StringName) -> void: if n == &"alivio_gente": toca("parado", 0.4))
## De pé, fala com a mão no peito, e ela treme.
func conversa(sim: bool) -> void:
	if sim and ap.current_animation == "parado_gente": toca("fala", 0.35)
	elif not sim and ap.current_animation == "fala_gente": toca("parado", 0.45)
func toca(nome: String, mistura := 0.2, vel := 1.0) -> void: super.toca(GESTOS.get(nome, nome), mistura, vel * (RITMO if nome == "anda" else 1.0))
