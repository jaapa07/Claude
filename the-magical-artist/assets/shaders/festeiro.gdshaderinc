// Gente da festa: o pano em dois tons que cada um escolhe, a pele, e a tinta que tomou conta deles.
// tex: r = claro e escuro pintado, g = qual dos dois tons (0 pano, 1 estampa e faixa), b = 0 pano, 1 pele (g = 0) ou cabelo (g = 1)
#include "res://assets/shaders/ink.gdshaderinc"
uniform sampler2D tex : filter_linear_mipmap, hint_default_white;
uniform vec3 pele : source_color = vec3(0.93, 0.78, 0.68);
uniform vec3 cabelo : source_color = vec3(0.10, 0.085, 0.13);
uniform float some : hint_range(0.0, 1.0) = 0.0;
#ifdef POVO
uniform float tinta_povo : hint_range(0.0, 1.0) = 1.0;      // 0 = livres da tinta (o fim do capítulo 9)
#endif
uniform float flash : hint_range(0.0, 1.0) = 0.0;
const vec3 VIOLETA = vec3(0.30, 0.055, 1.0);

// `k` = quanto da pessoa a tinta tomou; `alto` = metros acima do chão. Devolve a cor e soma a luz da tinta em `luz`.
vec3 veste(vec2 uv, vec3 wp, float alto, vec3 pano, vec3 estampa, float k, float fr, out vec3 luz) {
	vec3 t = texture(tex, uv).rgb; float n = texture(ink_tex, wp.xy * 0.55 + vec2(wp.z * 0.4, TIME * 0.05)).r, f = texture(ink_tex, wp.xy * 1.3 + vec2(0.0, TIME * 0.09)).a;
	vec3 c = mix(pano, estampa, t.g) * mix(0.42, 1.06, t.r);
	float nu = smoothstep(0.42, 0.58, t.b), so_pele = nu * (1.0 - smoothstep(0.42, 0.58, t.g)); c = mix(c, mix(pele * mix(0.70, 1.04, t.r), cabelo * mix(0.6, 1.9, t.r), smoothstep(0.42, 0.58, t.g)), nu);
	float sobe = smoothstep(0.62, 0.05, alto + (n - 0.5) * 0.75);                          // a barra da roupa se molha de tinta
	float m = clamp(max(so_pele * 1.2, sobe) * k, 0.0, 1.0); m = smoothstep(0.42, 0.58, m + (n - 0.5) * 0.12);
	vec3 tinta = mix(vec3(0.010, 0.006, 0.032), vec3(0.055, 0.020, 0.20), smoothstep(0.45, 0.72, n) * 0.8);
	float beira = m * (1.0 - m) * 4.0;
	luz = VIOLETA * (beira * 0.8 + m * smoothstep(0.66, 0.74, f) * 0.55 + smoothstep(0.62, 0.86, fr) * k * (0.35 + 0.6 * m));
	return mix(c, tinta, m);
}
