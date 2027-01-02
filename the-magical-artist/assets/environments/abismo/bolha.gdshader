shader_type spatial;
render_mode unshaded, blend_add, cull_back, depth_draw_never, shadows_disabled;
// O vidro do orbe: pequeno na mão dele, ou aberto em volta de um lugar.
#include "res://assets/shaders/mundo.gdshaderinc"
uniform vec3 cor : source_color = vec3(0.35, 0.70, 1.0);
uniform float forca = 1.0;
uniform float cheio = 0.0;          // 1 = a bolinha de vidro: clara por dentro
varying vec3 v_n;
varying vec3 v_wp;
void vertex() { v_wp = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz; v_n = normalize(mat3(MODEL_MATRIX) * NORMAL); }
void fragment() {
	float fr = 1.0 - max(dot(normalize(v_n), normalize(CAMERA_POSITION_WORLD - v_wp)), 0.0), n = texture(ink_tex, v_n.xy * 0.55 + vec2(TIME * 0.02, -TIME * 0.015)).r;
	float beira = smoothstep(0.80, 0.99, fr + (n - 0.5) * 0.10), veu = smoothstep(0.55, 0.75, n) * 0.06;
	ALBEDO = cor * forca * (beira * 0.55 + veu * fr + cheio * (0.22 + 0.55 * smoothstep(0.45, 0.8, n) + 0.5 * smoothstep(0.55, 0.95, fr)));
}
