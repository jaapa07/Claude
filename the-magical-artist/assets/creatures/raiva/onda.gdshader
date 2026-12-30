shader_type spatial;
render_mode unshaded, blend_mix, cull_disabled, shadows_disabled, depth_draw_never;
// Onda no chão da tinta da raiva: um giro de pincel que se abre. É tinta, não luz: mistura em vez de somar, para o vermelhão não virar branco.
#include "res://assets/shaders/ink.gdshaderinc"
uniform vec4 cor : source_color = vec4(0.88, 0.14, 0.07, 1.0);
uniform vec4 fundo : source_color = vec4(0.30, 0.04, 0.05, 1.0);
uniform float t : hint_range(0.0, 1.0) = 0.0;
uniform float grosso = 0.22;
void fragment() {
	vec2 u = UV * 2.0 - 1.0; float r = length(u), a = atan(u.y, u.x), R = 0.12 + 0.80 * (1.0 - pow(1.0 - t, 2.6)), g = grosso * (1.0 - 0.75 * t);
	float n = texture(ink_tex, vec2(a * 0.9, r * 0.35)).a, m = texture(ink_tex, vec2(cos(a), sin(a)) * 0.16 + 0.4).r, d = abs(r - R + (m - 0.5) * 0.10) / g;
	float f = smoothstep(1.0, 0.90, d) * smoothstep(0.40 + t * 0.42, 0.46 + t * 0.42, n + 0.35 * (1.0 - d));
	ALBEDO = mix(cor.rgb, fundo.rgb, smoothstep(0.40, 0.95, d + (n - 0.5) * 0.5)); ALPHA = f * (1.0 - t * t);
}
