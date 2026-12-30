shader_type spatial;
render_mode unshaded, blend_add, depth_draw_never, shadows_disabled, cull_disabled;
// Clarão morno em volta das lanternas e janelas, sempre virado para a câmera.
#include "res://assets/shaders/mundo.gdshaderinc"
uniform vec3 cor : source_color = vec3(1.0, 0.56, 0.24);
uniform float forca = 1.0;
uniform float sempre = 0.0;                    // luz que ele mesmo pintou: acende até onde o mundo é papel
varying vec2 v_u;
varying vec3 v_c;
void vertex() {
	vec3 c = MODEL_MATRIX[3].xyz; float r = length(MODEL_MATRIX[0].xyz);
	v_u = UV * 2.0 - 1.0; v_c = c;
	vec4 v = VIEW_MATRIX * vec4(c, 1.0); v.xy += VERTEX.xy * r; v.z += 0.35;
	POSITION = PROJECTION_MATRIX * v;
}
void fragment() {
	float d = length(v_u), a = pow(max(1.0 - d, 0.0), 2.2), bd;
	float t = 0.86 + 0.14 * sin(TIME * 2.1 + v_c.x * 3.0) * sin(TIME * 3.7 + v_c.z);
	ALBEDO = forca * cor * a * t * 0.62 * max(cor_do_mundo(v_c, bd), sempre) * (1.0 - ar(v_c)) * mix(1.0, 1.7, noite) * (neblina.x > 0.001 ? 1.0 - 0.75 * neblina_k(neblina_d(v_c)) : 1.0);
}
