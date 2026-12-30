shader_type spatial;
render_mode specular_disabled, ambient_light_disabled;
// O povo da festa: um desenho só para todos. Os ossos da dança vêm de uma textura (FestivalCrowd), então ninguém gasta processador.
// INSTANCE_CUSTOM: x = roupa (0..7), y = atraso no compasso, z = máscara (0..4), w = 0 dança A, 1 dança B, 2 parado
#define POVO
#include "res://assets/shaders/festeiro.gdshaderinc"
#include "res://assets/shaders/povo_ossos.gdshaderinc"
uniform vec3 panos[8] : source_color;
uniform vec3 estampas[8] : source_color;
varying vec3 v_wp; varying float v_ao; varying float v_alto; varying flat vec3 v_pano; varying flat vec3 v_estampa;
void vertex() {
	mat4 o = osso(CUSTOM0, CUSTOM1, INSTANCE_CUSTOM); VERTEX = (o * vec4(VERTEX, 1.0)).xyz; NORMAL = normalize(mat3(o) * NORMAL);
	v_wp = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz; v_ao = COLOR.r; v_alto = v_wp.y - MODEL_MATRIX[3].y; int i = int(INSTANCE_CUSTOM.x + 0.5); v_pano = panos[i]; v_estampa = estampas[i];
}
#include "res://assets/shaders/festeiro_luz.gdshaderinc"
