shader_type spatial;
render_mode unshaded, cull_disabled;
// Só a sombra das árvores e moitas de recorte.gdshader, todas na mesma folha (tools/arte/recortes_sombra.py). O balanço é o mesmo.
// INSTANCE_CUSTOM: x = sorteio, y = célula / 16, z = vento, w = onde o tronco toca o chão.
#include "res://assets/shaders/mundo.gdshaderinc"
uniform sampler2D folha : filter_linear_mipmap, repeat_disable;
varying vec2 v_u;

void vertex() {
	vec3 c = MODEL_MATRIX[3].xyz; float lx = length(MODEL_MATRIX[0].xyz), ly = length(MODEL_MATRIX[1].xyz);
	float topo = 1.0 - UV.y, t = TIME * 0.9 + INSTANCE_CUSTOM.x * 20.0;
	vec3 d = MAIN_CAM_INV_VIEW_MATRIX[0].xyz;
	vec3 r = normalize(vec3(d.x, 0.0, d.z)) * sign(MODEL_MATRIX[0].x + 1e-5);
	vec3 w = c + r * (VERTEX.x + 0.5 - INSTANCE_CUSTOM.w) * lx + vec3(0.0, VERTEX.y * ly, 0.0);
	float s = (sin(t + w.x * 0.3) * 0.6 + sin(t * 1.9 + w.y * 0.8) * 0.4) * topo * topo * INSTANCE_CUSTOM.z * vento;
	w += r * s * 0.16 + vec3(0.0, -abs(s) * 0.03, 0.0);
	float q = floor(INSTANCE_CUSTOM.y * 16.0 + 0.5); v_u = (vec2(mod(q, 4.0), floor(q / 4.0)) + mix(vec2(2.0 / 256.0), vec2(254.0 / 256.0), UV)) / 4.0;
	POSITION = PROJECTION_MATRIX * VIEW_MATRIX * vec4(w, 1.0);
}

void fragment() { if (texture(folha, v_u).r < 0.5) discard; ALBEDO = vec3(0.0); }
