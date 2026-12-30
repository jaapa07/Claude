shader_type spatial;
render_mode unshaded, cull_disabled, shadows_disabled, depth_draw_never;
// Risco de giz: aparece até `feito` metros e pode acender. UV.x = metros ao longo do risco, UV.y = de uma beira à outra.
uniform vec4 cor : source_color = vec4(1.0, 0.72, 0.16, 1.0);
uniform float feito = 0.0;
uniform float acende = 0.0;
float h2(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
float n2(vec2 p) { vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1.0, 0.0)), f.x), mix(h2(i + vec2(0.0, 1.0)), h2(i + vec2(1.0, 1.0)), f.x), f.y); }
void fragment() {
	float g = n2(UV * vec2(34.0, 5.0)) * 0.5 + n2(UV * vec2(120.0, 16.0)) * 0.5; float b = abs(UV.y - 0.5) * 2.0;
	float a = smoothstep(1.0, 0.70, b + (g - 0.5) * 0.85) * smoothstep(0.14, 0.40, g + 0.34 * (1.0 - b) + acende * 0.35) * smoothstep(0.0, 0.05, feito - UV.x);
	if (a < 0.02) discard;
	ALBEDO = mix(cor.rgb * (0.80 + 0.40 * g), vec3(1.0, 0.95, 0.70), acende * 0.55 * (1.0 - b)); ALPHA = a;
}
