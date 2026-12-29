shader_type spatial;
render_mode unshaded, cull_back, depth_prepass_alpha, blend_mix;
// Defensor: guardião de cristal e tinta. Miolo translúcido, quinas acesas, chama azul subindo pelo corpo.
#include "res://assets/shaders/ink.gdshaderinc"

uniform sampler2D tex : source_color, filter_linear_mipmap_anisotropic, hint_default_black;
uniform float energia = 1.0;
uniform float corpo : hint_range(0.0, 1.0) = 0.78;       // opacidade do miolo
uniform float nasce : hint_range(0.0, 1.0) = 1.0;        // 0 = só riscos no chão, 1 = formado (sobe de baixo para cima)
uniform float altura = 5.2;
uniform float some : hint_range(0.0, 1.0) = 0.0;
uniform float solto = 0.10;
uniform float flash : hint_range(0.0, 1.0) = 0.0;
varying vec3 v_wp; varying vec3 v_n; varying float v_ao; varying float v_h;

void vertex() {
	vec3 v = VERTEX; vec3 q = v * 1.3; v += COLOR.b * solto * vec3(sin(TIME * 2.3 + q.y * 2.0), 0.8 * sin(TIME * 1.9 + q.x * 2.0), cos(TIME * 2.1 + q.y));
	v_h = v.y / altura; v_ao = COLOR.r; vec3 w = (MODEL_MATRIX * vec4(v, 1.0)).xyz; v_wp = w; v_n = normalize(mat3(MODEL_MATRIX) * NORMAL); POSITION = PROJECTION_MATRIX * VIEW_MATRIX * vec4(w, 1.0);
}

void fragment() {
	vec4 t = texture(tex, UV); float glow = max(t.a - 0.094, 0.0) * 1.104;
	float n = texture(ink_tex, v_wp.xy * 0.16 + vec2(0.0, -TIME * 0.12)).r; float n2 = texture(ink_tex, v_wp.xy * 0.42 + vec2(TIME * 0.03, -TIME * 0.21)).r;
	float corte = nasce * 1.25 - v_h - (n - 0.5) * 0.35;
	if (corte < 0.0) discard;
	if (some > 0.001) { float k = n * 0.6 + n2 * 0.4 - some * 1.08 + 0.04; if (k < 0.0) discard; corte = min(corte, k); }
	vec3 vis = normalize(INV_VIEW_MATRIX[3].xyz - v_wp); float fr = 1.0 - abs(dot(normalize(v_n), vis));
	float chama = smoothstep(0.50, 0.78, n * 0.55 + n2 * 0.55);
	float l = dot(normalize(v_n), normalize(vec3(-0.45, 0.72, 0.53))) * 0.5 + 0.5; float luzes = smoothstep(0.44, 0.50, l) * 0.22 + smoothstep(0.74, 0.78, l) * 0.16 + 0.70;
	vec3 c = pow(t.rgb, vec3(1.18)) * luzes * mix(0.55, 1.0, v_ao) + vec3(0.16, 0.34, 1.0) * chama * 0.30;
	float quina = smoothstep(0.48, 0.80, fr);
	c = mix(c, vec3(0.50, 0.66, 1.0), quina * 0.60) + vec3(0.55, 0.80, 1.0) * glow * energia * (0.10 + 0.32 * n2);
	c = mix(vec3(0.85, 0.96, 1.0), c, smoothstep(0.0, 0.07, corte));
	ALBEDO = mix(c, vec3(1.0), flash);
	ALPHA = clamp(corpo * (0.55 + 0.45 * smoothstep(0.0, 0.35, v_h)) + quina * 0.45 + glow * 0.5 + chama * 0.10, 0.0, 1.0) * smoothstep(0.0, 0.10, v_h + 0.02);
}
