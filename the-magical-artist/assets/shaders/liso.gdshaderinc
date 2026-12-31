uniform sampler2D tela : hint_screen_texture, repeat_disable, filter_linear;

// Alisa as bordas serrilhadas olhando os quatro cantos: anda um pouco ao longo da borda, nunca através dela.
vec3 liso(vec2 u, vec2 p) {
	const vec3 L = vec3(0.30, 0.59, 0.11);
	vec3 m = textureLod(tela, u, 0.0).rgb; float a = dot(textureLod(tela, u + vec2(-0.5, -0.5) * p, 0.0).rgb, L), b = dot(textureLod(tela, u + vec2(0.5, -0.5) * p, 0.0).rgb, L), c = dot(textureLod(tela, u + vec2(-0.5, 0.5) * p, 0.0).rgb, L), d = dot(textureLod(tela, u + vec2(0.5, 0.5) * p, 0.0).rgb, L), l = dot(m, L);
	float menor = min(l, min(min(a, b), min(c, d))), maior = max(l, max(max(a, b), max(c, d)));
	if (maior - menor < max(0.045, maior * 0.12)) return m;
	vec2 g = vec2(-((a + b) - (c + d)), (a + c) - (b + d)); g = clamp(g / (min(abs(g.x), abs(g.y)) + max((a + b + c + d) * 0.03, 0.008)), vec2(-6.0), vec2(6.0)) * p;
	vec3 x = 0.5 * (textureLod(tela, u - g / 6.0, 0.0).rgb + textureLod(tela, u + g / 6.0, 0.0).rgb), y = x * 0.5 + 0.25 * (textureLod(tela, u - g * 0.5, 0.0).rgb + textureLod(tela, u + g * 0.5, 0.0).rgb);
	float k = dot(y, L); return k < menor || k > maior ? x : y;
}
