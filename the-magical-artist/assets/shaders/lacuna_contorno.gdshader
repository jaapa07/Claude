shader_type spatial;
render_mode unshaded, cull_front, shadows_disabled, blend_mix, depth_draw_never;
// Contorno da peça em pintura: lápis azul no que falta, traço de tinta no que já existe.
#include "res://assets/shaders/mundo.gdshaderinc"
#include "res://assets/shaders/lacuna.gdshaderinc"
uniform float largura = 1.9;
varying float v_d;
varying vec3 v_wp;
void vertex() {
	float dd;
	VERTEX = encaixa(VERTEX, dd);
	v_d = dd;
	vec3 w = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz, f = INV_VIEW_MATRIX[2].xyz;
	v_wp = w;
	vec4 clip = PROJECTION_MATRIX * VIEW_MATRIX * vec4(w, 1.0);
	vec2 d = normalize((PROJECTION_MATRIX * vec4(mat3(VIEW_MATRIX) * mat3(MODEL_MATRIX) * NORMAL, 0.0)).xy + vec2(1e-5));
	float n = textureLod(ink_tex, w.xy * 0.23 + w.z * 0.1, 0.0).r;
	clip.xy += d / VIEWPORT_SIZE * 2.0 * largura * mix(0.12, 1.0, COLOR.g) * (0.62 + 0.76 * n) * clamp(15.0 / clip.w, 0.35, 1.6) * VIEWPORT_SIZE.y / 1080.0 * clip.w;
	vec4 tras = PROJECTION_MATRIX * VIEW_MATRIX * vec4(w - f * 0.012, 1.0);
	clip.z = tras.z / tras.w * clip.w;
	POSITION = clip;
}
void fragment() {
	float tem = step(0.0, v_d), pulso = 0.5 + 0.5 * sin(TIME * 2.4 - v_wp.x * 1.3), falha = smoothstep(0.30, 0.46, texture(ink_tex, v_wp.xy * 0.8 + v_wp.z).r);
	ALBEDO = mix(mix(vec3(0.05, 0.12, 0.42), vec3(0.10, 0.42, 1.0), pulso), vec3(0.075, 0.05, 0.13) * 0.4, tem);
	ALPHA = mix((0.50 + 0.35 * pulso) * falha * esboco, 1.0, tem);
}
