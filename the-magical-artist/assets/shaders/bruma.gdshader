shader_type spatial;
render_mode unshaded, shadows_disabled, depth_draw_never, cull_disabled;
// Faixas de neblina pintada entre os planos do cenário.
#include "res://assets/shaders/mundo.gdshaderinc"
uniform float forca = 0.55;
uniform float semente = 0.0;
varying vec3 v_wp;
varying vec2 v_u;
void vertex() { v_wp = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz; v_u = UV; }
void fragment() {
	vec2 p = vec2(v_wp.x * 0.022 + TIME * 0.0035 + semente, v_wp.y * 0.085 + semente * 0.7);
	float n = texture(ink_tex, p).r * 0.65 + texture(ink_tex, p * vec2(3.1, 2.2) + 0.3).r * 0.35;
	float a = smoothstep(0.40, 0.68, n + (0.34 - abs(v_u.y - 0.62)) * 0.62);
	float bd, cor = cor_do_mundo(v_wp, bd);
	ALBEDO = mix(PAPEL, mix(nevoa.rgb, vec3(1.0, 0.92, 0.88), 0.35 * smoothstep(0.55, 0.8, n)), cor) * pow(escuro(), 2.2);
	ALBEDO = noturno(ALBEDO, vec3(1e4), 0.6);
	ALPHA = a * forca * smoothstep(0.0, 0.16, v_u.y) * smoothstep(1.0, 0.78, v_u.y);
	if (neblina.x > 0.001) { float nk = neblina_k(min((v_wp.x - neblina.y) * 0.45, (neblina.z - v_wp.x) * 0.45)); ALBEDO = mix(ALBEDO, vec3(0.74, 0.80, 0.86), nk); }
}
