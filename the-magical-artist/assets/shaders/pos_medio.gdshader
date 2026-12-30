shader_type canvas_item;
render_mode unshaded;
// O mesmo acabamento de pos_final para o celular: o brilho é colhido em dez pontos em volta, sem precisar das cópias menores da tela (que o navegador recusa).
uniform sampler2D tela : hint_screen_texture, repeat_disable, filter_linear;
uniform float brilho = 0.55;
uniform float corte = 0.74;
uniform float vinheta = 0.20;
uniform vec3 sombras : source_color = vec3(0.47, 0.46, 0.58);      // tom das sombras (0.5 = neutro)
uniform vec3 luzes : source_color = vec3(0.54, 0.51, 0.46);
uniform float contraste = 1.03;
uniform float saturacao = 1.05;
uniform float papel = 0.035;
global uniform sampler2D ink_tex : repeat_enable, filter_linear_mipmap;

vec3 claro(vec3 c) { float l = max(c.r, max(c.g, c.b)); return c * smoothstep(corte, 1.0, l); }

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

void fragment() {
	vec2 u = SCREEN_UV;
	vec3 c = liso(u, SCREEN_PIXEL_SIZE);
	vec3 b = vec3(0.0); vec2 k = vec2(SCREEN_PIXEL_SIZE.x / SCREEN_PIXEL_SIZE.y, 1.0) * 0.042;
	// Dez pontos em volta: x, y e o peso de cada um (espiral de 2,39996 rad, com raio = raiz de (i + 0,6) / 10). Cada ponto lê metade da volta e o vizinho do lado lê a outra; a derivada entrega a diferença entre os dois, e a soma sai inteira.
	float par = mod(floor(FRAGCOORD.x), 2.0); vec3 v;
	v = mix(vec3(0.24495, 0.00000, 1.15303), vec3(-0.29495, 0.27020, 1.06000), par); b += claro(textureLod(tela, u + v.xy * k, 0.0).rgb) * v.z;
	v = mix(vec3(0.04458, -0.50795, 0.99406), vec3(0.36507, 0.47616, 0.94000), par); b += claro(textureLod(tela, u + v.xy * k, 0.0).rgb) * v.z;
	v = mix(vec3(-0.66787, -0.11813, 0.89306), vec3(0.63140, -0.40166, 0.85100), par); b += claro(textureLod(tela, u + v.xy * k, 0.0).rgb) * v.z;
	v = mix(vec3(-0.21089, 0.78455, 0.81256), vec3(-0.40183, -0.77365, 0.77693), par); b += claro(textureLod(tela, u + v.xy * k, 0.0).rgb) * v.z;
	v = mix(vec3(0.87110, 0.31810, 0.74358), vec3(-0.90566, 0.37387, 0.71212), par); b += claro(textureLod(tela, u + v.xy * k, 0.0).rgb) * v.z;
	b = max(b * 2.0 + dFdx(b) * (1.0 - 2.0 * par), vec3(0.0)) * 0.11;
	c = 1.0 - (1.0 - c) * (1.0 - clamp(b * brilho, 0.0, 1.0));
	float l = dot(c, vec3(0.30, 0.59, 0.11));
	c += (sombras - 0.5) * (1.0 - smoothstep(0.0, 0.55, l)) * 0.5 + (luzes - 0.5) * smoothstep(0.45, 1.0, l) * 0.5;
	c = mix(vec3(l), c, saturacao);
	c = (c - 0.5) * contraste + 0.5;
	vec2 q = (u - 0.5) * vec2(1.0, 0.92);
	c *= 1.0 - vinheta * smoothstep(0.16, 0.62, dot(q, q) * 1.7);
	vec2 p = FRAGCOORD.xy * SCREEN_PIXEL_SIZE.y;
	c *= 1.0 + (texture(ink_tex, p * 2.4).b - 0.5) * papel;
	COLOR = vec4(c, 1.0);
}
