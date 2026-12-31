shader_type spatial;
render_mode unshaded, shadows_disabled, cull_disabled, fog_disabled, depth_draw_never;
// O vulto da Sombra, do tamanho do horizonte. Só a forma: nenhuma cor do desenho é usada, então não há rosto nem olhos.
uniform sampler2D forma : filter_linear_mipmap, repeat_disable;
uniform sampler2D tinta : filter_linear_mipmap, repeat_enable;
uniform float surge = 0.0;                                  // 0 dentro do mar, 1 de pé
uniform float fuma = 0.0;                                   // desmancha
float a_(vec2 u) { return (u.x < 0.0 || u.x > 1.0 || u.y < 0.0 || u.y > 1.0) ? 0.0 : texture(forma, u).a; }
void fragment() {
	vec2 u = UV; vec2 d = vec2(texture(tinta, u * 1.3 + vec2(0.0, TIME * 0.020)).r, texture(tinta, u * 1.1 + vec2(0.4, TIME * 0.026)).r) - 0.5;
	u += d * (0.010 + 0.022 * u.y + 0.20 * fuma); u.x += sin(TIME * 0.5 + u.y * 2.0) * 0.004;
	float a = a_(u); float larga = (a_(u + vec2(0.0045, 0.0)) + a_(u - vec2(0.0045, 0.0)) + a_(u + vec2(0.0, 0.0065)) + a_(u - vec2(0.0, 0.0065))) * 0.25;
	float borda = clamp(a * (1.0 - larga) * 1.8, 0.0, 1.0); float n = texture(tinta, u * vec2(2.0, 1.2) + vec2(0.0, TIME * 0.03)).r;
	vec3 c = vec3(0.020, 0.012, 0.055) + vec3(0.10, 0.05, 0.22) * smoothstep(0.50, 0.80, n) * 0.6 + vec3(0.52, 0.30, 0.92) * borda * (0.25 + 0.55 * smoothstep(0.42, 0.62, n)); c = mix(c, vec3(0.62, 0.28, 0.14), smoothstep(0.72, 1.0, UV.y) * 0.40);
	ALBEDO = c; ALPHA = clamp(max(a, larga), 0.0, 1.0) * smoothstep(0.0, 0.35, surge) * (1.0 - fuma);
}
