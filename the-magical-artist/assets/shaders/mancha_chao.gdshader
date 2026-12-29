shader_type spatial;
render_mode unshaded, cull_disabled, shadows_disabled, depth_draw_never;
// Respingo no chão, que seca e some.
#include "res://assets/shaders/mundo.gdshaderinc"
uniform sampler2D folhas : filter_linear_mipmap;
uniform float ficha = 12.0;
uniform vec3 nucleo : source_color = vec3(0.03, 0.04, 0.16);
uniform vec3 borda : source_color = vec3(0.10, 0.30, 0.95);
uniform float t : hint_range(0.0, 1.0) = 0.0;
uniform float forca = 0.9;
void fragment() {
	vec2 q = (vec2(mod(ficha, 4.0), floor(ficha / 4.0)) + clamp(UV, 0.01, 0.99)) / 4.0;
	float a = texture(folhas, q).a, n = texture(ink_tex, UV * 0.9).r;
	float s = smoothstep(0.42, 0.55, a - smoothstep(0.55, 1.0, t) * n * 1.3);
	ALBEDO = mix(borda, nucleo, smoothstep(0.55, 0.9, a)) * escuro(); ALPHA = s * forca * (1.0 - smoothstep(0.75, 1.0, t));
}
