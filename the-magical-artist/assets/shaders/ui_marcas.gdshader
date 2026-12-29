shader_type spatial;
render_mode unshaded, cull_disabled, depth_draw_never, blend_mix, shadows_disabled;
// As duas marcas na parede da casa azul. A tinta nova pega por cima delas, mas não segura: escorre e some.
#include "res://assets/shaders/ink.gdshaderinc"
uniform sampler2D forma : filter_linear, repeat_disable, hint_default_transparent;   // r = pai, g = mãe, a = marca inteira
uniform float tinta = 0.0;
uniform float escorre = 0.0;
void fragment() {
	vec4 f = texture(forma, UV); vec4 n = texture(ink_tex, UV * vec2(1.4, 1.1)); float fio = texture(ink_tex, vec2(UV.x * 5.0, 0.37)).r; float marca = f.a * (0.74 + 0.26 * n.g);
	float sobe = UV.y - escorre * (0.35 + 1.25 * fio); float molha = texture(forma, vec2(UV.x + (n.r - 0.5) * 0.01, sobe)).a; float ordem = 0.62 * UV.y + 0.30 * n.r + 0.08 * fio;
	float t = smoothstep(ordem - 0.05, ordem + 0.05, tinta) * molha * (1.0 - smoothstep(0.45, 1.0, escorre * (0.75 + 0.5 * n.r))); vec3 azul = mix(vec3(0.03, 0.10, 0.52), vec3(0.16, 0.48, 1.0), n.r);
	ALBEDO = mix(vec3(0.135, 0.115, 0.16), azul, clamp(t * 1.4, 0.0, 1.0)); ALPHA = clamp(marca * 0.80 + t * 0.9, 0.0, 0.96);
}
