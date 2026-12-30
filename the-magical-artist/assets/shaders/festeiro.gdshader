shader_type spatial;
render_mode specular_disabled, ambient_light_disabled;
// Uma pessoa da festa com esqueleto (Imitador, pessoa liberta).
#include "res://assets/shaders/festeiro.gdshaderinc"
uniform vec3 pano : source_color = vec3(0.94, 0.90, 0.84);
uniform vec3 estampa : source_color = vec3(0.82, 0.10, 0.12);
uniform float tinta : hint_range(0.0, 1.0) = 1.0;          // 1 = tomada pela tinta, 0 = livre
varying vec3 v_wp; varying float v_ao; varying float v_alto;
void vertex() { v_wp = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz; v_ao = COLOR.r; v_alto = v_wp.y - MODEL_MATRIX[3].y; }
#include "res://assets/shaders/festeiro_luz.gdshaderinc"
