shader_type spatial;
render_mode unshaded, cull_front, shadows_disabled;
// Contorno de pincel do Mestre: na cor do humor enquanto há tinta, escuro quando só resta a pessoa.
#include "res://assets/creatures/raiva/raiva.gdshaderinc"
uniform float largura = 2.3;
uniform vec4 velho[4] : source_color;
uniform vec4 novo[4] : source_color;
uniform float troca : hint_range(0.0, 1.0) = 1.0;
uniform float gente : hint_range(0.0, 1.0) = 0.0;
uniform float some : hint_range(0.0, 1.0) = 0.0;
varying vec3 v_wp;
varying vec3 v_dir;
varying float v_h;
varying float v_k;

void vertex() {
	vec3 f = INV_VIEW_MATRIX[2].xyz, w = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz; v_h = (w.y - pivo.y) / alto; v_k = COLOR.a; w = no_mundo(w, COLOR.b, TIME, f); v_wp = w; v_dir = INV_VIEW_MATRIX[0].xyz;
	vec4 clip = PROJECTION_MATRIX * VIEW_MATRIX * vec4(w, 1.0); vec3 nv = mat3(VIEW_MATRIX) * mat3(MODEL_MATRIX) * NORMAL; vec2 d = normalize((PROJECTION_MATRIX * vec4(nv, 0.0)).xy + vec2(1e-5));
	float n = textureLod(ink_tex, w.xy * 0.23 + w.z * 0.1, 0.0).r, px = largura * mix(0.12, 1.0, COLOR.g) * (0.62 + 0.76 * n) * clamp(15.0 / clip.w, 0.35, 1.6) * VIEWPORT_SIZE.y / 1080.0;
	px = max(px, min(px * clamp(2160.0 / VIEWPORT_SIZE.y - 1.0, 1.0, 2.6), 1.0));
	clip.xy += d / VIEWPORT_SIZE * 2.0 * px * clip.w; vec4 tras = PROJECTION_MATRIX * VIEW_MATRIX * vec4(w - f * (0.012 + (1.0 - volume) * 0.05), 1.0); clip.z = tras.z / tras.w * clip.w; POSITION = clip;
}
void fragment() {
	if (risca < 1.0 && risca * 1.12 - ordem(v_wp, v_dir) < 0.0) discard;
	if (some > 0.0 && texture(ink_tex, v_wp.xy * 0.42 + v_wp.z * 0.2).r * 0.7 + 0.3 * v_h - some * 1.15 + 0.10 < 0.0) discard;
	vec3 c = mix(velho[2].rgb, novo[2].rgb, smoothstep(0.0, 0.06, troca * 1.5 - 0.15 - abs(0.80 - v_h) * 1.35)) * 0.62; ALBEDO = mix(vec3(0.030, 0.025, 0.075), c, smoothstep(0.0, 0.5, v_k) * (1.0 - smoothstep(-0.04, 0.04, v_h - 1.08 + gente * 1.35)));
}
