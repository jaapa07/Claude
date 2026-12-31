shader_type spatial;
render_mode unshaded, blend_add, cull_disabled, shadows_disabled, depth_draw_never;
// Onda de choque no chão: um giro de pincel que se abre.
#include "res://assets/shaders/ink.gdshaderinc"
varying flat vec4 v_c;                       // cor (já em luz linear) e tempo, de 0 a 1
varying flat float v_g;                      // grossura do traço
void vertex() { v_c = vec4(INSTANCE_CUSTOM.rgb, COLOR.r); v_g = COLOR.g; }
void fragment() {
	vec3 cor = v_c.rgb; float t = v_c.a, grosso = v_g;
	vec2 u = UV * 2.0 - 1.0; float r = length(u), a = atan(u.y, u.x);
	float R = 0.12 + 0.84 * (1.0 - pow(1.0 - t, 2.6)), g = grosso * (1.0 - 0.75 * t);
	float n = texture(ink_tex, vec2(a * 0.9, r * 0.35)).a, m = texture(ink_tex, vec2(a * 0.35, 0.2)).r;
	float d = abs(r - R + (m - 0.5) * 0.10) / g;
	float f = smoothstep(1.0, 0.15, d) * smoothstep(0.18 + t * 0.55, 0.60 + t * 0.4, n + 0.35 * (1.0 - d));
	ALBEDO = mix(cor, vec3(1.0), smoothstep(0.6, 0.0, d) * 0.6) * f * (1.0 - t * t);
}
