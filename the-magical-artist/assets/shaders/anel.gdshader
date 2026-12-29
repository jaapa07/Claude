shader_type spatial;
render_mode unshaded, blend_add, cull_disabled, shadows_disabled, depth_draw_never;
// Onda de choque no chão: um giro de pincel que se abre.
#include "res://assets/shaders/ink.gdshaderinc"
uniform vec3 cor : source_color = vec3(0.25, 0.55, 1.0);
uniform float t : hint_range(0.0, 1.0) = 0.0;
uniform float grosso = 0.22;
void fragment() {
	vec2 u = UV * 2.0 - 1.0; float r = length(u), a = atan(u.y, u.x);
	float R = 0.12 + 0.84 * (1.0 - pow(1.0 - t, 2.6)), g = grosso * (1.0 - 0.75 * t);
	float n = texture(ink_tex, vec2(a * 0.9, r * 0.35)).a, m = texture(ink_tex, vec2(a * 0.35, 0.2)).r;
	float d = abs(r - R + (m - 0.5) * 0.10) / g;
	float f = smoothstep(1.0, 0.15, d) * smoothstep(0.18 + t * 0.55, 0.60 + t * 0.4, n + 0.35 * (1.0 - d));
	ALBEDO = mix(cor, vec3(1.0), smoothstep(0.6, 0.0, d) * 0.6) * f * (1.0 - t * t);
}
