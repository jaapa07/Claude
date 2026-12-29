shader_type spatial;
render_mode unshaded, cull_disabled, depth_draw_never, blend_mix, shadows_disabled;
// Um desenho solto no ar: sai da página plano, ondula como tinta na água e acende antes de ganhar volume.
#include "res://assets/shaders/ink.gdshaderinc"

uniform sampler2D desenho : source_color, filter_linear_mipmap, hint_default_transparent;
uniform sampler2D ordem : filter_linear, hint_default_white;   // em que ordem o pincel passou
uniform float progresso = 1.1;
uniform float acende : hint_range(0.0, 2.0) = 0.0;
uniform float some : hint_range(0.0, 1.0) = 0.0;
uniform float ondula = 0.02;
uniform float contorno = 0.55;

void vertex() { VERTEX.xy += ondula * vec2(sin(TIME * 7.0 + UV.y * 9.0), cos(TIME * 6.0 + UV.x * 8.0)); }

void fragment() {
	vec2 uv = UV + ondula * 0.35 * (texture(ink_tex, UV * 0.7 + TIME * 0.05).rg - 0.5);
	vec4 t = texture(desenho, uv);
	float halo = max(textureLod(desenho, uv, 3.5).a, textureLod(desenho, uv, 4.5).a);
	float o = texture(ordem, UV).r; float feito = smoothstep(o - 0.015, o + 0.015, progresso); float molhado = feito * (1.0 - smoothstep(0.0, 0.10, progresso - o));
	float n = texture(ink_tex, UV * 0.9).r * 0.65 + texture(ink_tex, UV * 2.1).r * 0.35; float corte = smoothstep(some * 1.15 - 0.10, some * 1.15 + 0.02, n);
	float a = t.a * feito * corte; float l = lum(t.rgb);
	vec3 c = t.rgb * 1.05 + vec3(0.35, 0.65, 1.0) * molhado * 0.7;
	c = mix(c, mix(vec3(0.25, 0.60, 1.0), vec3(0.95, 0.99, 1.0), clamp(acende * 0.55 + l * 0.6, 0.0, 1.0)), clamp(acende, 0.0, 1.0) * 0.85);
	float beira = (1.0 - t.a) * halo * contorno * feito * corte;
	ALBEDO = mix(vec3(0.42, 0.72, 1.0), c, clamp(a / max(a + beira, 0.001), 0.0, 1.0));
	ALPHA = clamp(a + beira, 0.0, 1.0);
}
