shader_type spatial;
render_mode unshaded, cull_disabled, depth_draw_never, blend_mix, shadows_disabled;
// A sombra na parede do salão: mancha que cresce de baixo para cima, com a borda viva e dois olhos.
#include "res://assets/shaders/ink.gdshaderinc"
uniform sampler2D forma : filter_linear, repeat_disable, hint_default_transparent;   // a = corpo, r = olhos
uniform float nasce = 0.0;
uniform float olhos = 0.0;
void fragment() {
	vec2 u = UV; vec2 t = vec2(texture(ink_tex, vec2(u.x * 0.8, u.y * 0.6 + TIME * 0.045)).r, texture(ink_tex, vec2(u.x * 0.7 + 0.4, u.y * 0.7 + TIME * 0.055)).r) - 0.5; vec2 q = u + t * vec2(0.030, 0.045);
	float a = texture(forma, q).a; float halo = textureLod(forma, u + t * 0.10, 5.0).a; float sobe = 1.0 - u.y + (texture(ink_tex, u * 0.9).r - 0.5) * 0.45; float k = smoothstep(sobe - 0.12, sobe + 0.12, nasce * 1.35 - 0.12);
	float piscar = 1.0 - smoothstep(0.985, 1.0, sin(TIME * 0.9 + 1.0)); float o = texture(forma, u).r * olhos * piscar; float brilho = textureLod(forma, u, 4.0).r * olhos; vec3 c = vec3(0.018, 0.010, 0.035) + vec3(0.10, 0.02, 0.13) * t.x;
	c = mix(c, vec3(1.0, 0.16, 0.13), clamp(o * 1.3, 0.0, 1.0)) + vec3(0.75, 0.03, 0.05) * brilho * 0.9 + vec3(1.0, 0.75, 0.6) * smoothstep(0.75, 1.0, o); ALBEDO = c; ALPHA = clamp(max(a, halo * 0.55) * k + o + brilho * 0.5, 0.0, 0.98);
}
