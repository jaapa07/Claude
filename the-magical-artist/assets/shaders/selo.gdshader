shader_type spatial;
render_mode unshaded, cull_disabled, shadows_disabled;
// Selo de papel que fecha um baú: o símbolo é a chave. Traçado inteiro, a tinta acende e o papel se queima de dentro para fora.
#include "res://assets/shaders/ink.gdshaderinc"

uniform sampler2D selos : filter_linear_mipmap;                // r = tinta, g = ordem do pincel, b = guia
uniform float qual = 0.0;
uniform float feito = -0.1;
uniform float acende : hint_range(0.0, 1.0) = 0.0;
uniform float queima : hint_range(0.0, 1.0) = 0.0;
varying float v_sombra;

void vertex() { v_sombra = COLOR.r; }

void fragment() {
	float g = texture(ink_tex, UV * vec2(0.6, 0.9)).r, fibra = texture(ink_tex, UV * vec2(2.6, 0.7)).b;
	vec2 b = min(UV, 1.0 - UV) * vec2(1.0, 1.5); float beira = min(b.x, b.y) - 0.012 - 0.020 * g;
	if (beira < 0.0) discard;
	vec3 c = mix(vec3(0.90, 0.80, 0.60), vec3(0.985, 0.94, 0.82), g * 0.6 + fibra * 0.4) * mix(0.80, 1.0, smoothstep(0.0, 0.05, beira));
	float d = min(b.x, b.y); float mold = smoothstep(0.012, 0.006, abs(d - 0.085)) + 0.7 * smoothstep(0.006, 0.002, abs(d - 0.113));
	c = mix(c, vec3(0.60, 0.07, 0.06), clamp(mold, 0.0, 1.0) * (0.70 + 0.30 * g));
	vec2 q = vec2((clamp(UV.x, 0.004, 0.996) + qual) * 0.25, UV.y); vec3 s = texture(selos, q).rgb;
	float falta = s.b * smoothstep(0.35, 0.5, abs(fract(s.g * 15.0) - 0.5) * 2.0);
	c = mix(c, vec3(0.52, 0.58, 0.78), falta * 0.55);
	float tem = s.r * smoothstep(s.g - 0.02, s.g + 0.02, feito), molhado = tem * (1.0 - smoothstep(0.0, 0.10, feito - s.g));
	c = mix(c, vec3(0.012, 0.018, 0.085), tem); c += vec3(0.10, 0.42, 1.0) * molhado * 0.9;
	c = mix(c, vec3(0.55, 0.92, 1.0) * 1.3, tem * acende);
	if (queima > 0.0) {
		float r = length((UV - 0.5) * vec2(1.0, 1.5)) + (g - 0.5) * 0.34 - queima * 1.35 + 0.10;
		if (r < 0.0) discard;
		c = mix(vec3(0.75, 0.97, 1.0) * 1.4, mix(vec3(0.10, 0.38, 1.0), c * smoothstep(0.02, 0.22, r), smoothstep(0.05, 0.12, r)), smoothstep(0.0, 0.05, r));
	}
	ALBEDO = c * v_sombra;
}
