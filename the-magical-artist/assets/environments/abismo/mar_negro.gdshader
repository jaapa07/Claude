shader_type spatial;
render_mode unshaded, shadows_disabled;
// O mar negro do Abismo: tinta parada, com a crista riscada de prata. A luz dele volta em cor; a água não faz barulho.
#include "res://assets/shaders/mundo.gdshaderinc"
uniform vec4 orbe = vec4(0.0);      // dentro do círculo do orbe a água ainda é azul
varying vec3 v_wp;
varying float v_h;
float crista(float p) { float s = 0.5 + 0.5 * sin(p + 0.55 * sin(p)); return s * s; }
void vertex() {
	vec3 w = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz; float t = TIME * 0.45;
	v_h = 0.62 * crista(w.x * 0.34 + w.z * 0.26 + t * 0.85) + 0.38 * crista(-w.x * 0.21 + w.z * 0.47 + t * 0.62);
	w.y += mix(0.06, 0.8, smoothstep(-6.0, -40.0, w.z)) * (v_h - 0.3); v_wp = w; POSITION = PROJECTION_MATRIX * VIEW_MATRIX * vec4(w, 1.0);
}
void fragment() {
	float t = TIME; vec2 p = v_wp.xz * vec2(0.055, 0.110), d = vec2(texture(ink_tex, p * 0.9 + t * 0.003).r, texture(ink_tex, p * 1.2 + 0.4 - t * 0.004).r) - 0.5;
	float n = texture(ink_tex, p * 0.8 + d * 0.30 + vec2(t * 0.002, t * 0.005)).r, faixa = abs(fract(n * 3.0 + v_h * 1.5 + t * 0.015) - 0.5) * 2.0, longe = smoothstep(-8.0, -46.0, v_wp.z);
	float veio = smoothstep(0.93, 0.99, faixa), veu = smoothstep(0.35, 0.95, faixa), lz = luz_da_noite(v_wp), ontem = orbe.w > 0.05 ? 1.0 - smoothstep(orbe.w - 0.3, orbe.w + 0.1, distance(v_wp * vec3(1.0, 0.6, 0.8), orbe.xyz * vec3(1.0, 0.6, 0.8)) + d.x * 1.2) : 0.0;
	vec3 preto = mix(vec3(0.006, 0.014, 0.040), vec3(0.018, 0.060, 0.125), veu * 0.7) + vec3(0.20, 0.50, 0.74) * veio * mix(0.55, 0.30, longe);
	vec3 azul = mix(vec3(0.015, 0.060, 0.260), vec3(0.060, 0.300, 0.640), 0.35 * veu + 0.65 * smoothstep(0.35, 0.8, v_h)) + vec3(0.75, 0.90, 1.0) * veio * 0.8;
	ALBEDO = mix(preto, azul, max(lz * 0.55, ontem)) * escuro();
}
