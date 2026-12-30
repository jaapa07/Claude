shader_type spatial;
render_mode unshaded, cull_disabled, shadows_disabled, depth_draw_never;
// Respingo no chão, que seca e some.
#include "res://assets/shaders/mundo.gdshaderinc"
uniform sampler2D folhas : filter_linear_mipmap;
varying flat vec4 nucleo;                    // cor do miolo; a: qual das fichas de folhas.png
varying flat vec4 borda;                     // cor da beira; a: tempo, de 0 a 1
uniform float forca = 0.9;
void vertex() { nucleo = INSTANCE_CUSTOM; borda = COLOR; }
void fragment() {
	float ficha = floor(nucleo.a + 0.5), t = borda.a;
	vec2 q = (vec2(mod(ficha, 4.0), floor(ficha / 4.0)) + clamp(UV, 0.01, 0.99)) / 4.0;
	float a = texture(folhas, q).a, n = texture(ink_tex, UV * 0.9).r;
	float s = smoothstep(0.42, 0.55, a - smoothstep(0.55, 1.0, t) * n * 1.3);
	ALBEDO = mix(borda.rgb, nucleo.rgb, smoothstep(0.55, 0.9, a)) * escuro(); ALPHA = s * forca * (1.0 - smoothstep(0.75, 1.0, t));
}
